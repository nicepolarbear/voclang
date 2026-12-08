package com.voclang.data.repository

import com.voclang.data.local.CachedListEntity
import com.voclang.data.local.CachedTestMasteryEntity
import com.voclang.data.local.CachedWordEntity
import com.voclang.data.local.CachedWordMasteryEntity
import com.voclang.data.local.TokenStore
import com.voclang.data.local.VoclangDao
import com.voclang.data.remote.AddHistoryRequestDto
import com.voclang.data.remote.AddWordRequestDto
import com.voclang.data.remote.CreateListRequestDto
import com.voclang.data.remote.DailyStatDto
import com.voclang.data.remote.HourlyStatDto
import com.voclang.data.remote.LeaderboardEntryDto
import com.voclang.data.remote.ListDetailsResponseDto
import com.voclang.data.remote.LoginRequestDto
import com.voclang.data.remote.RecentTestDto
import com.voclang.data.remote.RegisterRequestDto
import com.voclang.data.remote.SafeUserDto
import com.voclang.data.remote.SubmitTestResultRequestDto
import com.voclang.data.remote.UpdateLanguageRequestDto
import com.voclang.data.remote.UpdateListRequestDto
import com.voclang.data.remote.UpdateProfileRequestDto
import com.voclang.data.remote.UpdateStatsRequestDto
import com.voclang.data.remote.UpdateTimeRequestDto
import com.voclang.data.remote.VoclangApi
import com.voclang.data.remote.WordItemDto
import com.voclang.data.remote.WordListDto
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import java.io.IOException

data class MasteryState(
    val words: Map<String, Int> = emptyMap(),
    val tests: Map<String, Int> = emptyMap(),
)

class VoclangRepository(
    private val api: VoclangApi,
    private val tokenStore: TokenStore,
    private val dao: VoclangDao,
) {
    val cachedUserFlow: Flow<SafeUserDto?> = tokenStore.cachedUserFlow
    val offlineModeFlow: Flow<Boolean> = tokenStore.offlineModeFlow

    @Volatile var memPublicTests: List<WordListDto> = emptyList()
    @Volatile var memUserLists: List<WordListDto> = emptyList()
    @Volatile var memRecentTests: List<RecentTestDto> = emptyList()
    @Volatile var memWeeklyDays: List<String> = emptyList()
    @Volatile var memMastery: MasteryState = MasteryState()
    @Volatile var memDaily30: List<DailyStatDto> = emptyList()
    val memLeaderboards: MutableMap<String, List<LeaderboardEntryDto>> = mutableMapOf()

    fun hasToken(): Boolean = !tokenStore.getToken().isNullOrBlank()

    suspend fun readInitialSessionState(): Pair<SafeUserDto?, Boolean> = tokenStore.readInitialState()

    suspend fun enterOfflineMode() {
        tokenStore.setOfflineMode(true)
    }

    suspend fun exitOfflineMode() {
        tokenStore.setOfflineMode(false)
    }

    suspend fun login(loginInfo: String, password: String): SafeUserDto {
        val response = api.login(LoginRequestDto(loginInfo.trim(), password))
        tokenStore.saveToken(response.token)
        tokenStore.saveUser(response.user)
        tokenStore.setOfflineMode(false)
        return response.user
    }

    suspend fun register(
        nickname: String,
        email: String,
        password: String,
        language: String,
    ): SafeUserDto {
        val response = api.register(RegisterRequestDto(nickname.trim(), email.trim(), password, language))
        tokenStore.saveToken(response.token)
        tokenStore.saveUser(response.user)
        tokenStore.setOfflineMode(false)
        return response.user
    }

    suspend fun refreshMe(): SafeUserDto? {
        if (!hasToken()) return null
        return try {
            val fresh = api.me()
            tokenStore.saveUser(fresh)
            fresh
        } catch (e: CancellationException) {
            throw e
        } catch (_: IOException) {
            null
        }
    }

    private suspend fun clearUserCache() {
        memUserLists = emptyList()
        memRecentTests = emptyList()
        memWeeklyDays = emptyList()
        memMastery = MasteryState()
        memDaily30 = emptyList()
        dao.clearAllCustomLists()
        dao.pruneOrphanWords()
        dao.clearWordMastery()
        dao.clearTestMastery()
    }

    suspend fun logout() {
        tokenStore.clearSession()
        clearUserCache()
    }

    suspend fun getPublicTests(
        lang: String = "all",
        level: String = "all",
        type: String = "all",
        search: String = "",
        limit: Int? = null,
    ): List<WordListDto> {
        return try {
            val remote = api.getPublicTests(lang, level, type, search, limit)
            if (lang == "all" && level == "all" && type == "all" && search.isBlank() && limit == null) {
                dao.upsertLists(
                    remote.map {
                        CachedListEntity(
                            compositeKey = "builtin:${it.id}",
                            remoteId = it.id,
                            testType = "builtin",
                            listName = it.listName,
                            langFrom = it.langFrom,
                            langTo = it.langTo,
                            level = it.level,
                            wordType = it.wordType,
                            status = "ready",
                        )
                    },
                )
            }
            remote
        } catch (e: CancellationException) {
            throw e
        } catch (_: IOException) {
            dao.getListsByType("builtin")
                .filter { search.isBlank() || it.listName.contains(search, ignoreCase = true) }
                .let { list -> if (limit != null) list.take(limit) else list }
                .map {
                    WordListDto(
                        id = it.remoteId,
                        listName = it.listName,
                        langFrom = it.langFrom,
                        langTo = it.langTo,
                        level = it.level,
                        wordType = it.wordType,
                        status = it.status,
                    )
                }
        }
    }

    suspend fun getUserLists(): List<WordListDto> {
        if (!hasToken()) {
            return dao.getListsByType("custom").map {
                WordListDto(
                    id = it.remoteId,
                    listName = it.listName,
                    langFrom = it.langFrom,
                    langTo = it.langTo,
                    level = it.level,
                    wordType = it.wordType,
                    status = it.status,
                )
            }
        }
        return try {
            val remote = api.getUserLists()
            dao.clearSyncedCustomLists()
            dao.upsertLists(
                remote.map {
                    CachedListEntity(
                        compositeKey = "custom:${it.id}",
                        remoteId = it.id,
                        testType = "custom",
                        listName = it.listName,
                        langFrom = it.langFrom,
                        langTo = it.langTo,
                        level = it.level,
                        wordType = it.wordType,
                        status = it.status,
                    )
                },
            )
            dao.pruneOrphanWords()
            dao.getListsByType("custom").map {
                WordListDto(
                    id = it.remoteId,
                    listName = it.listName,
                    langFrom = it.langFrom,
                    langTo = it.langTo,
                    level = it.level,
                    wordType = it.wordType,
                    status = it.status,
                )
            }
        } catch (e: CancellationException) {
            throw e
        } catch (_: IOException) {
            dao.getListsByType("custom").map {
                WordListDto(
                    id = it.remoteId,
                    listName = it.listName,
                    langFrom = it.langFrom,
                    langTo = it.langTo,
                    level = it.level,
                    wordType = it.wordType,
                    status = it.status,
                )
            }
        }
    }

    suspend fun getListDetails(testType: String, listId: Int): ListDetailsResponseDto {
        val key = "$testType:$listId"
        if (testType == "custom" && listId < 0) {
            return loadLocalListDetails(key) ?: error("List not found")
        }
        return try {
            val details = if (testType == "builtin") {
                api.getPublicTestDetails(listId)
            } else {
                api.getUserListDetails(listId)
            }
            dao.upsertList(
                CachedListEntity(
                    compositeKey = key,
                    remoteId = details.list.id,
                    testType = testType,
                    listName = details.list.listName,
                    langFrom = details.list.langFrom,
                    langTo = details.list.langTo,
                    level = details.list.level,
                    wordType = details.list.wordType,
                    status = details.list.status,
                ),
            )
            dao.clearWordsForList(key)
            dao.insertWords(
                details.words.map {
                    CachedWordEntity(
                        listKey = key,
                        remoteId = it.id,
                        word1 = it.word1,
                        word2 = it.word2,
                    )
                },
            )
            details
        } catch (e: CancellationException) {
            throw e
        } catch (e: IOException) {
            loadLocalListDetails(key) ?: throw e
        }
    }

    private suspend fun loadLocalListDetails(key: String): ListDetailsResponseDto? {
        val cachedList = dao.getList(key) ?: return null
        val cachedWords = dao.getWords(key)
        return ListDetailsResponseDto(
            list = WordListDto(
                id = cachedList.remoteId,
                listName = cachedList.listName,
                langFrom = cachedList.langFrom,
                langTo = cachedList.langTo,
                level = cachedList.level,
                wordType = cachedList.wordType,
                status = cachedList.status,
            ),
            words = cachedWords.map {
                WordItemDto(
                    id = if (it.remoteId != 0) it.remoteId else -it.localId,
                    listId = cachedList.remoteId,
                    word1 = it.word1,
                    word2 = it.word2,
                )
            },
        )
    }

    suspend fun createListOfflineOrOnline(
        name: String,
        langFrom: String,
        langTo: String,
    ): Int {
        if (hasToken()) {
            return try {
                api.createList(CreateListRequestDto(name, langFrom, langTo)).listId
            } catch (e: CancellationException) {
                throw e
            } catch (_: IOException) {
                createLocalList(name, langFrom, langTo)
            }
        }
        return createLocalList(name, langFrom, langTo)
    }

    private suspend fun createLocalList(name: String, langFrom: String, langTo: String): Int {
        val minId = dao.getMinLocalListId() ?: 0
        val localId = minId - 1
        dao.upsertList(
            CachedListEntity(
                compositeKey = "custom:$localId",
                remoteId = localId,
                testType = "custom",
                listName = name,
                langFrom = langFrom,
                langTo = langTo,
                level = "mixed",
                wordType = "mixed",
                status = "ready",
                isLocalOnly = true,
            ),
        )
        return localId
    }

    suspend fun addWordsBatch(
        listId: Int,
        pairs: List<Pair<String, String>>,
        force: Boolean = true,
    ) {
        val key = "custom:$listId"
        if (hasToken() && listId > 0) {
            for ((w1, w2) in pairs) {
                api.addWord(listId, AddWordRequestDto(w1, w2, force))
            }
        } else {
            dao.insertWords(
                pairs.map { (w1, w2) ->
                    CachedWordEntity(
                        listKey = key,
                        remoteId = 0,
                        word1 = w1,
                        word2 = w2,
                    )
                },
            )
        }
    }

    suspend fun updateList(listId: Int, name: String? = null, status: String? = null) {
        val key = "custom:$listId"
        if (hasToken() && listId > 0) {
            api.updateList(listId, UpdateListRequestDto(status = status, name = name))
        }
        dao.updateListFields(key, name, status)
    }

    suspend fun deleteList(listId: Int) {
        val key = "custom:$listId"
        if (hasToken() && listId > 0) {
            api.deleteList(listId)
        }
        dao.clearWordsForList(key)
        dao.deleteList(key)
    }

    suspend fun deleteWord(wordId: Int) {
        if (wordId < 0) {
            dao.deleteLocalWord(-wordId)
        } else {
            if (hasToken()) {
                api.deleteWord(wordId)
            }
            dao.deleteByRemoteId(wordId)
        }
    }

    suspend fun recordHistory(type: String, testId: Int, name: String, langFrom: String, langTo: String) {
        if (!hasToken() || testId <= 0) return
        try {
            api.addHistory(AddHistoryRequestDto(type, testId, name, langFrom, langTo))
        } catch (e: CancellationException) {
            throw e
        } catch (_: IOException) {
            // Non-blocking history telemetry
        }
    }

    suspend fun getHistory(): List<RecentTestDto> {
        if (!hasToken()) return emptyList()
        return try {
            api.getHistory()
        } catch (e: CancellationException) {
            throw e
        } catch (_: IOException) {
            emptyList()
        }
    }

    suspend fun getMastery(): MasteryState {
        if (!hasToken()) {
            return loadCachedMastery()
        }
        return try {
            val remote = api.getMastery()
            dao.clearWordMastery()
            dao.clearTestMastery()
            dao.upsertWordMastery(remote.words.map { CachedWordMasteryEntity(it.wordString, it.streak) })
            dao.upsertTestMastery(remote.tests.map { CachedTestMasteryEntity("${it.testType}:${it.testId}", it.streak) })
            MasteryState(
                words = remote.words.associate { it.wordString to it.streak },
                tests = remote.tests.associate { "${it.testType}:${it.testId}" to it.streak },
            )
        } catch (e: CancellationException) {
            throw e
        } catch (_: IOException) {
            loadCachedMastery()
        }
    }

    private suspend fun loadCachedMastery(): MasteryState = MasteryState(
        words = dao.getAllWordMastery().associate { it.wordString to it.streak },
        tests = dao.getAllTestMastery().associate { it.testKey to it.streak },
    )

    suspend fun flushTime(seconds: Int, clientDate: String) {
        if (!hasToken() || seconds <= 0) return
        try {
            val updated = api.updateTime(UpdateTimeRequestDto(seconds, clientDate))
            tokenStore.saveUser(updated)
        } catch (e: CancellationException) {
            throw e
        } catch (_: IOException) {
            // Non-blocking time telemetry
        }
    }

    suspend fun submitTestCompletion(
        testType: String,
        testId: Int,
        flawlessWords: List<String>,
        failedWords: List<String>,
        testFlawless: Boolean,
        isFullTest: Boolean,
        xpEarned: Int,
        clientDate: String,
    ) {
        if (!hasToken() || testId <= 0) return
        try {
            api.submitTestResult(
                SubmitTestResultRequestDto(
                    testType = testType,
                    testId = testId,
                    flawlessWords = flawlessWords,
                    failedWords = failedWords,
                    testFlawless = testFlawless,
                    isFullTest = isFullTest,
                ),
            )
            val updated = api.updateStats(
                UpdateStatsRequestDto(xpToAdd = xpEarned.coerceAtLeast(0), clientDate = clientDate),
            )
            tokenStore.saveUser(updated)
        } catch (e: CancellationException) {
            throw e
        } catch (_: IOException) {
            // Non-blocking stats telemetry
        }
    }

    suspend fun getWeeklyActivity(startDate: String, endDate: String): List<String> {
        if (!hasToken()) return emptyList()
        return try {
            api.getWeeklyActivity(startDate, endDate)
        } catch (e: CancellationException) {
            throw e
        } catch (_: IOException) {
            emptyList()
        }
    }

    suspend fun getDailyStats(days: Int): List<DailyStatDto> {
        if (!hasToken()) return emptyList()
        return api.getDailyStats(days)
    }

    suspend fun getHourlyStats(): List<HourlyStatDto> {
        if (!hasToken()) return emptyList()
        return api.getHourlyStats()
    }

    suspend fun getLeaderboard(offset: Int, type: String): List<LeaderboardEntryDto> {
        return api.getLeaderboard(offset, type)
    }

    suspend fun updateProfile(nickname: String, email: String, password: String?): SafeUserDto {
        val updated = api.updateProfile(UpdateProfileRequestDto(nickname, email, password))
        tokenStore.saveUser(updated)
        return updated
    }

    suspend fun deleteAccount() {
        api.deleteProfile()
        tokenStore.clearSession()
        clearUserCache()
    }

    suspend fun updateLanguage(language: String) {
        api.updateLanguage(UpdateLanguageRequestDto(language))
        val cached = tokenStore.cachedUserFlow.first()
        if (cached != null) {
            tokenStore.saveUser(cached.copy(userLanguage = language))
        } else {
            refreshMe()
        }
    }
}

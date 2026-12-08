package com.voclang.ui.test

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.voclang.audio.SoundPlayer
import com.voclang.data.remote.WordItemDto
import com.voclang.data.repository.VoclangRepository
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.LocalDate
import kotlin.random.Random

enum class TestPhase { SELECT, RUNNING, END, REVIEW, RESTART }
enum class RestartOption { ALL, MISSPELLED, WRONG }

data class TestUiState(
    val loading: Boolean = true,
    val error: String? = null,
    val phase: TestPhase = TestPhase.SELECT,
    val testType: String = "builtin",
    val testId: Int = 0,
    val targetLangCode: String = "en",
    val targetLangName: String = "English",
    val allWords: List<WordItemDto> = emptyList(),
    val wordMastery: Map<String, Int> = emptyMap(),
    val selectedIds: Set<Int> = emptySet(),
    val remaining: List<WordItemDto> = emptyList(),
    val currentIndex: Int = 0,
    val cursorIndex: Int = 0,
    val answerChars: List<String> = emptyList(),
    val wrongCount: Int = 0,
    val revealedAnswer: String? = null,
    val score: Int = 0,
    val solvedWords: List<WordItemDto> = emptyList(),
    val firstAttempt: List<WordItemDto> = emptyList(),
    val secondAttempt: List<WordItemDto> = emptyList(),
    val thirdAttempt: List<WordItemDto> = emptyList(),
    val fourthAttempt: List<WordItemDto> = emptyList(),
    val isAfk: Boolean = false,
    val shakePulse: Int = 0,
)

class TestViewModel(
    private val repository: VoclangRepository,
    private val soundPlayer: SoundPlayer,
    private val appScope: CoroutineScope,
) : ViewModel() {

    private val _state = MutableStateFlow(TestUiState())
    val state: StateFlow<TestUiState> = _state.asStateFlow()

    private var sessionSeconds = 0
    private var lastActivityMs = System.currentTimeMillis()
    private var timerJob: Job? = null
    private var completedSubmitted = false

    fun loadTest(testType: String, listId: Int) {
        viewModelScope.launch {
            _state.update { it.copy(loading = true, error = null, testType = testType, testId = listId) }
            try {
                val details = repository.getListDetails(testType, listId)
                val mastery = repository.getMastery()
                repository.recordHistory(
                    type = testType,
                    testId = listId,
                    name = details.list.listName,
                    langFrom = details.list.langFrom,
                    langTo = details.list.langTo,
                )
                val targetCode = details.list.langTo
                val targetName = com.voclang.ui.common.VoclangLanguages.byCode(targetCode).name
                _state.update {
                    it.copy(
                        loading = false,
                        phase = TestPhase.SELECT,
                        targetLangCode = targetCode,
                        targetLangName = targetName,
                        allWords = details.words,
                        wordMastery = mastery.words,
                        selectedIds = emptySet(),
                    )
                }
            } catch (e: CancellationException) {
                throw e
            } catch (_: Exception) {
                _state.update { it.copy(loading = false, error = "Unable to load test words") }
            }
        }
    }

    fun toggleWord(wordId: Int) {
        _state.update { st ->
            val next = st.selectedIds.toMutableSet()
            if (!next.add(wordId)) next.remove(wordId)
            st.copy(selectedIds = next)
        }
    }

    fun toggleSelectAll() {
        _state.update { st ->
            val next = if (st.selectedIds.size == st.allWords.size) emptySet()
            else st.allWords.map { it.id }.toSet()
            st.copy(selectedIds = next)
        }
    }

    fun startSelectedWords() {
        val selected = _state.value.allWords.filter { _state.value.selectedIds.contains(it.id) }
        if (selected.isNotEmpty()) {
            beginSession(selected)
        }
    }

    fun restartWithOption(option: RestartOption) {
        val st = _state.value
        val words = when (option) {
            RestartOption.ALL -> st.solvedWords
            RestartOption.MISSPELLED -> st.secondAttempt + st.thirdAttempt + st.fourthAttempt
            RestartOption.WRONG -> st.fourthAttempt
        }
        if (words.isNotEmpty()) {
            beginSession(words)
        }
    }

    private fun beginSession(words: List<WordItemDto>) {
        completedSubmitted = false
        val idx = Random.nextInt(words.size)
        val firstWord = words[idx]
        val (chars, cursor) = initWordSlots(firstWord.word2)

        _state.update {
            it.copy(
                phase = TestPhase.RUNNING,
                remaining = words,
                currentIndex = idx,
                cursorIndex = cursor,
                answerChars = chars,
                wrongCount = 0,
                revealedAnswer = null,
                score = 0,
                solvedWords = emptyList(),
                firstAttempt = emptyList(),
                secondAttempt = emptyList(),
                thirdAttempt = emptyList(),
                fourthAttempt = emptyList(),
                isAfk = false,
            )
        }
        startTimers()
    }

    private fun initWordSlots(target: String): Pair<List<String>, Int> {
        val chars = MutableList(target.length) { "" }
        var cursor = 0
        while (cursor < target.length && target[cursor] == ' ') {
            chars[cursor] = " "
            cursor += 1
        }
        return chars to cursor
    }

    fun onCharInput(ch: String) {
        val st = _state.value
        if (st.phase != TestPhase.RUNNING || st.isAfk) return
        val current = st.remaining.getOrNull(st.currentIndex) ?: return
        if (st.cursorIndex >= current.word2.length) return

        lastActivityMs = System.currentTimeMillis()
        val nextChars = st.answerChars.toMutableList()
        nextChars[st.cursorIndex] = ch

        var nextCursor = st.cursorIndex + 1
        while (nextCursor < current.word2.length && current.word2[nextCursor] == ' ') {
            nextChars[nextCursor] = " "
            nextCursor += 1
        }

        if (nextCursor >= current.word2.length) {
            evaluateAnswer(nextChars)
        } else {
            _state.update { it.copy(answerChars = nextChars, cursorIndex = nextCursor) }
        }
    }

    fun onBackspace() {
        val st = _state.value
        if (st.phase != TestPhase.RUNNING || st.isAfk || st.cursorIndex <= 0) return
        val current = st.remaining.getOrNull(st.currentIndex) ?: return
        lastActivityMs = System.currentTimeMillis()

        var prev = st.cursorIndex - 1
        while (prev > 0 && current.word2[prev] == ' ') {
            prev -= 1
        }
        if (current.word2[prev] == ' ') return

        val nextChars = st.answerChars.toMutableList()
        nextChars[prev] = ""
        _state.update { it.copy(answerChars = nextChars, cursorIndex = prev) }
    }

    fun onIdk() {
        val st = _state.value
        if (st.phase != TestPhase.RUNNING || st.isAfk) return
        val current = st.remaining.getOrNull(st.currentIndex) ?: return
        lastActivityMs = System.currentTimeMillis()
        soundPlayer.playWrong()
        val (chars, cursor) = initWordSlots(current.word2)

        _state.update {
            it.copy(
                cursorIndex = cursor,
                answerChars = chars,
                wrongCount = maxOf(it.wrongCount, 3),
                revealedAnswer = current.word2,
                score = it.score - 10,
                shakePulse = it.shakePulse + 1,
            )
        }
    }

    private fun evaluateAnswer(submittedChars: List<String>) {
        val st = _state.value
        val current = st.remaining.getOrNull(st.currentIndex) ?: return
        val userAnswer = submittedChars.joinToString("").lowercase()
        val expected = current.word2.lowercase()

        if (userAnswer == expected) {
            soundPlayer.playCorrect()
            val nextRemaining = st.remaining.filterIndexed { i, _ -> i != st.currentIndex }
            val nextSolved = st.solvedWords + current
            val nextFirst = if (st.wrongCount == 0) st.firstAttempt + current else st.firstAttempt
            val nextSecond = if (st.wrongCount == 1) st.secondAttempt + current else st.secondAttempt
            val nextThird = if (st.wrongCount == 2) st.thirdAttempt + current else st.thirdAttempt
            val nextFourth = if (st.wrongCount >= 3) st.fourthAttempt + current else st.fourthAttempt
            val nextScore = st.score + 10

            if (nextRemaining.isEmpty()) {
                stopTimers()
                _state.update {
                    it.copy(
                        phase = TestPhase.END,
                        remaining = emptyList(),
                        score = nextScore,
                        solvedWords = nextSolved,
                        firstAttempt = nextFirst,
                        secondAttempt = nextSecond,
                        thirdAttempt = nextThird,
                        fourthAttempt = nextFourth,
                    )
                }
                submitResults(nextFirst, nextSecond + nextThird + nextFourth, nextScore)
            } else {
                val nextIdx = Random.nextInt(nextRemaining.size)
                val (chars, cursor) = initWordSlots(nextRemaining[nextIdx].word2)
                _state.update {
                    it.copy(
                        remaining = nextRemaining,
                        currentIndex = nextIdx,
                        cursorIndex = cursor,
                        answerChars = chars,
                        wrongCount = 0,
                        revealedAnswer = null,
                        score = nextScore,
                        solvedWords = nextSolved,
                        firstAttempt = nextFirst,
                        secondAttempt = nextSecond,
                        thirdAttempt = nextThird,
                        fourthAttempt = nextFourth,
                    )
                }
            }
        } else {
            soundPlayer.playWrong()
            val nextWrong = st.wrongCount + 1
            val penalty = if (nextWrong <= 1 || nextWrong == 3) 5 else 0
            val (chars, cursor) = initWordSlots(current.word2)
            _state.update {
                it.copy(
                    cursorIndex = cursor,
                    answerChars = chars,
                    wrongCount = nextWrong,
                    revealedAnswer = if (nextWrong >= 3) current.word2 else it.revealedAnswer,
                    score = it.score - penalty,
                    shakePulse = it.shakePulse + 1,
                )
            }
        }
    }

    private fun startTimers() {
        timerJob?.cancel()
        sessionSeconds = 0
        lastActivityMs = System.currentTimeMillis()
        timerJob = viewModelScope.launch {
            while (true) {
                delay(1000)
                val st = _state.value
                if (st.phase != TestPhase.RUNNING) break
                if (!st.isAfk) {
                    sessionSeconds += 1
                    if (System.currentTimeMillis() - lastActivityMs >= 60_000) {
                        _state.update { it.copy(isAfk = true) }
                    }
                }
            }
        }
    }

    fun resumeFromAfk() {
        lastActivityMs = System.currentTimeMillis()
        _state.update { it.copy(isAfk = false) }
    }

    fun onAppBackgrounded() {
        flushSessionTime()
    }

    private fun stopTimers() {
        timerJob?.cancel()
        timerJob = null
        flushSessionTime()
    }

    private fun flushSessionTime() {
        val secs = sessionSeconds
        if (secs <= 0) return
        sessionSeconds = 0
        val today = LocalDate.now().toString()
        appScope.launch {
            repository.flushTime(secs, today)
        }
    }

    private fun submitResults(
        first: List<WordItemDto>,
        failed: List<WordItemDto>,
        score: Int,
    ) {
        if (completedSubmitted) return
        completedSubmitted = true
        val st = _state.value
        val today = LocalDate.now().toString()
        appScope.launch {
            repository.submitTestCompletion(
                testType = st.testType,
                testId = st.testId,
                flawlessWords = first.map { it.word2 },
                failedWords = failed.map { it.word2 },
                testFlawless = failed.isEmpty(),
                isFullTest = (first.size + failed.size) >= st.allWords.size,
                xpEarned = score.coerceAtLeast(0),
                clientDate = today,
            )
        }
    }

    fun setPhase(phase: TestPhase) {
        _state.update { it.copy(phase = phase) }
    }

    override fun onCleared() {
        super.onCleared()
        stopTimers()
    }
}

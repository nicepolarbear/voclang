package com.voclang.data.remote

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class ErrorPayload(
    val code: String,
    val message: String,
)

@Serializable
data class ErrorResponse(
    val error: ErrorPayload,
    val listId: Int? = null,
)

@Serializable
data class SafeUserDto(
    val id: Int,
    val nickname: String,
    val email: String,
    @SerialName("join_date") val joinDate: String = "",
    @SerialName("hours_spent") val hoursSpent: Int = 0,
    @SerialName("xp_points") val xpPoints: Int = 0,
    @SerialName("learned_words") val learnedWords: Int = 0,
    val streak: Int = 0,
    @SerialName("last_activity") val lastActivity: String? = null,
    @SerialName("user_language") val userLanguage: String = "en",
    @SerialName("total_time_seconds") val totalTimeSeconds: Int = 0,
)

@Serializable
data class AuthResponseDto(
    val user: SafeUserDto,
    val token: String,
)

@Serializable
data class LoginRequestDto(
    val loginInfo: String,
    val password: String,
)

@Serializable
data class RegisterRequestDto(
    val nickname: String,
    val email: String,
    val password: String,
    val language: String,
)

@Serializable
data class WordListDto(
    val id: Int,
    @SerialName("user_id") val userId: Int? = null,
    @SerialName("list_name") val listName: String,
    @SerialName("lang_from") val langFrom: String,
    @SerialName("lang_to") val langTo: String,
    val level: String = "mixed",
    @SerialName("word_type") val wordType: String = "mixed",
    val status: String = "ready",
)

@Serializable
data class WordItemDto(
    val id: Int,
    @SerialName("list_id") val listId: Int,
    @SerialName("word_1") val word1: String,
    @SerialName("word_2") val word2: String,
)

@Serializable
data class ListDetailsResponseDto(
    val list: WordListDto,
    val words: List<WordItemDto>,
)

@Serializable
data class RecentTestDto(
    val id: Int,
    @SerialName("test_type") val testType: String,
    @SerialName("test_reference_id") val testReferenceId: Int,
    @SerialName("test_name") val testName: String,
    @SerialName("lang_from") val langFrom: String,
    @SerialName("lang_to") val langTo: String,
    val level: String? = null,
    @SerialName("word_type") val wordType: String? = null,
)

@Serializable
data class CreateListRequestDto(
    val name: String,
    val langFrom: String,
    val langTo: String,
)

@Serializable
data class CreateListResponseDto(
    val listId: Int,
    val name: String,
)

@Serializable
data class AddWordRequestDto(
    val word: String,
    val meaning: String,
    val force: Boolean = false,
)

@Serializable
data class UpdateListRequestDto(
    val status: String? = null,
    val name: String? = null,
)

@Serializable
data class AddHistoryRequestDto(
    val type: String,
    val testId: Int,
    val name: String,
    val langFrom: String,
    val langTo: String,
)

@Serializable
data class UpdateStatsRequestDto(
    val xpToAdd: Int,
    val wordsToAdd: Int = 0,
    val clientDate: String,
)

@Serializable
data class UpdateTimeRequestDto(
    val timeToAdd: Int,
    val clientDate: String,
)

@Serializable
data class DailyStatDto(
    val date: String,
    @SerialName("time_spent") val timeSpent: Int,
    val xp: Int,
    val words: Int,
)

@Serializable
data class HourlyStatDto(
    val hour: Int,
    val xp: Int,
    @SerialName("time_spent") val timeSpent: Int,
)

@Serializable
data class WordMasteryDto(
    @SerialName("word_string") val wordString: String,
    val streak: Int,
)

@Serializable
data class TestMasteryDto(
    @SerialName("test_type") val testType: String,
    @SerialName("test_id") val testId: Int,
    val streak: Int,
)

@Serializable
data class MasteryResponseDto(
    val words: List<WordMasteryDto>,
    val tests: List<TestMasteryDto>,
)

@Serializable
data class SubmitTestResultRequestDto(
    val testType: String,
    val testId: Int,
    val flawlessWords: List<String>,
    val failedWords: List<String>,
    val testFlawless: Boolean,
    val isFullTest: Boolean,
)

@Serializable
data class SubmitTestResultResponseDto(
    val success: Boolean,
    val user: SafeUserDto,
)

@Serializable
data class LeaderboardEntryDto(
    val id: Int,
    val username: String,
    @SerialName("xp_points") val xpPoints: Int,
    @SerialName("total_time_seconds") val totalTimeSeconds: Int,
    val streak: Int,
    @SerialName("learned_words") val learnedWords: Int,
)

@Serializable
data class UpdateProfileRequestDto(
    val nickname: String,
    val email: String,
    val password: String? = null,
)

@Serializable
data class UpdateLanguageRequestDto(
    val language: String,
)

@Serializable
data class SuccessResponseDto(
    val success: Boolean,
)

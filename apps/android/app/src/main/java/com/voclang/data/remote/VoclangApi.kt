package com.voclang.data.remote

import com.voclang.BuildConfig
import com.voclang.data.local.TokenStore
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.PATCH
import retrofit2.http.POST
import retrofit2.http.Path
import retrofit2.http.Query

interface VoclangApi {
    @POST("auth/login")
    suspend fun login(@Body body: LoginRequestDto): AuthResponseDto

    @POST("auth/register")
    suspend fun register(@Body body: RegisterRequestDto): AuthResponseDto

    @GET("auth/me")
    suspend fun me(): SafeUserDto

    @PATCH("profile")
    suspend fun updateProfile(@Body body: UpdateProfileRequestDto): SafeUserDto

    @DELETE("profile")
    suspend fun deleteProfile(): SuccessResponseDto

    @PATCH("settings/language")
    suspend fun updateLanguage(@Body body: UpdateLanguageRequestDto): SuccessResponseDto

    @GET("public-tests")
    suspend fun getPublicTests(
        @Query("lang") lang: String = "all",
        @Query("level") level: String = "all",
        @Query("type") type: String = "all",
        @Query("search") search: String = "",
        @Query("limit") limit: Int? = null,
    ): List<WordListDto>

    @GET("public-tests/{listId}")
    suspend fun getPublicTestDetails(@Path("listId") listId: Int): ListDetailsResponseDto

    @GET("lists")
    suspend fun getUserLists(): List<WordListDto>

    @POST("lists")
    suspend fun createList(@Body body: CreateListRequestDto): CreateListResponseDto

    @GET("lists/{listId}")
    suspend fun getUserListDetails(@Path("listId") listId: Int): ListDetailsResponseDto

    @PATCH("lists/{listId}")
    suspend fun updateList(@Path("listId") listId: Int, @Body body: UpdateListRequestDto): SuccessResponseDto

    @DELETE("lists/{listId}")
    suspend fun deleteList(@Path("listId") listId: Int): SuccessResponseDto

    @POST("lists/{listId}/words")
    suspend fun addWord(@Path("listId") listId: Int, @Body body: AddWordRequestDto): SuccessResponseDto

    @DELETE("words/{wordId}")
    suspend fun deleteWord(@Path("wordId") wordId: Int): SuccessResponseDto

    @GET("history")
    suspend fun getHistory(): List<RecentTestDto>

    @POST("history")
    suspend fun addHistory(@Body body: AddHistoryRequestDto): SuccessResponseDto

    @POST("stats")
    suspend fun updateStats(@Body body: UpdateStatsRequestDto): SafeUserDto

    @POST("stats/time")
    suspend fun updateTime(@Body body: UpdateTimeRequestDto): SafeUserDto

    @GET("stats/weekly")
    suspend fun getWeeklyActivity(
        @Query("startDate") startDate: String,
        @Query("endDate") endDate: String,
    ): List<String>

    @GET("stats/daily")
    suspend fun getDailyStats(@Query("days") days: Int): List<DailyStatDto>

    @GET("stats/hourly")
    suspend fun getHourlyStats(): List<HourlyStatDto>

    @GET("mastery")
    suspend fun getMastery(): MasteryResponseDto

    @POST("mastery/submit")
    suspend fun submitTestResult(@Body body: SubmitTestResultRequestDto): SubmitTestResultResponseDto

    @GET("leaderboard/global")
    suspend fun getLeaderboard(
        @Query("offset") offset: Int,
        @Query("type") type: String,
    ): List<LeaderboardEntryDto>

    companion object {
        private val json = Json {
            ignoreUnknownKeys = true
            coerceInputValues = true
        }

        fun create(tokenStore: TokenStore, onUnauthorized: () -> Unit): VoclangApi {
            val client = OkHttpClient.Builder()
                .addInterceptor { chain ->
                    val token = tokenStore.getToken()
                    val request = chain.request().newBuilder().apply {
                        if (!token.isNullOrBlank()) {
                            header("Authorization", "Bearer $token")
                        }
                    }.build()
                    val response = chain.proceed(request)
                    if (response.code == 401 && !request.url.encodedPath.contains("/auth/login") && !request.url.encodedPath.contains("/auth/register")) {
                        onUnauthorized()
                    }
                    response
                }
                .build()

            return Retrofit.Builder()
                .baseUrl(BuildConfig.API_BASE_URL)
                .client(client)
                .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
                .build()
                .create(VoclangApi::class.java)
        }
    }
}

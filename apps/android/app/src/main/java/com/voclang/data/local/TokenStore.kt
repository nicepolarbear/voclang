package com.voclang.data.local

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import com.voclang.data.remote.SafeUserDto
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

private val Context.dataStore by preferencesDataStore(name = "voclang_prefs")

class TokenStore(private val context: Context) {
    private val masterKey = MasterKey.Builder(context)
        .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
        .build()

    private val securePrefs = EncryptedSharedPreferences.create(
        context,
        "voclang_secure_prefs",
        masterKey,
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
    )

    private val userKey = stringPreferencesKey("cached_user")
    private val offlineModeKey = booleanPreferencesKey("offline_mode")
    private val json = Json { ignoreUnknownKeys = true }

    fun getToken(): String? = securePrefs.getString(KEY_JWT, null)

    fun saveToken(token: String?) {
        securePrefs.edit().apply {
            if (token == null) remove(KEY_JWT) else putString(KEY_JWT, token)
        }.apply()
    }

    val cachedUserFlow: Flow<SafeUserDto?> = context.dataStore.data.map { prefs ->
        prefs[userKey]?.let { raw ->
            runCatching { json.decodeFromString<SafeUserDto>(raw) }.getOrNull()
        }
    }

    val offlineModeFlow: Flow<Boolean> = context.dataStore.data.map { prefs ->
        prefs[offlineModeKey] ?: false
    }

    suspend fun saveUser(user: SafeUserDto?) {
        context.dataStore.edit { prefs ->
            if (user == null) {
                prefs.remove(userKey)
            } else {
                prefs[userKey] = json.encodeToString(user)
            }
        }
    }

    suspend fun setOfflineMode(enabled: Boolean) {
        context.dataStore.edit { prefs ->
            prefs[offlineModeKey] = enabled
        }
    }

    suspend fun isOfflineMode(): Boolean = offlineModeFlow.first()

    suspend fun readInitialState(): Pair<SafeUserDto?, Boolean> {
        val prefs = context.dataStore.data.first()
        val user = prefs[userKey]?.let { raw ->
            runCatching { json.decodeFromString<SafeUserDto>(raw) }.getOrNull()
        }
        val offline = prefs[offlineModeKey] ?: false
        return user to offline
    }

    suspend fun clearSession() {
        saveToken(null)
        saveUser(null)
        setOfflineMode(false)
    }

    private companion object {
        const val KEY_JWT = "jwt_token"
    }
}

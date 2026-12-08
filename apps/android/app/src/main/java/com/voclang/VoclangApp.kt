package com.voclang

import android.app.Application
import com.voclang.audio.SoundPlayer
import com.voclang.data.local.TokenStore
import com.voclang.data.local.VoclangDatabase
import com.voclang.data.remote.VoclangApi
import com.voclang.data.repository.VoclangRepository
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

class VoclangApp : Application() {
    val appScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    lateinit var tokenStore: TokenStore
        private set
    lateinit var database: VoclangDatabase
        private set
    lateinit var repository: VoclangRepository
        private set
    lateinit var soundPlayer: SoundPlayer
        private set

    override fun onCreate() {
        super.onCreate()
        tokenStore = TokenStore(this)
        database = VoclangDatabase.build(this)
        val dao = database.dao()
        val api = VoclangApi.create(
            tokenStore = tokenStore,
            onUnauthorized = {
                appScope.launch {
                    tokenStore.clearSession()
                    dao.clearAllCustomLists()
                    dao.pruneOrphanWords()
                    dao.clearWordMastery()
                    dao.clearTestMastery()
                }
            },
        )
        repository = VoclangRepository(api, tokenStore, dao)
        soundPlayer = SoundPlayer(this)
    }
}

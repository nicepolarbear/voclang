package com.voclang.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.SoundPool
import com.voclang.R

import java.util.concurrent.ConcurrentHashMap

class SoundPlayer(context: Context) {
    private val soundPool: SoundPool = SoundPool.Builder()
        .setMaxStreams(2)
        .setAudioAttributes(
            AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_GAME)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build(),
        )
        .build()

    private val loadedIds = ConcurrentHashMap.newKeySet<Int>()
    private val correctId: Int
    private val wrongId: Int

    init {
        soundPool.setOnLoadCompleteListener { _, sampleId, status ->
            if (status == 0) {
                loadedIds.add(sampleId)
            }
        }
        correctId = soundPool.load(context, R.raw.correct, 1)
        wrongId = soundPool.load(context, R.raw.wrong, 1)
    }

    fun playCorrect() {
        if (loadedIds.contains(correctId)) {
            soundPool.play(correctId, 0.35f, 0.35f, 1, 0, 1.0f)
        }
    }

    fun playWrong() {
        if (loadedIds.contains(wrongId)) {
            soundPool.play(wrongId, 0.35f, 0.35f, 1, 0, 1.0f)
        }
    }

    fun release() {
        soundPool.release()
    }
}

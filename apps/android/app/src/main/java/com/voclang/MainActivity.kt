package com.voclang

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import com.voclang.ui.navigation.VoclangNavGraph
import com.voclang.ui.theme.VoclangTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val app = application as VoclangApp
        setContent {
            VoclangTheme {
                VoclangNavGraph(
                    repository = app.repository,
                    soundPlayer = app.soundPlayer,
                    appScope = app.appScope,
                )
            }
        }
    }
}

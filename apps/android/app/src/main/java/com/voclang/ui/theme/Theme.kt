package com.voclang.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val VoclangGreen = Color(0xFF00DA50)
val VoclangBlack = Color(0xFF0F0F0F)
val VoclangGrayBg = Color(0xFF191919)
val VoclangWhite = Color(0xFFE6E6E6)
val VoclangGrayLight = Color(0xFFAAAAAA)
val VoclangGray = Color(0xFF646464)
val VoclangRed = Color(0xFFD94545)
val VoclangYellow = Color(0xFFFFF758)
val VoclangOrange = Color(0xFFFFA500)

private val DarkColorScheme = darkColorScheme(
    primary = VoclangGreen,
    onPrimary = VoclangBlack,
    background = VoclangBlack,
    onBackground = VoclangWhite,
    surface = VoclangGrayBg,
    onSurface = VoclangWhite,
    surfaceVariant = VoclangGrayBg,
    onSurfaceVariant = VoclangGrayLight,
    error = VoclangRed,
    onError = VoclangWhite,
)

@Composable
fun VoclangTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = DarkColorScheme,
        content = content,
    )
}

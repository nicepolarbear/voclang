package com.voclang.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val VoclangGreen = Color(0xFF00DA50)
val VoclangBlack = Color(0xFF141414)
val VoclangGrayBg = Color(0xFF282828)
val VoclangWhite = Color(0xFFE6E6E6)
val VoclangGrayLight = Color(0xFFBEBEBE)
val VoclangGray = Color(0xFF646464)
val VoclangRed = Color(0xFFEB4034)
val VoclangYellow = Color(0xFFFFD700)
val VoclangOrange = Color(0xFFFF8C00)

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

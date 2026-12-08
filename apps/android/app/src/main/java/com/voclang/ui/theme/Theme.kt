package com.voclang.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import com.voclang.R

val VoclangGreen = Color(0xFF00DA50)
val VoclangBlack = Color(0xFF0F0F0F)
val VoclangGrayBg = Color(0xFF191919)
val VoclangWhite = Color(0xFFE6E6E6)
val VoclangGrayLight = Color(0xFFAAAAAA)
val VoclangGray = Color(0xFF646464)
val VoclangRed = Color(0xFFD94545)
val VoclangYellow = Color(0xFFFFF758)
val VoclangOrange = Color(0xFFFFA500)

val QuicksandFontFamily = FontFamily(
    Font(R.font.quicksand_regular, FontWeight.Normal),
    Font(R.font.quicksand_medium, FontWeight.Medium),
    Font(R.font.quicksand_semibold, FontWeight.SemiBold),
    Font(R.font.quicksand_bold, FontWeight.Bold),
    Font(R.font.quicksand_bold, FontWeight.ExtraBold),
)

private val DefaultTypography = Typography()
private val VoclangTypography = Typography(
    displayLarge = DefaultTypography.displayLarge.copy(fontFamily = QuicksandFontFamily),
    displayMedium = DefaultTypography.displayMedium.copy(fontFamily = QuicksandFontFamily),
    displaySmall = DefaultTypography.displaySmall.copy(fontFamily = QuicksandFontFamily),
    headlineLarge = DefaultTypography.headlineLarge.copy(fontFamily = QuicksandFontFamily),
    headlineMedium = DefaultTypography.headlineMedium.copy(fontFamily = QuicksandFontFamily),
    headlineSmall = DefaultTypography.headlineSmall.copy(fontFamily = QuicksandFontFamily),
    titleLarge = DefaultTypography.titleLarge.copy(fontFamily = QuicksandFontFamily),
    titleMedium = DefaultTypography.titleMedium.copy(fontFamily = QuicksandFontFamily),
    titleSmall = DefaultTypography.titleSmall.copy(fontFamily = QuicksandFontFamily),
    bodyLarge = DefaultTypography.bodyLarge.copy(fontFamily = QuicksandFontFamily),
    bodyMedium = DefaultTypography.bodyMedium.copy(fontFamily = QuicksandFontFamily),
    bodySmall = DefaultTypography.bodySmall.copy(fontFamily = QuicksandFontFamily),
    labelLarge = DefaultTypography.labelLarge.copy(fontFamily = QuicksandFontFamily),
    labelMedium = DefaultTypography.labelMedium.copy(fontFamily = QuicksandFontFamily),
    labelSmall = DefaultTypography.labelSmall.copy(fontFamily = QuicksandFontFamily),
)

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
        typography = VoclangTypography,
        content = content,
    )
}

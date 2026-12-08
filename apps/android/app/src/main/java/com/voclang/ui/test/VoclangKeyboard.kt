package com.voclang.ui.test

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Backspace
import androidx.compose.material.icons.filled.KeyboardCapslock
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.voclang.ui.common.VoclangLanguages
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGrayBg
import com.voclang.ui.theme.VoclangGreen
import com.voclang.ui.theme.VoclangWhite

private val LATIN_ROW_1 = listOf("q", "w", "e", "r", "t", "y", "u", "i", "o", "p")
private val LATIN_ROW_2 = listOf("a", "s", "d", "f", "g", "h", "j", "k", "l")
private val LATIN_ROW_3 = listOf("z", "x", "c", "v", "b", "n", "m")

private val CYRILLIC_ROW_1 = listOf("й", "ц", "у", "к", "е", "н", "г", "ш", "щ", "з", "х")
private val CYRILLIC_ROW_2 = listOf("ф", "ы", "в", "а", "п", "р", "о", "л", "д", "ж", "э")
private val CYRILLIC_ROW_3 = listOf("я", "ч", "с", "м", "и", "т", "ь", "б", "ю")

@Composable
fun VoclangKeyboard(
    languageCode: String,
    onChar: (String) -> Unit,
    onBackspace: () -> Unit,
    modifier: Modifier = Modifier,
) {
    var shifted by remember { mutableStateOf(false) }
    val isCyrillic = languageCode.equals("ru", ignoreCase = true)
    val row1 = if (isCyrillic) CYRILLIC_ROW_1 else LATIN_ROW_1
    val row2 = if (isCyrillic) CYRILLIC_ROW_2 else LATIN_ROW_2
    val row3 = if (isCyrillic) CYRILLIC_ROW_3 else LATIN_ROW_3
    val specialChars = VoclangLanguages.byCode(languageCode).specialChars

    Column(
        modifier = modifier
            .fillMaxWidth()
            .background(VoclangGrayBg)
            .padding(horizontal = 6.dp, vertical = 10.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        if (specialChars.isNotEmpty()) {
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                items(specialChars) { ch ->
                    val display = if (shifted && ch.length == 1 && ch[0].isLetter()) ch.uppercase() else ch
                    KeyCap(
                        label = display,
                        onClick = {
                            onChar(display)
                            shifted = false
                        },
                        modifier = Modifier.padding(horizontal = 2.dp),
                        accent = true,
                    )
                }
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            row1.forEach { key ->
                val display = if (shifted) key.uppercase() else key
                KeyCap(
                    label = display,
                    onClick = {
                        onChar(display)
                        shifted = false
                    },
                    modifier = Modifier.weight(1f),
                )
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = if (isCyrillic) 4.dp else 14.dp),
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            row2.forEach { key ->
                val display = if (shifted) key.uppercase() else key
                KeyCap(
                    label = display,
                    onClick = {
                        onChar(display)
                        shifted = false
                    },
                    modifier = Modifier.weight(1f),
                )
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .weight(1.4f)
                    .height(44.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(if (shifted) VoclangGreen else VoclangBlack)
                    .clickable { shifted = !shifted },
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    Icons.Default.KeyboardCapslock,
                    contentDescription = "Shift",
                    tint = if (shifted) VoclangBlack else VoclangWhite,
                )
            }

            row3.forEach { key ->
                val display = if (shifted) key.uppercase() else key
                KeyCap(
                    label = display,
                    onClick = {
                        onChar(display)
                        shifted = false
                    },
                    modifier = Modifier.weight(1f),
                )
            }

            Box(
                modifier = Modifier
                    .weight(1.4f)
                    .height(44.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(VoclangBlack)
                    .clickable(onClick = onBackspace),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    Icons.AutoMirrored.Filled.Backspace,
                    contentDescription = "Backspace",
                    tint = VoclangWhite,
                )
            }
        }

        Spacer(Modifier.height(2.dp))
    }
}

@Composable
private fun KeyCap(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    accent: Boolean = false,
) {
    Box(
        modifier = modifier
            .height(44.dp)
            .clip(RoundedCornerShape(8.dp))
            .background(VoclangBlack)
            .clickable(onClick = onClick)
            .padding(horizontal = if (label.length == 1) 4.dp else 8.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            text = label,
            color = if (accent) VoclangGreen else VoclangWhite,
            fontSize = 17.sp,
            fontWeight = FontWeight.SemiBold,
        )
    }
}

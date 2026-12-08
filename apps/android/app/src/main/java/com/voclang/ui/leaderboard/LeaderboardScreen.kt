package com.voclang.ui.leaderboard

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.FilterChip
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.voclang.data.remote.LeaderboardEntryDto
import com.voclang.data.repository.VoclangRepository
import com.voclang.ui.home.LockedFeatureBanner
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGrayBg
import com.voclang.ui.theme.VoclangGrayLight
import com.voclang.ui.theme.VoclangGreen
import com.voclang.ui.theme.VoclangWhite
import kotlinx.coroutines.launch

@Composable
fun LeaderboardScreen(
    repository: VoclangRepository,
    isOfflineMode: Boolean,
    onRequireLogin: () -> Unit,
) {
    if (isOfflineMode) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(VoclangBlack)
                .padding(20.dp),
            verticalArrangement = Arrangement.Center,
        ) {
            Text("Leaderboards", color = VoclangWhite, fontSize = 24.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(12.dp))
            LockedFeatureBanner(
                message = "Leaderboards require an internet connection and signed-in account.",
                onSignIn = onRequireLogin,
            )
        }
        return
    }

    val scope = rememberCoroutineScope()
    var tab by remember { mutableStateOf("General") }
    var category by remember { mutableStateOf("xp") }
    var entries by remember { mutableStateOf<List<LeaderboardEntryDto>>(emptyList()) }
    var hasMore by remember { mutableStateOf(false) }

    LaunchedEffect(category) {
        entries = runCatching { repository.getLeaderboard(0, category) }.getOrDefault(emptyList())
        hasMore = entries.size == 20
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(VoclangBlack)
            .padding(16.dp),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(14.dp))
                .background(VoclangGrayBg)
                .padding(4.dp),
        ) {
            listOf("General", "League").forEach { label ->
                val active = tab == label
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(10.dp))
                        .background(if (active) VoclangGreen else VoclangGrayBg)
                        .clickable { tab = label }
                        .padding(vertical = 8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(
                        label,
                        color = if (active) VoclangBlack else VoclangWhite,
                        fontWeight = FontWeight.Bold,
                    )
                }
            }
        }

        if (tab == "League") {
            Column(
                modifier = Modifier.fillMaxSize(),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text("League System", color = VoclangWhite, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(8.dp))
                Text("Under Construction...", color = VoclangGreen, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            }
            return
        }

        Spacer(Modifier.height(10.dp))
        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            val cats = listOf(
                "xp" to "Global XP",
                "streak" to "Streaks",
                "time" to "Time",
                "learned_words" to "Words",
                "achievements" to "Achievements",
            )
            items(cats) { (id, label) ->
                FilterChip(selected = category == id, onClick = { category = id }, label = { Text(label) })
            }
        }

        Spacer(Modifier.height(10.dp))
        LazyColumn(
            contentPadding = PaddingValues(vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            itemsIndexed(entries, key = { _, u -> u.id }) { idx, user ->
                val rankColor = when (idx) {
                    0 -> Color(0xFFFFD700)
                    1 -> Color(0xFFC0C0C0)
                    2 -> Color(0xFFCD7F32)
                    else -> VoclangGrayLight
                }
                val score = when (category) {
                    "streak" -> "${user.streak} days"
                    "time" -> "${user.totalTimeSeconds / 60}m"
                    "learned_words" -> "${user.learnedWords}"
                    "achievements" -> "0"
                    else -> "${user.xpPoints} XP"
                }

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(VoclangGrayBg)
                        .padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text("#${idx + 1}", color = rankColor, fontWeight = FontWeight.Bold, modifier = Modifier.width(42.dp))
                    Text(user.username, color = VoclangWhite, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                    Text(score, color = VoclangGreen, fontWeight = FontWeight.Bold)
                }
            }

            if (hasMore) {
                item {
                    OutlinedButton(
                        onClick = {
                            scope.launch {
                                val next = repository.getLeaderboard(entries.size, category)
                                entries = entries + next
                                hasMore = next.size == 20
                            }
                        },
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text("Load more", color = VoclangWhite)
                    }
                }
            }
        }
    }
}

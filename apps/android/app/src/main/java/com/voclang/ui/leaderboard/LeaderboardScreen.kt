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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.voclang.R
import com.voclang.data.remote.LeaderboardEntryDto
import com.voclang.data.repository.VoclangRepository
import com.voclang.ui.common.VoclangSecondaryButton
import com.voclang.ui.common.VoclangTabRow
import com.voclang.ui.home.LockedFeatureBanner
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGray
import com.voclang.ui.theme.VoclangGrayBg
import com.voclang.ui.theme.VoclangGrayLight
import com.voclang.ui.theme.VoclangGreen
import com.voclang.ui.theme.VoclangWhite
import kotlinx.coroutines.launch

private data class LbCategory(
    val id: String,
    val title: String,
    val desc: String,
    val iconRes: Int,
)

private val LB_CATEGORIES = listOf(
    LbCategory("streak", "Longest Streaks", "Users with the longest active streak.", R.drawable.ic_fire),
    LbCategory("time", "Time Masters", "Users with the most time spent learning.", R.drawable.ic_clock),
    LbCategory("xp", "Global Rankings", "Users with the most XP of all time.", R.drawable.ic_star),
    LbCategory("learned_words", "Vocabulary Masters", "Users with the most mastered words.", R.drawable.ic_learning),
    LbCategory("achievements", "Achievement Hunters", "Users with the most achievements.", R.drawable.ic_trophy),
)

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
    var catIdx by remember { mutableIntStateOf(2) }
    val currentCat = LB_CATEGORIES[catIdx]
    var entries by remember { mutableStateOf(repository.memLeaderboards[currentCat.id] ?: emptyList()) }
    var hasMore by remember { mutableStateOf(false) }

    LaunchedEffect(currentCat.id) {
        val cached = repository.memLeaderboards[currentCat.id]
        if (cached != null) entries = cached
        val fresh = runCatching { repository.getLeaderboard(0, currentCat.id) }.getOrDefault(cached ?: emptyList())
        entries = fresh
        repository.memLeaderboards[currentCat.id] = fresh
        hasMore = fresh.size == 20
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(VoclangBlack)
            .padding(16.dp),
    ) {
        VoclangTabRow(
            tabs = listOf("General", "League"),
            selectedTab = tab,
            onSelect = { tab = it },
        )

        if (tab == "League") {
            Column(
                modifier = Modifier.fillMaxSize(),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Icon(
                    painter = painterResource(R.drawable.ic_crown),
                    contentDescription = null,
                    tint = VoclangGreen,
                    modifier = Modifier.size(64.dp),
                )
                Spacer(Modifier.height(12.dp))
                Text("League System", color = VoclangWhite, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(6.dp))
                Text("Compete with others based on your weekly XP gain!", color = VoclangGrayLight, fontSize = 13.sp)
                Spacer(Modifier.height(20.dp))
                Text("Under Construction...", color = VoclangGreen, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            }
            return
        }

        Spacer(Modifier.height(10.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(onClick = { catIdx = (catIdx - 1 + LB_CATEGORIES.size) % LB_CATEGORIES.size }) {
                Icon(painterResource(R.drawable.ic_arrow_left), contentDescription = "Prev", tint = VoclangWhite, modifier = Modifier.size(18.dp))
            }
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(currentCat.title, color = VoclangWhite, fontSize = 18.sp, fontWeight = FontWeight.Bold)
                Text(currentCat.desc, color = VoclangGrayLight, fontSize = 12.sp)
            }
            IconButton(onClick = { catIdx = (catIdx + 1) % LB_CATEGORIES.size }) {
                Icon(painterResource(R.drawable.ic_arrow_right), contentDescription = "Next", tint = VoclangWhite, modifier = Modifier.size(18.dp))
            }
        }

        Spacer(Modifier.height(8.dp))
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(20.dp, Alignment.CenterHorizontally),
        ) {
            LB_CATEGORIES.forEachIndexed { idx, cat ->
                val active = idx == catIdx
                Icon(
                    painter = painterResource(cat.iconRes),
                    contentDescription = cat.title,
                    tint = if (active) VoclangGreen else VoclangGray,
                    modifier = Modifier
                        .size(20.dp)
                        .clickable { catIdx = idx },
                )
            }
        }

        Spacer(Modifier.height(12.dp))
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
                val score = when (currentCat.id) {
                    "streak" -> "${user.streak} ${if (user.streak == 1) "day" else "days"}"
                    "time" -> "${user.totalTimeSeconds / 60}m"
                    "learned_words" -> "${user.learnedWords}"
                    "achievements" -> "0"
                    else -> "${user.xpPoints} XP"
                }

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(VoclangGrayBg)
                        .padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text("#${idx + 1}", color = rankColor, fontWeight = FontWeight.Bold, modifier = Modifier.width(38.dp))
                    Icon(
                        painter = painterResource(R.drawable.ic_profile),
                        contentDescription = null,
                        tint = VoclangGray,
                        modifier = Modifier.size(22.dp),
                    )
                    Spacer(Modifier.width(10.dp))
                    Text(user.username, color = VoclangWhite, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                    Text(score, color = VoclangGreen, fontWeight = FontWeight.Bold)
                }
            }

            if (hasMore) {
                item {
                    VoclangSecondaryButton(
                        text = "Load more",
                        onClick = {
                            scope.launch {
                                val next = repository.getLeaderboard(entries.size, currentCat.id)
                                entries = entries + next
                                hasMore = next.size == 20
                            }
                        },
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
            }
        }
    }
}

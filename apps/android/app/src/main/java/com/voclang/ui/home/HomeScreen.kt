package com.voclang.ui.home

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.graphics.Color
import com.voclang.R
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.voclang.data.remote.RecentTestDto
import com.voclang.data.remote.SafeUserDto
import com.voclang.data.remote.WordListDto
import com.voclang.data.repository.MasteryState
import com.voclang.data.repository.VoclangRepository
import com.voclang.ui.common.VoclangLanguages
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGray
import com.voclang.ui.theme.VoclangGrayBg
import com.voclang.ui.theme.VoclangGrayLight
import com.voclang.ui.theme.VoclangGreen
import com.voclang.ui.theme.VoclangWhite

@Composable
fun HomeScreen(
    repository: VoclangRepository,
    user: SafeUserDto?,
    isOfflineMode: Boolean,
    onOpenSearch: () -> Unit,
    onOpenTest: (testType: String, listId: Int) -> Unit,
    onEditList: (listId: Int) -> Unit,
    onRequireLogin: () -> Unit,
) {
    var publicTests by remember { mutableStateOf(repository.memPublicTests) }
    var recentTests by remember { mutableStateOf(repository.memRecentTests) }
    var userLists by remember { mutableStateOf(repository.memUserLists) }
    var mastery by remember { mutableStateOf(repository.memMastery) }
    var loading by remember { mutableStateOf(repository.memPublicTests.isEmpty()) }

    LaunchedEffect(user?.id, isOfflineMode) {
        if (publicTests.isEmpty()) loading = true
        val pub = runCatching { repository.getPublicTests(limit = 5) }.getOrDefault(publicTests)
        val usr = runCatching { repository.getUserLists() }.getOrDefault(userLists)
        val rec = if (!isOfflineMode && user != null) repository.getHistory() else emptyList()
        val mst = repository.getMastery()

        publicTests = pub
        userLists = usr
        recentTests = rec
        mastery = mst
        repository.memPublicTests = pub
        repository.memUserLists = usr
        repository.memRecentTests = rec
        repository.memMastery = mst
        loading = false
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(VoclangBlack),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = if (user != null) "Welcome, ${user.nickname}" else "Voclang (Offline Mode)",
                    color = VoclangWhite,
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold,
                )
                if (user != null) {
                    val streak = user.streak
                    Text(
                        text = "$streak ${if (streak == 1) "day" else "days"} · ${user.xpPoints} XP",
                        color = VoclangGreen,
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                    )
                } else {
                    TextButton(onClick = onRequireLogin) {
                        Text("Sign in", color = VoclangGreen, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(VoclangGrayBg)
                    .clickable { onOpenSearch() }
                    .padding(horizontal = 16.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(painterResource(R.drawable.ic_search), contentDescription = "Search", tint = VoclangGreen, modifier = Modifier.size(24.dp))
                Spacer(Modifier.width(12.dp))
                Column {
                    Text("Ready to use tests", color = VoclangWhite, fontWeight = FontWeight.Bold)
                    Text("Tap to search & filter", color = VoclangGrayLight, fontSize = 12.sp)
                }
            }
        }

        if (loading) {
            item { Text("Loading tests...", color = VoclangGrayLight) }
        } else if (publicTests.isEmpty()) {
            item {
                Text(
                    "No cached ready-to-use tests available offline yet.",
                    color = VoclangGrayLight,
                    fontSize = 14.sp,
                )
            }
        } else {
            items(publicTests, key = { "pub-${it.id}" }) { test ->
                val lang = VoclangLanguages.displayLanguage(test.langFrom, test.langTo)
                val stars = mastery.tests["builtin:${test.id}"] ?: 0
                MobileTestCard(
                    title = "${lang.name} ${test.level} - ${test.wordType}",
                    subtitle = test.listName,
                    flagRes = lang.flagRes,
                    stars = stars,
                    onClick = { onOpenTest("builtin", test.id) },
                )
            }
        }

        item {
            Spacer(Modifier.height(4.dp))
            Text("Recently used", color = VoclangWhite, fontSize = 18.sp, fontWeight = FontWeight.Bold)
        }

        if (isOfflineMode || user == null) {
            item {
                LockedFeatureBanner(
                    message = "Sign in to sync and view your recent test history.",
                    onSignIn = onRequireLogin,
                )
            }
        } else if (recentTests.isEmpty()) {
            item { Text("No recent activity.", color = VoclangGrayLight, fontSize = 14.sp) }
        } else {
            items(recentTests.take(5), key = { "rec-${it.testType}-${it.testReferenceId}" }) { item ->
                val lang = VoclangLanguages.displayLanguage(item.langFrom, item.langTo)
                val stars = mastery.tests["${item.testType}:${item.testReferenceId}"] ?: 0
                MobileTestCard(
                    title = if (item.testType == "custom") "${lang.name} - custom" else "${lang.name} ${item.level ?: "mixed"} - ${item.wordType ?: "mixed"}",
                    subtitle = item.testName,
                    flagRes = lang.flagRes,
                    stars = stars,
                    onClick = { onOpenTest(item.testType, item.testReferenceId) },
                )
            }
        }

        item {
            Spacer(Modifier.height(4.dp))
            Text("Your tests", color = VoclangWhite, fontSize = 18.sp, fontWeight = FontWeight.Bold)
        }

        if (userLists.isEmpty()) {
            item {
                Text(
                    "Tap + in the bottom bar to create a list or scan words from a book.",
                    color = VoclangGrayLight,
                    fontSize = 14.sp,
                )
            }
        } else {
            items(userLists, key = { "usr-${it.id}" }) { list ->
                val lang = VoclangLanguages.displayLanguage(list.langFrom, list.langTo)
                val stars = mastery.tests["custom:${list.id}"] ?: 0
                MobileTestCard(
                    title = "${lang.name} - custom",
                    subtitle = list.listName,
                    flagRes = lang.flagRes,
                    stars = stars,
                    onClick = {
                        if (list.status == "editing") onEditList(list.id)
                        else onOpenTest("custom", list.id)
                    },
                    onEdit = { onEditList(list.id) },
                )
            }
        }
    }
}

@Composable
fun MobileTestCard(
    title: String,
    subtitle: String,
    flagRes: Int,
    stars: Int,
    onClick: () -> Unit,
    onEdit: (() -> Unit)? = null,
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(VoclangGrayBg)
            .clickable(onClick = onClick)
            .padding(14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Image(
                painter = painterResource(flagRes),
                contentDescription = null,
                modifier = Modifier
                    .size(width = 36.dp, height = 24.dp)
                    .clip(RoundedCornerShape(4.dp)),
            )
            Spacer(Modifier.height(4.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                for (i in 1..3) {
                    Icon(
                        painterResource(R.drawable.ic_star),
                        contentDescription = null,
                        tint = if (i <= stars) Color.Unspecified else VoclangGray,
                        modifier = Modifier.size(12.dp),
                    )
                }
            }
        }
        Spacer(Modifier.width(12.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(title, color = VoclangWhite, fontWeight = FontWeight.Bold, fontSize = 14.sp)
            Text(subtitle, color = VoclangGrayLight, fontSize = 13.sp)
        }
        if (onEdit != null) {
            IconButton(onClick = onEdit) {
                Icon(painterResource(R.drawable.ic_edit), contentDescription = "Edit", tint = VoclangGrayLight, modifier = Modifier.size(20.dp))
            }
        }
        Icon(
            painterResource(R.drawable.ic_play_green),
            contentDescription = "Start",
            tint = Color.Unspecified,
            modifier = Modifier.size(28.dp),
        )
    }
}

@Composable
fun LockedFeatureBanner(message: String, onSignIn: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(14.dp))
            .background(VoclangGrayBg)
            .padding(14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(painterResource(R.drawable.ic_information), contentDescription = null, tint = VoclangGrayLight, modifier = Modifier.size(20.dp))
        Spacer(Modifier.width(10.dp))
        Text(message, color = VoclangGrayLight, fontSize = 13.sp, modifier = Modifier.weight(1f))
        TextButton(onClick = onSignIn) {
            Text("Log in", color = VoclangGreen, fontWeight = FontWeight.Bold)
        }
    }
}

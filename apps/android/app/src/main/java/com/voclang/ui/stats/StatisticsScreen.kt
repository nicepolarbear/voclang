package com.voclang.ui.stats

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.voclang.R
import com.voclang.data.remote.DailyStatDto
import com.voclang.data.remote.HourlyStatDto
import com.voclang.data.remote.SafeUserDto
import com.voclang.data.repository.VoclangRepository
import com.voclang.ui.common.VoclangStatPeriodDropdown
import com.voclang.ui.home.LockedFeatureBanner
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGray
import com.voclang.ui.theme.VoclangGrayBg
import com.voclang.ui.theme.VoclangGrayLight
import com.voclang.ui.theme.VoclangGreen
import com.voclang.ui.theme.VoclangWhite
import kotlinx.coroutines.launch
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.temporal.TemporalAdjusters

@Composable
fun StatisticsScreen(
    repository: VoclangRepository,
    user: SafeUserDto?,
    isOfflineMode: Boolean,
    onRequireLogin: () -> Unit,
) {
    if (isOfflineMode || user == null) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(VoclangBlack)
                .padding(20.dp),
            verticalArrangement = Arrangement.Center,
        ) {
            Text("Statistics", color = VoclangWhite, fontSize = 24.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(12.dp))
            LockedFeatureBanner(
                message = "Sign in to view your synced learning statistics and streak calendar.",
                onSignIn = onRequireLogin,
            )
        }
        return
    }

    val scope = rememberCoroutineScope()
    var period by remember { mutableStateOf("30d") }
    var daily30 by remember { mutableStateOf(repository.memDaily30) }
    var periodDaily by remember { mutableStateOf(repository.memDaily30) }
    var hourly by remember { mutableStateOf<List<HourlyStatDto>>(emptyList()) }
    var selectedTooltip by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(period) {
        selectedTooltip = null
        val fresh30 = runCatching { repository.getDailyStats(30) }.getOrDefault(daily30)
        daily30 = fresh30
        repository.memDaily30 = fresh30
        if (period == "24h") {
            hourly = runCatching { repository.getHourlyStats() }.getOrDefault(emptyList())
        } else {
            val days = when (period) {
                "3m" -> 90
                "1y" -> 365
                else -> 30
            }
            periodDaily = if (period == "30d") fresh30 else runCatching { repository.getDailyStats(days) }.getOrDefault(emptyList())
        }
    }

    val pagerState = rememberPagerState(pageCount = { 3 })
    val titles = listOf("XP Gained", "Time Spent", "Words Mastered")
    val chartIcons = listOf(R.drawable.ic_stats, R.drawable.ic_clock, R.drawable.ic_learning)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(VoclangBlack)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.Top,
        ) {
            Text(
                text = "Your statistics\nfrom last:",
                color = VoclangWhite,
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
            )
            VoclangStatPeriodDropdown(
                selectedPeriod = period,
                onSelect = { period = it },
            )
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(VoclangGrayBg)
                .padding(16.dp),
        ) {
            Text("Activity Streak", color = VoclangWhite, fontWeight = FontWeight.Bold, fontSize = 18.sp)
            Spacer(Modifier.height(12.dp))
            StreakCalendarGrid(daily30)
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(20.dp))
                .background(VoclangGrayBg)
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(
                    onClick = {
                        scope.launch { pagerState.animateScrollToPage((pagerState.currentPage + 2) % 3) }
                    },
                ) {
                    Icon(painterResource(R.drawable.ic_arrow_left), contentDescription = "Previous", tint = VoclangWhite, modifier = Modifier.size(18.dp))
                }
                Text(titles[pagerState.currentPage], color = VoclangWhite, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                IconButton(
                    onClick = {
                        scope.launch { pagerState.animateScrollToPage((pagerState.currentPage + 1) % 3) }
                    },
                ) {
                    Icon(painterResource(R.drawable.ic_arrow_right), contentDescription = "Next", tint = VoclangWhite, modifier = Modifier.size(18.dp))
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(18.dp)) {
                chartIcons.forEachIndexed { idx, iconRes ->
                    val active = pagerState.currentPage == idx
                    Icon(
                        painter = painterResource(iconRes),
                        contentDescription = titles[idx],
                        tint = if (active) VoclangGreen else VoclangGray,
                        modifier = Modifier
                            .size(20.dp)
                            .clickable { scope.launch { pagerState.animateScrollToPage(idx) } },
                    )
                }
            }

            Spacer(Modifier.height(8.dp))
            if (selectedTooltip != null) {
                Text(selectedTooltip!!, color = VoclangGreen, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            } else {
                Text("Tap a bar to inspect", color = VoclangGrayLight, fontSize = 12.sp)
            }
            Spacer(Modifier.height(12.dp))

            HorizontalPager(state = pagerState, modifier = Modifier.fillMaxWidth()) { page ->
                val bars: List<Pair<String, Int>> = if (period == "24h") {
                    val map = hourly.associateBy { it.hour }
                    (0..23).map { h ->
                        val row = map[h]
                        val v = when (page) {
                            0 -> row?.xp ?: 0
                            1 -> row?.timeSpent ?: 0
                            else -> 0
                        }
                        "${h}h" to v
                    }
                } else {
                    val daysCount = when (period) {
                        "3m" -> 90
                        "1y" -> 365
                        else -> 30
                    }
                    val map = periodDaily.associateBy { it.date }
                    val today = LocalDate.now()
                    val allDays = (daysCount - 1 downTo 0).map { offset ->
                        val d = today.minusDays(offset.toLong()).toString()
                        val row = map[d]
                        val v = when (page) {
                            0 -> row?.xp ?: 0
                            1 -> row?.timeSpent ?: 0
                            else -> row?.words ?: 0
                        }
                        d to v
                    }
                    if (period == "30d") {
                        allDays
                    } else {
                        val step = if (period == "3m") 3 else 7
                        allDays.chunked(step).map { chunk ->
                            chunk.first().first to chunk.sumOf { it.second }
                        }
                    }
                }

                val maxVal = (bars.maxOfOrNull { it.second } ?: 0).coerceAtLeast(1)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(140.dp),
                    horizontalArrangement = Arrangement.spacedBy(2.dp),
                    verticalAlignment = Alignment.Bottom,
                ) {
                    bars.forEach { (label, value) ->
                        val fraction = if (value == 0) 0.03f else (value.toFloat() / maxVal).coerceIn(0.05f, 1f)
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .height((130 * fraction).dp)
                                .clip(RoundedCornerShape(4.dp))
                                .background(if (value > 0) VoclangGreen else VoclangGray)
                                .clickable { selectedTooltip = "$label: $value" },
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun StreakCalendarGrid(daily30: List<DailyStatDto>) {
    val map = daily30.associateBy { it.date }
    val today = LocalDate.now()
    val monday = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
    val start = monday.minusWeeks(3)
    val dayHeaders = listOf("M", "T", "W", "T", "F", "S", "S")

    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceAround) {
            dayHeaders.forEach { d ->
                Text(d, color = VoclangGrayLight, fontSize = 12.sp, fontWeight = FontWeight.Bold)
            }
        }
        for (week in 0..3) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceAround) {
                for (day in 0..6) {
                    val date = start.plusDays((week * 7 + day).toLong())
                    val row = map[date.toString()]
                    val active = row != null && (row.timeSpent > 0 || row.xp > 0 || row.words > 0)
                    val isFuture = date.isAfter(today)
                    Box(
                        modifier = Modifier
                            .size(30.dp)
                            .clip(CircleShape)
                            .background(
                                when {
                                    isFuture -> VoclangBlack.copy(alpha = 0.35f)
                                    active -> VoclangGreen
                                    else -> VoclangBlack
                                },
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (!isFuture) {
                            Text(
                                date.dayOfMonth.toString(),
                                color = if (active) VoclangBlack else VoclangGrayLight,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                            )
                        }
                    }
                }
            }
        }
    }
}

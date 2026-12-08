package com.voclang.ui.test

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.ui.res.painterResource
import com.voclang.R
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGray
import com.voclang.ui.theme.VoclangGrayBg
import com.voclang.ui.theme.VoclangGrayLight
import com.voclang.ui.theme.VoclangGreen
import com.voclang.ui.theme.VoclangOrange
import com.voclang.ui.theme.VoclangRed
import com.voclang.ui.theme.VoclangWhite
import com.voclang.ui.theme.VoclangYellow

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun TestFlowScreen(
    viewModel: TestViewModel,
    testType: String,
    listId: Int,
    onExitHome: () -> Unit,
) {
    val state by viewModel.state.collectAsState()
    val lifecycleOwner = LocalLifecycleOwner.current

    LaunchedEffect(testType, listId) {
        viewModel.loadTest(testType, listId)
    }

    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_STOP) {
                viewModel.onAppBackgrounded()
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    when {
        state.loading -> {
            Box(Modifier.fillMaxSize().background(VoclangBlack), contentAlignment = Alignment.Center) {
                Text("Loading test...", color = VoclangWhite)
            }
        }
        state.error != null || state.allWords.isEmpty() -> {
            Column(
                modifier = Modifier.fillMaxSize().background(VoclangBlack).padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(state.error ?: "This test has no words.", color = VoclangWhite, fontSize = 18.sp)
                Spacer(Modifier.height(16.dp))
                Button(
                    onClick = onExitHome,
                    colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                ) {
                    Text("Back Home", fontWeight = FontWeight.Bold)
                }
            }
        }
        state.phase == TestPhase.SELECT -> {
            Column(Modifier.fillMaxSize().background(VoclangBlack).padding(16.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    IconButton(onClick = onExitHome) {
                        Icon(painterResource(R.drawable.ic_arrow_left), contentDescription = "Back", tint = VoclangWhite, modifier = Modifier.size(22.dp))
                    }
                    Text(
                        "Selected: ${state.selectedIds.size}/${state.allWords.size}",
                        color = VoclangWhite,
                        fontWeight = FontWeight.Bold,
                        fontSize = 18.sp,
                    )
                    OutlinedButton(onClick = { viewModel.toggleSelectAll() }) {
                        val allSelected = state.selectedIds.size == state.allWords.size
                        Text(if (allSelected) "Deselect" else "Select All", color = VoclangGreen)
                    }
                }

                Spacer(Modifier.height(10.dp))
                LazyColumn(
                    modifier = Modifier.weight(1f),
                    contentPadding = PaddingValues(vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    items(state.allWords, key = { it.id }) { word ->
                        val checked = state.selectedIds.contains(word.id)
                        val streak = state.wordMastery[word.word2] ?: 0
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(VoclangGrayBg)
                                .clickable { viewModel.toggleWord(word.id) }
                                .padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Text(word.word2, color = VoclangWhite, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                                    Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                                        for (i in 1..3) {
                                            Icon(
                                                painterResource(R.drawable.ic_star),
                                                contentDescription = null,
                                                tint = if (i <= streak) Color.Unspecified else VoclangGray,
                                                modifier = Modifier.size(14.dp),
                                            )
                                        }
                                    }
                                }
                                Text(word.word1, color = VoclangGrayLight, fontSize = 13.sp)
                            }
                            Switch(
                                checked = checked,
                                onCheckedChange = { viewModel.toggleWord(word.id) },
                                colors = SwitchDefaults.colors(checkedThumbColor = VoclangBlack, checkedTrackColor = VoclangGreen),
                            )
                        }
                    }
                }

                Button(
                    onClick = { viewModel.startSelectedWords() },
                    enabled = state.selectedIds.isNotEmpty(),
                    colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                    modifier = Modifier.fillMaxWidth().height(50.dp),
                    shape = RoundedCornerShape(25.dp),
                ) {
                    Text("Start Test", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                }
            }
        }
        state.phase == TestPhase.RUNNING -> {
            val currentWord = state.remaining.getOrNull(state.currentIndex)
            if (currentWord != null) {
                Box(Modifier.fillMaxSize().background(VoclangBlack)) {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .then(if (state.isAfk) Modifier.blur(10.dp) else Modifier),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth().padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            IconButton(onClick = onExitHome) {
                                Icon(painterResource(R.drawable.ic_exit), contentDescription = "Exit", tint = VoclangGrayLight, modifier = Modifier.size(22.dp))
                            }
                            Text(
                                "${state.solvedWords.size + 1}/${state.solvedWords.size + state.remaining.size}",
                                color = VoclangGrayLight,
                                fontWeight = FontWeight.Bold,
                            )
                        }

                        Column(
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxWidth()
                                .padding(horizontal = 20.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center,
                        ) {
                            Text(
                                "What is the ${state.targetLangName} word for:",
                                color = VoclangGrayLight,
                                fontSize = 16.sp,
                                textAlign = TextAlign.Center,
                            )
                            Spacer(Modifier.height(6.dp))
                            Text(
                                currentWord.word1,
                                color = VoclangGreen,
                                fontSize = 26.sp,
                                fontWeight = FontWeight.Bold,
                                textAlign = TextAlign.Center,
                            )

                            Spacer(Modifier.height(28.dp))

                            FlowRow(
                                horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
                                verticalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                currentWord.word2.forEachIndexed { idx, ch ->
                                    val isSpace = ch == ' '
                                    val isActive = !isSpace && idx == state.cursorIndex
                                    Column(
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        modifier = Modifier.width(if (isSpace) 14.dp else 22.dp),
                                    ) {
                                        Text(
                                            text = if (isSpace) "" else state.answerChars.getOrElse(idx) { "" },
                                            color = VoclangWhite,
                                            fontSize = 20.sp,
                                            fontWeight = FontWeight.Bold,
                                        )
                                        Spacer(Modifier.height(4.dp))
                                        Box(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .height(3.dp)
                                                .background(
                                                    when {
                                                        isSpace -> VoclangBlack
                                                        isActive -> VoclangGreen
                                                        else -> VoclangGray
                                                    },
                                                ),
                                        )
                                    }
                                }
                            }

                            Spacer(Modifier.height(22.dp))
                            if (state.wrongCount < 3) {
                                Button(
                                    onClick = { viewModel.onIdk() },
                                    colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                                    shape = RoundedCornerShape(20.dp),
                                ) {
                                    Text("idk", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                }
                            }
                            if (state.revealedAnswer != null) {
                                Spacer(Modifier.height(10.dp))
                                Text(
                                    "correct answer is: ${state.revealedAnswer}",
                                    color = VoclangRed,
                                    fontWeight = FontWeight.SemiBold,
                                )
                            }
                        }

                        VoclangKeyboard(
                            languageCode = state.targetLangCode,
                            onChar = { viewModel.onCharInput(it) },
                            onBackspace = { viewModel.onBackspace() },
                        )
                    }

                    if (state.isAfk) {
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(VoclangBlack.copy(alpha = 0.75f)),
                            contentAlignment = Alignment.Center,
                        ) {
                            Column(
                                modifier = Modifier
                                    .padding(24.dp)
                                    .clip(RoundedCornerShape(20.dp))
                                    .background(VoclangGrayBg)
                                    .padding(24.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                            ) {
                                Text("Are you still there?", color = VoclangWhite, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                                Spacer(Modifier.height(8.dp))
                                Text("You were AFK for more than one minute.", color = VoclangGrayLight)
                                Spacer(Modifier.height(16.dp))
                                Button(
                                    onClick = { viewModel.resumeFromAfk() },
                                    colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                                    shape = RoundedCornerShape(20.dp),
                                ) {
                                    Text("I'm back!", fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }
            }
        }
        state.phase == TestPhase.END -> {
            Column(
                modifier = Modifier.fillMaxSize().background(VoclangBlack).padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center,
            ) {
                Text("You have completed the test!", color = VoclangWhite, fontSize = 26.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                Spacer(Modifier.height(10.dp))
                Text(
                    "You got: ${state.score}/${state.solvedWords.size * 10} xp!",
                    color = VoclangGreen,
                    fontSize = 19.sp,
                    fontWeight = FontWeight.Bold,
                )
                Spacer(Modifier.height(28.dp))
                Button(
                    onClick = { viewModel.setPhase(TestPhase.RESTART) },
                    colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                    shape = RoundedCornerShape(20.dp),
                    modifier = Modifier.fillMaxWidth().height(50.dp),
                ) {
                    Icon(painterResource(R.drawable.ic_restart), contentDescription = null, tint = VoclangBlack, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("start again", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                }
                Spacer(Modifier.height(12.dp))
                Button(
                    onClick = { viewModel.setPhase(TestPhase.REVIEW) },
                    colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                    shape = RoundedCornerShape(20.dp),
                    modifier = Modifier.fillMaxWidth().height(50.dp),
                ) {
                    Icon(painterResource(R.drawable.ic_search), contentDescription = null, tint = VoclangBlack, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("review", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                }
                Spacer(Modifier.height(12.dp))
                Button(
                    onClick = onExitHome,
                    colors = ButtonDefaults.buttonColors(containerColor = VoclangGrayBg, contentColor = VoclangWhite),
                    shape = RoundedCornerShape(20.dp),
                    modifier = Modifier.fillMaxWidth().height(50.dp),
                ) {
                    Icon(painterResource(R.drawable.ic_exit), contentDescription = null, tint = VoclangWhite, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("exit", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                }
            }
        }
        state.phase == TestPhase.REVIEW -> {
            Column(Modifier.fillMaxSize().background(VoclangBlack).padding(16.dp)) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(20.dp))
                        .background(VoclangGrayBg)
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text("Review your answers", color = VoclangWhite, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                    Button(
                        onClick = { viewModel.setPhase(TestPhase.END) },
                        colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                        shape = RoundedCornerShape(20.dp),
                    ) {
                        Icon(painterResource(R.drawable.ic_exit), contentDescription = null, tint = VoclangBlack, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("exit", fontWeight = FontWeight.Bold)
                    }
                }
                Spacer(Modifier.height(12.dp))
                LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(state.solvedWords, key = { it.id }) { word ->
                        val (tierColor, tierIcon) = when {
                            state.firstAttempt.any { it.id == word.id } -> VoclangGreen to R.drawable.ic_star
                            state.secondAttempt.any { it.id == word.id } -> VoclangYellow to R.drawable.ic_question_mark
                            state.thirdAttempt.any { it.id == word.id } -> VoclangOrange to R.drawable.ic_question_exclamation_mark
                            else -> VoclangRed to R.drawable.ic_x_mark_color
                        }
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(20.dp))
                                .background(tierColor)
                                .padding(horizontal = 18.dp, vertical = 14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text(word.word2, color = VoclangGrayBg, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp)
                                Text(word.word1, color = VoclangGrayBg, fontSize = 14.sp)
                            }
                            Icon(painterResource(tierIcon), contentDescription = null, tint = Color.Unspecified, modifier = Modifier.size(26.dp))
                        }
                    }
                }
            }
        }
        state.phase == TestPhase.RESTART -> {
            val hasMisspelled = state.secondAttempt.isNotEmpty() || state.thirdAttempt.isNotEmpty()
            val hasWrong = state.fourthAttempt.isNotEmpty()
            Column(
                modifier = Modifier.fillMaxSize().background(VoclangBlack).padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center,
            ) {
                Text("Which words would you like to repeat?", color = VoclangWhite, fontSize = 20.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                Spacer(Modifier.height(24.dp))
                Button(
                    onClick = { viewModel.restartWithOption(RestartOption.ALL) },
                    colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                    modifier = Modifier.fillMaxWidth().height(48.dp),
                ) {
                    Text("All words", fontWeight = FontWeight.Bold)
                }
                if (hasMisspelled) {
                    Spacer(Modifier.height(10.dp))
                    OutlinedButton(
                        onClick = { viewModel.restartWithOption(RestartOption.MISSPELLED) },
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                    ) {
                        Text("Misspelled words", color = VoclangWhite)
                    }
                }
                if (hasWrong) {
                    Spacer(Modifier.height(10.dp))
                    OutlinedButton(
                        onClick = { viewModel.restartWithOption(RestartOption.WRONG) },
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                    ) {
                        Text("Wrong words", color = VoclangRed)
                    }
                }
            }
        }
    }
}

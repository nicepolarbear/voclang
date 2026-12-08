package com.voclang.ui.profile

import androidx.compose.foundation.Canvas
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.voclang.R
import com.voclang.data.remote.SafeUserDto
import com.voclang.data.repository.VoclangRepository
import com.voclang.ui.common.VoclangInputField
import com.voclang.ui.common.VoclangLanguages
import com.voclang.ui.common.VoclangPrimaryButton
import com.voclang.ui.common.VoclangSecondaryButton
import com.voclang.ui.home.LockedFeatureBanner
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGray
import com.voclang.ui.theme.VoclangGrayBg
import com.voclang.ui.theme.VoclangGrayLight
import com.voclang.ui.theme.VoclangGreen
import com.voclang.ui.theme.VoclangRed
import com.voclang.ui.theme.VoclangWhite
import kotlinx.coroutines.launch

@Composable
fun ProfileScreen(
    repository: VoclangRepository,
    user: SafeUserDto?,
    isOfflineMode: Boolean,
    onLoggedOut: () -> Unit,
    onRequireLogin: () -> Unit,
) {
    val scope = rememberCoroutineScope()

    if (isOfflineMode || user == null) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(VoclangBlack)
                .padding(20.dp),
            verticalArrangement = Arrangement.Center,
        ) {
            Text("Profile & Settings", color = VoclangWhite, fontSize = 24.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(12.dp))
            LockedFeatureBanner(
                message = "Sign in to manage your profile, level progress, and account settings.",
                onSignIn = onRequireLogin,
            )
        }
        return
    }

    var editing by remember { mutableStateOf(false) }
    var editNick by remember(user.nickname) { mutableStateOf(user.nickname) }
    var editEmail by remember(user.email) { mutableStateOf(user.email) }
    var editPass by remember { mutableStateOf("") }
    var langExpanded by remember { mutableStateOf(false) }
    var showDeleteDialog by remember { mutableStateOf(false) }
    var showInfoDialog by remember { mutableStateOf(false) }
    var statusMsg by remember { mutableStateOf<String?>(null) }

    val level = (user.xpPoints / 1000) + 1
    val levelXp = user.xpPoints % 1000
    val progressSweep = (levelXp / 1000f) * 360f

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(VoclangBlack)
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(
            modifier = Modifier.size(110.dp),
            contentAlignment = Alignment.Center,
        ) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                val stroke = 8.dp.toPx()
                drawArc(
                    color = VoclangGrayBg,
                    startAngle = -90f,
                    sweepAngle = 360f,
                    useCenter = false,
                    style = Stroke(width = stroke, cap = StrokeCap.Round),
                )
                drawArc(
                    color = VoclangGreen,
                    startAngle = -90f,
                    sweepAngle = progressSweep,
                    useCenter = false,
                    style = Stroke(width = stroke, cap = StrokeCap.Round),
                )
            }
            Icon(
                painter = painterResource(R.drawable.ic_profile),
                contentDescription = null,
                tint = VoclangWhite,
                modifier = Modifier.size(44.dp),
            )
        }

        Spacer(Modifier.height(10.dp))
        Text(user.nickname, color = VoclangWhite, fontSize = 24.sp, fontWeight = FontWeight.Bold)
        Text("Level $level · $levelXp / 1000 XP", color = VoclangGreen, fontSize = 14.sp, fontWeight = FontWeight.Bold)
        Text(user.email, color = VoclangGrayLight, fontSize = 13.sp)

        Spacer(Modifier.height(16.dp))
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            StatMiniCard("Streak", "${user.streak}d", Modifier.weight(1f))
            StatMiniCard("Words", "${user.learnedWords}", Modifier.weight(1f))
            StatMiniCard("Time", "${user.totalTimeSeconds / 60}m", Modifier.weight(1f))
        }

        Spacer(Modifier.height(16.dp))

        Box(modifier = Modifier.fillMaxWidth()) {
            VoclangSecondaryButton(
                text = "Native Language: ${VoclangLanguages.byCode(user.userLanguage).name}",
                iconRes = R.drawable.ic_settings,
                onClick = { langExpanded = true },
                modifier = Modifier.fillMaxWidth(),
            )
            DropdownMenu(expanded = langExpanded, onDismissRequest = { langExpanded = false }) {
                VoclangLanguages.all.values.forEach { lang ->
                    DropdownMenuItem(
                        text = { Text(lang.name) },
                        onClick = {
                            langExpanded = false
                            scope.launch {
                                runCatching { repository.updateLanguage(lang.code) }
                                    .onSuccess { statusMsg = "Language updated to ${lang.name}" }
                            }
                        },
                    )
                }
            }
        }

        if (statusMsg != null) {
            Spacer(Modifier.height(8.dp))
            Text(statusMsg!!, color = VoclangGreen, fontSize = 13.sp)
        }

        Spacer(Modifier.height(12.dp))
        VoclangSecondaryButton(
            text = if (editing) "Close Edit Profile" else "Edit Profile",
            iconRes = R.drawable.ic_edit,
            onClick = { editing = !editing },
            modifier = Modifier.fillMaxWidth(),
        )

        if (editing) {
            Spacer(Modifier.height(12.dp))
            VoclangInputField(
                value = editNick,
                onValueChange = { editNick = it },
                placeholder = "Nickname",
            )
            Spacer(Modifier.height(8.dp))
            VoclangInputField(
                value = editEmail,
                onValueChange = { editEmail = it },
                placeholder = "Email",
            )
            Spacer(Modifier.height(8.dp))
            VoclangInputField(
                value = editPass,
                onValueChange = { editPass = it },
                placeholder = "New Password (optional)",
                isPassword = true,
            )
            Spacer(Modifier.height(14.dp))
            VoclangPrimaryButton(
                text = "Save Changes",
                onClick = {
                    scope.launch {
                        runCatching {
                            repository.updateProfile(
                                editNick.trim(),
                                editEmail.trim(),
                                editPass.trim().ifEmpty { null },
                            )
                        }.onSuccess {
                            editing = false
                            editPass = ""
                            statusMsg = "Profile updated"
                        }.onFailure {
                            statusMsg = "Update failed"
                        }
                    }
                },
                modifier = Modifier.fillMaxWidth(),
            )
        }

        Spacer(Modifier.height(12.dp))
        VoclangSecondaryButton(
            text = "About Voclang",
            iconRes = R.drawable.ic_information,
            textColor = VoclangGrayLight,
            onClick = { showInfoDialog = true },
            modifier = Modifier.fillMaxWidth(),
        )

        Spacer(Modifier.height(12.dp))
        VoclangSecondaryButton(
            text = "Log Out",
            iconRes = R.drawable.ic_exit,
            onClick = {
                scope.launch {
                    repository.logout()
                    onLoggedOut()
                }
            },
            modifier = Modifier.fillMaxWidth(),
        )

        Spacer(Modifier.height(8.dp))
        TextButton(onClick = { showDeleteDialog = true }) {
            Text("Delete Account", color = VoclangRed)
        }
    }

    if (showDeleteDialog) {
        AlertDialog(
            onDismissRequest = { showDeleteDialog = false },
            title = { Text("Delete Account?") },
            text = { Text("All progress and custom lists will be permanently deleted.") },
            confirmButton = {
                TextButton(
                    onClick = {
                        scope.launch {
                            runCatching { repository.deleteAccount() }
                                .onSuccess {
                                    showDeleteDialog = false
                                    onLoggedOut()
                                }
                        }
                    },
                ) {
                    Text("Delete", color = VoclangRed)
                }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteDialog = false }) { Text("Cancel") }
            },
        )
    }

    if (showInfoDialog) {
        AlertDialog(
            onDismissRequest = { showInfoDialog = false },
            title = { Text("About Voclang") },
            text = {
                Text(
                    "Voclang is focused on written vocabulary practice and offline book scanning to help prepare for school tests.",
                )
            },
            confirmButton = {
                TextButton(onClick = { showInfoDialog = false }) { Text("Close", color = VoclangGreen) }
            },
        )
    }
}

@Composable
private fun StatMiniCard(label: String, value: String, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(14.dp))
            .background(VoclangGrayBg)
            .padding(12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(value, color = VoclangGreen, fontWeight = FontWeight.Bold, fontSize = 18.sp)
        Text(label, color = VoclangGrayLight, fontSize = 12.sp)
    }
}

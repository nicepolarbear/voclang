package com.voclang.ui.auth

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.voclang.R
import com.voclang.data.repository.VoclangRepository
import com.voclang.ui.common.VoclangLanguages
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGrayBg
import com.voclang.ui.theme.VoclangGrayLight
import com.voclang.ui.theme.VoclangGreen
import com.voclang.ui.theme.VoclangRed
import com.voclang.ui.theme.VoclangWhite
import kotlinx.coroutines.launch

@Composable
fun AuthScreen(
    repository: VoclangRepository,
    onAuthenticated: () -> Unit,
    onContinueOffline: () -> Unit,
) {
    val scope = rememberCoroutineScope()
    var isRegister by remember { mutableStateOf(false) }

    var loginInfo by remember { mutableStateOf("") }
    var loginPassword by remember { mutableStateOf("") }

    var nickname by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var regPassword by remember { mutableStateOf("") }
    var repeatPassword by remember { mutableStateOf("") }
    var nativeLang by remember { mutableStateOf("en") }
    var langExpanded by remember { mutableStateOf(false) }

    var errorText by remember { mutableStateOf<String?>(null) }
    var loading by remember { mutableStateOf(false) }

    val fieldColors = OutlinedTextFieldDefaults.colors(
        focusedBorderColor = VoclangGreen,
        unfocusedBorderColor = VoclangGrayLight.copy(alpha = 0.35f),
        focusedTextColor = VoclangWhite,
        unfocusedTextColor = VoclangWhite,
        cursorColor = VoclangGreen,
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(VoclangBlack)
            .imePadding()
            .verticalScroll(rememberScrollState())
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Image(
            painter = painterResource(R.drawable.ic_voclang_logo),
            contentDescription = "Voclang",
            modifier = Modifier.size(64.dp),
        )
        Spacer(Modifier.height(8.dp))
        Text("Voclang", color = VoclangWhite, fontSize = 30.sp, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(24.dp))

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(VoclangGrayBg)
                .padding(4.dp),
        ) {
            listOf(false to "Login", true to "Register").forEach { (regTab, label) ->
                val active = isRegister == regTab
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (active) VoclangGreen else VoclangGrayBg)
                        .clickable {
                            isRegister = regTab
                            errorText = null
                        }
                        .padding(vertical = 10.dp),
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

        Spacer(Modifier.height(16.dp))

        if (errorText != null) {
            Text(
                text = errorText!!,
                color = VoclangRed,
                fontSize = 14.sp,
                modifier = Modifier.padding(bottom = 12.dp),
            )
        }

        if (!isRegister) {
            OutlinedTextField(
                value = loginInfo,
                onValueChange = { loginInfo = it },
                label = { Text("Email or Nickname") },
                singleLine = true,
                colors = fieldColors,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(12.dp))
            OutlinedTextField(
                value = loginPassword,
                onValueChange = { loginPassword = it },
                label = { Text("Password") },
                singleLine = true,
                visualTransformation = PasswordVisualTransformation(),
                colors = fieldColors,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(20.dp))
            Button(
                onClick = {
                    if (loginInfo.isBlank() || loginPassword.isBlank()) {
                        errorText = "Please enter your credentials"
                        return@Button
                    }
                    loading = true
                    errorText = null
                    scope.launch {
                        runCatching { repository.login(loginInfo, loginPassword) }
                            .onSuccess { onAuthenticated() }
                            .onFailure { errorText = it.message ?: "Invalid login or password" }
                        loading = false
                    }
                },
                enabled = !loading,
                colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
                shape = RoundedCornerShape(24.dp),
            ) {
                Text(if (loading) "Signing in..." else "Login", fontWeight = FontWeight.Bold)
            }
        } else {
            OutlinedTextField(
                value = nickname,
                onValueChange = { nickname = it },
                label = { Text("Nickname") },
                singleLine = true,
                colors = fieldColors,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(10.dp))
            OutlinedTextField(
                value = email,
                onValueChange = { email = it },
                label = { Text("Email") },
                singleLine = true,
                colors = fieldColors,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(10.dp))
            OutlinedTextField(
                value = regPassword,
                onValueChange = { regPassword = it },
                label = { Text("Password") },
                singleLine = true,
                visualTransformation = PasswordVisualTransformation(),
                colors = fieldColors,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(10.dp))
            OutlinedTextField(
                value = repeatPassword,
                onValueChange = { repeatPassword = it },
                label = { Text("Repeat Password") },
                singleLine = true,
                visualTransformation = PasswordVisualTransformation(),
                colors = fieldColors,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(10.dp))

            Column(modifier = Modifier.fillMaxWidth()) {
                OutlinedButton(
                    onClick = { langExpanded = true },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                ) {
                    Text(
                        "Native Language: ${VoclangLanguages.byCode(nativeLang).name}",
                        color = VoclangWhite,
                    )
                }
                DropdownMenu(
                    expanded = langExpanded,
                    onDismissRequest = { langExpanded = false },
                ) {
                    VoclangLanguages.all.values.forEach { lang ->
                        DropdownMenuItem(
                            text = { Text(lang.name) },
                            onClick = {
                                nativeLang = lang.code
                                langExpanded = false
                            },
                        )
                    }
                }
            }

            Spacer(Modifier.height(20.dp))
            Button(
                onClick = {
                    if (regPassword != repeatPassword) {
                        errorText = "Passwords do not match"
                        return@Button
                    }
                    loading = true
                    errorText = null
                    scope.launch {
                        runCatching { repository.register(nickname, email, regPassword, nativeLang) }
                            .onSuccess { onAuthenticated() }
                            .onFailure { errorText = it.message ?: "Registration failed" }
                        loading = false
                    }
                },
                enabled = !loading,
                colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
                shape = RoundedCornerShape(24.dp),
            ) {
                Text(if (loading) "Creating account..." else "Register", fontWeight = FontWeight.Bold)
            }
        }

        Spacer(Modifier.height(20.dp))
        OutlinedButton(
            onClick = {
                scope.launch {
                    repository.enterOfflineMode()
                    onContinueOffline()
                }
            },
            modifier = Modifier
                .fillMaxWidth()
                .height(46.dp),
            shape = RoundedCornerShape(24.dp),
        ) {
            Text("Continue in Offline Mode", color = VoclangGrayLight)
        }
    }
}

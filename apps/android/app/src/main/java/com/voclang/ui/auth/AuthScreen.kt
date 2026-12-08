package com.voclang.ui.auth

import androidx.compose.foundation.Image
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
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.voclang.R
import com.voclang.data.repository.VoclangRepository
import com.voclang.ui.common.VoclangInputField
import com.voclang.ui.common.VoclangLanguages
import com.voclang.ui.common.VoclangPrimaryButton
import com.voclang.ui.common.VoclangSecondaryButton
import com.voclang.ui.common.VoclangTabRow
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGrayBg
import com.voclang.ui.theme.VoclangGrayLight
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
    var selectedTab by remember { mutableStateOf("Login") }
    val isRegister = selectedTab == "Register"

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
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
        ) {
            Image(
                painter = painterResource(R.drawable.ic_voclang_logo),
                contentDescription = "Voclang",
                modifier = Modifier.size(52.dp),
            )
            Spacer(Modifier.width(10.dp))
            Text("Voclang", color = VoclangWhite, fontSize = 34.sp, fontWeight = FontWeight.Bold)
        }
        Spacer(Modifier.height(28.dp))

        VoclangTabRow(
            tabs = listOf("Login", "Register"),
            selectedTab = selectedTab,
            onSelect = {
                selectedTab = it
                errorText = null
            },
        )

        Spacer(Modifier.height(20.dp))

        if (errorText != null) {
            Text(
                text = errorText!!,
                color = VoclangRed,
                fontSize = 14.sp,
                modifier = Modifier.padding(bottom = 12.dp),
            )
        }

        if (!isRegister) {
            VoclangInputField(
                value = loginInfo,
                onValueChange = { loginInfo = it },
                placeholder = "Email or Nickname",
            )
            Spacer(Modifier.height(14.dp))
            VoclangInputField(
                value = loginPassword,
                onValueChange = { loginPassword = it },
                placeholder = "Password",
                isPassword = true,
            )
            Spacer(Modifier.height(24.dp))
            VoclangPrimaryButton(
                text = if (loading) "Signing in..." else "Login",
                enabled = !loading,
                onClick = {
                    if (loginInfo.isBlank() || loginPassword.isBlank()) {
                        errorText = "Please enter your credentials"
                        return@VoclangPrimaryButton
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
                modifier = Modifier.fillMaxWidth(),
            )
        } else {
            VoclangInputField(
                value = nickname,
                onValueChange = { nickname = it },
                placeholder = "Nickname",
            )
            Spacer(Modifier.height(12.dp))
            VoclangInputField(
                value = email,
                onValueChange = { email = it },
                placeholder = "Email",
            )
            Spacer(Modifier.height(12.dp))
            VoclangInputField(
                value = regPassword,
                onValueChange = { regPassword = it },
                placeholder = "Password",
                isPassword = true,
            )
            Spacer(Modifier.height(12.dp))
            VoclangInputField(
                value = repeatPassword,
                onValueChange = { repeatPassword = it },
                placeholder = "Repeat Password",
                isPassword = true,
            )
            Spacer(Modifier.height(14.dp))

            Box(modifier = Modifier.fillMaxWidth()) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(VoclangGrayBg)
                        .clickable { langExpanded = true }
                        .padding(horizontal = 14.dp, vertical = 12.dp),
                ) {
                    Text(
                        text = "Native Language: ${VoclangLanguages.byCode(nativeLang).name}",
                        color = VoclangWhite,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 15.sp,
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

            Spacer(Modifier.height(24.dp))
            VoclangPrimaryButton(
                text = if (loading) "Creating account..." else "Register",
                enabled = !loading,
                onClick = {
                    if (regPassword != repeatPassword) {
                        errorText = "Passwords do not match"
                        return@VoclangPrimaryButton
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
                modifier = Modifier.fillMaxWidth(),
            )
        }

        Spacer(Modifier.height(16.dp))
        VoclangSecondaryButton(
            text = "Continue in Offline Mode",
            textColor = VoclangGrayLight,
            onClick = {
                scope.launch {
                    repository.enterOfflineMode()
                    onContinueOffline()
                }
            },
            modifier = Modifier.fillMaxWidth(),
        )
    }
}

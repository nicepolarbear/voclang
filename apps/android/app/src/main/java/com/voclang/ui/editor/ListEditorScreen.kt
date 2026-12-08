package com.voclang.ui.editor

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.layout.size
import androidx.compose.ui.res.painterResource
import com.voclang.R
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.voclang.data.remote.ErrorResponse
import com.voclang.data.remote.WordItemDto
import com.voclang.data.repository.VoclangRepository
import com.voclang.ui.common.VoclangLanguages
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGrayBg
import com.voclang.ui.theme.VoclangGrayLight
import com.voclang.ui.theme.VoclangGreen
import com.voclang.ui.theme.VoclangRed
import com.voclang.ui.theme.VoclangWhite
import kotlinx.coroutines.launch
import kotlinx.serialization.json.Json
import retrofit2.HttpException

@Composable
fun ListEditorScreen(
    repository: VoclangRepository,
    initialListId: Int?,
    nativeLang: String,
    onDone: () -> Unit,
) {
    val scope = rememberCoroutineScope()
    val json = remember { Json { ignoreUnknownKeys = true } }

    var activeListId by remember { mutableStateOf(initialListId) }
    var listName by remember { mutableStateOf("") }
    var langTo by remember { mutableStateOf("en") }
    var langMenuOpen by remember { mutableStateOf(false) }

    var word1 by remember { mutableStateOf("") }
    var word2 by remember { mutableStateOf("") }
    var words by remember { mutableStateOf<List<WordItemDto>>(emptyList()) }
    var conflictListId by remember { mutableStateOf<Int?>(null) }
    var errorText by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(activeListId) {
        val id = activeListId ?: return@LaunchedEffect
        runCatching { repository.getListDetails("custom", id) }
            .onSuccess { details ->
                listName = details.list.listName
                langTo = details.list.langTo
                words = details.words
            }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(VoclangBlack)
            .padding(16.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onDone) {
                Icon(painterResource(R.drawable.ic_arrow_left), contentDescription = "Back", tint = VoclangWhite, modifier = Modifier.size(22.dp))
            }
            Text(
                if (activeListId == null) "Create New Test" else "Edit Test",
                color = VoclangWhite,
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
            )
        }

        if (errorText != null) {
            Text(errorText!!, color = VoclangRed, fontSize = 13.sp)
        }

        Spacer(Modifier.height(10.dp))

        if (activeListId == null) {
            OutlinedTextField(
                value = listName,
                onValueChange = { listName = it },
                label = { Text("Test Name") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(12.dp))
            OutlinedButton(onClick = { langMenuOpen = true }, modifier = Modifier.fillMaxWidth()) {
                Text("Target Language: ${VoclangLanguages.byCode(langTo).name}", color = VoclangWhite)
            }
            DropdownMenu(expanded = langMenuOpen, onDismissRequest = { langMenuOpen = false }) {
                VoclangLanguages.all.values.forEach { lang ->
                    DropdownMenuItem(
                        text = { Text(lang.name) },
                        onClick = {
                            langTo = lang.code
                            langMenuOpen = false
                        },
                    )
                }
            }
            Spacer(Modifier.height(20.dp))
            Button(
                onClick = {
                    if (listName.isBlank()) {
                        errorText = "Please enter a test name"
                        return@Button
                    }
                    errorText = null
                    scope.launch {
                        runCatching { repository.createListOfflineOrOnline(listName.trim(), nativeLang, langTo) }
                            .onSuccess { createdId -> activeListId = createdId }
                            .onFailure { err ->
                                if (err is HttpException && err.code() == 409) {
                                    val body = err.response()?.errorBody()?.string()
                                    val parsed = body?.let { runCatching { json.decodeFromString<ErrorResponse>(it) }.getOrNull() }
                                    conflictListId = parsed?.listId
                                } else {
                                    errorText = "Could not create list"
                                }
                            }
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                modifier = Modifier.fillMaxWidth().height(48.dp),
            ) {
                Text("Next: Add Words", fontWeight = FontWeight.Bold)
            }
        } else {
            val currentId = activeListId!!
            OutlinedTextField(
                value = listName,
                onValueChange = { listName = it },
                label = { Text("Test Name") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
            )
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = word1,
                    onValueChange = { word1 = it },
                    label = { Text("Prompt") },
                    singleLine = true,
                    modifier = Modifier.weight(1f),
                )
                OutlinedTextField(
                    value = word2,
                    onValueChange = { word2 = it },
                    label = { Text("Target") },
                    singleLine = true,
                    modifier = Modifier.weight(1f),
                )
            }
            Spacer(Modifier.height(8.dp))
            Button(
                onClick = {
                    if (word1.isBlank() || word2.isBlank()) return@Button
                    scope.launch {
                        repository.addWordsBatch(currentId, listOf(word1.trim() to word2.trim()), force = true)
                        word1 = ""
                        word2 = ""
                        words = repository.getListDetails("custom", currentId).words
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text("Add Word", fontWeight = FontWeight.Bold)
            }

            Spacer(Modifier.height(10.dp))
            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                items(words, key = { "${it.id}-${it.word1}-${it.word2}" }) { w ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(VoclangGrayBg)
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column(Modifier.weight(1f)) {
                            Text(w.word2, color = VoclangWhite, fontWeight = FontWeight.Bold)
                            Text(w.word1, color = VoclangGrayLight, fontSize = 13.sp)
                        }
                        IconButton(
                            onClick = {
                                scope.launch {
                                    repository.deleteWord(w.id)
                                    words = repository.getListDetails("custom", currentId).words
                                }
                            },
                        ) {
                            Icon(painterResource(R.drawable.ic_x_mark), contentDescription = "Delete", tint = VoclangRed, modifier = Modifier.size(20.dp))
                        }
                    }
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedButton(
                    onClick = {
                        scope.launch {
                            repository.deleteList(currentId)
                            onDone()
                        }
                    },
                    modifier = Modifier.weight(1f),
                ) {
                    Text("Delete List", color = VoclangRed)
                }
                Button(
                    onClick = {
                        scope.launch {
                            repository.updateList(currentId, name = listName.trim(), status = "ready")
                            onDone()
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                    modifier = Modifier.weight(1f),
                ) {
                    Text("Save & Finish", fontWeight = FontWeight.Bold)
                }
            }
        }
    }

    if (conflictListId != null) {
        AlertDialog(
            onDismissRequest = { conflictListId = null },
            title = { Text("Unfinished Draft Found") },
            text = { Text("You already have an unfinished list. Resume editing it now?") },
            confirmButton = {
                TextButton(
                    onClick = {
                        activeListId = conflictListId
                        conflictListId = null
                    },
                ) {
                    Text("Edit Draft", color = VoclangGreen)
                }
            },
            dismissButton = {
                TextButton(onClick = { conflictListId = null }) {
                    Text("Cancel")
                }
            },
        )
    }
}

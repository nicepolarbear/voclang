package com.voclang.ui.search

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.layout.size
import androidx.compose.ui.res.painterResource
import com.voclang.R
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.voclang.data.remote.WordListDto
import com.voclang.data.repository.VoclangRepository
import com.voclang.ui.common.VoclangLanguages
import com.voclang.ui.home.MobileTestCard
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGrayLight
import com.voclang.ui.theme.VoclangWhite
import kotlinx.coroutines.delay

@Composable
fun SearchScreen(
    repository: VoclangRepository,
    onBack: () -> Unit,
    onSelectTest: (listId: Int) -> Unit,
) {
    var search by remember { mutableStateOf("") }
    var lang by remember { mutableStateOf("all") }
    var level by remember { mutableStateOf("all") }
    var results by remember { mutableStateOf<List<WordListDto>>(emptyList()) }

    LaunchedEffect(search, lang, level) {
        delay(200)
        results = runCatching {
            repository.getPublicTests(lang = lang, level = level, search = search)
        }.getOrDefault(emptyList())
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(VoclangBlack)
            .padding(16.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack) {
                Icon(painterResource(R.drawable.ic_arrow_left), contentDescription = "Back", tint = VoclangWhite, modifier = Modifier.size(22.dp))
            }
            Text("Search Tests", color = VoclangWhite, fontSize = 22.sp, fontWeight = FontWeight.Bold)
        }

        Spacer(Modifier.height(8.dp))
        OutlinedTextField(
            value = search,
            onValueChange = { search = it },
            placeholder = { Text("Search by name...") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
        )

        Spacer(Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("all" to "All", "de" to "German", "en" to "English").forEach { (code, label) ->
                FilterChip(
                    selected = lang == code,
                    onClick = { lang = code },
                    label = { Text(label) },
                )
            }
            listOf("all" to "All Lvl", "A1" to "A1", "B1" to "B1").forEach { (code, label) ->
                FilterChip(
                    selected = level == code,
                    onClick = { level = code },
                    label = { Text(label) },
                )
            }
        }

        Spacer(Modifier.height(10.dp))
        if (results.isEmpty()) {
            Text("No matching tests found.", color = VoclangGrayLight)
        } else {
            LazyColumn(
                contentPadding = PaddingValues(vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                items(results, key = { it.id }) { test ->
                    val displayLang = VoclangLanguages.displayLanguage(test.langFrom, test.langTo)
                    MobileTestCard(
                        title = "${displayLang.name} ${test.level} - ${test.wordType}",
                        subtitle = test.listName,
                        flagRes = displayLang.flagRes,
                        stars = 0,
                        onClick = { onSelectTest(test.id) },
                    )
                }
            }
        }
    }
}

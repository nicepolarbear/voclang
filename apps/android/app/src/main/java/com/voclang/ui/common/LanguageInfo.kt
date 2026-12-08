package com.voclang.ui.common

import com.voclang.R

data class LanguageInfo(
    val code: String,
    val name: String,
    val flagRes: Int,
    val specialChars: List<String>,
)

object VoclangLanguages {
    val all: Map<String, LanguageInfo> = linkedMapOf(
        "en" to LanguageInfo("en", "English", R.drawable.flag_english, listOf("'", "-")),
        "pl" to LanguageInfo(
            "pl",
            "Polish",
            R.drawable.flag_polish,
            listOf("ą", "ć", "ę", "ł", "ń", "ó", "ś", "ź", "ż"),
        ),
        "de" to LanguageInfo(
            "de",
            "German",
            R.drawable.flag_german,
            listOf("ä", "ö", "ü", "ß", "-"),
        ),
        "fr" to LanguageInfo(
            "fr",
            "French",
            R.drawable.flag_french,
            listOf("é", "è", "ê", "à", "â", "ç", "ù", "û", "î", "ô", "'", "-"),
        ),
        "es" to LanguageInfo(
            "es",
            "Spanish",
            R.drawable.flag_spanish,
            listOf("á", "é", "í", "ó", "ú", "ü", "ñ", "¿", "¡"),
        ),
        "it" to LanguageInfo(
            "it",
            "Italian",
            R.drawable.flag_italian,
            listOf("à", "è", "é", "ì", "ò", "ó", "ù", "'"),
        ),
        "ru" to LanguageInfo(
            "ru",
            "Russian",
            R.drawable.flag_russian,
            listOf("'", "-"),
        ),
    )

    val latinScannerLanguages: List<LanguageInfo> =
        all.values.filter { it.code != "ru" }

    fun displayLanguage(langFrom: String, langTo: String): LanguageInfo {
        val code = if (langTo == "pl") langFrom else langTo
        return all[code] ?: all.getValue("en")
    }

    fun byCode(code: String): LanguageInfo = all[code] ?: all.getValue("en")
}

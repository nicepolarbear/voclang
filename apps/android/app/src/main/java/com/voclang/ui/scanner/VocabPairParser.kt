package com.voclang.ui.scanner

import kotlin.math.abs
import kotlin.math.max

data class ScannedWordPair(
    val id: Int,
    val word1: String,
    val word2: String,
)

object VocabPairParser {
    private val delimiterRegex = Regex("""\s+(?:-|–|—|:|=|\|)\s+|\s*(?:—|–|:|=|\|)\s+|\t+""")
    private val leadingIndexRegex = Regex("""^\s*(?:\d+[.)]|[a-zA-Z]\)|[•●▪\-*])\s+""")
    private val bracketPhoneticRegex = Regex("""\[[^]]*]""")

    fun parseLines(selectedLines: List<NormalizedOcrLine>): List<ScannedWordPair> {
        if (selectedLines.isEmpty()) return emptyList()

        val pairs = mutableListOf<ScannedWordPair>()
        val unsplitLines = mutableListOf<NormalizedOcrLine>()
        var nextId = 1

        for (line in selectedLines.sortedBy { it.box.centerY() }) {
            val cleaned = cleanText(line.text)
            if (cleaned.isBlank()) continue

            val parts = delimiterRegex.split(cleaned, limit = 2)
            if (parts.size == 2 && parts[0].isNotBlank() && parts[1].isNotBlank()) {
                pairs.add(ScannedWordPair(nextId++, parts[0].trim(), parts[1].trim()))
                continue
            }

            // Fallback: check for a large horizontal column gap within line elements
            val gapSplit = splitByHorizontalGap(line)
            if (gapSplit != null) {
                pairs.add(ScannedWordPair(nextId++, gapSplit.first, gapSplit.second))
            } else {
                unsplitLines.add(line)
            }
        }

        // Spatial 2-column pairing for lines without inline delimiters
        if (unsplitLines.size >= 2) {
            val splitX = findColumnSplitX(unsplitLines)
            if (splitX != null) {
                val leftCol = unsplitLines.filter { it.box.left < splitX }.sortedBy { it.box.centerY() }
                val rightCol = unsplitLines.filter { it.box.left >= splitX }.toMutableList()

                for (left in leftCol) {
                    val leftHeight = left.box.height().coerceAtLeast(0.02f)
                    val match = rightCol
                        .filter { right ->
                            val yTol = 0.75f * max(leftHeight, right.box.height().coerceAtLeast(0.02f))
                            abs(right.box.centerY() - left.box.centerY()) <= yTol
                        }
                        .minByOrNull { abs(it.box.centerY() - left.box.centerY()) }
                    if (match != null) {
                        rightCol.remove(match)
                        val w1 = cleanText(left.text)
                        val w2 = cleanText(match.text)
                        if (w1.isNotBlank() && w2.isNotBlank()) {
                            pairs.add(ScannedWordPair(nextId++, w1, w2))
                        }
                    }
                }
            }
        }

        return pairs
    }

    private fun splitByHorizontalGap(line: NormalizedOcrLine): Pair<String, String>? {
        if (line.elements.size < 2) return null
        val sorted = line.elements.sortedBy { it.box.left }
        var maxGap = 0f
        var splitIndex = -1
        for (i in 0 until sorted.lastIndex) {
            val gap = sorted[i + 1].box.left - sorted[i].box.right
            if (gap > maxGap) {
                maxGap = gap
                splitIndex = i
            }
        }
        if (maxGap < 0.06f || splitIndex < 0) return null
        val left = cleanText(sorted.subList(0, splitIndex + 1).joinToString(" ") { it.text })
        val right = cleanText(sorted.subList(splitIndex + 1, sorted.size).joinToString(" ") { it.text })
        return if (left.isNotBlank() && right.isNotBlank()) left to right else null
    }

    private fun findColumnSplitX(lines: List<NormalizedOcrLine>): Float? {
        val sortedLefts = lines.map { it.box.left }.sorted()
        var bestGap = 0f
        var splitX = 0f
        for (i in 0 until sortedLefts.lastIndex) {
            val gap = sortedLefts[i + 1] - sortedLefts[i]
            if (gap > bestGap) {
                bestGap = gap
                splitX = (sortedLefts[i] + sortedLefts[i + 1]) / 2f
            }
        }
        return if (bestGap >= 0.08f) splitX else null
    }

    private fun cleanText(raw: String): String {
        return raw
            .replace(leadingIndexRegex, "")
            .replace(bracketPhoneticRegex, "")
            .replace(Regex("""\s{2,}"""), " ")
            .trim()
    }
}

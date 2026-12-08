package com.voclang.ui.scanner

import android.graphics.RectF
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.drag
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import com.voclang.ui.theme.VoclangGreen

@Composable
fun HighlighterOverlay(
    imageBounds: RectF,
    strokes: List<List<Offset>>,
    matchedLines: List<NormalizedOcrLine>,
    onStartStroke: (Offset) -> Unit,
    onAppendStroke: (Offset) -> Unit,
) {
    val density = LocalDensity.current
    val strokeWidthPx = with(density) { 18.dp.toPx() }
    val latestOnStart by rememberUpdatedState(onStartStroke)
    val latestOnAppend by rememberUpdatedState(onAppendStroke)

    Canvas(
        modifier = Modifier
            .fillMaxSize()
            .pointerInput(imageBounds) {
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false)
                    if (imageBounds.width() <= 0f || imageBounds.height() <= 0f) return@awaitEachGesture
                    fun toNorm(pos: Offset) = Offset(
                        ((pos.x - imageBounds.left) / imageBounds.width()).coerceIn(0f, 1f),
                        ((pos.y - imageBounds.top) / imageBounds.height()).coerceIn(0f, 1f),
                    )
                    latestOnStart(toNorm(down.position))
                    down.consume()
                    drag(down.id) { change ->
                        change.consume()
                        latestOnAppend(toNorm(change.position))
                    }
                }
            },
    ) {
        if (imageBounds.width() <= 0f || imageBounds.height() <= 0f) return@Canvas

        // Highlight matched OCR lines in real time
        for (line in matchedLines) {
            val l = imageBounds.left + line.box.left * imageBounds.width()
            val t = imageBounds.top + line.box.top * imageBounds.height()
            val w = line.box.width() * imageBounds.width()
            val h = line.box.height() * imageBounds.height()
            drawRect(
                color = VoclangGreen.copy(alpha = 0.28f),
                topLeft = Offset(l, t),
                size = Size(w, h),
            )
        }

        // Draw user's finger strokes
        val strokeColor = VoclangGreen.copy(alpha = 0.40f)
        for (stroke in strokes) {
            if (stroke.isEmpty()) continue
            val first = stroke.first()
            val startPx = Offset(
                imageBounds.left + first.x * imageBounds.width(),
                imageBounds.top + first.y * imageBounds.height(),
            )
            if (stroke.size == 1) {
                drawCircle(
                    color = strokeColor,
                    radius = strokeWidthPx / 2f,
                    center = startPx,
                )
                continue
            }
            val path = Path().apply {
                moveTo(startPx.x, startPx.y)
                for (i in 1 until stroke.size) {
                    val pt = stroke[i]
                    lineTo(
                        imageBounds.left + pt.x * imageBounds.width(),
                        imageBounds.top + pt.y * imageBounds.height(),
                    )
                }
            }
            drawPath(
                path = path,
                color = strokeColor,
                style = Stroke(width = strokeWidthPx, cap = StrokeCap.Round, join = StrokeJoin.Round),
            )
        }
    }
}

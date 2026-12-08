package com.voclang.ui.scanner

import android.graphics.RectF
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import com.voclang.ui.theme.VoclangGreen
import kotlin.math.hypot

private enum class DragHandle { NONE, MOVE, TOP_LEFT, TOP_RIGHT, BOTTOM_LEFT, BOTTOM_RIGHT }

@Composable
fun RectangleOverlay(
    imageBounds: RectF,
    selectionNorm: RectF,
    onSelectionChange: (RectF) -> Unit,
) {
    val density = LocalDensity.current
    val hitRadiusPx = with(density) { 28.dp.toPx() }
    val strokeWidthPx = with(density) { 2.5.dp.toPx() }
    val handleRadiusPx = with(density) { 7.dp.toPx() }

    val latestSelection by rememberUpdatedState(selectionNorm)
    val latestOnChange by rememberUpdatedState(onSelectionChange)
    var activeHandle by remember { mutableStateOf(DragHandle.NONE) }

    Canvas(
        modifier = Modifier
            .fillMaxSize()
            .pointerInput(imageBounds, hitRadiusPx) {
                detectDragGestures(
                    onDragStart = { start ->
                        if (imageBounds.width() <= 0f || imageBounds.height() <= 0f) return@detectDragGestures
                        val rect = latestSelection
                        val leftPx = imageBounds.left + rect.left * imageBounds.width()
                        val topPx = imageBounds.top + rect.top * imageBounds.height()
                        val rightPx = imageBounds.left + rect.right * imageBounds.width()
                        val bottomPx = imageBounds.top + rect.bottom * imageBounds.height()

                        val corners = listOf(
                            DragHandle.TOP_LEFT to hypot(start.x - leftPx, start.y - topPx),
                            DragHandle.TOP_RIGHT to hypot(start.x - rightPx, start.y - topPx),
                            DragHandle.BOTTOM_LEFT to hypot(start.x - leftPx, start.y - bottomPx),
                            DragHandle.BOTTOM_RIGHT to hypot(start.x - rightPx, start.y - bottomPx),
                        )
                        val nearest = corners.filter { it.second <= hitRadiusPx }.minByOrNull { it.second }
                        activeHandle = if (nearest != null) {
                            nearest.first
                        } else if (start.x in leftPx..rightPx && start.y in topPx..bottomPx) {
                            DragHandle.MOVE
                        } else {
                            DragHandle.NONE
                        }
                    },
                    onDrag = { change, dragAmount ->
                        change.consume()
                        if (imageBounds.width() <= 0f || imageBounds.height() <= 0f) return@detectDragGestures
                        if (activeHandle == DragHandle.NONE) return@detectDragGestures
                        val dx = dragAmount.x / imageBounds.width()
                        val dy = dragAmount.y / imageBounds.height()
                        val minSize = 0.05f
                        val next = RectF(latestSelection)

                        when (activeHandle) {
                            DragHandle.MOVE -> {
                                val clampedDx = dx.coerceIn(-next.left, 1f - next.right)
                                val clampedDy = dy.coerceIn(-next.top, 1f - next.bottom)
                                next.offset(clampedDx, clampedDy)
                            }
                            DragHandle.TOP_LEFT -> {
                                next.left = (next.left + dx).coerceIn(0f, next.right - minSize)
                                next.top = (next.top + dy).coerceIn(0f, next.bottom - minSize)
                            }
                            DragHandle.TOP_RIGHT -> {
                                next.right = (next.right + dx).coerceIn(next.left + minSize, 1f)
                                next.top = (next.top + dy).coerceIn(0f, next.bottom - minSize)
                            }
                            DragHandle.BOTTOM_LEFT -> {
                                next.left = (next.left + dx).coerceIn(0f, next.right - minSize)
                                next.bottom = (next.bottom + dy).coerceIn(next.top + minSize, 1f)
                            }
                            DragHandle.BOTTOM_RIGHT -> {
                                next.right = (next.right + dx).coerceIn(next.left + minSize, 1f)
                                next.bottom = (next.bottom + dy).coerceIn(next.top + minSize, 1f)
                            }
                            DragHandle.NONE -> Unit
                        }

                        latestOnChange(next)
                    },
                    onDragEnd = { activeHandle = DragHandle.NONE },
                    onDragCancel = { activeHandle = DragHandle.NONE },
                )
            },
    ) {
        if (imageBounds.width() <= 0f || imageBounds.height() <= 0f) return@Canvas

        val left = imageBounds.left + selectionNorm.left * imageBounds.width()
        val top = imageBounds.top + selectionNorm.top * imageBounds.height()
        val right = imageBounds.left + selectionNorm.right * imageBounds.width()
        val bottom = imageBounds.top + selectionNorm.bottom * imageBounds.height()

        // Dimmed outside scrim
        val scrim = Color.Black.copy(alpha = 0.52f)
        drawRect(scrim, Offset(imageBounds.left, imageBounds.top), Size(imageBounds.width(), top - imageBounds.top))
        drawRect(scrim, Offset(imageBounds.left, bottom), Size(imageBounds.width(), imageBounds.bottom - bottom))
        drawRect(scrim, Offset(imageBounds.left, top), Size(left - imageBounds.left, bottom - top))
        drawRect(scrim, Offset(right, top), Size(imageBounds.right - right, bottom - top))

        drawRect(
            color = VoclangGreen,
            topLeft = Offset(left, top),
            size = Size(right - left, bottom - top),
            style = Stroke(width = strokeWidthPx),
        )

        listOf(
            Offset(left, top),
            Offset(right, top),
            Offset(left, bottom),
            Offset(right, bottom),
        ).forEach { corner ->
            drawCircle(VoclangGreen, radius = handleRadiusPx, center = corner)
        }
    }
}

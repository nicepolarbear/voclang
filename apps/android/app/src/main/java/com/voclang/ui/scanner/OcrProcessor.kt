package com.voclang.ui.scanner

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.graphics.RectF
import android.net.Uri
import androidx.exifinterface.media.ExifInterface
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withContext
import kotlin.math.max

data class NormalizedOcrElement(
    val text: String,
    val box: RectF,
)

data class NormalizedOcrLine(
    val text: String,
    val box: RectF,
    val elements: List<NormalizedOcrElement>,
)

data class OcrResult(
    val bitmap: Bitmap,
    val lines: List<NormalizedOcrLine>,
)

object OcrProcessor {
    private const val MAX_EDGE_PX = 1920

    suspend fun recognizeFromUri(context: Context, uri: Uri): OcrResult {
        val uprightBitmap = withContext(Dispatchers.IO) { decodeUprightBitmap(context, uri) }
        return try {
            withContext(Dispatchers.Default) {
                val image = InputImage.fromBitmap(uprightBitmap, 0)
                val visionText = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS).use { recognizer ->
                    recognizer.process(image).await()
                }
                val width = uprightBitmap.width.toFloat().coerceAtLeast(1f)
                val height = uprightBitmap.height.toFloat().coerceAtLeast(1f)

                val lines = mutableListOf<NormalizedOcrLine>()
                for (block in visionText.textBlocks) {
                    for (line in block.lines) {
                        val rect = line.boundingBox ?: continue
                        val normLineBox = RectF(
                            (rect.left / width).coerceIn(0f, 1f),
                            (rect.top / height).coerceIn(0f, 1f),
                            (rect.right / width).coerceIn(0f, 1f),
                            (rect.bottom / height).coerceIn(0f, 1f),
                        )
                        val elements = line.elements.mapNotNull { el ->
                            val eb = el.boundingBox ?: return@mapNotNull null
                            NormalizedOcrElement(
                                text = el.text,
                                box = RectF(
                                    (eb.left / width).coerceIn(0f, 1f),
                                    (eb.top / height).coerceIn(0f, 1f),
                                    (eb.right / width).coerceIn(0f, 1f),
                                    (eb.bottom / height).coerceIn(0f, 1f),
                                ),
                            )
                        }
                        lines.add(NormalizedOcrLine(line.text, normLineBox, elements))
                    }
                }

                OcrResult(uprightBitmap, lines)
            }
        } catch (t: Throwable) {
            uprightBitmap.recycle()
            throw t
        }
    }

    private fun decodeUprightBitmap(context: Context, uri: Uri): Bitmap {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        context.contentResolver.openInputStream(uri)?.use { stream ->
            BitmapFactory.decodeStream(stream, null, bounds)
        }
        if (bounds.outWidth <= 0 || bounds.outHeight <= 0) {
            error("Invalid image dimensions")
        }

        var sampleSize = 1
        val maxDim = max(bounds.outWidth, bounds.outHeight)
        while (maxDim / sampleSize > MAX_EDGE_PX) {
            sampleSize *= 2
        }

        val decodeOpts = BitmapFactory.Options().apply { inSampleSize = sampleSize }
        val raw = context.contentResolver.openInputStream(uri)?.use { stream ->
            BitmapFactory.decodeStream(stream, null, decodeOpts)
        } ?: error("Failed to decode image")

        val orientation = context.contentResolver.openInputStream(uri)?.use { stream ->
            ExifInterface(stream).getAttributeInt(
                ExifInterface.TAG_ORIENTATION,
                ExifInterface.ORIENTATION_NORMAL,
            )
        } ?: ExifInterface.ORIENTATION_NORMAL

        val matrix = Matrix()
        when (orientation) {
            ExifInterface.ORIENTATION_FLIP_HORIZONTAL -> matrix.setScale(-1f, 1f)
            ExifInterface.ORIENTATION_ROTATE_180 -> matrix.setRotate(180f)
            ExifInterface.ORIENTATION_FLIP_VERTICAL -> {
                matrix.setRotate(180f)
                matrix.postScale(-1f, 1f)
            }
            ExifInterface.ORIENTATION_TRANSPOSE -> {
                matrix.setRotate(90f)
                matrix.postScale(-1f, 1f)
            }
            ExifInterface.ORIENTATION_ROTATE_90 -> matrix.setRotate(90f)
            ExifInterface.ORIENTATION_TRANSVERSE -> {
                matrix.setRotate(270f)
                matrix.postScale(-1f, 1f)
            }
            ExifInterface.ORIENTATION_ROTATE_270 -> matrix.setRotate(270f)
            else -> return raw
        }

        val rotated = Bitmap.createBitmap(raw, 0, 0, raw.width, raw.height, matrix, true)
        if (rotated != raw) {
            raw.recycle()
        }
        return rotated
    }
}

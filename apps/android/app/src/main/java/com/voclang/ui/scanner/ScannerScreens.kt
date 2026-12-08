package com.voclang.ui.scanner

import android.Manifest
import android.content.pm.PackageManager
import android.graphics.RectF
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.res.painterResource
import com.voclang.R
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.voclang.data.remote.WordListDto
import com.voclang.data.repository.VoclangRepository
import com.voclang.ui.common.VoclangLanguages
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGrayBg
import com.voclang.ui.theme.VoclangGrayLight
import com.voclang.ui.theme.VoclangGreen
import com.voclang.ui.theme.VoclangRed
import com.voclang.ui.theme.VoclangWhite
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch
import java.io.File
import kotlin.math.max
import kotlin.math.min

private enum class SelectionMode { RECTANGLE, HIGHLIGHTER }
private enum class ScannerStep { CAPTURE, SELECT_REGION, PREVIEW }

@Composable
fun BookScannerFlow(
    repository: VoclangRepository,
    nativeLang: String,
    onExit: () -> Unit,
    onSavedToList: (listId: Int) -> Unit,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var step by remember { mutableStateOf(ScannerStep.CAPTURE) }
    var ocrResult by remember { mutableStateOf<OcrResult?>(null) }
    var processing by remember { mutableStateOf(false) }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    var selectionMode by remember { mutableStateOf(SelectionMode.RECTANGLE) }
    var rectSelection by remember { mutableStateOf(RectF(0.1f, 0.15f, 0.9f, 0.85f)) }
    var strokes by remember { mutableStateOf<List<List<Offset>>>(emptyList()) }
    var extractedPairs by remember { mutableStateOf<List<ScannedWordPair>>(emptyList()) }

    fun processImageUri(uri: Uri) {
        processing = true
        errorMsg = null
        scope.launch {
            try {
                val result = OcrProcessor.recognizeFromUri(context, uri)
                ocrResult = result
                strokes = emptyList()
                rectSelection = RectF(0.1f, 0.15f, 0.9f, 0.85f)
                step = ScannerStep.SELECT_REGION
            } catch (e: CancellationException) {
                throw e
            } catch (_: Exception) {
                errorMsg = "Could not process image"
            } finally {
                if (uri.scheme == "file") {
                    uri.path?.let { runCatching { File(it).delete() } }
                }
                processing = false
            }
        }
    }

    when (step) {
        ScannerStep.CAPTURE -> {
            CameraCaptureStep(
                processing = processing,
                errorMsg = errorMsg,
                onBack = onExit,
                onImageCaptured = { processImageUri(it) },
                onCaptureError = { errorMsg = it },
            )
        }
        ScannerStep.SELECT_REGION -> {
            val ocr = ocrResult
            if (ocr == null) {
                step = ScannerStep.CAPTURE
                return
            }

            val matchedLines = remember(ocr, selectionMode, rectSelection, strokes) {
                if (selectionMode == SelectionMode.RECTANGLE) {
                    ocr.lines.filter { line ->
                        rectSelection.contains(line.box.centerX(), line.box.centerY())
                    }
                } else {
                    ocr.lines.filter { line ->
                        strokes.any { stroke ->
                            strokeHitsBox(stroke, line.box, pad = 0.025f)
                        }
                    }
                }
            }

            RegionSelectStep(
                ocr = ocr,
                mode = selectionMode,
                rectSelection = rectSelection,
                strokes = strokes,
                matchedLines = matchedLines,
                onModeChange = { selectionMode = it },
                onRectChange = { rectSelection = it },
                onStartStroke = { pt -> strokes = strokes + listOf(listOf(pt)) },
                onAppendStroke = { pt ->
                    if (strokes.isNotEmpty()) {
                        strokes = strokes.dropLast(1) + listOf(strokes.last() + pt)
                    }
                },
                onClearStrokes = { strokes = emptyList() },
                onRetake = {
                    ocrResult = null
                    step = ScannerStep.CAPTURE
                },
                onExtract = {
                    extractedPairs = VocabPairParser.parseLines(matchedLines)
                    step = ScannerStep.PREVIEW
                },
            )
        }
        ScannerStep.PREVIEW -> {
            ScannedWordsPreviewStep(
                repository = repository,
                nativeLang = nativeLang,
                initialPairs = extractedPairs,
                onBack = { step = ScannerStep.SELECT_REGION },
                onSaved = onSavedToList,
            )
        }
    }
}

private fun strokeHitsBox(stroke: List<Offset>, box: RectF, pad: Float): Boolean {
    if (stroke.isEmpty()) return false
    val l = box.left - pad
    val t = box.top - pad
    val r = box.right + pad
    val b = box.bottom + pad

    if (stroke.size == 1) {
        val pt = stroke[0]
        return pt.x in l..r && pt.y in t..b
    }

    for (i in 0 until stroke.lastIndex) {
        if (segmentIntersectsRect(stroke[i], stroke[i + 1], l, t, r, b)) {
            return true
        }
    }
    return false
}

private fun segmentIntersectsRect(
    p0: Offset,
    p1: Offset,
    left: Float,
    top: Float,
    right: Float,
    bottom: Float,
): Boolean {
    var t0 = 0f
    var t1 = 1f
    val dx = p1.x - p0.x
    val dy = p1.y - p0.y

    val tests = arrayOf(
        -dx to (p0.x - left),
        dx to (right - p0.x),
        -dy to (p0.y - top),
        dy to (bottom - p0.y),
    )

    for ((p, q) in tests) {
        if (p == 0f) {
            if (q < 0f) return false
        } else {
            val t = q / p
            if (p < 0f) {
                t0 = max(t0, t)
            } else {
                t1 = min(t1, t)
            }
            if (t0 > t1) return false
        }
    }
    return true
}

@Composable
private fun CameraCaptureStep(
    processing: Boolean,
    errorMsg: String?,
    onBack: () -> Unit,
    onImageCaptured: (Uri) -> Unit,
    onCaptureError: (String) -> Unit,
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current

    var hasCameraPerm by remember {
        mutableStateOf(
            ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) ==
                PackageManager.PERMISSION_GRANTED,
        )
    }
    val permLauncher = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) {
        hasCameraPerm = it
    }
    val galleryLauncher = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) onImageCaptured(uri)
    }

    LaunchedEffect(Unit) {
        if (!hasCameraPerm) {
            permLauncher.launch(Manifest.permission.CAMERA)
        }
    }

    var capturing by remember { mutableStateOf(false) }
    var torchEnabled by remember { mutableStateOf(false) }
    var hasFlash by remember { mutableStateOf(false) }
    val imageCapture = remember { ImageCapture.Builder().build() }
    val previewView = remember { PreviewView(context) }
    var cameraControl by remember { mutableStateOf<androidx.camera.core.CameraControl?>(null) }

    DisposableEffect(lifecycleOwner, hasCameraPerm) {
        if (!hasCameraPerm) {
            cameraControl = null
            hasFlash = false
            return@DisposableEffect onDispose {}
        }

        var disposed = false
        var boundProvider: ProcessCameraProvider? = null
        val cameraProviderFuture = ProcessCameraProvider.getInstance(context)
        cameraProviderFuture.addListener(
            {
                if (disposed) return@addListener
                runCatching {
                    val provider = cameraProviderFuture.get()
                    val preview = Preview.Builder().build().also {
                        it.surfaceProvider = previewView.surfaceProvider
                    }
                    provider.unbindAll()
                    val camera = provider.bindToLifecycle(
                        lifecycleOwner,
                        CameraSelector.DEFAULT_BACK_CAMERA,
                        preview,
                        imageCapture,
                    )
                    boundProvider = provider
                    cameraControl = camera.cameraControl
                    hasFlash = camera.cameraInfo.hasFlashUnit()
                }.onFailure {
                    onCaptureError("Unable to start camera preview")
                }
            },
            ContextCompat.getMainExecutor(context),
        )

        onDispose {
            disposed = true
            boundProvider?.unbindAll()
            cameraControl = null
            torchEnabled = false
        }
    }

    Box(modifier = Modifier.fillMaxSize().background(VoclangBlack)) {
        if (hasCameraPerm) {
            AndroidView(
                modifier = Modifier.fillMaxSize(),
                factory = { previewView },
            )
        } else {
            Column(
                modifier = Modifier.fillMaxSize().padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text("Camera permission is needed to scan book pages.", color = VoclangWhite)
                Spacer(Modifier.height(12.dp))
                Button(
                    onClick = { permLauncher.launch(Manifest.permission.CAMERA) },
                    colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                ) {
                    Text("Grant Camera Permission", fontWeight = FontWeight.Bold)
                }
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
                .align(Alignment.TopCenter),
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            IconButton(
                onClick = onBack,
                modifier = Modifier.clip(CircleShape).background(VoclangBlack.copy(alpha = 0.6f)),
            ) {
                Icon(painterResource(R.drawable.ic_arrow_left), contentDescription = "Back", tint = VoclangWhite, modifier = Modifier.size(22.dp))
            }
            if (hasCameraPerm && hasFlash) {
                IconButton(
                    onClick = {
                        torchEnabled = !torchEnabled
                        cameraControl?.enableTorch(torchEnabled)
                    },
                    modifier = Modifier.clip(CircleShape).background(VoclangBlack.copy(alpha = 0.6f)),
                ) {
                    Text(
                        text = if (torchEnabled) "ON" else "",
                        color = VoclangGreen,
                        fontWeight = FontWeight.Bold,
                        fontSize = 11.sp,
                    )
                    if (!torchEnabled) {
                        Icon(
                            painter = painterResource(R.drawable.ic_flash_temp),
                            contentDescription = "Torch",
                            tint = VoclangWhite,
                            modifier = Modifier.size(20.dp),
                        )
                    }
                }
            }
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .align(Alignment.BottomCenter)
                .background(VoclangBlack.copy(alpha = 0.65f))
                .padding(20.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            if (errorMsg != null) {
                Text(errorMsg, color = VoclangRed, fontSize = 13.sp)
                Spacer(Modifier.height(6.dp))
            }
            if (processing || capturing) {
                Text("Reading text locally (ML Kit)...", color = VoclangGreen, fontWeight = FontWeight.Bold)
            } else {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    IconButton(
                        onClick = {
                            galleryLauncher.launch(
                                PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly),
                            )
                        },
                        modifier = Modifier.size(52.dp).clip(CircleShape).background(VoclangGrayBg),
                    ) {
                        Icon(painterResource(R.drawable.ic_gallery_temp), contentDescription = "Gallery", tint = VoclangWhite, modifier = Modifier.size(22.dp))
                    }

                    IconButton(
                        enabled = hasCameraPerm && !capturing && !processing,
                        onClick = {
                            capturing = true
                            val file = File(context.cacheDir, "scan_${System.currentTimeMillis()}.jpg")
                            val outputOpts = ImageCapture.OutputFileOptions.Builder(file).build()
                            imageCapture.takePicture(
                                outputOpts,
                                ContextCompat.getMainExecutor(context),
                                object : ImageCapture.OnImageSavedCallback {
                                    override fun onImageSaved(outputFileResults: ImageCapture.OutputFileResults) {
                                        capturing = false
                                        onImageCaptured(Uri.fromFile(file))
                                    }

                                    override fun onError(exception: ImageCaptureException) {
                                        capturing = false
                                        runCatching { file.delete() }
                                        onCaptureError("Camera capture failed")
                                    }
                                },
                            )
                        },
                        modifier = Modifier.size(72.dp).clip(CircleShape).background(VoclangGreen),
                    ) {
                        Icon(
                            painter = painterResource(R.drawable.ic_camera_temp),
                            contentDescription = "Capture",
                            tint = VoclangBlack,
                            modifier = Modifier.size(30.dp),
                        )
                    }

                    Spacer(Modifier.size(52.dp))
                }
            }
        }
    }
}

@Composable
private fun RegionSelectStep(
    ocr: OcrResult,
    mode: SelectionMode,
    rectSelection: RectF,
    strokes: List<List<Offset>>,
    matchedLines: List<NormalizedOcrLine>,
    onModeChange: (SelectionMode) -> Unit,
    onRectChange: (RectF) -> Unit,
    onStartStroke: (Offset) -> Unit,
    onAppendStroke: (Offset) -> Unit,
    onClearStrokes: () -> Unit,
    onRetake: () -> Unit,
    onExtract: () -> Unit,
) {
    var boxSize by remember { mutableStateOf(IntSize.Zero) }

    val imageBounds = remember(boxSize, ocr.bitmap.width, ocr.bitmap.height) {
        if (boxSize.width == 0 || boxSize.height == 0) {
            RectF(0f, 0f, 0f, 0f)
        } else {
            val scale = min(
                boxSize.width.toFloat() / ocr.bitmap.width,
                boxSize.height.toFloat() / ocr.bitmap.height,
            )
            val w = ocr.bitmap.width * scale
            val h = ocr.bitmap.height * scale
            val left = (boxSize.width - w) / 2f
            val top = (boxSize.height - h) / 2f
            RectF(left, top, left + w, top + h)
        }
    }

    Column(modifier = Modifier.fillMaxSize().background(VoclangBlack)) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            OutlinedButton(onClick = onRetake) { Text("Retake", color = VoclangWhite) }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(
                    selected = mode == SelectionMode.RECTANGLE,
                    onClick = { onModeChange(SelectionMode.RECTANGLE) },
                    label = { Text("Rectangle") },
                )
                FilterChip(
                    selected = mode == SelectionMode.HIGHLIGHTER,
                    onClick = { onModeChange(SelectionMode.HIGHLIGHTER) },
                    label = { Text("Highlighter") },
                )
            }
        }

        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .onSizeChanged { boxSize = it },
        ) {
            Image(
                bitmap = ocr.bitmap.asImageBitmap(),
                contentDescription = "Captured page",
                contentScale = ContentScale.Fit,
                modifier = Modifier.fillMaxSize(),
            )
            if (mode == SelectionMode.RECTANGLE) {
                RectangleOverlay(
                    imageBounds = imageBounds,
                    selectionNorm = rectSelection,
                    onSelectionChange = onRectChange,
                )
            } else {
                HighlighterOverlay(
                    imageBounds = imageBounds,
                    strokes = strokes,
                    matchedLines = matchedLines,
                    onStartStroke = onStartStroke,
                    onAppendStroke = onAppendStroke,
                )
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth().padding(14.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (mode == SelectionMode.HIGHLIGHTER) {
                OutlinedButton(onClick = onClearStrokes) {
                    Text("Clear", color = VoclangWhite)
                }
            }
            Button(
                onClick = onExtract,
                enabled = matchedLines.isNotEmpty(),
                colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
                modifier = Modifier.weight(1f).height(48.dp),
            ) {
                Text("Extract Words (${matchedLines.size} lines)", fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun ScannedWordsPreviewStep(
    repository: VoclangRepository,
    nativeLang: String,
    initialPairs: List<ScannedWordPair>,
    onBack: () -> Unit,
    onSaved: (listId: Int) -> Unit,
) {
    val scope = rememberCoroutineScope()
    var pairs by remember(initialPairs) { mutableStateOf(initialPairs) }
    var createNewList by remember { mutableStateOf(true) }
    var newListName by remember { mutableStateOf("Scanned Words") }
    var targetLang by remember { mutableStateOf("en") }
    var langExpanded by remember { mutableStateOf(false) }

    var existingLists by remember { mutableStateOf<List<WordListDto>>(emptyList()) }
    var selectedExistingId by remember { mutableStateOf<Int?>(null) }
    var existingExpanded by remember { mutableStateOf(false) }
    var saving by remember { mutableStateOf(false) }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(Unit) {
        existingLists = runCatching { repository.getUserLists() }.getOrDefault(emptyList())
        selectedExistingId = existingLists.firstOrNull()?.id
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(VoclangBlack)
            .padding(16.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(onClick = onBack) {
                Icon(painterResource(R.drawable.ic_arrow_left), contentDescription = "Back", tint = VoclangWhite, modifier = Modifier.size(22.dp))
            }
            Text("Review Extracted Pairs", color = VoclangWhite, fontWeight = FontWeight.Bold, fontSize = 18.sp)
            IconButton(
                onClick = {
                    pairs = pairs.map { it.copy(word1 = it.word2, word2 = it.word1) }
                },
            ) {
                Icon(
                    painter = painterResource(R.drawable.ic_swap_temp),
                    contentDescription = "Swap Columns",
                    tint = VoclangGreen,
                    modifier = Modifier.size(22.dp),
                )
            }
        }

        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            FilterChip(
                selected = createNewList,
                onClick = { createNewList = true },
                label = { Text("Create New List") },
            )
            FilterChip(
                selected = !createNewList,
                onClick = { createNewList = false },
                enabled = existingLists.isNotEmpty(),
                label = { Text("Add to Existing") },
            )
        }

        Spacer(Modifier.height(8.dp))
        if (createNewList) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                OutlinedTextField(
                    value = newListName,
                    onValueChange = { newListName = it },
                    label = { Text("List Name") },
                    singleLine = true,
                    modifier = Modifier.weight(1f),
                )
                Box {
                    OutlinedButton(onClick = { langExpanded = true }) {
                        Text(VoclangLanguages.byCode(targetLang).name, color = VoclangWhite)
                    }
                    DropdownMenu(expanded = langExpanded, onDismissRequest = { langExpanded = false }) {
                        VoclangLanguages.latinScannerLanguages.forEach { lang ->
                            DropdownMenuItem(
                                text = { Text(lang.name) },
                                onClick = {
                                    targetLang = lang.code
                                    langExpanded = false
                                },
                            )
                        }
                    }
                }
            }
        } else {
            val selectedName = existingLists.find { it.id == selectedExistingId }?.listName ?: "Choose list"
            Box(modifier = Modifier.fillMaxWidth()) {
                OutlinedButton(onClick = { existingExpanded = true }, modifier = Modifier.fillMaxWidth()) {
                    Text(selectedName, color = VoclangWhite)
                }
                DropdownMenu(expanded = existingExpanded, onDismissRequest = { existingExpanded = false }) {
                    existingLists.forEach { list ->
                        DropdownMenuItem(
                            text = { Text(list.listName) },
                            onClick = {
                                selectedExistingId = list.id
                                existingExpanded = false
                            },
                        )
                    }
                }
            }
        }

        if (errorMsg != null) {
            Text(errorMsg!!, color = VoclangRed, fontSize = 13.sp, modifier = Modifier.padding(top = 6.dp))
        }

        Spacer(Modifier.height(10.dp))
        if (pairs.isEmpty()) {
            Text(
                "No pairs detected. Try adjusting your selection or adding words manually.",
                color = VoclangGrayLight,
                modifier = Modifier.weight(1f),
            )
        } else {
            LazyColumn(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                items(pairs, key = { it.id }) { pair ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(VoclangGrayBg)
                            .padding(10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        OutlinedTextField(
                            value = pair.word1,
                            onValueChange = { v ->
                                pairs = pairs.map { if (it.id == pair.id) it.copy(word1 = v) else it }
                            },
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                        )
                        OutlinedTextField(
                            value = pair.word2,
                            onValueChange = { v ->
                                pairs = pairs.map { if (it.id == pair.id) it.copy(word2 = v) else it }
                            },
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                        )
                        IconButton(
                            onClick = { pairs = pairs.filterNot { it.id == pair.id } },
                        ) {
                            Icon(painterResource(R.drawable.ic_x_mark), contentDescription = "Remove", tint = VoclangRed, modifier = Modifier.size(20.dp))
                        }
                    }
                }
            }
        }

        Spacer(Modifier.height(10.dp))
        Button(
            onClick = {
                val validPairs = pairs.filter { it.word1.isNotBlank() && it.word2.isNotBlank() }
                if (validPairs.isEmpty()) {
                    errorMsg = "At least one valid pair is required"
                    return@Button
                }
                saving = true
                errorMsg = null
                scope.launch {
                    runCatching {
                        val targetListId = if (createNewList) {
                            val id = repository.createListOfflineOrOnline(
                                name = newListName.trim().ifEmpty { "Scanned Words" },
                                langFrom = nativeLang,
                                langTo = targetLang,
                            )
                            id
                        } else {
                            selectedExistingId ?: error("No list selected")
                        }
                        repository.addWordsBatch(
                            listId = targetListId,
                            pairs = validPairs.map { it.word1.trim() to it.word2.trim() },
                            force = true,
                        )
                        repository.updateList(targetListId, status = "ready")
                        targetListId
                    }.onSuccess { savedId ->
                        onSaved(savedId)
                    }.onFailure {
                        errorMsg = "Could not save words (finish any open draft first)"
                    }
                    saving = false
                }
            },
            enabled = !saving && pairs.isNotEmpty(),
            colors = ButtonDefaults.buttonColors(containerColor = VoclangGreen, contentColor = VoclangBlack),
            modifier = Modifier.fillMaxWidth().height(48.dp),
        ) {
            Text(if (saving) "Saving..." else "Save ${pairs.size} Pairs", fontWeight = FontWeight.Bold)
        }
    }
}

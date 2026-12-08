package com.voclang.ui.navigation

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.res.painterResource
import com.voclang.R
import androidx.compose.material3.Icon
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.material3.CircularProgressIndicator
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.voclang.audio.SoundPlayer
import com.voclang.data.repository.VoclangRepository
import com.voclang.ui.auth.AuthScreen
import com.voclang.ui.editor.ListEditorScreen
import com.voclang.ui.home.HomeScreen
import com.voclang.ui.leaderboard.LeaderboardScreen
import com.voclang.ui.profile.ProfileScreen
import com.voclang.ui.scanner.BookScannerFlow
import com.voclang.ui.search.SearchScreen
import com.voclang.ui.stats.StatisticsScreen
import com.voclang.ui.test.TestFlowScreen
import com.voclang.ui.test.TestViewModel
import com.voclang.ui.theme.VoclangBlack
import com.voclang.ui.theme.VoclangGrayBg
import com.voclang.ui.theme.VoclangGrayLight
import com.voclang.ui.theme.VoclangGreen
import com.voclang.ui.theme.VoclangWhite
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch

@Composable
fun VoclangNavGraph(
    repository: VoclangRepository,
    soundPlayer: SoundPlayer,
    appScope: CoroutineScope,
) {
    val navController = rememberNavController()
    val scope = rememberCoroutineScope()
    val cachedUser by repository.cachedUserFlow.collectAsState(initial = null)
    val offlineMode by repository.offlineModeFlow.collectAsState(initial = false)

    var initialized by remember { mutableStateOf(false) }
    var startDest by remember { mutableStateOf("auth") }

    LaunchedEffect(Unit) {
        val (initialUser, initialOffline) = repository.readInitialSessionState()
        val hasSession = (repository.hasToken() && initialUser != null) || initialOffline
        startDest = if (hasSession) "main" else "auth"
        initialized = true
        if (repository.hasToken()) {
            repository.refreshMe()
        }
    }

    if (!initialized) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(VoclangBlack),
            contentAlignment = Alignment.Center,
        ) {
            CircularProgressIndicator(color = VoclangGreen)
        }
        return
    }

    var activeTab by rememberSaveable { mutableIntStateOf(0) }
    val tabPagerState = rememberPagerState(initialPage = activeTab, pageCount = { 4 })

    LaunchedEffect(activeTab) {
        if (tabPagerState.currentPage != activeTab) {
            tabPagerState.animateScrollToPage(
                page = activeTab,
                animationSpec = tween(durationMillis = 260, easing = CubicBezierEasing(0.25f, 0.1f, 0.25f, 1.0f)),
            )
        }
    }

    val navBackStack by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStack?.destination?.route
    val showBottomBar = currentRoute == "main"

    Scaffold(
        containerColor = VoclangBlack,
        bottomBar = {
            if (showBottomBar) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(VoclangBlack)
                        .navigationBarsPadding()
                        .height(62.dp)
                        .padding(horizontal = 12.dp),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    WebNavItem(
                        selected = activeTab == 0,
                        onClick = { activeTab = 0 },
                    ) { tint ->
                        Icon(
                            painter = painterResource(R.drawable.ic_home),
                            contentDescription = "Home",
                            tint = tint,
                            modifier = Modifier.size(28.dp),
                        )
                    }
                    WebNavItem(
                        selected = activeTab == 1,
                        onClick = { activeTab = 1 },
                    ) { tint ->
                        Icon(
                            painter = painterResource(R.drawable.ic_crown),
                            contentDescription = "Leaderboards",
                            tint = tint,
                            modifier = Modifier.size(28.dp),
                        )
                    }
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(RoundedCornerShape(13.dp))
                            .background(VoclangGreen)
                            .clickable(
                                interactionSource = remember { MutableInteractionSource() },
                                indication = null,
                                onClick = { navController.navigate("create") },
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        Canvas(modifier = Modifier.size(20.dp)) {
                            val stroke = 3.dp.toPx()
                            val half = size.minDimension / 2f
                            drawLine(
                                color = VoclangBlack,
                                start = Offset(half, 1.dp.toPx()),
                                end = Offset(half, size.height - 1.dp.toPx()),
                                strokeWidth = stroke,
                                cap = StrokeCap.Round,
                            )
                            drawLine(
                                color = VoclangBlack,
                                start = Offset(1.dp.toPx(), half),
                                end = Offset(size.width - 1.dp.toPx(), half),
                                strokeWidth = stroke,
                                cap = StrokeCap.Round,
                            )
                        }
                    }
                    WebNavItem(
                        selected = activeTab == 2,
                        onClick = { activeTab = 2 },
                    ) { tint ->
                        Icon(
                            painter = painterResource(R.drawable.ic_stats),
                            contentDescription = "Statistics",
                            tint = tint,
                            modifier = Modifier.size(28.dp),
                        )
                    }
                    WebNavItem(
                        selected = activeTab == 3,
                        onClick = { activeTab = 3 },
                    ) { tint ->
                        Icon(
                            painter = painterResource(R.drawable.ic_profile),
                            contentDescription = "Profile",
                            tint = tint,
                            modifier = Modifier.size(28.dp),
                        )
                    }
                }
            }
        },
    ) { padding ->
        NavHost(
            navController = navController,
            startDestination = startDest,
            enterTransition = { fadeIn(animationSpec = tween(160)) },
            exitTransition = { fadeOut(animationSpec = tween(130)) },
            popEnterTransition = { fadeIn(animationSpec = tween(160)) },
            popExitTransition = { fadeOut(animationSpec = tween(130)) },
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
        ) {
            composable("auth") {
                AuthScreen(
                    repository = repository,
                    onAuthenticated = {
                        activeTab = 0
                        navController.navigate("main") {
                            popUpTo("auth") { inclusive = true }
                        }
                    },
                    onContinueOffline = {
                        activeTab = 0
                        navController.navigate("main") {
                            popUpTo("auth") { inclusive = true }
                        }
                    },
                )
            }
            composable("main") {
                HorizontalPager(
                    state = tabPagerState,
                    beyondViewportPageCount = 3,
                    userScrollEnabled = false,
                    modifier = Modifier.fillMaxSize(),
                ) { page ->
                    when (page) {
                        0 -> HomeScreen(
                            repository = repository,
                            user = cachedUser,
                            isOfflineMode = offlineMode,
                            onOpenSearch = { navController.navigate("search") },
                            onOpenTest = { type, id -> navController.navigate("test/$type/$id") },
                            onEditList = { id -> navController.navigate("editor/$id") },
                            onRequireLogin = {
                                scope.launch {
                                    repository.exitOfflineMode()
                                    navController.navigate("auth")
                                }
                            },
                        )
                        1 -> LeaderboardScreen(
                            repository = repository,
                            isOfflineMode = offlineMode,
                            onRequireLogin = {
                                scope.launch {
                                    repository.exitOfflineMode()
                                    navController.navigate("auth")
                                }
                            },
                        )
                        2 -> StatisticsScreen(
                            repository = repository,
                            user = cachedUser,
                            isOfflineMode = offlineMode,
                            onRequireLogin = {
                                scope.launch {
                                    repository.exitOfflineMode()
                                    navController.navigate("auth")
                                }
                            },
                        )
                        else -> ProfileScreen(
                            repository = repository,
                            user = cachedUser,
                            isOfflineMode = offlineMode,
                            onLoggedOut = {
                                navController.navigate("auth") {
                                    popUpTo(0) { inclusive = true }
                                }
                            },
                            onRequireLogin = {
                                scope.launch {
                                    repository.exitOfflineMode()
                                    navController.navigate("auth")
                                }
                            },
                        )
                    }
                }
            }
            composable("search") {
                SearchScreen(
                    repository = repository,
                    onBack = { navController.popBackStack() },
                    onSelectTest = { id -> navController.navigate("test/builtin/$id") },
                )
            }
            composable(
                route = "test/{type}/{listId}",
                arguments = listOf(
                    navArgument("type") { type = NavType.StringType },
                    navArgument("listId") { type = NavType.IntType },
                ),
            ) { entry ->
                val testType = entry.arguments?.getString("type") ?: "builtin"
                val listId = entry.arguments?.getInt("listId") ?: 0
                val vm: TestViewModel = viewModel(
                    viewModelStoreOwner = entry,
                    factory = object : ViewModelProvider.Factory {
                        @Suppress("UNCHECKED_CAST")
                        override fun <T : ViewModel> create(modelClass: Class<T>): T {
                            return TestViewModel(repository, soundPlayer, appScope) as T
                        }
                    },
                )
                TestFlowScreen(
                    viewModel = vm,
                    testType = testType,
                    listId = listId,
                    onExitHome = { navController.popBackStack("main", inclusive = false) },
                )
            }
            composable("editor/new") {
                ListEditorScreen(
                    repository = repository,
                    initialListId = null,
                    nativeLang = cachedUser?.userLanguage ?: "en",
                    onDone = { navController.popBackStack() },
                )
            }
            composable(
                route = "editor/{listId}",
                arguments = listOf(navArgument("listId") { type = NavType.IntType }),
            ) { entry ->
                val listId = entry.arguments?.getInt("listId")
                ListEditorScreen(
                    repository = repository,
                    initialListId = listId,
                    nativeLang = cachedUser?.userLanguage ?: "en",
                    onDone = { navController.popBackStack() },
                )
            }
            composable("create") {
                CreateTestChoiceScreen(
                    onBack = { navController.popBackStack() },
                    onScanBook = { navController.navigate("scanner") },
                    onCreateManual = { navController.navigate("editor/new") },
                )
            }
            composable("scanner") {
                BookScannerFlow(
                    repository = repository,
                    nativeLang = cachedUser?.userLanguage ?: "en",
                    onExit = { navController.popBackStack() },
                    onSavedToList = { savedId ->
                        navController.navigate("test/custom/$savedId") {
                            popUpTo("main") { inclusive = false }
                        }
                    },
                )
            }
        }
    }
}

@Composable
private fun CreateTestChoiceScreen(
    onBack: () -> Unit,
    onScanBook: () -> Unit,
    onCreateManual: () -> Unit,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(VoclangBlack)
            .padding(20.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clickable(
                        interactionSource = remember { MutableInteractionSource() },
                        indication = null,
                        onClick = onBack,
                    ),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    painter = painterResource(R.drawable.ic_arrow_left),
                    contentDescription = "Back",
                    tint = VoclangWhite,
                    modifier = Modifier.size(28.dp),
                )
            }
            Spacer(Modifier.width(10.dp))
            Text(
                text = "Create Test",
                color = VoclangWhite,
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
            )
        }

        Spacer(Modifier.height(32.dp))

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clickable(
                    interactionSource = remember { MutableInteractionSource() },
                    indication = null,
                    onClick = onScanBook,
                )
                .padding(vertical = 22.dp, horizontal = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(18.dp),
        ) {
            Icon(
                painter = painterResource(R.drawable.ic_camera_temp),
                contentDescription = null,
                tint = VoclangGreen,
                modifier = Modifier.size(42.dp),
            )
            Column(modifier = Modifier.weight(1f)) {
                Text("Scan from Book", color = VoclangWhite, fontWeight = FontWeight.Bold, fontSize = 19.sp)
                Spacer(Modifier.height(4.dp))
                Text(
                    "Take a photo and highlight words to learn offline",
                    color = VoclangGrayLight,
                    fontSize = 13.sp,
                )
            }
            Icon(
                painter = painterResource(R.drawable.ic_arrow_right),
                contentDescription = null,
                tint = VoclangGrayLight,
                modifier = Modifier.size(18.dp),
            )
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(1.dp)
                .background(com.voclang.ui.theme.VoclangGray.copy(alpha = 0.45f)),
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clickable(
                    interactionSource = remember { MutableInteractionSource() },
                    indication = null,
                    onClick = onCreateManual,
                )
                .padding(vertical = 22.dp, horizontal = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(18.dp),
        ) {
            Icon(
                painter = painterResource(R.drawable.ic_edit),
                contentDescription = null,
                tint = VoclangGreen,
                modifier = Modifier.size(42.dp),
            )
            Column(modifier = Modifier.weight(1f)) {
                Text("Create Manual List", color = VoclangWhite, fontWeight = FontWeight.Bold, fontSize = 19.sp)
                Spacer(Modifier.height(4.dp))
                Text(
                    "Type custom word pairs directly",
                    color = VoclangGrayLight,
                    fontSize = 13.sp,
                )
            }
            Icon(
                painter = painterResource(R.drawable.ic_arrow_right),
                contentDescription = null,
                tint = VoclangGrayLight,
                modifier = Modifier.size(18.dp),
            )
        }
    }
}

@Composable
private fun WebNavItem(
    selected: Boolean,
    onClick: () -> Unit,
    iconContent: @Composable (tint: Color) -> Unit,
) {
    val progress by animateFloatAsState(
        targetValue = if (selected) 1f else 0f,
        animationSpec = tween(
            durationMillis = 300,
            easing = CubicBezierEasing(0.25f, 0.1f, 0.25f, 1.0f),
        ),
        label = "navProgress",
    )
    val liftPx = with(LocalDensity.current) { 2.5.dp.toPx() }
    val tint = lerp(VoclangGrayLight, VoclangGreen, progress)

    Column(
        modifier = Modifier
            .size(width = 52.dp, height = 50.dp)
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = onClick,
            ),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Box(
            modifier = Modifier.graphicsLayer {
                translationY = -progress * liftPx
            },
            contentAlignment = Alignment.Center,
        ) {
            iconContent(tint)
        }
        Spacer(Modifier.height(4.dp))
        Box(
            modifier = Modifier
                .width(26.dp)
                .height(3.dp)
                .graphicsLayer {
                    scaleX = progress
                    alpha = progress
                }
                .clip(RoundedCornerShape(50))
                .background(VoclangGreen),
        )
    }
}

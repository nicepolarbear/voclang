// import { words } from './words.js'; // Może być usunięte po migracji
let testWords = []; // Będzie ładowane dynamicznie

document.body.innerHTML += `
    <div id="main"></div>
    <div id="advancedSearch"></div>
    <div id="words"></div>
    <div id="test"></div>
    <div id="correct"></div>
    <div id="testEnd"></div>
    <div id="review"></div>
    <div id="restart"></div>
    <div id="editor"></div>
`;

const soundWrong = new Audio("./sounds/wrong.mp3");
soundWrong.volume = 0.01;
const soundCorrect = new Audio("./sounds/correct.mp3");

function playSound(soundEx) {
    const sound = soundEx.cloneNode();
    sound.volume = 0.05;
    sound.play();
}

let selectedWords = [];
let correctWords = [];
let firstAttemptWords = [];
let secondAttemptWords = [];
let thirdAttemptWords = [];
let fourthAttemptWords = [];
let activeCustomListWords = [];

const mainWindow = document.getElementById("main");
const wordsWindow = document.getElementById("words");
const testWindow = document.getElementById("test");
const testEndWindow = document.getElementById("testEnd");
const reviewWindow = document.getElementById("review");
const restartWindow = document.getElementById("restart");
const editorWindow = document.getElementById("editor");
const advancedSearchWindow = document.getElementById("advancedSearch");

let randomnumber = 0;
let letterCount = 0;
let answerInput = "";
let score = 0;
let wrong = 0;
let scoreInfo = false;
let idkCheck = 0;
let selectAll = false;
let lastSide = localStorage.getItem("lastActiveSide");

// --- ZMIENNE DLA KREATORA TESTÓW ---
let tempTestName = "";
let tempLangFrom = "pl";
let tempLangTo = "en";
let currentTargetLangName = "English"; // Do wyświetlania "What is the English word..."

// --- ZAKTUALIZOWANA LISTA JĘZYKÓW ---
const availableLanguages = {
    "pl": { name: "Polish", flag: "images/flag-polish.png" },
    "en": { name: "English", flag: "images/flag-english.png" },
    "de": { name: "German", flag: "images/flag-german.png" },
    "fr": { name: "French", flag: "images/flag-french.png" },
    "es": { name: "Spanish", flag: "images/flag-spanish.png" },
    "it": { name: "Italian", flag: "images/flag-italian.png" },
    "ru": { name: "Russian", flag: "images/flag-russian.png" }
};

// --- SYSTEM LICZENIA CZASU I AFK ---
let sessionTimeSeconds = 0;
let testTimerInterval = null;
let afkTimeout = null;
let isAfk = false;

function startTestTimers() {
    stopTestTimers(); // Upewniamy się, że nie ma starych liczników
    sessionTimeSeconds = 0;
    isAfk = false;

    testTimerInterval = setInterval(() => {
        if (!isAfk) sessionTimeSeconds++;
    }, 1000); // Dodajemy 1 sekundę co sekundę

    resetAfkTimer();
}

async function stopTestTimers() {
    clearInterval(testTimerInterval);
    clearTimeout(afkTimeout);

    // Jeśli spędzono jakikolwiek czas, wyślij go do bazy
    if (sessionTimeSeconds > 0) {
        const savedUserStr = localStorage.getItem('voclang_user');
        if (savedUserStr) {
            const user = JSON.parse(savedUserStr);
            const now = new Date();
            const clientDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

            try {
                const res = await fetch('http://localhost:3000/update-time', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: user.id, timeToAdd: sessionTimeSeconds, clientDate })
                });
                if (res.ok) {
                    const updatedUser = await res.json();
                    localStorage.setItem('voclang_user', JSON.stringify(updatedUser));
                }
            } catch (e) { console.error("Error saving time:", e); }
        }
        sessionTimeSeconds = 0; // Reset po wysłaniu
    }
}
window.stopTestTimers = stopTestTimers;

function resetAfkTimer() {
    if (isAfk) return; // Jeśli już jest AFK, czekamy aż kliknie "I'm back"
    clearTimeout(afkTimeout);
    afkTimeout = setTimeout(showAfkModal, 60000); // 1 minuta (60000 ms)
}

function showAfkModal() {
    isAfk = true;

    const overlay = document.createElement('div');
    overlay.id = "afkOverlay";
    overlay.className = "modal-overlay";
    overlay.innerHTML = `
        <div class="modal-box text-center">
            <h1 class="modal-title">Are you still there?</h1>
            <p class="modal-subtitle">You were AFK for more than one minute!</p>
            <button class="button mx-auto" onclick="returnFromAfk()">I'm back!</button>
        </div>
    `;
    document.body.appendChild(overlay);

    const testContainer = document.getElementById("testContainer");
    if (testContainer) testContainer.style.filter = "blur(10px)";
}
window.showAfkModal = showAfkModal;

function returnFromAfk() {
    const overlay = document.getElementById("afkOverlay");
    if (overlay) overlay.remove();

    const testContainer = document.getElementById("testContainer");
    if (testContainer) testContainer.style.filter = "none";

    isAfk = false;
    resetAfkTimer(); // Odpalamy timer od nowa
}
window.returnFromAfk = returnFromAfk;

// Nasłuchiwacz aktywności - każde wciśnięcie klawisza podczas testu resetuje AFK
document.addEventListener("keydown", () => {
    if (document.getElementById("test").style.display === "flex") {
        resetAfkTimer();
    }
});

window.getDualFlagHTML = function (langFrom, langTo) {
    const lTo = langTo || 'en';
    const flag = availableLanguages[lTo] ? availableLanguages[lTo].flag : 'images/flag-english.png';

    return `
        <div class="dual-flag-wrapper">
            <img src="${flag}" class="single-flag-img">
        </div>
    `;
}

let activeTestType = null;
let activeTestId = null;

async function addTest(type, testId, name, langFrom = 'pl', langTo = 'en') {
    activeTestType = type;
    activeTestId = testId;

    const savedUser = localStorage.getItem('voclang_user');
    if (!savedUser) return;
    const user = JSON.parse(savedUser);

    try {
        await fetch('http://localhost:3000/add-recent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: user.id, type: type, testId: testId, name: name, langFrom: langFrom, langTo: langTo
            })
        });
    } catch (e) { console.error(e); }
}
window.addTest = addTest;

function underscore(id) {
    let ids = ["homePageIcon", "leaderboardsIcon", "informationsIcon", "settingsIcon", "notificationsIcon", "statisticsIcon", "profileIcon"]
    if (ids.includes(id)) ids.splice(ids.indexOf(id), 1);

    for (let i of ids) {
        let el = document.getElementById(i);
        if (el) el.classList.remove("hover");
    };

    document.getElementById(id).classList.add("hover");
    localStorage.setItem("lastActiveSide", id);
}


window.userMastery = { words: {}, tests: {} };

async function loadMasteryData() {
    const savedUserStr = localStorage.getItem('voclang_user');
    if (!savedUserStr) return;
    try {
        const user = JSON.parse(savedUserStr);
        const res = await fetch(`http://localhost:3000/mastery/${user.id}`);
        if (res.ok) {
            const data = await res.json();
            window.userMastery = { words: {}, tests: {} };
            data.words.forEach(w => { window.userMastery.words[w.word_string] = w.streak; });
            data.tests.forEach(t => {
                if (!window.userMastery.tests[t.test_type]) window.userMastery.tests[t.test_type] = {};
                window.userMastery.tests[t.test_type][t.test_id] = t.streak;
            });
        }
    } catch (e) { console.error("Error loading mastery", e); }
}

function generateStarsHTML(streakStr) {
    const streak = parseInt(streakStr) || 0;
    let starsHtml = `<div class="stars-container" style="display:flex; gap:4px; align-items:center; justify-content:center;">`;
    for (let i = 1; i <= 3; i++) {
        if (i <= streak) {
            starsHtml += `<div class="icon-masked-not-absolute mask-star" style="width:16px; height:16px; background-color: var(--green);"></div>`;
        } else {
            starsHtml += `<div class="icon-masked-not-absolute mask-star" style="width:16px; height:16px; background-color: var(--background-black);"></div>`;
        }
    }
    starsHtml += `</div>`;
    return starsHtml;
}

async function displayMainMenu() {
    await loadMasteryData();
    mainWindow.style = "flex";

    mainWindow.innerHTML = `
        <header>
            <div class="leftSide">
                <div class="mask-logo"></div>
                <p id="mainTittle">Voclang</p>
                
                <div class="line navIconContainer" id="homePageIcon" onclick="displayHomePage()">
                    <div class="navIcons iconHover icon-masked mask-home-green"></div>
                    <div class="navIcons iconBase icon-masked mask-home-white"></div>
                </div>
                
                <div class="line navIconContainer" id="leaderboardsIcon" onclick="displayLeaderboards()">
                    <div class="navIcons iconHover icon-masked mask-crown-green"></div>
                    <div class="navIcons iconBase icon-masked mask-crown-white"></div>
                </div>
                
                <div class="line navIconContainer" id="informationsIcon" onclick="displayInformation()">
                    <div class="navIcons iconHover icon-masked mask-info-green"></div>
                    <div class="navIcons iconBase icon-masked mask-info-white"></div>
                </div>
                
                <div class="line navIconContainer" id="settingsIcon" onclick="displaySettings()">
                    <div class="navIcons iconHover icon-masked mask-settings-green"></div>
                    <div class="navIcons iconBase icon-masked mask-settings-white"></div>
                </div>
            </div>
            <div class="rightSide">
                <div class="line navIconContainer" id="notificationsIcon" onclick="displayNotifications()">
                    <div class="navIcons iconHover icon-masked mask-notification-green"></div>
                    <div class="navIcons iconBase icon-masked mask-notification-white"></div>
                </div>
                
                <div class="line navIconContainer" id="statisticsIcon" onclick="displayStatistics()">
                    <div class="navIcons iconHover icon-masked mask-stats-green"></div>
                    <div class="navIcons iconBase icon-masked mask-stats-white"></div>
                </div>
                
                <div class="line navIconContainer" id="profileIcon" onclick="displayProfile()">
                    <div class="navIcons iconHover icon-masked mask-profile-green"></div>
                    <div class="navIcons iconBase icon-masked mask-profile-white"></div>
                </div>
            </div>
        </header>
        <div id="mainMenuContent"></div>
    `;

    lastSide = localStorage.getItem("lastActiveSide");

    if (lastSide === "leaderboardsIcon") displayLeaderboards();
    else if (lastSide === "informationsIcon") displayInformation();
    else if (lastSide === "settingsIcon") displaySettings();
    else if (lastSide === "notificationsIcon") displayNotifications();
    else if (lastSide === "statisticsIcon") displayStatistics();
    else if (lastSide === "profileIcon") displayProfile();
    else displayHomePage();
}
window.displayMainMenu = displayMainMenu;
displayMainMenu()

function displayHomePage() {
    const header = document.querySelector('header');
    if (header) header.style.display = 'flex';

    underscore("homePageIcon");

    const savedUser = localStorage.getItem('voclang_user');
    let userData = { hours_spent: 0, learned_words: 0, xp_points: 0, streak: 0 };
    if (savedUser) { try { userData = JSON.parse(savedUser); } catch (e) { console.error(e); } }

    const totalSecs = userData.total_time_seconds || 0;
    const hours = Math.floor(totalSecs / 3600);
    const minutes = Math.floor((totalSecs % 3600) / 60);
    const seconds = totalSecs % 60;

    let timeString = "0s";
    if (totalSecs >= 86400) {
        timeString = `${Math.floor(totalSecs / 86400)}d`;
    } else if (totalSecs >= 3600) {
        timeString = `${Math.floor(totalSecs / 3600)}h`;
    } else if (totalSecs >= 60) {
        timeString = `${Math.floor(totalSecs / 60)}m`;
    } else {
        timeString = `${totalSecs}s`;
    }

    const xp = userData.xp_points || 0;
    const xpPerLevel = 1000;
    const level = Math.floor(xp / xpPerLevel) + 1;
    const currentLevelXp = xp % xpPerLevel;
    const progressPercent = (currentLevelXp / xpPerLevel) * 100;

    // SVG Progress Circle Calculations
    const r = 56;
    const c = 2 * Math.PI * r;
    const offset = c - (progressPercent / 100) * c;

    document.getElementById("mainMenuContent").innerHTML = `
        <div id="homePageContent">
            <div class="homePageContainer">
                
                <div id="readyTestsHeader" class="search-header-container" onclick="displayAdvancedSearch()">
                    <div id="toggleSearchWrapper" class="icon-wrapper">
                        <img src="images/search-white.png" class="search-icon-img" alt="Search">
                    </div>
                    <div class="text-overlay-wrapper">
                        <h1 class="static-title-h1">Ready to use tests</h1>
                        <span class="click-for-more-hint">click to search</span>
                    </div>
                </div>

                <div id="readyToUseTest" class="homePageElement"> </div>
            </div>
            
            <div class="verticalLine"></div>
            
            <div class="homePageContainer">
                <h1>Recently used</h1>
                <div id="recentlyUsedTest" class="homePageElement2">  </div>
                
                <h1>Create your own test</h1>
                <div id="createOwnTest" class="homePageElement3" onclick="displayCreateOwnTest()">
                    <div id="createOwnTestButton">+</div>
                </div>
                
                <h1>Your tests</h1>
                <div class="homePageElement35" id="userTestsContainer">
                    <div id="noOwnTestsDisplay">Loading your tests...</div>
                </div>
            </div>
            <div class="verticalLine"></div>
            <div class="homePageContainer">
                <h1>Your streak </h1>
                <div id="streakCounter" class="homePageElement4">
                    <div id="streakInfo">
                        <div class="icon-masked" id="streakIcon"></div>
                        <a id="big">${userData.streak ?? 0}</a><a id="streakInfoDays">&nbsp;days</a>
                    </div>
                    <div id="streakWeek">
                        <div class="weekDay"><p class="weekday-label">M</p><div class="streak-day-wrapper"><div class="icon-masked-not-absolute streak-icon-layer streak-circle-base"></div></div></div>
                        <div class="weekDay"><p class="weekday-label">T</p><div class="streak-day-wrapper"><div class="icon-masked-not-absolute streak-icon-layer streak-circle-base"></div></div></div>
                        <div class="weekDay"><p class="weekday-label">W</p><div class="streak-day-wrapper"><div class="icon-masked-not-absolute streak-icon-layer streak-circle-base"></div></div></div>
                        <div class="weekDay"><p class="weekday-label">T</p><div class="streak-day-wrapper"><div class="icon-masked-not-absolute streak-icon-layer streak-circle-base"></div></div></div>
                        <div class="weekDay"><p class="weekday-label">F</p><div class="streak-day-wrapper"><div class="icon-masked-not-absolute streak-icon-layer streak-circle-base"></div></div></div>
                        <div class="weekDay"><p class="weekday-label">S</p><div class="streak-day-wrapper"><div class="icon-masked-not-absolute streak-icon-layer streak-circle-base"></div></div></div>
                        <div class="weekDay"><p class="weekday-label">S</p><div class="streak-day-wrapper"><div class="icon-masked-not-absolute streak-icon-layer streak-circle-base"></div></div></div>
                    </div>
                </div>
                <div id="homePageElement5">
                    <div id="firstRow">
                        <div class="homePageElement5tile time-spent-tile">
                            <div class="icon-masked-not-absolute mask-clock"></div>
                            <p class="time-spent-text">Time spend<br>learning: <span class="time-spent-value">${timeString}</span></p>
                        </div>
                        <div class="homePageElement5tile words-learned-tile">
                            <div class="icon-masked-not-absolute mask-learning"></div>
                            <p class="words-learned-text" style="text-align: center;">Words learned:<br><span style="font-size: 1.1em; font-weight: bold;">${userData.learned_words}</span></p>
                        </div>
                    </div>
                    <div id="secondRow">
                        <div class="homePageElementProgressBar xp-circular-tile">
                            <svg class="circular-progress-svg" viewBox="0 0 120 120">
                                <circle class="bg-circle" cx="60" cy="60" r="${r}"></circle>
                                <circle class="progress-circle" cx="60" cy="60" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${offset}"></circle>
                            </svg>
                            <div class="inner-circle-svg">
                                <span class="lvl-text">Lvl: ${level}</span>
                                <span class="xp-text-small">${currentLevelXp}/${xpPerLevel} XP</span>
                            </div>
                        </div>
                        <div class="homePageElement5tile trophies-tile">
                            <div class="icon-masked-not-absolute mask-trophy"></div>
                            <p class="trophies-text" style="text-align: center; margin-top: 5px; margin-bottom: 10px;">Your achievements:<br><span style="font-size: 1.4em; font-weight: bold;">0 / 12</span></p>
                            <div class="achievements-progress-bar-container">
                                <div class="achievements-progress-bar-fill" style="width: 0%;"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    renderReadyToUseTests("");
    loadRecentTests();

    const toggleWrapper = document.getElementById('toggleSearchWrapper');
    const headerContainer = document.getElementById('readyTestsHeader');
    const searchInput = document.getElementById('readyTestSearchInput');

    if (toggleWrapper && headerContainer && searchInput) {
        toggleWrapper.addEventListener('click', () => {
            headerContainer.classList.toggle('search-is-active');

            if (headerContainer.classList.contains('search-is-active')) {
                searchInput.focus();
            } else {
                searchInput.value = "";
                searchInput.blur();
                renderReadyToUseTests("");
            }
        });

        searchInput.addEventListener('input', (e) => {
            renderReadyToUseTests(e.target.value);
        });
    }

    if (userData && userData.id) {
        loadUserTests(userData.id);
        renderWeeklyStreak(userData);
    }
}
window.displayHomePage = displayHomePage;

function displayAdvancedSearch() {
    // Ukrywamy główne okno (wraz z nagłówkiem)
    mainWindow.style.display = "none";

    advancedSearchWindow.style.display = "flex";

    advancedSearchWindow.innerHTML = `
        <div class="advanced-search-header">
            <div class="search-title-container">
                <h1>Search Tests</h1>
                <div class="search-title-icon"></div>
            </div>
            <button class="exit-search-btn" onclick="closeAdvancedSearch()">
                <div class="exit-icon"></div>
                Exit
            </button>
        </div>

        <div class="filters-row">
            <div class="filter-group">
                <label class="filter-label">Language</label>
                <select id="filterLang" class="filter-select" onchange="renderAdvancedSearchResults()">
                    <option value="all">All Languages</option>
                    <option value="en">English</option>
                    <option value="de">German</option>
                </select>
            </div>
            <div class="filter-group">
                <label class="filter-label">Level</label>
                <select id="filterLevel" class="filter-select" onchange="renderAdvancedSearchResults()">
                    <option value="all">All Levels</option>
                    <option value="A1">A1</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                    <option value="C1">C1</option>
                    <option value="C2">C2</option>
                </select>
            </div>
            <div class="filter-group">
                <label class="filter-label">Type</label>
                <select id="filterType" class="filter-select" onchange="renderAdvancedSearchResults()">
                    <option value="all">All Types</option>
                    <option value="noun">Noun</option>
                    <option value="verb">Verb</option>
                    <option value="adjective">Adjective</option>
                    <option value="mixed">Mixed</option>
                    <option value="other">Other</option>
                </select>
            </div>
        </div>

        <div class="advanced-search-input-container">
            <input type="text" id="advancedSearchInput" class="advanced-search-input" placeholder="Search by name..." autocomplete="off">
        </div>

        <div id="advancedResultsGrid" class="advanced-results-grid">
            <p class="empty-list-text">Loading tests...</p>
        </div>
    `;

    document.getElementById('advancedSearchInput').addEventListener('input', renderAdvancedSearchResults);
    renderAdvancedSearchResults();
}
window.displayAdvancedSearch = displayAdvancedSearch;

function closeAdvancedSearch() {
    advancedSearchWindow.style.display = "none";
    mainWindow.style.display = "block";
}
window.closeAdvancedSearch = closeAdvancedSearch;

async function renderAdvancedSearchResults() {
    const grid = document.getElementById('advancedResultsGrid');
    if (!grid) return;

    const lang = document.getElementById('filterLang').value;
    const level = document.getElementById('filterLevel').value;
    const type = document.getElementById('filterType').value;
    const search = document.getElementById('advancedSearchInput').value;

    try {
        const response = await fetch(`http://localhost:3000/api/public-tests?lang=${lang}&level=${level}&type=${type}&search=${search}`);
        if (!response.ok) throw new Error("Failed to load public tests");
        const tests = await response.json();

        grid.innerHTML = "";
        if (tests.length === 0) {
            grid.innerHTML = `<p class="empty-list-text">No tests found matching your filters.</p>`;
            return;
        }

        tests.forEach(test => {
            const displayCode = (test.lang_to === 'pl') ? test.lang_from : test.lang_to;
            const langName = availableLanguages[displayCode]?.name || "English";
            const flagSrc = availableLanguages[displayCode]?.flag || "images/flag-english.png";

            grid.innerHTML += `
                <div class="readyTestElement homePageTest">
                    <div class="innerHomePageTest new-tile-layout" onclick="displayPublicWords(${test.id}, '${test.list_name}', '${test.lang_from}', '${test.lang_to}')">
                        <div class="leftSide flex-row-center" style="gap: 15px;">
                            <img src="${flagSrc}" style="width: 35px; border-radius: 6px;">
                            <div class="tile-text-content">
                                <p class="test-header-text"><b>${langName} ${test.level} - ${test.word_type}</b></p>
                                <p class="test-description-text">${test.list_name}</p>
                            </div>
                        </div>
                        <div class="rightSide iconContainer">
                            <div class="icon iconHover icon-masked mask-play-green" style="width: 30px; height: 30px;"></div>
                            <div class="icon iconBase icon-masked mask-play-white" style="width: 30px; height: 30px;"></div>
                        </div>
                    </div>
                </div>
            `;
        });
    } catch (err) {
        console.error("Search error:", err);
        grid.innerHTML = `<p class="empty-list-text" style="color: var(--red);">Error loading tests.</p>`;
    }
}
window.renderAdvancedSearchResults = renderAdvancedSearchResults;

async function displayPublicWords(listId, listName, langFrom, langTo) {
    // Ta funkcja zastępuje displayWords dla testów z bazy
    try {
        const res = await fetch(`http://localhost:3000/public-list-details/${listId}`);

        const data = await res.json();

        if (availableLanguages[langTo]) {
            currentTargetLangName = availableLanguages[langTo].name;
        } else {
            currentTargetLangName = "English";
        }

        if (data.words.length === 0) {
            alert("This test is empty!");
            return;
        }

        activeCustomListWords = data.words.map((w, index) => [index, w.word_2, w.word_1]);
        selectedWords = [];
        addTest('builtin', listId, listName, langFrom, langTo);

        mainWindow.style.display = "none";
        advancedSearchWindow.style.display = "none";
        wordsWindow.style.display = "grid";


        wordsWindow.innerHTML = `
            <div id="wordsHeader">
                    <div class="leftSide">
                        <p id="wordsSelected">Words selected: 0/${activeCustomListWords.length}</p>
                        <p id="wordsSelectedDescription">Select words you want in your test.</p>
                    </div>
                    <div class="rightSide">
                        <button class="button" id="selectAllButton" onclick="selectAllWords(-1)">Select All</button>
                        <button class="button" onclick="startTest(), firstStartTest()">Start test</button>
                    </div>
            </div>
        `;

        activeCustomListWords.forEach(listElement => {
            const wordStr = listElement[1];
            const streak = window.userMastery.words[wordStr] || 0;

            let wordDiv = document.createElement("div");
            wordDiv.classList.add("wordDiv");
            wordDiv.id = `word-${listElement[1]}`;
            wordDiv.onclick = () => wordclick(listElement, -1);

            wordDiv.innerHTML = `
                <div class="leftSide">
                    <div style="display:flex; align-items:center; gap: 8px;">
                        <p class="firstWord"> ${listElement[1]} </p>
                        ${generateStarsHTML(streak)}
                    </div>
                    <p class="secondWord"> ${listElement[2]} </p>
                </div>
                <div class="rightSide">
                    <label class="switch" id="switch-${listElement[1]}">
                        <input type="checkbox">
                        <div class="slider">
                            <div class="circle"></div>
                        </div>
                    </label>
                </div>
            `;
            wordsWindow.appendChild(wordDiv);
        });
    } catch (err) {
        console.error(err);
    }
}
window.displayPublicWords = displayPublicWords;

function displayLeaderboards() {
    underscore("leaderboardsIcon")
    document.getElementById("mainMenuContent").innerHTML = `
        <div class="leaderboards-container">
            <div class="leaderboards-header">
                <div class="line leaderboards-tab hover" id="lbTabGeneral" onclick="switchLeaderboardTab('General')">
                    <span class="tab-text">General</span>
                </div>
                <div class="line leaderboards-tab" id="lbTabLeague" onclick="switchLeaderboardTab('League')">
                    <span class="tab-text">League</span>
                </div>
            </div>
            
            <div id="lbContentGeneral" class="lb-content active">
                <div class="homePageElement lb-list-container">
                    <div style="display: flex; flex-direction: row; justify-content: center; align-items: center; margin-top: 15px; gap: 15px;">
                        <div class="mask-arrow-left" onclick="changeLeaderboardCategory(-1)"></div>
                        <h2 class="settings-title" id="globalLbTitle" style="margin: 0; min-width: 250px; text-align: center;">Global Rankings</h2>
                        <div class="mask-arrow-right" onclick="changeLeaderboardCategory(1)"></div>
                    </div>
                    <p class="settings-desc" id="globalLbDesc" style="text-align: center; margin-top: 5px; margin-bottom: 5px;">Users with the most XP of all time.</p>
                    <div id="lbCategoryDots" style="display: flex; gap: 20px; justify-content: center; align-items: center; margin-top: 10px; margin-bottom: 15px; height: 30px;"></div>
                    <div id="globalLeaderboardList" style="margin-top: 10px;">
                        <p class="empty-list-text">Loading...</p>
                    </div>
                </div>
            </div>
            
            <div id="lbContentLeague" class="lb-content" style="display: none;">
                <div class="homePageElement lb-list-container">
                    <div class="icon-masked-not-absolute mask-crown-white" style="width: 80px; height: 80px; background-color: var(--green); margin: 30px auto 10px;"></div>
                    <h2 class="settings-title">League System</h2>
                    <p class="settings-desc">Compete with others based on your weekly XP gain!</p>
                    <h1 style="color: var(--green); margin-top: 50px;">Under Construction...</h1>
                </div>
            </div>
        </div>
    `;

    renderLeaderboardDots();
    fetchGlobalLeaderboard();
}
window.displayLeaderboards = displayLeaderboards;

function switchLeaderboardTab(tabId) {
    const tabGen = document.getElementById("lbTabGeneral");
    const tabLea = document.getElementById("lbTabLeague");
    if (tabGen) tabGen.classList.remove("hover");
    if (tabLea) tabLea.classList.remove("hover");

    const activeTab = document.getElementById("lbTab" + tabId);
    if (activeTab) activeTab.classList.add("hover");

    const contentGen = document.getElementById("lbContentGeneral");
    const contentLea = document.getElementById("lbContentLeague");

    if (contentGen) contentGen.style.display = (tabId === "General") ? "flex" : "none";
    if (contentLea) contentLea.style.display = (tabId === "League") ? "flex" : "none";
}
window.switchLeaderboardTab = switchLeaderboardTab;

window.currentLbOffset = 0;
window.currentLbCategoryIndex = 2;

const lbCategories = [
    {
        id: 'streak',
        title: "Longest Streaks",
        desc: "Users with the longest active streak.",
        iconClass: "mask-icon-fire",
        renderScore: (user) => `<span style="color: var(--green); font-weight: bold;">${user.streak || 0} days</span>`
    },
    {
        id: 'time',
        title: "Time Masters",
        desc: "Users with the most time spent learning.",
        iconClass: "mask-icon-clock",
        renderScore: (user) => {
            const t = user.total_time_seconds || 0;

            const d = Math.floor(t / 86400);
            const h = Math.floor((t % 86400) / 3600);
            const m = Math.floor((t % 3600) / 60);
            const s = t % 60;

            let timeStr = "";
            if (d > 0) timeStr += `${d}d `;
            if (h > 0 || d > 0) timeStr += `${h}h `;
            if (m > 0 || h > 0 || d > 0) timeStr += `${m}m `;
            timeStr += `${s}s`;

            return `<span style="color: var(--green); font-weight: bold;">${timeStr.trim()}</span>`;
        }
    },
    {
        id: 'xp',
        title: "Global Rankings",
        desc: "Users with the most XP of all time.",
        iconClass: "mask-icon-star",
        renderScore: (user) => `<span style="color: var(--green); font-weight: bold;">${user.xp_points || 0} XP</span>`
    },
    {
        id: 'learned_words',
        title: "Vocabulary Masters",
        desc: `Users with the most <div class="icon-masked-not-absolute mask-star" style="background-color: var(--gray-light); width: 14px; height: 14px; display: inline-block; transform: translateY(2px);"></div><div class="icon-masked-not-absolute mask-star" style="background-color: var(--gray-light); width: 14px; height: 14px; display: inline-block; transform: translateY(2px);"></div><div class="icon-masked-not-absolute mask-star" style="background-color: var(--gray-light); width: 14px; height: 14px; display: inline-block; transform: translateY(2px);"></div> words.`,
        iconClass: "mask-icon-learning",
        renderScore: (user) => `<span style="color: var(--green); font-weight: bold;">${user.learned_words || 0}</span>`
    },
    {
        id: 'achievements',
        title: "Achievement Hunters",
        desc: "Users with the most achievements.",
        iconClass: "mask-icon-trophy",
        renderScore: (user) => `<span style="color: var(--green); font-weight: bold;">0</span>`
    }
];

function changeLeaderboardCategory(direction) {
    window.currentLbCategoryIndex += direction;
    if (window.currentLbCategoryIndex < 0) window.currentLbCategoryIndex = lbCategories.length - 1;
    if (window.currentLbCategoryIndex >= lbCategories.length) window.currentLbCategoryIndex = 0;

    const cat = lbCategories[window.currentLbCategoryIndex];
    document.getElementById("globalLbTitle").innerText = cat.title;
    document.getElementById("globalLbDesc").innerHTML = cat.desc;

    renderLeaderboardDots();

    document.getElementById("globalLeaderboardList").innerHTML = "<p class='empty-list-text'>Loading...</p>";
    fetchGlobalLeaderboard();
}
window.changeLeaderboardCategory = changeLeaderboardCategory;

function renderLeaderboardDots() {
    const container = document.getElementById("lbCategoryDots");
    if (!container) return;

    if (container.children.length === 0) {
        lbCategories.forEach((cat, index) => {
            const dot = document.createElement("div");
            dot.className = index === window.currentLbCategoryIndex ? `lb-icon-dot ${cat.iconClass} active` : `lb-icon-dot ${cat.iconClass}`;
            dot.onclick = () => goToLeaderboardCategory(index);
            container.appendChild(dot);
        });
    } else {
        Array.from(container.children).forEach((dot, index) => {
            if (index === window.currentLbCategoryIndex) {
                dot.classList.add("active");
            } else {
                dot.classList.remove("active");
            }
        });
    }
}
window.renderLeaderboardDots = renderLeaderboardDots;

function goToLeaderboardCategory(index) {
    if (index === window.currentLbCategoryIndex) return;
    window.currentLbCategoryIndex = index;
    const cat = lbCategories[window.currentLbCategoryIndex];
    document.getElementById("globalLbTitle").innerText = cat.title;
    document.getElementById("globalLbDesc").innerHTML = cat.desc;

    renderLeaderboardDots();

    document.getElementById("globalLeaderboardList").innerHTML = "<p class='empty-list-text'>Loading...</p>";
    fetchGlobalLeaderboard();
}
window.goToLeaderboardCategory = goToLeaderboardCategory;

async function fetchGlobalLeaderboard(loadMore = false) {
    if (!loadMore) {
        window.currentLbOffset = 0;
    }

    try {
        const cat = lbCategories[window.currentLbCategoryIndex];
        const res = await fetch(`http://localhost:3000/api/leaderboard/global?offset=${window.currentLbOffset}&type=${cat.id}`);
        const list = document.getElementById("globalLeaderboardList");
        if (!list) return;

        if (!loadMore) {
            list.innerHTML = "";
        } else {
            const loadMoreBtn = document.getElementById("lbLoadMoreBtn");
            if (loadMoreBtn) loadMoreBtn.remove();
        }

        if (res.ok) {
            const data = await res.json();

            if (data.length === 0 && !loadMore) {
                list.innerHTML = "<p class='empty-list-text'>No entries yet.</p>";
                return;
            }

            let htmlToAdd = "";
            data.forEach((user, idx) => {
                const globalIndex = window.currentLbOffset + idx;
                const isTop3 = globalIndex < 3;
                let rankColor = "var(--gray-light)";
                if (globalIndex === 0) rankColor = "#FFD700"; // Gold
                if (globalIndex === 1) rankColor = "#C0C0C0"; // Silver
                if (globalIndex === 2) rankColor = "#CD7F32"; // Bronze

                htmlToAdd += `
                    <div class="lb-entry">
                        <div class="lb-rank" style="color: ${rankColor}; font-weight: ${isTop3 ? '900' : '700'};">#${globalIndex + 1}</div>
                        <div class="lb-user">
                            <div class="lb-avatar icon-masked-not-absolute mask-profile-white" style="background-color: var(--gray);"></div>
                            <span class="lb-name">${user.username || 'User ' + user.id}</span>
                        </div>
                        <div class="lb-score">
                            ${cat.renderScore(user)}
                        </div>
                    </div>
                `;
            });

            list.innerHTML += htmlToAdd;

            if (data.length === 20) {
                list.innerHTML += `<button id="lbLoadMoreBtn" class="button" style="margin: 20px auto; width: 200px; transition: transform 0.2s; cursor: pointer; display: flex; align-items: center; justify-content: center;" onclick="window.currentLbOffset += 20; fetchGlobalLeaderboard(true);">Load more</button>`;
            }
        } else {
            if (!loadMore) list.innerHTML = "<p class='empty-list-text'>Failed to load leaderboard from endpoint.</p>";
        }
    } catch (e) {
        console.error("Leaderboard error:", e);
        const list = document.getElementById("globalLeaderboardList");
        if (list && !loadMore) list.innerHTML = "<p class='empty-list-text'>Failed to load leaderboard.</p>";
    }
}
window.fetchGlobalLeaderboard = fetchGlobalLeaderboard;

function displayInformation() {
    underscore("informationsIcon")
    document.getElementById("mainMenuContent").innerHTML = `
        <p id="informationsText">
            <a id="informationsTextLogo">Voclang</a>  is a project focused on the language vocabulary.
            It emphasizes written vocabulary, helping learners study words as they are officially defined.
            I know this isn’t the best way to learn how to speak a language,
            but this project is meant to practice writing and to prepare for school tests where words appear in this form.
            Currently, I'm focused on adding new languages and improving the current ones,
            but in the future I might add some other "modes" like math, geography etc.
        </p>
    `;
}
window.displayInformation = displayInformation;

// --- SYSTEM ZMIANY MOTYWU (UPROSZCZONY) ---

function hexToHSL(H) { return { h: 0, s: 0, l: 0 }; }

async function saveThemeToBackend(hexColor) {
    const savedUserStr = localStorage.getItem('voclang_user');
    if (!savedUserStr) return;

    const user = JSON.parse(savedUserStr);
    try {
        console.log("Saving theme to backend...", { userId: user.id, themeColor: hexColor });
        const res = await fetch('http://localhost:3000/update-theme', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id, themeColor: hexColor })
        });

        if (res.ok) {
            console.log("Theme saved successfully!");
            user.theme_color = hexColor;
            localStorage.setItem('voclang_user', JSON.stringify(user));
        } else {
            console.error("Failed to save theme:", await res.text());
        }
    } catch (e) {
        console.error("Error saving theme to backend:", e);
    }
}

function setAppTheme(hexColor, skipBackend = false) {
    const root = document.documentElement;
    root.style.setProperty('--green', hexColor);
    localStorage.setItem('voclang_theme_color', hexColor);

    if (!skipBackend) {
        saveThemeToBackend(hexColor);
    }
}
window.setAppTheme = setAppTheme;


function loadSavedTheme() {
    const savedUserStr = localStorage.getItem('voclang_user');
    if (savedUserStr) {
        const user = JSON.parse(savedUserStr);
        if (user.theme_color) {
            setAppTheme(user.theme_color, true);
            return;
        }
    }

    const savedColor = localStorage.getItem('voclang_theme_color');
    if (savedColor) {
        setAppTheme(savedColor, true);
    }
}
loadSavedTheme();

function displaySettings() {
    underscore("settingsIcon");

    const savedUserStr = localStorage.getItem('voclang_user');
    let currentLang = 'en';
    if (savedUserStr) {
        const user = JSON.parse(savedUserStr);
        currentLang = user.user_language || 'en';
    }

    const savedColor = localStorage.getItem('voclang_theme_color') || '#00da50';
    const langDetails = availableLanguages[currentLang] || availableLanguages['en'];

    document.getElementById("mainMenuContent").innerHTML = `
        <div class="homePageContainer">
            <h1>Settings</h1>
            
            <div class="homePageElement settings-container">
                
                <h2 class="settings-title">Account Preferences</h2>
                <div class="settings-section">
                    <p class="settings-label">Your Native Language</p>
                    <p class="settings-desc">
                        This language will be used as the base for generating your vocabulary tests.
                    </p>
                    
                    <div class="language-select-box w-150" onclick="openLanguageModal('settings')">
                        <img src="${langDetails.flag}" class="lang-flag-large">
                        <p class="lang-select-text">${langDetails.name}</p>
                    </div>
                </div>

                <hr class="settings-divider">

                <h2 class="settings-title">App Appearance</h2>
                <p class="settings-desc">
                    Choose the main accent color. Changes are saved automatically.
                </p>

                <div class="color-picker-wrapper">
                    <div class="color-picker-container"></div>
                    <div>
                        <p class="color-picker-label">Pick a color</p>
                    </div>
                </div>

                <div class="reset-btn-wrapper">
                    <button id="resetColorBtn" class="btn-cancel">
                        Reset to default Green
                    </button>
                </div>
            </div>
        </div>
    `;

    const pickr = Pickr.create({
        el: '.color-picker-container',
        theme: 'classic',
        default: savedColor,
        swatches: ['#00da50', '#FFD700', '#FF4500', '#1E90FF', '#FF69B4', '#9370DB', '#00FFFF'],
        components: { preview: true, opacity: false, hue: true, interaction: { input: true } }
    });

    let colorSaveTimeout = null;
    pickr.on('change', (color) => {
        const hex = color.toHEXA().toString();
        document.documentElement.style.setProperty('--green', hex);

        clearTimeout(colorSaveTimeout);
        colorSaveTimeout = setTimeout(() => {
            setAppTheme(hex);
        }, 500);
    });

    document.getElementById('resetColorBtn').addEventListener('click', () => {
        setAppTheme('#00da50');
        pickr.setColor('#00da50');
    });
}
window.displaySettings = displaySettings;

async function updateUserLanguage(newLang) {
    const savedUserStr = localStorage.getItem('voclang_user');
    if (!savedUserStr) return alert("You must be logged in to save preferences.");

    let user = JSON.parse(savedUserStr);

    try {
        const res = await fetch('http://localhost:3000/update-language', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id, language: newLang })
        });

        if (res.ok) {
            user.user_language = newLang;
            localStorage.setItem('voclang_user', JSON.stringify(user));
            console.log("Language updated successfully to", newLang);
        } else {
            alert("Failed to update language.");
        }
    } catch (e) {
        console.error(e);
    }
}
window.updateUserLanguage = updateUserLanguage;

function displayNotifications() {
    underscore("notificationsIcon")
    document.getElementById("mainMenuContent").innerHTML = `
        <h1>notifications page, under construction...</h1>
    `;
}
window.displayNotifications = displayNotifications;

window.showChartColInfo = function(el, date, val) {
    const info = el.closest('.chart-right-area').querySelector('.chart-hover-info');
    if (info) { info.textContent = date + ' · ' + val; info.style.opacity = '1'; }
};
window.hideChartColInfo = function(el) {
    const info = el.closest('.chart-right-area').querySelector('.chart-hover-info');
    if (info) { info.style.opacity = '0'; }
};

function _getStatPeriodLabel(p) {
    return { '24h': '24 hours', '30d': '30 days', '3m': '3 months', '1y': 'year' }[p] || '30 days';
}

window.switchStatPeriod = async function(period) {
    window._currentStatPeriod = period;
    const el = document.getElementById('statPeriodLabel');
    if (el) el.textContent = _getStatPeriodLabel(period);
    
    const menu = document.getElementById('statPeriodMenu');
    if (menu) {
        menu.classList.remove('show');
        // Aktualizacja podświetlenia w menu
        menu.querySelectorAll('.dropdown-item').forEach(item => {
            if (item.getAttribute('onclick').includes(period)) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    const user = JSON.parse(localStorage.getItem('voclang_user') || 'null');
    if (user && user.id) await _renderStatCharts(user.id, period);
};

window.toggleStatDropdown = function(event) {
    event.stopPropagation();
    const menu = document.getElementById('statPeriodMenu');
    if (menu) menu.classList.toggle('show');
};

window.switchChart = function(dir) {
    if (window._currentChartIdx === undefined) window._currentChartIdx = 0;
    const oldIdx = window._currentChartIdx;
    window._currentChartIdx = (window._currentChartIdx + dir + 3) % 3;
    const newIdx = window._currentChartIdx;
    
    _updateChartVisibility(oldIdx, newIdx);
};

window.setChartIdx = function(idx) {
    if (window._currentChartIdx === idx) return;
    const oldIdx = window._currentChartIdx;
    window._currentChartIdx = idx;
    _updateChartVisibility(oldIdx, idx);
};

function _updateChartVisibility(oldIdx, newIdx) {
    const wrappers = document.querySelectorAll('.single-chart-wrapper');
    const indicators = document.querySelectorAll('.indicator-dot-wrapper');
    const titleEl = document.getElementById('currentChartTitle');
    
    const chartTitles = ['XP Gained', 'Time Spent', 'Words Mastered'];
    
    if (wrappers[oldIdx]) wrappers[oldIdx].classList.remove('active');
    if (wrappers[newIdx]) wrappers[newIdx].classList.add('active');
    
    if (indicators[oldIdx]) indicators[oldIdx].classList.remove('active');
    if (indicators[newIdx]) indicators[newIdx].classList.add('active');
    
    if (titleEl) {
        titleEl.textContent = chartTitles[newIdx];
    }
}

async function _renderStatCharts(userId, period) {
    const area = document.getElementById('statsChartsContent');
    if (!area) return;
    area.innerHTML = '<p class="statistics-title" style="color:var(--gray-light); margin-top:30px; font-weight:400;">Loading...</p>';

    try {
        // ===== INNER: renderChart =====
        function renderChart(chartData, type, valueLabel, xLeft, xRight) {
            if (!chartData || chartData.length === 0) return '<p class="chart-empty-state">No data available.</p>';
            const maxVal = Math.max(...chartData.map(d => d.value), 0);
            let tickStep = 1, tickMax = Math.max(maxVal, 1);
            if (type === 'streak') {
                tickStep = 1; tickMax = Math.max(maxVal, 1);
            } else if (type === 'time') {
                if (maxVal === 0) { tickStep = 60; tickMax = 60; }
                else if (maxVal <= 120) { tickStep = 30; }
                else if (maxVal <= 600) { tickStep = 120; }
                else if (maxVal <= 3600) { tickStep = 900; }
                else if (maxVal <= 7200) { tickStep = 1800; }
                else { tickStep = Math.ceil(maxVal / 5 / 3600) * 3600; }
                if (maxVal > 0) tickMax = Math.ceil(maxVal / tickStep) * tickStep;
            } else {
                if (maxVal > 0) {
                    let rawStep = maxVal / 5;
                    let mag = Math.floor(Math.log10(rawStep || 1));
                    let pow10 = Math.pow(10, mag);
                    let normStep = rawStep / pow10;
                    let niceStep;
                    if (normStep < 1.5) niceStep = 1;
                    else if (normStep < 3) niceStep = 2;
                    else if (normStep < 7.5) niceStep = 5;
                    else niceStep = 10;
                    tickStep = Math.max(1, niceStep * pow10);
                    tickMax = Math.ceil(maxVal / tickStep) * tickStep;
                }
            }
            const formatVal = (val) => {
                if (type === 'time') {
                    if (val === 0) return '0';
                    const h = Math.floor(val / 3600);
                    const m = Math.floor((val % 3600) / 60);
                    const s = val % 60;
                    if (h > 0) return h + 'h' + (m > 0 ? ' ' + m + 'min' : '');
                    if (m > 0 && s > 0) return m + 'min ' + s + 'sec';
                    if (m > 0) return m + 'min';
                    return s + 'sec';
                }
                return val;
            };
            const ticks = [];
            for (let i = 0; i <= tickMax; i += tickStep) ticks.push(i);
            let yAxisHtml = `<div class="chart-y-axis">`;
            [...ticks].forEach(t => { yAxisHtml += `<div class="y-axis-tick"><span>${formatVal(t)}</span></div>`; });
            yAxisHtml += `</div>`;
            const mNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
            let colsHtml = `<div class="chart-cols-container">`;
            chartData.forEach(d => {
                const heightPercent = (d.value / Math.max(tickMax, 1)) * 100;
                const actualHeight = Math.max(heightPercent, 2);
                const isDot = d.value === 0;
                let tooltipDate = d.label || d.date;
                if (!d.label && d.date && d.date.includes('-')) {
                    const [dy, dm, dd] = d.date.split('-');
                    tooltipDate = `${parseInt(dd)} ${mNames[parseInt(dm) - 1]}`;
                }
                const tooltipVal = `${formatVal(d.value)}${valueLabel ? ' ' + valueLabel : ''}`;
                colsHtml += `
                    <div class="chart-col-wrapper"
                        onmouseenter="showChartColInfo(this,'${tooltipDate}','${tooltipVal}')"
                        onmouseleave="hideChartColInfo(this)">
                        <div class="chart-col ${isDot ? 'chart-col-dot' : ''}" style="--col-h: ${actualHeight}%"></div>
                    </div>
                `;
            });
            colsHtml += `</div>
            <div class="chart-hover-info" style="opacity:0;"></div>
            <div class="chart-x-axis">
                <span>${xLeft || ''}</span>
                <span>${xRight || 'Today'}</span>
            </div>`;
            return `
                <div class="chart-overall-wrapper">
                    ${yAxisHtml}
                    <div class="chart-right-area">
                        ${colsHtml}
                    </div>
                </div>
            `;
        }

        // ===== INNER: renderStreakCalendar (30d only) =====
        function renderStreakCalendar(activityMap) {
            const todayDate = new Date();
            const todayStr = todayDate.toISOString().split('T')[0];
            const dow = todayDate.getDay();
            const daysFromMon = dow === 0 ? 6 : dow - 1;
            const monday = new Date(todayDate);
            monday.setDate(todayDate.getDate() - daysFromMon);
            const startDate = new Date(monday);
            startDate.setDate(monday.getDate() - 21);
            const days = [];
            for (let i = 0; i < 28; i++) {
                const d = new Date(startDate);
                d.setDate(startDate.getDate() + i);
                const dateStr = d.toISOString().split('T')[0];
                const row = activityMap[dateStr];
                const hasStreak = row && (row.time_spent > 0 || row.xp > 0 || row.words > 0);
                const isFuture = dateStr > todayStr;
                days.push({ dateStr, dayNum: d.getDate(), hasStreak, isFuture, isToday: dateStr === todayStr });
            }
            const dayNames = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
            let html = `<div class="streak-calendar">`;
            html += `<div class="streak-cal-row streak-cal-header">`;
            dayNames.forEach(n => { html += `<div class="streak-cal-cell streak-cal-day-label">${n}</div>`; });
            html += `</div>`;
            for (let w = 0; w < 4; w++) {
                html += `<div class="streak-cal-row">`;
                for (let d = 0; d < 7; d++) {
                    const day = days[w * 7 + d];
                    if (day.isFuture) {
                        html += `<div class="streak-cal-cell"><div class="streak-cal-circle streak-cal-future"></div></div>`;
                    } else if (day.hasStreak) {
                        html += `<div class="streak-cal-cell"><div class="streak-cal-circle streak-cal-active${day.isToday ? ' streak-cal-today' : ''}"><span class="streak-cal-num">${day.dayNum}</span></div></div>`;
                    } else {
                        html += `<div class="streak-cal-cell"><div class="streak-cal-circle streak-cal-empty${day.isToday ? ' streak-cal-today' : ''}"><span class="streak-cal-num">${day.dayNum}</span></div></div>`;
                    }
                }
                html += `</div>`;
            }
            html += `</div>`;
            return html;
        }

        // ===== DATA FETCH + AGGREGATION =====
        const mNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
        let streakData, timeData, xpData, wordsData;
        let xLeft = '', xRight = 'Today';
        let activityMapFor30d = null;

        // Always fetch 30d daily data for the streak calendar
        const calRes = await fetch(`http://localhost:3000/user-statistics/${userId}?days=30`);
        if (calRes.ok) {
            const calData = await calRes.json();
            activityMapFor30d = {};
            calData.forEach(row => { activityMapFor30d[row.date] = row; });
        }

        if (period === '24h') {
            const res = await fetch(`http://localhost:3000/user-statistics-hourly/${userId}`);
            if (!res.ok) throw new Error('Failed hourly load');
            const hourlyRaw = await res.json();
            const hourMap = {};
            hourlyRaw.forEach(r => { hourMap[r.hour] = r; });
            streakData = []; timeData = []; xpData = []; wordsData = [];
            for (let h = 0; h < 24; h++) {
                const row = hourMap[h];
                const label = h + 'h';
                streakData.push({ date: label, label, value: row && (row.time_spent > 0 || row.xp > 0) ? 1 : 0 });
                timeData.push({ date: label, label, value: row ? (row.time_spent || 0) : 0 });
                xpData.push({ date: label, label, value: row ? (row.xp || 0) : 0 });
                wordsData.push({ date: label, label, value: 0 });
            }
            xLeft = '0h'; xRight = 'Now';
        } else {
            const daysCount = period === '30d' ? 30 : period === '3m' ? 90 : 365;
            const res = await fetch(`http://localhost:3000/user-statistics/${userId}?days=${daysCount}`);
            if (!res.ok) throw new Error('Failed data load');
            const rawData = await res.json();
            const dateList = [];
            const today = new Date();
            for (let i = daysCount - 1; i >= 0; i--) {
                const d = new Date(today);
                d.setDate(today.getDate() - i);
                dateList.push(d.toISOString().split('T')[0]);
            }
            const activityMap = {};
            rawData.forEach(row => { activityMap[row.date] = row; });

            if (period === '30d') {
                streakData = []; timeData = []; xpData = []; wordsData = [];
                dateList.forEach(date => {
                    const row = activityMap[date];
                    streakData.push({ date, value: row && (row.time_spent > 0 || row.xp > 0 || row.words > 0) ? 1 : 0 });
                    timeData.push({ date, value: row ? (row.time_spent || 0) : 0 });
                    xpData.push({ date, value: row ? (row.xp || 0) : 0 });
                    wordsData.push({ date, value: row ? (row.words || 0) : 0 });
                });
                const fp = dateList[0].split('-');
                xLeft = `${parseInt(fp[2])} ${mNames[parseInt(fp[1]) - 1]}`;
                xRight = 'Today';
            } else {
                const groupSize = period === '3m' ? 3 : 7;
                streakData = []; timeData = []; xpData = []; wordsData = [];
                for (let i = 0; i < dateList.length; i += groupSize) {
                    const slice = dateList.slice(i, i + groupSize);
                    let timeSum = 0, xpSum = 0, wordsSum = 0, activeCount = 0;
                    slice.forEach(date => {
                        const row = activityMap[date];
                        if (row) {
                            timeSum += row.time_spent || 0;
                            xpSum += row.xp || 0;
                            wordsSum += row.words || 0;
                            if (row.time_spent > 0 || row.xp > 0 || row.words > 0) activeCount++;
                        }
                    });
                    const sp = slice[0].split('-');
                    const label = period === '3m'
                        ? `${parseInt(sp[2])} ${mNames[parseInt(sp[1]) - 1]}`
                        : mNames[parseInt(sp[1]) - 1];
                    streakData.push({ date: slice[0], label, value: activeCount });
                    timeData.push({ date: slice[0], label, value: timeSum });
                    xpData.push({ date: slice[0], label, value: xpSum });
                    wordsData.push({ date: slice[0], label, value: wordsSum });
                }
                const fp = dateList[0].split('-');
                const lp = dateList[dateList.length - 1].split('-');
                if (period === '3m') {
                    xLeft = `${parseInt(fp[2])} ${mNames[parseInt(fp[1]) - 1]}`;
                    xRight = 'Today';
                } else {
                    xLeft = mNames[parseInt(fp[1]) - 1];
                    xRight = mNames[parseInt(lp[1]) - 1];
                }
            }
        }

        // ===== RENDER =====
        const streakSection = `<div class="streak-calendar-container">${renderStreakCalendar(activityMapFor30d || {})}</div>`;

        if (window._currentChartIdx === undefined) window._currentChartIdx = 0;
        const chartIdx = window._currentChartIdx;
        
        const chartConfigs = [
            { title: 'XP Gained', data: xpData, type: 'default', label: 'XP', iconClass: 'mask-stats-white' },
            { title: 'Time Spent', data: timeData, type: 'time', label: '', iconClass: 'mask-icon-clock' },
            { title: 'Words Mastered', data: wordsData, type: 'default', label: 'words', iconClass: 'mask-icon-learning' }
        ];

        area.innerHTML = `
            <div class="statistics-charts-flex-container main-redesign">
                <div class="charts-column left-main">
                    <h2 class="chart-title">Activity Streak</h2>
                    ${streakSection}
                </div>
                
                <div class="verticalLine"></div>
                
                <div class="charts-column right-main">
                    <div class="chart-nav-header">
                        <div class="chart-nav-arrow left" onclick="switchChart(-1)">
                            <div class="icon-masked mask-arrow-left"></div>
                        </div>
                        <h2 id="currentChartTitle" class="chart-title">${chartConfigs[chartIdx].title}</h2>
                        <div class="chart-nav-arrow right" onclick="switchChart(1)">
                            <div class="icon-masked mask-arrow-right"></div>
                        </div>
                    </div>
                    
                    <div class="chart-indicators">
                        ${chartConfigs.map((c, idx) => `
                            <div class="indicator-dot-wrapper ${chartIdx === idx ? 'active' : ''}" onclick="setChartIdx(${idx})">
                                <div class="indicator-icon icon-masked-not-absolute ${c.iconClass}"></div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="charts-viewport">
                        ${chartConfigs.map((c, idx) => `
                            <div class="single-chart-wrapper ${chartIdx === idx ? 'active' : ''}">
                                <div class="vanilla-chart-container single-chart chart-fade-in">
                                    ${renderChart(c.data, c.type, c.label, xLeft, xRight)}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    } catch(err) {
        console.error(err);
        area.innerHTML = '<h1 style="color:var(--red); text-align:center; margin-top:50px;">Error loading statistics</h1>';
    }
}

async function displayStatistics() {
    underscore("statisticsIcon");
    const container = document.getElementById("mainMenuContent");
    const savedUser = localStorage.getItem('voclang_user');
    if (!savedUser) {
        container.innerHTML = `<h1 style="color:white; text-align:center; padding-top: 50px;">Please log in to view statistics.</h1>`;
        return;
    }
    const user = JSON.parse(savedUser);
    if (!window._currentStatPeriod) window._currentStatPeriod = '30d';

    const periods = [
        { key: '24h', label: '24h' },
        { key: '30d', label: '30 days' },
        { key: '3m', label: '3 months' },
        { key: '1y', label: 'Year' }
    ];

    container.innerHTML = `
        <div class="statistics-container">
            <div class="stat-period-header top-right">
                <h1 class="statistics-title-inline">Your statistics from last:</h1>
                <div class="stat-dropdown" onclick="toggleStatDropdown(event)">
                    <span id="statPeriodLabel">${_getStatPeriodLabel(window._currentStatPeriod)}</span>
                    <div class="dropdown-menu" id="statPeriodMenu">
                        ${periods.map(p => `
                            <div class="dropdown-item ${window._currentStatPeriod === p.key ? 'active' : ''}" 
                                 data-period="${p.key}"
                                 onclick="window.switchStatPeriod('${p.key}')">
                                ${p.label}
                            </div>
                        `).join('')}
                    </div>
                </div>
                <span class="click-to-change-tip-inline">click to change</span>
            </div>
            <div id="statsChartsContent"></div>
        </div>
    `;

    await _renderStatCharts(user.id, window._currentStatPeriod);
}
window.displayStatistics = displayStatistics;

function displayProfile() {
    underscore("profileIcon");

    const savedUser = localStorage.getItem('voclang_user');

    if (savedUser) {
        const user = JSON.parse(savedUser);
        showLoggedInView(user);
    } else {
        document.getElementById("mainMenuContent").innerHTML = `
            <div id="loginPage">
                <div id="loginContainer">
                    <div id="loginHeader">
                        <div id="loginHeaderTittle" class="line loginHeaderSingle hover" onclick="toggleForm('login')">
                            <p>Login</p>
                        </div>
                        <div id="registerHeaderTittle" class="line loginHeaderSingle" onclick="toggleForm('register')">
                            <p>Register</p>
                        </div>
                    </div>
                    <form id="loginForm">
                        <div class="inputDiv"><input type="text" spellcheck="false" autocomplete="off" id="loginEmailInput" placeholder="email/nickname" required></div>
                        <div class="inputDiv"><input type="password" spellcheck="false" autocomplete="off" id="loginPasswordInput" placeholder="password" required></div>
                        <button type="submit" class="auth-btn button">Login</button>
                    </form>

                    <form id="registerForm">
                        <div class="inputDiv"><input type="text" spellcheck="false" autocomplete="off" id="registerNicknameInput" placeholder="nickname" required></div>
                        <div class="inputDiv"><input type="email" spellcheck="false" autocomplete="off" id="registerEmailInput" placeholder="email" required></div>
                        <div class="inputDiv"><input type="password" spellcheck="false" autocomplete="off" id="registerPasswordInput" placeholder="password" required></div>
                        <div class="inputDiv"><input type="password" spellcheck="false" autocomplete="off" id="registerRepeatPasswordInput" placeholder="repeat password" required></div>
                        <div class="inputDiv select-wrapper">
                            <select id="registerLanguageInput">
                                <option value="en">Native Language: English</option>
                                <option value="pl">Native Language: Polish</option>
                                <option value="de">Native Language: German</option>
                                <option value="fr">Native Language: French</option>
                                <option value="es">Native Language: Spanish</option>
                                <option value="it">Native Language: Italian</option>
                                <option value="ru">Native Language: Russian</option>
                            </select>
                        </div>
                        <button type="submit" class="auth-btn button">Register</button>
                    </form>
                </div>
            </div>
        `;
        setupAuthListeners();
    }
}
window.displayProfile = displayProfile


function toggleForm(type) {
    const loginForm = document.getElementById('loginForm');
    const loginTittle = document.getElementById('loginHeaderTittle')
    const registerForm = document.getElementById('registerForm');
    const registerTittle = document.getElementById('registerHeaderTittle')
    if (type === 'login') {
        loginForm.style.display = 'flex';
        loginTittle.classList.add("hover");
        registerForm.style.display = 'none';
        registerTittle.classList.remove("hover");
    } else {
        loginForm.style.display = 'none';
        loginTittle.classList.remove("hover")
        registerForm.style.display = 'flex';
        registerTittle.classList.add("hover");
    }
}
window.toggleForm = toggleForm;


async function displayWords(listId) {
    try {
        const res = await fetch(`http://localhost:3000/public-list-details/${listId}`);
        const data = await res.json();
        const list = data.list;
        displayPublicWords(list.id, list.list_name, list.lang_from, list.lang_to);
    } catch (e) {
        console.error("Error in displayWords:", e);
    }
}
window.displayWords = displayWords;

function updateSelectedWords(listNumber) {
    let wordsSelected = document.getElementById("wordsSelected");
    // Jeśli listNumber to -1, używamy naszej listy z bazy danych
    let totalLength = activeCustomListWords.length;

    wordsSelected.innerHTML = `Words selected:  ${selectedWords.length}/${totalLength}`;
}
window.updeteSelectedWords = updateSelectedWords;

function selectAllWords(listNumber) {
    // Wybieramy odpowiednie źródło danych
    let sourceData = activeCustomListWords;

    if (!selectAll) {
        selectAll = true;
        document.getElementById("selectAllButton").innerText = "Deselect all";
        for (let i = 0; i < sourceData.length; i++) {
            let word = sourceData[i];
            let switchElement = document.getElementById(`switch-${word[1]}`);
            if (switchElement) { // Dodatkowe zabezpieczenie
                let checkbox = switchElement.querySelector("input[type='checkbox']");
                if (!checkbox.checked) {
                    checkbox.checked = true;
                    selectedWords.push(word);
                }
            }
            updeteSelectedWords(listNumber);
        }
    } else {
        selectAll = false;
        document.getElementById("selectAllButton").innerText = "Select all";
        for (let i = 0; i < sourceData.length; i++) {
            let word = sourceData[i];
            let switchElement = document.getElementById(`switch-${word[1]}`);
            if (switchElement) {
                let checkbox = switchElement.querySelector("input[type='checkbox']");
                if (checkbox.checked) {
                    checkbox.checked = false;
                    let index = selectedWords.findIndex(item => item[0] === word[0]);
                    if (index !== -1) {
                        selectedWords.splice(index, 1);
                    }
                }
            }
            updeteSelectedWords(listNumber);
        }
    }
}
window.selectAllWords = selectAllWords;

async function displayUserWords(listId) {
    try {
        const res = await fetch(`http://localhost:3000/user-list-details/${listId}`);
        const data = await res.json();

        if (data.list.lang_to && availableLanguages[data.list.lang_to]) {
            currentTargetLangName = availableLanguages[data.list.lang_to].name;
        } else {
            currentTargetLangName = "English";
        }

        if (data.words.length === 0) {
            alert("This test is empty! Please edit it and add words.");
            return;
        }

        activeCustomListWords = data.words.map((w, index) => [index, w.word_2, w.word_1]);
        selectedWords = [];
        addTest('custom', listId, data.list.list_name, data.list.lang_from, data.list.lang_to);

        mainWindow.style.display = "none";
        wordsWindow.style.display = "grid";

        wordsWindow.innerHTML = `
            <div id="wordsHeader">
                    <div class="leftSide">
                        <p id="wordsSelected">Words selected: 0/${activeCustomListWords.length}</p>
                        <p id="wordsSelectedDescription">Select words you want in your test.</p>
                    </div>
                    <div class="rightSide">
                        <button class="button" id="selectAllButton" onclick="selectAllWords(-1)">Select All</button>
                        <button class="button" onclick="startTest(), firstStartTest()">Start test</button>
                    </div>
            </div>
        `;

        activeCustomListWords.forEach(listElement => {
            const wordStr = listElement[1];
            const streak = window.userMastery.words[wordStr] || 0;

            let wordDiv = document.createElement("div");
            wordDiv.classList.add("wordDiv");
            wordDiv.id = `word-${listElement[1]}`;
            wordDiv.onclick = () => wordclick(listElement, listId);

            wordDiv.innerHTML = `
                <div class="leftSide">
                    <div style="display:flex; align-items:center; gap: 8px;">
                        <p class="firstWord"> ${listElement[1]} </p>
                        ${generateStarsHTML(streak)}
                    </div>
                    <p class="secondWord"> ${listElement[2]} </p>
                </div>
                <div class="rightSide">
                    <label class="switch" id="switch-${listElement[1]}">
                        <input type="checkbox">
                        <div class="slider">
                            <div class="circle">
                                <svg class="cross switch-svg-icon" xml:space="preserve" viewBox="0 0 365.696 365.696" y="0" x="0" height="6" width="6" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1" xmlns="http://www.w3.org/2000/svg">
                                    <g><path data-original="#000000" fill="currentColor" d="M243.188 182.86 356.32 69.726c12.5-12.5 12.5-32.766 0-45.247L341.238 9.398c-12.504-12.503-32.77-12.503-45.25 0L182.86 122.528 69.727 9.374c-12.5-12.5-32.766-12.5-45.247 0L9.375 24.457c-12.5 12.504-12.5 32.77 0 45.25l113.152 113.152L9.398 295.99c-12.503 12.503-12.503 32.769 0 45.25L24.48 356.32c12.5 12.5 32.766 12.5 45.247 0l113.132-113.132L295.99 356.32c12.503 12.5 32.769 12.5 45.25 0l15.081-15.082c12.5-12.504 12.5-32.77 0-45.25zm0 0"></path></g>
                                </svg>
                                <svg class="checkmark switch-svg-icon" xml:space="preserve" viewBox="0 0 24 24" y="0" x="0" height="10" width="10" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1" xmlns="http://www.w3.org/2000/svg">
                                    <g><path class="" data-original="#000000" fill="currentColor" d="M9.707 19.121a.997.997 0 0 1-1.414 0l-5.646-5.647a1.5 1.5 0 0 1 0-2.121l.707-.707a1.5 1.5 0 0 1 2.121 0L9 14.171l9.525-9.525a1.5 1.5 0 0 1 2.121 0l.707.707a1.5 1.5 0 0 1 0 2.121z"></path></g>
                                </svg>
                            </div>
                        </div>
                    </label>
                </div>
            `;
            wordsWindow.appendChild(wordDiv);
        });

        updeteSelectedWords(-1);

    } catch (e) { console.error(e); }
}
window.displayUserWords = displayUserWords;

function wordclick(word, listNumber) {
    event.stopPropagation();
    let switchElement = document.getElementById(`switch-${word[1]}`);
    let checkbox = switchElement.querySelector("input[type='checkbox']");
    checkbox.checked = !checkbox.checked;
    if (checkbox.checked) {
        selectedWords.push(word);
    } else {
        let index = selectedWords.findIndex(item => item[0] === word[0]);
        if (index !== -1) {
            selectedWords.splice(index, 1);
        }
    }
    updateSelectedWords(listNumber)
}
window.wordclick = wordclick

function firstStartTest() {
    startTestTimers();
    score = 0;
    scoreInfo = false;
    correctWords = [];
    firstAttemptWords = [];
    secondAttemptWords = [];
    thirdAttemptWords = [];
    fourthAttemptWords = [];
}
window.firstStartTest = firstStartTest;

function startTest() {
    if (selectedWords.length > 0) {
        wordsWindow.style.display = "none";
        document.getElementById("testEnd").style.display = "none";
        testWindow.style.display = "flex";
        randomnumber = Math.floor(Math.random() * selectedWords.length);

        letterCount = 0;
        wrong = 0;

        testWindow.innerHTML = `
            <div id="testContainer">
                <p id="question">What is the ${currentTargetLangName} word for:<a id="questionWord">${selectedWords[randomnumber][2]}</a>?</p>
                <div id="inputs"></div>
                <button class="button" id="idkButton" onclick=idk(${randomnumber})>idk</button>
            </div>
            `;

        for (let i = 0; i < selectedWords[randomnumber][1].length; i++) {
            if (selectedWords[randomnumber][1][i] === " ") {
                document.getElementById("inputs").innerHTML += `
                <div class="letterBox">
                    <input type="text" class="letters" id="letter${i}" autocomplete="off">
                    <div class="space" id="underscore${i}"></div>
                </div>
            `;
            } else {
                document.getElementById("inputs").innerHTML += `
                    <div class="letterBox">
                        <input type="text" class="letters" id="letter${i}" autocomplete="off">
                        <div class="underscores" id="underscore${i}"></div>
                    </div>
                `;
            }
        }
        autoLetters(selectedWords[randomnumber][1], randomnumber,)
    }
}
window.startTest = startTest;

function idk(randomnumber) {
    idkCheck = 2;
    checkAnswer(randomnumber);
    checkAnswer(randomnumber);
    checkAnswer(randomnumber);
    document.getElementById("idkButton").style.display = "none";
}
window.idk = idk;

function autoLetters(word, randomnumber) {
    let length = word.length

    if (letterCount < length) {

        if (word[letterCount] === " ") {
            letterCount += 1;
            answerInput += " ";
            const lastunderscore = document.getElementById(`underscore${letterCount - 2}`);
            lastunderscore.classList.remove("underscoreAnimation");
            autoLetters(word, randomnumber);
        } else {
            let input = document.getElementById(`letter${letterCount}`)
            let underscore = document.getElementById(`underscore${letterCount}`)

            underscore.classList.add("underscoreAnimation");
            if (letterCount != 0) {
                const lastunderscore = document.getElementById(`underscore${letterCount - 1}`);
                lastunderscore.classList.remove("underscoreAnimation");
            }
            input.focus();

            function handleBackspace(e) {
                if (e.key === "Backspace" && letterCount > 0) {
                    let x = 1
                    if (word[letterCount - 1] === " ") {
                        x = 2
                    }
                    removeListeners();
                    underscore = document.getElementById(`underscore${letterCount}`);
                    underscore.classList.remove("underscoreAnimation");
                    letterCount -= x;
                    input = document.getElementById(`letter${letterCount}`)
                    input.value = "";
                    const lastunderscore = document.getElementById(`underscore${letterCount}`);
                    lastunderscore.classList.add("underscoreAnimation");
                    answerInput = answerInput.slice(0, -x);
                    autoLetters(word, randomnumber);
                }
            }

            function handleInput() {
                removeListeners();
                letterCount += 1;
                answerInput += input.value;
                if (letterCount >= length) {
                    checkAnswer(randomnumber);
                } else {
                    autoLetters(word, randomnumber);
                }
            }

            function removeListeners() {
                for (let i = 0; i < length; i++) {
                    document.getElementById(`letter${i}`).removeEventListener("input", handleInput);
                    document.getElementById(`letter${i}`).removeEventListener("keydown", handleBackspace);
                }
            }

            removeListeners()
            input.addEventListener("input", handleInput);
            input.addEventListener("keydown", handleBackspace);

            if (idkCheck > 0) {
                removeListeners()
                idkCheck -= 1;
            }
        }
    } else {
        checkAnswer(randomnumber);
    }
}
window.autoLetters = autoLetters;

function checkAnswer(randomnumber) {
    setTimeout(() => {
        if (answerInput.toLowerCase() === selectedWords[randomnumber][1].toLowerCase()) {
            testWindow.style.display = "none";
            answerInput = ""
            score += 10;
            playSound(soundCorrect);

            if (wrong == 0) {
                firstAttemptWords.push(selectedWords[randomnumber]);
            } else if (wrong == 1) {
                secondAttemptWords.push(selectedWords[randomnumber]);
            } else if (wrong == 2) {
                thirdAttemptWords.push(selectedWords[randomnumber]);
            } else {
                fourthAttemptWords.push(selectedWords[randomnumber]);
            }

            correctWords.push(...selectedWords.splice(randomnumber, 1));

            if (selectedWords.length === 0) {
                endTest();
            } else {
                startTest();
            }
        } else {
            wrong += 1;
            if (wrong <= 1) {
                score -= 5;
            } else if (wrong == 3) {
                score -= 5;
                document.getElementById("idkButton").style.display = "none";
                document.getElementById("testContainer").innerHTML += `
                <p id="correctAnswerIs">correct answer is: ${selectedWords[randomnumber][1]}</p>
                `;
            }
            shake(document.getElementById("testContainer"));
            for (let i = 0; i < selectedWords[randomnumber][1].length; i++) {
                document.getElementById(`letter${i}`).value = "";
                document.getElementById(`underscore${i}`).classList.remove("underscoreAnimation");
                red(document.getElementById(`underscore${i}`));
            }
            letterCount = 0;
            answerInput = "";
            autoLetters(selectedWords[randomnumber][1], randomnumber)
        }
    }, 10);
}
window.checkAnswer = checkAnswer;

async function addXp(xp) {
    const savedUser = localStorage.getItem('voclang_user');
    if (!savedUser) return;

    const user = JSON.parse(savedUser);

    // Pobranie lokalnej daty klienta i sformatowanie do YYYY-MM-DD
    const now = new Date();
    const clientDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    try {
        const response = await fetch('http://localhost:3000/update-stats', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: user.id,
                xpToAdd: xp,
                clientDate: clientDate // Wysyłamy do serwera!
            })
        });

        if (response.ok) {
            const updatedUser = await response.json();
            localStorage.setItem('voclang_user', JSON.stringify(updatedUser));
            console.log("Stats and streak updated!");
        }
    } catch (err) {
        console.error("Failed to update stats:", err);
    }
}

async function renderWeeklyStreak(user) {
    const container = document.getElementById("streakWeek");
    if (!container) return;

    const now = new Date();
    const currentDayOfWeek = now.getDay();
    const distFromMonday = currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1;

    const mondayDate = new Date(now);
    mondayDate.setDate(now.getDate() - distFromMonday);

    const sundayDate = new Date(mondayDate);
    sundayDate.setDate(mondayDate.getDate() + 6);

    const formatDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const startDateStr = formatDate(mondayDate);
    const endDateStr = formatDate(sundayDate);
    const todayStr = formatDate(now);

    const joinDateStr = user.join_date ? user.join_date.split('T')[0] : '2000-01-01';

    let completedDays = [];
    try {
        const res = await fetch(`http://localhost:3000/weekly-activity/${user.id}?startDate=${startDateStr}&endDate=${endDateStr}`);
        if (res.ok) completedDays = await res.json();
    } catch (e) { console.error(e); }

    if (user.last_activity) {
        const lastActStr = user.last_activity.split('T')[0];
        if (!completedDays.includes(lastActStr)) {
            completedDays.push(lastActStr);
        }
    }

    const daysOfWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    let html = "";

    for (let i = 0; i < 7; i++) {
        const currentIterDate = new Date(mondayDate);
        currentIterDate.setDate(mondayDate.getDate() + i);
        const iterDateStr = formatDate(currentIterDate);

        let stateClass = "";

        if (iterDateStr < joinDateStr || iterDateStr > todayStr) {
            stateClass = "";
        } else if (iterDateStr === todayStr) {
            if (completedDays.includes(iterDateStr)) {
                stateClass = "streak-check";
            } else {
                stateClass = "streak-question";
            }
        } else {
            if (completedDays.includes(iterDateStr)) {
                stateClass = "streak-check";
            } else {
                stateClass = "streak-xmark";
            }
        }

        let foregroundHtml = "";
        if (stateClass !== "") {
            foregroundHtml = `<div class="icon-masked-not-absolute streak-icon-layer ${stateClass}"></div>`;
        }

        html += `
            <div class="weekDay">
                <p class="weekday-label">${daysOfWeek[i]}</p>
                <div class="streak-day-wrapper">
                    <div class="icon-masked-not-absolute streak-icon-layer streak-circle-base"></div>
                    ${foregroundHtml}
                </div>
            </div>
        `;
    }

    container.innerHTML = html;
}
window.renderWeeklyStreak = renderWeeklyStreak;

async function endTest() {
    await stopTestTimers();

    testWindow.style.display = "none";
    testEndWindow.style.display = "flex";

    // ZAPIS MASTERY W WYNIKACH TESTU
    try {
        const savedUserStr = localStorage.getItem('voclang_user');
        if (savedUserStr && activeTestType && activeTestId) {
            const user = JSON.parse(savedUserStr);
            const flawlessWords = firstAttemptWords.map(w => w[1]); // word_1 (Target Language / English)
            const failedWords = [
                ...secondAttemptWords, ...thirdAttemptWords, ...fourthAttemptWords
            ].map(w => w[1]);

            const testFlawless = (failedWords.length === 0);
            const isFullTest = ((firstAttemptWords.length + failedWords.length) >= activeCustomListWords.length);

            const masteryRes = await fetch('http://localhost:3000/submit-test-result', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id,
                    testType: activeTestType,
                    testId: activeTestId,
                    flawlessWords,
                    failedWords,
                    testFlawless,
                    isFullTest
                })
            });

            if (masteryRes.ok) {
                const masteryData = await masteryRes.json();
                if (masteryData.success && masteryData.user) {
                    localStorage.setItem('voclang_user', JSON.stringify(masteryData.user));
                }
            }
        }
    } catch (e) { console.error("Mastery error:", e); }

    let gainedXP = score;
    await addXp(gainedXP);

    testEndWindow.innerHTML = `
        <h1 id="testComplete">You have completed the test!</h1>
        <p>You got: ${score}/${correctWords.length * 10} xp!
            <div id="scoreInfo" class="icon-masked-not-absolute info-icon-mask" onclick="scoreInfoFunc()"></div>
        </p>
        

        <div id="endButtons">
            <button class="button endButtons" onclick="restart()">
                <img src="images/restart-black.png" class="icon"/>
                <a>start again</a>
            </button>
            <button class="button" onclick="review()">
                <img src="images/search-black.png" class="icon"/>
                <a>review</a>
            </button>
            <button class="button endButtons" onclick="exitTest()">
                <img src="images/exit-black.png" class="icon"/>
                <a>exit</a>
            </button>
        </div>
    `;

    selectedWords.push(...correctWords);
}
window.endTest = endTest;

async function exitTest() {
    await stopTestTimers(); // <--- CZEKAMY AŻ ZAPISZE CZAS PRZY WYJŚCIU Z TESTU

    testWindow.style.display = "none";
    testEndWindow.style.display = "none";
    mainWindow.style.display = "block";
    selectedWords = [];
    correctWords = [];
    firstAttemptWords = [];
    secondAttemptWords = [];
    thirdAttemptWords = [];
    fourthAttemptWords = [];
    await loadMasteryData();
    displayHomePage();
}
window.exitTest = exitTest;

function shake(element) {
    element.classList.add("shake");
    setTimeout(() => element.classList.remove("shake"), 300);
}
window.shake = shake;

function red(element) {
    element.classList.add("red");
    setTimeout(() => element.classList.remove("red"), 300);
}
window.red = red;

function scoreInfoFunc() {
    if (!(scoreInfo)) {
        scoreInfo = true;
        testEndWindow.innerHTML += `
            <p class="textCenter" id="scoreInfoElement">You have 3 attempts to get word right, you get 10 xp for each word and you lose 5 xp for first and third mistake,<br> after 2 mistakes you lose all xp for a word ane you get the answer</p>
        `;
    } else {
        scoreInfo = false;
        let scoreInfoElement = document.getElementById("scoreInfoElement");
        scoreInfoElement.remove();
    }
}
window.scoreInfoFunc = scoreInfoFunc;

function review() {
    testEndWindow.style.display = "none";
    reviewWindow.style.display = "grid";
    reviewWindow.innerHTML = `
            <div id="reviewHeader">
                <div class="leftSide">
                    <p id="reviewTitle">Review your answers</p>
                    <div id="reviewDescription">
                        <a class="reviewIconsDescription"><img src="images/star.png" class="icon" id="firstAttemptIconDescription"> - first attempt</a>
                        <a class="reviewIconsDescription"><img src="images/question-mark.png" class="icon" id="secondAttemptIconDescription"> - second attempt</a>
                        <a class="reviewIconsDescription"><img src="images/question-exclamation-mark.png" class="icon" id="thirdAttemptIconDescription"> - third attempt</a>
                        <a class="reviewIconsDescription"><img src="images/x-mark.png" class="icon" id="fourthAttemptIconDescription"> - fourth and each subsequent attempt</a>
                    </div>
                </div>
                <div class="rightSide">
                    <button class="button" onclick="exitReview()">
                        <img src="images/exit-black.png" class="icon"/>
                        exit review
                    </button>
                </div>
            </div>
        `;
    let className = "";
    let reviewIcon = "";
    for (let i = 0; i < correctWords.length; i++) {
        if (firstAttemptWords.some(item => item[0] === correctWords[i][0])) {
            className = "firstAttemptWords";
            reviewIcon = "star";
        }
        else if (secondAttemptWords.some(item => item[0] === correctWords[i][0])) {
            className = "secondAttemptWords";
            reviewIcon = "question-mark";
        }
        else if (thirdAttemptWords.some(item => item[0] === correctWords[i][0])) {
            className = "thirdAttemptWords";
            reviewIcon = "question-exclamation-mark";
        }
        else {
            className = "fourthAttemptWords";
            reviewIcon = "x-mark";
        }
        reviewWindow.innerHTML += `
                <div class="${className} reviewedWordsDiv">
                    <div class="leftSide">
                        <p class="enNameReview"> ${correctWords[i][1]} </p>
                        <p class="plNameReview"> ${correctWords[i][2]} </p>
                    </div>
                    <img src="images/${reviewIcon}.png" class="icon attemptsIcon">
                </div>
            `
    }
}
window.review = review;

function restart() {
    testEndWindow.style.display = "none";
    restartWindow.style.display = "flex";

    restartWindow.innerHTML = `
        <h1 id="restartTittle"> which words would you like to repeat? </h1>
        <div id="restartButtonsContainer">
            <button id="restartButtonAll" class="restartButtons button" onclick="restartButton(1)">
                <img src="images/star.png" class="icon attemptsIcon">
                <p>All words</p>
            </button>
        </div>
    `;
    if (!secondAttemptWords.length && !thirdAttemptWords.length && !fourthAttemptWords.length) {
        restartWindow.innerHTML += `
            <p id="restartWindowText">(You got all the words correct)</p>
        `
    }
    const container = document.getElementById("restartButtonsContainer");
    if (secondAttemptWords.length || thirdAttemptWords.length) {
        container.innerHTML += `
            <button id="restartButtonMisspelled" class="restartButtons button" onclick="restartButton(2)">
                <img src="images/question-mark.png" class="icon attemptsIcon">
                <p>Misspelled words</p>
            </button>
        `
    }
    if (fourthAttemptWords.length) {
        container.innerHTML += `
            <button id="restartButtonWrong" class="restartButtons button" onclick="restartButton(3)">
                <img src="images/x-mark.png" class="icon attemptsIcon">
                <p>Wrong words</p>
            </button>
        `
    }
}
window.restart = restart;

function restartButton(button) {
    restartWindow.style.display = "none";
    if (button == 1) {
        firstStartTest();
        startTest();
    }
    if (button == 2) {
        selectedWords = [];
        selectedWords.push(...secondAttemptWords);
        selectedWords.push(...thirdAttemptWords);
        selectedWords.push(...fourthAttemptWords);
        firstStartTest();
        startTest();
    }
    if (button == 3) {
        selectedWords = [];
        selectedWords.push(...fourthAttemptWords);
        firstStartTest();
        startTest();
    }
}
window.restartButton = restartButton;

function exitReview() {
    reviewWindow.style.display = "none";
    testEndWindow.style.display = "flex";
}
window.exitReview = exitReview;

// database:

function setupAuthListeners() {
    const lForm = document.getElementById('loginForm');
    const rForm = document.getElementById('registerForm');

    if (rForm) {
        rForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const nickname = document.getElementById('registerNicknameInput').value;
            const email = document.getElementById('registerEmailInput').value;
            const password = document.getElementById('registerPasswordInput').value;
            const repeat = document.getElementById('registerRepeatPasswordInput').value;
            const language = document.getElementById('registerLanguageInput').value;

            if (password !== repeat) return alert("Passwords do not match!");
            const themeColor = localStorage.getItem('voclang_theme_color') || '#00da50';
            const userData = { nickname, email, password, language, themeColor };


            try {
                const response = await fetch('http://localhost:3000/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(userData)
                });

                if (response.ok) {
                    const user = await response.json();
                    localStorage.setItem('voclang_user', JSON.stringify(user));
                    if (user.theme_color) setAppTheme(user.theme_color, true);
                    if (lastSide === "profileIcon") showLoggedInView(user);

                } else {
                    alert("Registration failed. Nickname or Email might be taken.");
                }
            } catch (err) {
                console.error("Connection Error:", err);
            }
        });
    }

    if (lForm) {
        lForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const loginInfo = document.getElementById('loginEmailInput').value;
            const password = document.getElementById('loginPasswordInput').value;

            try {
                const response = await fetch('http://localhost:3000/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ loginInfo, password })
                });

                if (response.ok) {
                    const user = await response.json();
                    localStorage.setItem('voclang_user', JSON.stringify(user));
                    if (user.theme_color) setAppTheme(user.theme_color, true);
                    showLoggedInView(user);
                } else {
                    alert("Invalid login or password.");
                }
            } catch (err) {
                console.error("Connection Error:", err);
            }
        });
    }
}
window.setupAuthListeners = setupAuthListeners;

function showLoggedInView(user) {
    const xp = user.xp_points || 0;
    const xpPerLevel = 1000;
    const level = Math.floor(xp / xpPerLevel) + 1;
    const currentLevelXp = xp % xpPerLevel;
    const progressPercent = (currentLevelXp / xpPerLevel) * 100;
    const joinDate = new Date(user.join_date || Date.now());
    const dateString = joinDate.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    const firstLetter = user.nickname ? user.nickname.charAt(0).toUpperCase() : "?";

    const totalSecs = user.total_time_seconds || 0;
    const hours = Math.floor(totalSecs / 3600);
    const minutes = Math.floor((totalSecs % 3600) / 60);
    const seconds = totalSecs % 60;

    let timeString = "";
    if (hours > 0) timeString += `${hours}h `;
    if (minutes > 0 || hours > 0) timeString += `${minutes}m `;
    timeString += `${seconds}s`;

    document.getElementById("mainMenuContent").innerHTML = `
        <div class="profile-container">
            
            <div class="profile-header">
                <div class="profile-avatar-large">${firstLetter}</div>
                
                <div class="nickname-container">
                    <h1 class="profile-nickname">${user.nickname}</h1>
                    <div class="edit-profile-icon" onclick="displayEditProfile()" title="Edit Profile"></div>
                </div>

                <p class="profile-join-date">
                    Member since ${dateString}
                </p>

                <div class="level-section">
                    <div class="level-info">
                        <span>Lvl ${level}</span>
                        <span>${currentLevelXp} / ${xpPerLevel} XP</span>
                    </div>
                    <div class="progress-bar-bg">
                        <div class="progress-bar-fill" style="width: ${progressPercent}%"></div>
                    </div>
                    <p class="xp-remaining-text">Next level in ${xpPerLevel - currentLevelXp} XP</p>
                </div>
            </div>

            <div class="stats-grid-container">
                <div class="stat-card">
                    <div class="stat-icon-wrapper mask-fire"></div>
                    <p class="stat-value">${user.streak || 0}</p>
                    <p class="stat-label">Streak</p>
                </div>
                <div class="stat-card">
                    <div class="stat-icon-wrapper mask-star"></div>
                    <p class="stat-value">${user.xp_points || 0}</p>
                    <p class="stat-label">Total XP</p>
                </div>
                <div class="stat-card">
                    <div class="stat-icon-wrapper mask-learning"></div>
                    <p class="stat-value">${user.learned_words || 0}</p>
                    <p class="stat-label">Words</p>
                </div>
                <div class="stat-card">
                    <div class="stat-icon-wrapper mask-clock"></div>
                    <p class="stat-value text-md">${timeString}</p>
                    <p class="stat-label">Time</p>
                </div>
                <div class="stat-card">
                    <div class="stat-icon-wrapper mask-trophy"></div>
                    <p class="stat-value">0</p>
                    <p class="stat-label">Achievements</p>
                </div>
                <div class="stat-card">
                    <div class="stat-icon-wrapper mask-friends"></div>
                    <p class="stat-value">0</p>
                    <p class="stat-label">Friends</p>
                </div>
            </div>

            </div>

        <button class="logout-btn-fixed" onclick="logout()">
            <div class="icon-logout"></div>
            Log Out
        </button>
    `;
}
window.showLoggedInView = showLoggedInView;

// --- EDYCJA PROFILU ---

function displayEditProfile() {
    const savedUser = localStorage.getItem('voclang_user');
    if (!savedUser) return;
    const user = JSON.parse(savedUser);

    document.getElementById("mainMenuContent").innerHTML = `
        <div class="homePageContainer center-screen">
            <h1>Edit Profile</h1>
            
            <div class="edit-profile-container">
                
                <div class="creation-input-group">
                    <p class="input-label">Nickname</p>
                    <input type="text" id="editNick" class="creation-input w-100" value="${user.nickname}">
                </div>

                <div class="creation-input-group">
                    <p class="input-label">Email</p>
                    <input type="email" id="editEmail" class="creation-input w-100" value="${user.email}">
                </div>

                <div class="creation-input-group">
                    <p class="input-label">New Password (leave empty to keep current)</p>
                    <input type="password" id="editPass" class="creation-input w-100" placeholder="New Password">
                </div>

                <div class="creation-buttons">
                    <button class="button btn-cancel" onclick="displayProfile()">Cancel</button>
                    <button class="button" onclick="saveProfileChanges()">Save Changes</button>
                </div>

            </div>
        </div>
        <button class="button delete-account-btn" onclick="deleteAccountAction()">
            Delete Account
        </button>
    `;
}
window.displayEditProfile = displayEditProfile;

async function saveProfileChanges() {
    const savedUser = localStorage.getItem('voclang_user');
    if (!savedUser) return;
    const user = JSON.parse(savedUser);

    const newNick = document.getElementById("editNick").value;
    const newEmail = document.getElementById("editEmail").value;
    const newPass = document.getElementById("editPass").value;

    try {
        const res = await fetch('http://localhost:3000/update-profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: user.id,
                nickname: newNick,
                email: newEmail,
                password: newPass // Wyślemy puste, jeśli user nie zmienił
            })
        });

        if (res.ok) {
            const updatedUser = await res.json();
            // Aktualizujemy localStorage
            localStorage.setItem('voclang_user', JSON.stringify(updatedUser));
            displayProfile(); // Wracamy do widoku profilu
        } else {
            const err = await res.text();
            alert("Error: " + err);
        }
    } catch (e) { console.error(e); }
}
window.saveProfileChanges = saveProfileChanges;

async function deleteAccountAction() {
    const savedUser = localStorage.getItem('voclang_user');
    if (!savedUser) return;
    const user = JSON.parse(savedUser);

    if (confirm("Are you sure? This action cannot be undone. All your progress and lists will be lost.")) {
        if (confirm("THIS IS THE LAST WARNING! Delete account?")) {
            try {
                await fetch(`http://localhost:3000/delete-account/${user.id}`, { method: 'DELETE' });
                localStorage.removeItem('voclang_user');
                location.reload();
            } catch (e) { console.error(e); }
        }
    }
}
window.deleteAccountAction = deleteAccountAction;

function logout() {
    localStorage.removeItem('voclang_user');
    location.reload();
}
window.logout = logout;

window.onload = async () => {
    const savedUser = localStorage.getItem('voclang_user');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        console.log("Auto-logged in as:", user.nickname);
        await loadMasteryData();
        if (lastSide === "profileIcon") showLoggedInView(user);
    }
};




// --- SYSTEM WŁASNYCH TESTÓW ---

let currentCreatingListId = null;

// KROK 1: Wybór nazwy
function displayCreateOwnTest() {
    const header = document.querySelector('header');
    if (header) header.style.display = 'none';

    const savedUser = JSON.parse(localStorage.getItem('voclang_user'));
    if (!savedUser) {
        displayHomePage();
        return alert("You must be logged in!");
    }

    document.getElementById("mainMenuContent").innerHTML = `
        <div class="homePageContainer center-screen">
            <h1>Create New Test</h1>
            
            <div class="creation-container-small align-center mt-10">
                
                <div class="creation-input-group">
                    <p class="input-label">Test Name</p>
                    <input type="text" id="newTestName" class="creation-input" placeholder="e.g. My Holiday Words" autocomplete="off">
                </div>
                
                <div class="creation-buttons">
                    <button class="button btn-cancel" onclick="displayHomePage()">Cancel</button>
                    <button class="button" onclick="createListStep1()">Next</button>
                </div>
            </div>
        </div>
    `;
    setTimeout(() => {
        const input = document.getElementById("newTestName");
        if (input) input.focus();
    }, 100);
}
window.displayCreateOwnTest = displayCreateOwnTest;

async function createListStep1() {
    const name = document.getElementById("newTestName").value.trim();
    if (!name) return alert("Please enter a name.");

    // Zamiast od razu wysyłać do bazy, zapisujemy nazwę i przechodzimy dalej
    tempTestName = name;
    displayChooseLanguages();
}
window.createListStep1 = createListStep1;

function displayChooseLanguages() {
    document.getElementById("mainMenuContent").innerHTML = `
        <div class="homePageContainer center-screen">
            <h1 class="modal-title-spaced">Language you want to learn</h1>
            
            <div class="creation-container-small align-center mt-10">
                <div class="language-select-box w-150" onclick="openLanguageModal('to')">
                    <img src="${availableLanguages[tempLangTo].flag}" class="lang-flag-large">
                    <p class="lang-select-text">${availableLanguages[tempLangTo].name}</p>
                </div>
            </div>
            
            <div class="creation-buttons mt-50 gap-20">
                <button class="button lang-back-btn" onclick="displayCreateOwnTest()">
                    <div class="lang-back-icon"></div>
                    Back
                </button>
                
                <button class="button lang-next-btn" onclick="createListStep2()">
                    Next
                    <div class="lang-next-icon"></div>
                </button>
            </div>
        </div>
    `;
}
window.displayChooseLanguages = displayChooseLanguages;

function openLanguageModal(side) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';

    modal.onclick = function (e) {
        if (e.target === modal) {
            modal.remove();
        }
    };

    let gridHTML = "";
    for (const [code, lang] of Object.entries(availableLanguages)) {
        gridHTML += `
            <div class="lang-modal-item" onclick="selectLanguage('${side}', '${code}')">
                <img src="${lang.flag}">
                <p class="lang-modal-name">${lang.name}</p>
            </div>
        `;
    }

    modal.innerHTML = `
        <div class="modal-box max-w-500">
            <h2 class="modal-title">Choose language</h2>
            <div class="lang-modal-grid">
                ${gridHTML}
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}
window.openLanguageModal = openLanguageModal;

function selectLanguage(side, code) {
    // Od razu zamykamy okienko po kliknięciu
    document.querySelector('.modal-overlay').remove();

    if (side === 'settings') {
        // Zapisujemy język w bazie danych
        updateUserLanguage(code);

        // Optymistycznie aktualizujemy localStorage, aby interfejs odświeżył się błyskawicznie
        const savedUserStr = localStorage.getItem('voclang_user');
        if (savedUserStr) {
            let user = JSON.parse(savedUserStr);
            user.user_language = code;
            localStorage.setItem('voclang_user', JSON.stringify(user));
        }

        // Przeładowujemy widok ustawień, aby zaktualizować flagę na przycisku
        displaySettings();
        return;
    }

    // Jeśli to nie 'settings', to znaczy, że jesteśmy w kreatorze testów
    if (side === 'from') tempLangFrom = code;
    else tempLangTo = code;

    displayChooseLanguages();
}
window.selectLanguage = selectLanguage;

// To jest ostateczne wysłanie do bazy (nowy Krok 3)
async function createListStep2() {
    const user = JSON.parse(localStorage.getItem('voclang_user'));
    // Pobieramy język użytkownika (jeśli z jakiegoś powodu go nie ma, domyślnie 'en')
    const userLang = user.user_language || 'en';

    try {
        const res = await fetch('http://localhost:3000/create-list', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: user.id,
                name: tempTestName,
                langFrom: userLang, // Ustawiamy native language użytkownika!
                langTo: tempLangTo  // Ustawiamy wybrany język testu!
            })
        });

        const data = await res.json();
        if (res.status === 409) {
            if (confirm(data.error + " Do you want to edit it now?")) {
                currentCreatingListId = data.listId;
                displayAddWords(currentCreatingListId, true);
            }
        } else if (res.ok) {
            currentCreatingListId = data.listId;
            displayAddWords(currentCreatingListId);
        } else {
            alert("Error creating list.");
        }
    } catch (e) { console.error(e); }
}
window.createListStep2 = createListStep2;

// KROK 2: Dodawanie słówek (Editor)
async function displayAddWords(listId, isEditMode = false) {
    mainWindow.style.display = "none";
    editorWindow.style.display = "flex";
    editorWindow.innerHTML = "";

    let currentWords = [];
    let listName = "";

    let fromLangName = "Native";
    let toLangName = "Target";

    try {
        const res = await fetch(`http://localhost:3000/user-list-details/${listId}`);
        const data = await res.json();
        if (res.ok) {
            currentWords = data.words;
            listName = data.list.list_name;

            const lFrom = data.list.lang_from || 'en';
            const lTo = data.list.lang_to || 'en';
            fromLangName = availableLanguages[lFrom].name;
            toLangName = availableLanguages[lTo].name;
        }
    } catch (e) { console.error(e); }

    editorWindow.innerHTML = `
        <div class="creation-container">
            
            <div class="creation-left">
                <h1>${isEditMode ? 'Edit Test' : 'Add Words'}</h1>
                
                <div class="creation-name-container">
                     <p class="test-name-label">Test Name:</p>
                     <input type="text" id="editTestName" class="creation-input creation-name-input" value="${listName}" onblur="updateListName(${listId}, this.value)">
                </div>

                <div class="creation-inputs-container">
                    <div class="creation-input-group">
                        <p class="word-input-label">${fromLangName} Word</p>
                        <input type="text" id="inputWord1" class="creation-input" placeholder="e.g. Jabłko">
                    </div>
                    <div class="creation-input-group">
                        <p class="word-input-label">${toLangName} Word</p>
                        <input type="text" id="inputWord2" class="creation-input" placeholder="e.g. Apple">
                    </div>
                </div>
                
                <button class="button mt-10 align-self-center" onclick="addWord(${listId})">Add Word</button>

                <div class="creation-buttons editor-bottom-buttons">
                    <button class="button btn-danger" onclick="cancelCreation(${listId}, ${isEditMode})">${isEditMode ? 'Delete Test' : 'Cancel & Delete'}</button>
                    <button class="button btn-success" onclick="saveAndExit(${listId})">Save & Finish</button>
                </div>
            </div>

            <div class="creation-right">
                <h3 class="words-list-title">Words List</h3>
                <div id="addedWordsList" class="added-words-list">
                    </div>
            </div>

        </div>
    `;

    renderWordsList(currentWords);

    setTimeout(() => {
        const input1 = document.getElementById("inputWord1");
        if (input1) input1.focus();
    }, 100);

    document.getElementById("inputWord2").addEventListener("keypress", function (event) {
        if (event.key === "Enter") addWord(listId);
    });
}
window.displayAddWords = displayAddWords;

function renderWordsList(words) {
    const container = document.getElementById("addedWordsList");
    container.innerHTML = "";
    words.forEach(w => {
        const wordStr = w.word_2;
        const streak = window.userMastery.words[wordStr] || 0;
        container.innerHTML += `
            <div class="wordDiv">
                <div class="leftSide">
                    <div style="display:flex; align-items:center; gap: 8px;">
                        <p class="firstWord">${w.word_2}</p>
                        ${generateStarsHTML(streak)}
                    </div>
                    <p class="secondWord">${w.word_1}</p>
                </div>
                <div class="rightSide">
                    <div class="delete-word-btn" onclick="deleteWord(${w.id}, ${w.list_id})"></div>
                </div>
                
            </div>
        `;
    });
    // Scroll na dół
    container.scrollTop = container.scrollHeight;
}
window.renderWordsList = renderWordsList;

async function renderReadyToUseTests(filterText = "") {
    const container = document.getElementById("readyToUseTest");
    if (!container) return;

    container.innerHTML = "<p class='empty-list-text'>Loading...</p>";

    try {
        // Na stronie głównej pokazujemy tylko kilka pierwszych, by zachęcić do "click for more"
        const limit = 5;
        const response = await fetch(`http://localhost:3000/api/public-tests?limit=${limit}`);
        const tests = await response.json();

        container.innerHTML = "";
        const displayTests = tests.slice(0, limit);

        displayTests.forEach(test => {
            const displayCode = (test.lang_to === 'pl') ? test.lang_from : test.lang_to;
            const langName = availableLanguages[displayCode]?.name || "English";
            const flagSrc = availableLanguages[displayCode]?.flag || "images/flag-english.png";

            const streak = (window.userMastery.tests['builtin'] && window.userMastery.tests['builtin'][test.id]) || 0;

            container.innerHTML += `
            <div class="readyTestElement homePageTest">
                <div class="innerHomePageTest new-tile-layout" onclick="displayPublicWords(${test.id}, '${test.list_name}', '${test.lang_from}', '${test.lang_to}')">
                    <div class="leftSide flex-row-center" style="gap: 15px;">
                        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap: 6px;">
                            <img src="${flagSrc}" style="width: 35px; border-radius: 6px;">
                            ${generateStarsHTML(streak)}
                        </div>
                        <div class="tile-text-content">
                            <p class="test-header-text"><b>${langName} ${test.level} - ${test.word_type}</b></p>
                            <p class="test-description-text">${test.list_name}</p>
                        </div>
                    </div>
                    <div class="rightSide iconContainer">
                        <div class="icon iconHover icon-masked mask-play-green" style="width: 30px; height: 30px;"></div>
                        <div class="icon iconBase icon-masked mask-play-white" style="width: 30px; height: 30px;"></div>
                    </div>
                </div>
            </div>
            `;
        });

        if (tests.length === 0) {
            container.innerHTML = `<p class="empty-list-text">No tests found.</p>`;
        }
    } catch (err) {
        console.error(err);
        container.innerHTML = `<p class="empty-list-text">Error loading tests.</p>`;
    }
}
window.renderReadyToUseTests = renderReadyToUseTests;

async function addWord(listId, force = false) {
    const w1 = document.getElementById("inputWord1").value.trim();
    const w2 = document.getElementById("inputWord2").value.trim();

    if (!w1 || !w2) return; // Puste pola

    try {
        const res = await fetch('http://localhost:3000/add-word', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ listId, word: w1, meaning: w2, force })
        });

        if (res.status === 409) {
            // DUPLIKAT - Wyświetl własny modal
            showDuplicateModal(listId, w1, w2);
            return;
        }

        if (res.ok) {
            // Wyczyść pola i odśwież listę
            document.getElementById("inputWord1").value = "";
            document.getElementById("inputWord2").value = "";
            document.getElementById("inputWord1").focus();

            // Pobierz zaktualizowaną listę słówek
            const listRes = await fetch(`http://localhost:3000/user-list-details/${listId}`);
            const data = await listRes.json();
            renderWordsList(data.words);
        }
    } catch (e) { console.error(e); }
}
window.addWord = addWord

function showDuplicateModal(listId, w1, w2) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-box">
            <h2>Duplicate Detected!</h2>
            <p>The word <b>"${w1}"</b> or <b>"${w2}"</b> is already in this list.</p>
            <div class="modal-buttons">
                <button class="button btn-cancel" id="dupCancel">Cancel</button>
                <button class="button" id="dupContinue">Continue</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('dupCancel').onclick = () => { modal.remove(); };
    document.getElementById('dupContinue').onclick = () => {
        modal.remove();
        addWord(listId, true);
    };
}
window.showDuplicateModal = showDuplicateModal;

async function deleteWord(wordId, listId) {
    // Usunięto linię z confirm()
    await fetch(`http://localhost:3000/delete-word/${wordId}`, { method: 'DELETE' });

    // Odśwież widok
    const listRes = await fetch(`http://localhost:3000/user-list-details/${listId}`);
    const data = await listRes.json();
    renderWordsList(data.words);
}
window.deleteWord = deleteWord;

async function updateListName(listId, newName) {
    await fetch('http://localhost:3000/update-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listId, name: newName })
    });
}
window.updateListName = updateListName;

async function cancelCreation(listId, isEditMode) {
    if (confirm(isEditMode ? "Delete this entire test?" : "Cancel creating and delete this test?")) {
        await fetch(`http://localhost:3000/delete-list/${listId}`, { method: 'DELETE' });

        // --- ZMIANA TUTAJ ---
        editorWindow.style.display = "none"; // Ukryj edytor
        mainWindow.style.display = "block";
        displayHomePage();
    }
}
window.cancelCreation = cancelCreation;

async function saveAndExit(listId) {
    await fetch('http://localhost:3000/update-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listId, status: 'ready' })
    });

    // --- ZMIANA TUTAJ ---
    editorWindow.style.display = "none"; // Ukryj edytor
    mainWindow.style.display = "block";
    displayHomePage();
}
window.saveAndExit = saveAndExit;

// --- WYŚWIETLANIE LIST NA HOME PAGE ---

async function loadUserTests(userId) {
    const container = document.getElementById("userTestsContainer");

    try {
        const res = await fetch(`http://localhost:3000/user-lists/${userId}`);
        if (!res.ok) throw new Error("Failed to load user tests");
        const lists = await res.json();

        container.innerHTML = "";

        if (lists.length === 0) {
            container.innerHTML = `<div id="noOwnTestsDisplay">Your tests will appear here.</div>`;
            return;
        }

        lists.forEach(list => {
            const isUnfinished = list.status === 'editing';

            const clickAction = isUnfinished
                ? `displayAddWords(${list.id}, true)`
                : `displayUserWords(${list.id})`;

            const unfinishedIcon = isUnfinished ? `<span class="unfinished-alert" title="Unfinished">!</span>` : '';

            const displayCode = (list.lang_to === 'pl') ? list.lang_from : list.lang_to;
            const langName = availableLanguages[displayCode]?.name || "English";
            const flagSrc = availableLanguages[displayCode]?.flag || "images/flag-english.png";

            const streak = (window.userMastery.tests['custom'] && window.userMastery.tests['custom'][list.id]) || 0;

            container.innerHTML += `
            <div class="readyTestElement homePageTest" onclick="${clickAction}">
                <div class="innerHomePageTest new-tile-layout">
                    <div class="leftSide flex-row-center" style="gap: 15px;">
                        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap: 6px;">
                            <img src="${flagSrc}" style="width: 35px; border-radius: 6px;">
                            ${generateStarsHTML(streak)}
                        </div>
                        <div class="tile-text-content">
                            <p class="test-header-text"><b>${langName} - custom</b></p>
                            <p class="test-description-text">${list.list_name} ${unfinishedIcon}</p>
                        </div>
                    </div>
                    <div class="rightSide iconContainer">
                        <div class="icon iconHover icon-masked mask-play-green" style="width: 30px; height: 30px;"></div>
                        <div class="icon iconBase icon-masked mask-play-white" style="width: 30px; height: 30px;"></div>
                        
                        <div class="edit-test-icon" onclick="event.stopPropagation(); displayAddWords(${list.id}, true)"></div>
                    </div>
                </div>
            </div>`;
        });

    } catch (e) { console.error(e); }
}
window.loadUserTests = loadUserTests;

// --- INTEGRACJA Z GRĄ ---

async function startUserTest(listId) {
    try {
        const res = await fetch(`http://localhost:3000/user-list-details/${listId}`);
        const data = await res.json();
        if (data.list.lang_to && availableLanguages[data.list.lang_to]) {
            currentTargetLangName = availableLanguages[data.list.lang_to].name;
        } else {
            currentTargetLangName = "English";
        }

        if (data.words.length === 0) {
            alert("This test is empty! Please edit it and add words.");
            return;
        }

        // --- POPRAWKA: Ukrywamy Main Menu przed startem ---
        mainWindow.style.display = "none";
        // --------------------------------------------------

        // Konwersja formatu DB na format gry
        selectedWords = data.words.map((w, index) => [index, w.word_2, w.word_1]);

        // Uruchomienie gry
        firstStartTest();
        startTest();

    } catch (e) { console.error(e); }
}
window.startUserTest = startUserTest;


async function loadRecentTests() {
    const container = document.getElementById("recentlyUsedTest");
    const savedUser = localStorage.getItem('voclang_user');
    if (!container || !savedUser) return;

    const user = JSON.parse(savedUser);

    try {
        const res = await fetch(`http://localhost:3000/recent-tests/${user.id}`);
        if (!res.ok) throw new Error("Failed to load recent tests");
        const history = await res.json();

        container.innerHTML = "";

        if (history.length === 0) {
            container.innerHTML = `<p class="empty-list-text">No recent activity.</p>`;
            return;
        }

        history.forEach(item => {
            const displayCode = (item.lang_to === 'pl') ? item.lang_from : item.lang_to;
            const langName = availableLanguages[displayCode]?.name || "English";
            const flagSrc = availableLanguages[displayCode]?.flag || "images/flag-english.png";

            // Domyślne wartości jeśli level/type są null (dla starej historii)
            const level = item.level || 'mixed';
            const type = item.word_type || 'mixed';

            let onclickAction = "";
            if (item.test_type === 'builtin') {
                onclickAction = `displayWords(${item.test_reference_id})`;
            } else {
                onclickAction = `displayUserWords(${item.test_reference_id})`;
            }

            let headerText = `${langName} ${level} - ${type}`;
            if (item.test_type === 'custom') {
                headerText = `${langName} - custom`;
            }

            const streak = (window.userMastery.tests[item.test_type] && window.userMastery.tests[item.test_type][item.test_reference_id]) || 0;

            container.innerHTML += `
            <div class="readyTestElement homePageTest">
                <div class="innerHomePageTest new-tile-layout" onclick="${onclickAction}">
                    <div class="leftSide flex-row-center" style="gap: 15px;">
                        <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap: 6px;">
                            <img src="${flagSrc}" style="width: 35px; border-radius: 6px;">
                            ${generateStarsHTML(streak)}
                        </div>
                        <div class="tile-text-content">
                            <p class="test-header-text"><b>${headerText}</b></p>
                            <p class="test-description-text">${item.test_name}</p>
                        </div>
                    </div>
                    <div class="rightSide iconContainer">
                        <div class="icon iconHover icon-masked mask-play-green" style="width: 30px; height: 30px;"></div>
                        <div class="icon iconBase icon-masked mask-play-white" style="width: 30px; height: 30px;"></div>
                    </div>


                </div>
            </div>`;
        });


    } catch (e) { console.error(e); }
}
window.loadRecentTests = loadRecentTests;

// GPS杩借釜鍣ㄥ疄渚?let gpsTracker = null;

// 搴旂敤鐘舵€佺鐞?const AppState = {
    isRiding: false,
    isPaused: false,
    startTime: null,
    pausedTime: 0,
    currentSpeed: 0,
    distance: 0,
    calories: 0,
    avgSpeed: 0,
    updateInterval: null,
    // BESV 鐢靛姩杞︾壒鏈夌姸鎬?    batteryLevel: 85,
    assistMode: 'normal',
    // GPS杩借釜鏁版嵁
    gpsRoute: [],
    rideHistory: [],
    rideHistoryLoaded: false,
    selectedRide: null,
    usingRealGPS: false,
    currentPosition: { lat: null, lng: null },
    // 娓告垙鍖栨暟鎹?    totalDistance: 0,
    totalRides: 0,
    totalTime: 0,
    dailyDistance: 0,
    achievements: [],
    // 鐢ㄦ埛鐘舵€?    isLoggedIn: false,
    user: null,
    // 绀惧尯鏁版嵁
    communityPosts: [],
    communityRoutes: [],
    communityTeams: [],
    currentChatUser: null,
    chatMessages: [],
    // 璁惧杩炴帴鐘舵€?    connectedDevice: null,
    deviceHistory: [],
    selectedModel: null,
    // 铏氭嫙璐у竵绯荤粺
    coins: 100, // 鍒濆璧犻€?00楠戣甯?    ownedItems: [],
    activeAvatarFrame: null,
    activeTitle: null,
    activeTheme: 'default',
    exchangeHistory: [],
    dailySignIn: {
        lastSignDate: null,
        consecutiveDays: 0
    },
    // 涓婚妯″紡
    theme: localStorage.getItem('besvTheme') || 'dark',
    // 搴旂敤璁剧疆
    settings: {
        notifications: {
            push: true,
            rideReminder: true,
            socialInteraction: true
        },
        privacy: {
            publicData: true,
            visibility: 'public', // 'public', 'friends', 'private'
            allowFollow: true
        },
        preferences: {
            language: 'zh',
            distanceUnit: 'km'
        }
    }
};

// 鍟嗗搧鏁版嵁搴?const SHOP_ITEMS = [
    // 澶村儚妗?    { id: 'avatar_gold', nameKey: 'item_avatar_gold', type: 'avatar', price: 500, icon: '馃煛', descKey: 'item_avatar_gold_desc' },
    { id: 'avatar_diamond', nameKey: 'item_avatar_diamond', type: 'avatar', price: 1000, icon: '馃拵', descKey: 'item_avatar_diamond_desc' },
    { id: 'avatar_rainbow', nameKey: 'item_avatar_rainbow', type: 'avatar', price: 1500, icon: '馃寛', descKey: 'item_avatar_rainbow_desc' },
    { id: 'avatar_lightning', nameKey: 'item_avatar_lightning', type: 'avatar', price: 800, icon: '鈿?, descKey: 'item_avatar_lightning_desc' },
    { id: 'avatar_fire', nameKey: 'item_avatar_fire', type: 'avatar', price: 1200, icon: '馃敟', descKey: 'item_avatar_fire_desc' },

    // 绉板彿寰界珷
    { id: 'title_legend', nameKey: 'item_title_legend', type: 'title', price: 600, icon: '鈿?, descKey: 'item_title_legend_desc' },
    { id: 'title_eco', nameKey: 'item_title_eco', type: 'title', price: 500, icon: '馃尡', descKey: 'item_title_eco_desc' },
    { id: 'title_explorer', nameKey: 'item_title_explorer', type: 'title', price: 700, icon: '馃椇锔?, descKey: 'item_title_explorer_desc' },
    { id: 'title_king', nameKey: 'item_title_king', type: 'title', price: 2000, icon: '馃憫', descKey: 'item_title_king_desc' },

    // 涓婚鐨偆
    { id: 'theme_night', nameKey: 'item_theme_night', type: 'theme', price: 300, icon: '馃寵', descKey: 'item_theme_night_desc' },
    { id: 'theme_sakura', nameKey: 'item_theme_sakura', type: 'theme', price: 500, icon: '馃尭', descKey: 'item_theme_sakura_desc' },
    { id: 'theme_ocean', nameKey: 'item_theme_ocean', type: 'theme', price: 500, icon: '馃寠', descKey: 'item_theme_ocean_desc' },
    { id: 'theme_game', nameKey: 'item_theme_game', type: 'theme', price: 800, icon: '馃幃', descKey: 'item_theme_game_desc' },

    // BESV鍛ㄨ竟
    { id: 'gear_gloves', nameKey: 'item_gear_gloves', type: 'product', price: 5000, icon: '馃Г', descKey: 'item_gear_gloves_desc', stock: 50 },
    { id: 'gear_helmet', nameKey: 'item_gear_helmet', type: 'product', price: 8000, icon: '鉀戯笍', descKey: 'item_gear_helmet_desc', stock: 30 },
    { id: 'gear_bottle', nameKey: 'item_gear_bottle', type: 'product', price: 3000, icon: '馃嵍', descKey: 'item_gear_bottle_desc', stock: 100 },
    { id: 'gear_jersey', nameKey: 'item_gear_jersey', type: 'product', price: 10000, icon: '馃憰', descKey: 'item_gear_jersey_desc', stock: 20 },
    { id: 'gear_backpack', nameKey: 'item_gear_backpack', type: 'product', price: 6000, icon: '馃帓', descKey: 'item_gear_backpack_desc', stock: 40 },

    // 閰嶄欢
    { id: 'acc_keychain', nameKey: 'item_acc_keychain', type: 'product', price: 1000, icon: '馃攽', descKey: 'item_acc_keychain_desc', stock: 200 },
    { id: 'acc_sticker', nameKey: 'item_acc_sticker', type: 'product', price: 800, icon: '馃彿锔?, descKey: 'item_acc_sticker_desc', stock: 150 },
    { id: 'acc_badge', nameKey: 'item_acc_badge', type: 'product', price: 500, icon: '馃帠锔?, descKey: 'item_acc_badge_desc', stock: 300 },
    { id: 'acc_holder', nameKey: 'item_acc_holder', type: 'product', price: 2000, icon: '馃摫', descKey: 'item_acc_holder_desc', stock: 80 },

    // 鐢靛瓙浜у搧
    { id: 'elec_earphone', nameKey: 'item_elec_earphone', type: 'product', price: 15000, icon: '馃帶', descKey: 'item_elec_earphone_desc', stock: 15 },
    { id: 'elec_computer', nameKey: 'item_elec_computer', type: 'product', price: 8000, icon: '鈱?, descKey: 'item_elec_computer_desc', stock: 25 },
    { id: 'elec_light', nameKey: 'item_elec_light', type: 'product', price: 5000, icon: '馃挕', descKey: 'item_elec_light_desc', stock: 60 }
];

// BESV杞﹀瀷鏁版嵁搴?const BESV_MODELS = [
    {
        id: 'jf1',
        nameKey: 'model_jf1',
        typeKey: 'model_jf1_type',
        icon: '馃彊锔?,
        maxSpeed: 25,
        range: 80,
        battery: 85,
        descKey: 'model_jf1_desc'
    },
    {
        id: 'jr1',
        nameKey: 'model_jr1',
        typeKey: 'model_jr1_type',
        icon: '鈿?,
        maxSpeed: 35,
        range: 70,
        battery: 88,
        descKey: 'model_jr1_desc'
    },
    {
        id: 'trs',
        nameKey: 'model_trs',
        typeKey: 'model_trs_type',
        icon: '鉀帮笍',
        maxSpeed: 30,
        range: 65,
        battery: 90,
        descKey: 'model_trs_desc'
    },
    {
        id: 'psa1',
        nameKey: 'model_psa1',
        typeKey: 'model_psa1_type',
        icon: '馃摝',
        maxSpeed: 25,
        range: 60,
        battery: 82,
        descKey: 'model_psa1_desc'
    },
    {
        id: 'cf1',
        nameKey: 'model_cf1',
        typeKey: 'model_cf1_type',
        icon: '馃拵',
        maxSpeed: 32,
        range: 90,
        battery: 92,
        descKey: 'model_cf1_desc'
    },
    {
        id: 'lx1',
        nameKey: 'model_lx1',
        typeKey: 'model_lx1_type',
        icon: '馃攱',
        maxSpeed: 28,
        range: 120,
        battery: 95,
        descKey: 'model_lx1_desc'
    }
];

// 鎴愬氨绯荤粺瀹氫箟
const ACHIEVEMENTS = [
    { id: 'first_ride', nameKey: 'achievement_first_ride', icon: '馃毚', descKey: 'achievement_first_ride_desc', target: 1, type: 'rides', unlocked: false },
    { id: 'distance_10', nameKey: 'achievement_beginner', icon: '馃弮', descKey: 'achievement_beginner_desc', target: 10, type: 'distance', unlocked: false },
    { id: 'distance_50', nameKey: 'achievement_advanced', icon: '馃毚鈥嶁檪锔?, descKey: 'achievement_advanced_desc', target: 50, type: 'distance', unlocked: false },
    { id: 'distance_100', nameKey: 'achievement_100km', icon: '馃弳', descKey: 'achievement_100km_desc', target: 100, type: 'distance', unlocked: false },
    { id: 'distance_500', nameKey: 'achievement_pro', icon: '馃帠锔?, descKey: 'achievement_pro_desc', target: 500, type: 'distance', unlocked: false },
    { id: 'distance_1000', nameKey: 'achievement_1000km', icon: '馃憫', descKey: 'achievement_1000km_desc', target: 1000, type: 'distance', unlocked: false },
    { id: 'rides_10', nameKey: 'achievement_regular', icon: '猸?, descKey: 'achievement_regular_desc', target: 10, type: 'rides', unlocked: false },
    { id: 'rides_50', nameKey: 'achievement_loyal', icon: '馃拵', descKey: 'achievement_loyal_desc', target: 50, type: 'rides', unlocked: false },
    { id: 'eco_mode', nameKey: 'achievement_eco_master', icon: '馃尡', descKey: 'achievement_eco_master_desc', target: 20, type: 'eco_distance', unlocked: false },
    { id: 'speed_master', nameKey: 'achievement_speed_king', icon: '鈿?, descKey: 'achievement_speed_king_desc', target: 40, type: 'max_speed', unlocked: false },
    { id: 'early_bird', nameKey: 'achievement_early_bird', icon: '馃寘', descKey: 'achievement_early_bird_desc', target: 5, type: 'morning_rides', unlocked: false },
    { id: 'battery_saver', nameKey: 'achievement_energy_saver', icon: '馃攱', descKey: 'achievement_energy_saver_desc', target: 1, type: 'battery_save', unlocked: false }
];

// DOM 鍏冪礌
const elements = {
    startBtn: document.getElementById('startBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    stopBtn: document.getElementById('stopBtn'),
    speed: document.getElementById('speed'),
    distance: document.getElementById('distance'),
    duration: document.getElementById('duration'),
    calories: document.getElementById('calories'),
    avgSpeed: document.getElementById('avgSpeed'),
    navItems: document.querySelectorAll('.nav-item')
};

// 鍒濆鍖栧簲鐢?function init() {
    loadGameData();
    bindEvents();
    initAchievements();
    updateStatsDisplay();

    // 鍦板浘灏嗗湪鐧诲綍鍚庣殑 showMainApp() 涓垵濮嬪寲

    console.log('BESV 楠戣搴旂敤宸插惎鍔?);
}

// 涓婚〉闈笉鍐嶆樉绀哄湴鍥撅紝鍙湪楠戣鐣岄潰鏄剧ず
// 鍒濆鍖栧湴鍥?(宸插簾寮?- 涓婚〉闈笉鍐嶄娇鐢ㄥ湴鍥?
/*
function initMap() {
    // 寤惰繜鎵ц锛岀‘淇滵OM宸叉覆鏌撲笖鍦板浘SDK鍜孧apManager閮藉凡鍔犺浇
    setTimeout(() => {
        // 绛夊緟鍦板浘SDK鍔犺浇瀹屾垚
        if (typeof AMap === 'undefined') {
            console.warn('鈿狅笍 楂樺痉鍦板浘SDK鏈姞杞斤紝1绉掑悗閲嶈瘯');
            setTimeout(initMap, 1000);
            return;
        }

        // 妫€鏌apManager鏄惁灏辩华
        if (!window.mapManager) {
            console.warn('鈿狅笍 MapManager鏈垵濮嬪寲锛?绉掑悗閲嶈瘯');
            setTimeout(initMap, 1000);
            return;
        }

        // 鍦╩apContainer涓垵濮嬪寲鍦板浘
        const mapContainer = document.getElementById('mapContainer');
        if (!mapContainer) {
            console.error('鉂?mapContainer鍏冪礌鏈壘鍒?);
            return;
        }

        // 妫€鏌ュ鍣ㄦ槸鍚﹀彲瑙?        if (mapContainer.offsetParent === null) {
            console.warn('鈿狅笍 mapContainer涓嶅彲瑙侊紝1绉掑悗閲嶈瘯');
            setTimeout(initMap, 1000);
            return;
        }

        // 娓呯┖鍗犱綅绗?        mapContainer.innerHTML = '<div id="amap-container" style="width: 100%; height: 100%;"></div>';

        // 鍒濆鍖栧湴鍥?        const result = window.mapManager.initMap('amap-container', {
            zoom: 15,
            center: [120.153576, 30.287459], // 鏄庣‘璁剧疆鏉窞涓績
            mapStyle: 'amap://styles/dark' // 鏆楄壊涓婚
        });

        if (result) {
            console.log('鉁?鍦板浘宸插垵濮嬪寲锛屼腑蹇冪偣:', window.mapManager.getCenter());

            // 纭繚鍦板浘娓叉煋瀹屾垚鍚庡啀璁剧疆涓績鐐?            setTimeout(() => {
                window.mapManager.setCenter(120.153576, 30.287459);
                window.mapManager.setZoom(15);
                console.log('鉁?鍦板浘涓績鐐瑰凡纭璁剧疆');
            }, 500);
        } else {
            console.error('鉂?鍦板浘鍒濆鍖栧け璐?);
        }
    }, 800); // 澧炲姞鍒?00ms锛岀‘淇滵OM瀹屽叏娓叉煋
}
*/

// 缁戝畾浜嬩欢
function bindEvents() {
    elements.startBtn.addEventListener('click', startRiding);
    elements.pauseBtn.addEventListener('click', pauseRiding);
    elements.stopBtn.addEventListener('click', stopRiding);

    elements.navItems.forEach(item => {
        item.addEventListener('click', handleNavigation);
    });

    // 鍔╁姏妯″紡鍒囨崲
    document.querySelectorAll('.assist-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.assist-mode-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            AppState.assistMode = btn.dataset.mode;
            console.log('鍒囨崲鍔╁姏妯″紡:', AppState.assistMode);
        });
    });

    // 璁惧椤甸潰浜嬩欢鐩戝惉
    const disconnectBtn = document.getElementById('disconnectBtn');
    if (disconnectBtn) {
        disconnectBtn.addEventListener('click', () => {
            disconnectDevice();
        });
    }

    // 杩斿洖杞﹀瀷閫夋嫨鎸夐挳
    const backToModelsBtn = document.getElementById('backToModelsBtn');
    if (backToModelsBtn) {
        backToModelsBtn.addEventListener('click', () => {
            backToModelSelection();
        });
    }

    const closeRideDetailBtn = document.getElementById('closeRideDetailModal');
    if (closeRideDetailBtn) {
        closeRideDetailBtn.addEventListener('click', () => {
            const modal = document.getElementById('rideDetailModal');
            if (modal) {
                modal.classList.add('hidden');
            }
            AppState.selectedRide = null;
        });
    }

    const shareRideBtn = document.getElementById('shareRideBtn');
    if (shareRideBtn) {
        shareRideBtn.addEventListener('click', handleShareRide);
    }

    const deleteRideBtn = document.getElementById('deleteRideBtn');
    if (deleteRideBtn) {
        deleteRideBtn.addEventListener('click', handleDeleteRide);
    }
}

// 寮€濮嬮獞琛?function startRiding() {
    if (AppState.isRiding && AppState.isPaused) {
        // 缁х画楠戣
        AppState.isPaused = false;
        AppState.pausedTime += Date.now() - AppState.pauseTime;
    } else {
        // 鏂扮殑楠戣
        AppState.isRiding = true;
        AppState.isPaused = false;
        AppState.startTime = Date.now();
        AppState.pausedTime = 0;
        resetData();

        // 鍒濆鍖朑PS杩借釜鍣?        initGPSTracker();
    }

    // 鏄剧ず楠戣涓叏灞忛〉闈?    showRidingScreen();

    // 鏇存柊UI
    elements.startBtn.classList.add('hidden');
    elements.pauseBtn.classList.remove('hidden');
    elements.stopBtn.classList.remove('hidden');

    // 寮€濮嬫洿鏂版暟鎹?    startUpdating();

    console.log('楠戣宸插紑濮?);
}

// 鏆傚仠楠戣
function pauseRiding() {
    AppState.isPaused = true;
    AppState.pauseTime = Date.now();

    // 鏇存柊UI
    elements.pauseBtn.classList.add('hidden');
    elements.startBtn.classList.remove('hidden');
    elements.startBtn.querySelector('.btn-text').textContent = '缁х画';

    // 鍋滄鏇存柊
    stopUpdating();

    console.log('楠戣宸叉殏鍋?);
}

// 鍋滄楠戣
function stopRiding() {
    const totalTime = getTotalTime();
    const rideDistance = AppState.distance;

    // 鍋滄GPS杩借釜
    let gpsData = null;
    if (gpsTracker && gpsTracker.isTracking) {
        gpsData = gpsTracker.stopTracking();
        AppState.gpsRoute = gpsData.routePoints || [];
        console.log(`[GPS] 鍋滄杩借釜 - 璁板綍浜?${gpsData.pointsCount} 涓狦PS鐐筦);
    }

    // 鏇存柊鎬荤粺璁℃暟鎹?    AppState.totalDistance += rideDistance;
    AppState.totalRides += 1;
    AppState.totalTime += totalTime;
    AppState.dailyDistance += rideDistance;

    // 妫€鏌ュ苟瑙ｉ攣鎴愬氨
    checkAchievements(rideDistance);

    // 璁＄畻楠戣甯佸鍔?(姣忓叕閲?0甯?
    const coinsEarned = Math.floor(rideDistance * 10);
    if (coinsEarned > 0) {
        AppState.coins = (AppState.coins || 0) + coinsEarned;
    }

    // 淇濆瓨鏁版嵁鍒版湰鍦?    saveGameData();

    // 淇濆瓨鍒颁簯绔疐irebase
    const rideData = {
        distance: rideDistance,
        duration: totalTime,
        avgSpeed: AppState.avgSpeed,
        maxSpeed: AppState.maxSpeed || AppState.currentSpeed,
        calories: AppState.calories,
        assistMode: AppState.currentAssistMode || 'NORMAL',
        coinsEarned: coinsEarned,
        gpsRoute: AppState.gpsRoute,
        usingRealGPS: AppState.usingRealGPS,
        timestamp: Date.now()
    };

    // Save ride data payload
    // Save ride to cloud (non-blocking)
    if (window.firebaseAuthManager && AppState.isLoggedIn) {
        window.firebaseAuthManager.saveRideRecord(rideData)
            .then(result => {
                if (result.success) {
                    console.log('[History] Ride saved to cloud:', result.rideId);
                } else {
                    console.warn('[History] Cloud save failed, kept locally:', result.error);
                }
            })
            .catch(error => {
                console.error('[History] Cloud save error:', error);
            });
    }

    AppState.rideHistoryLoaded = false;

    // Show ride summary screen
    showRidingSummary(rideData);


    // 閲嶇疆鐘舵€?    AppState.isRiding = false;
    AppState.isPaused = false;
    AppState.startTime = null;
    AppState.pausedTime = 0;
    AppState.gpsRoute = [];
    AppState.usingRealGPS = false;

    // 鏇存柊UI
    elements.startBtn.classList.remove('hidden');
    elements.pauseBtn.classList.add('hidden');
    elements.stopBtn.classList.add('hidden');
    elements.startBtn.querySelector('.btn-text').textContent = '寮€濮嬮獞琛?;

    // 鍋滄鏇存柊
    stopUpdating();

    // 閲嶇疆鏄剧ず鏁版嵁
    resetDisplay();

    // 鏇存柊缁熻鏄剧ず
    updateStatsDisplay();

    console.log('楠戣宸茬粨鏉?);
}

// 寮€濮嬫暟鎹洿鏂?function startUpdating() {
    AppState.updateInterval = setInterval(() => {
        updateRidingData();
        updateDisplay();
    }, 1000);
}

// 鍋滄鏁版嵁鏇存柊
function stopUpdating() {
    if (AppState.updateInterval) {
        clearInterval(AppState.updateInterval);
        AppState.updateInterval = null;
    }
}

// 鏇存柊楠戣鏁版嵁
function updateRidingData() {
    // 濡傛灉浣跨敤鐪熷疄GPS,鏁版嵁宸茬粡鍦℅PS鍥炶皟涓洿鏂?杩欓噷鍙渶瑕佹洿鏂版ā鎷熸暟鎹?    if (AppState.usingRealGPS) {
        // GPS妯″紡涓?鍙洿鏂扮數姹犲拰鍗¤矾閲岀瓑闈濭PS鏁版嵁
        updateNonGPSData();
        return;
    }

    // 妯℃嫙妯″紡 - 鏍规嵁鍔╁姏妯″紡璋冩暣閫熷害鑼冨洿
    let speedRange = { min: 15, max: 30 };
    switch(AppState.assistMode) {
        case 'eco':
            speedRange = { min: 12, max: 22 };
            break;
        case 'normal':
            speedRange = { min: 15, max: 30 };
            break;
        case 'sport':
            speedRange = { min: 20, max: 35 };
            break;
        case 'turbo':
            speedRange = { min: 25, max: 42 };
            break;
    }

    // 妯℃嫙閫熷害鍙樺寲
    AppState.currentSpeed = speedRange.min + Math.random() * (speedRange.max - speedRange.min);

    // 璁＄畻璺濈锛堥€熷害 * 鏃堕棿锛?    AppState.distance += (AppState.currentSpeed / 3600);

    // 璁＄畻骞冲潎閫熷害
    const totalTime = getTotalTime();
    if (totalTime > 0) {
        AppState.avgSpeed = (AppState.distance / totalTime) * 3600;
    }

    // 璁＄畻鍗¤矾閲屾秷鑰?    AppState.calories = Math.round(70 * AppState.distance * 1.036);

    // 妯℃嫙鐢垫睜娑堣€楋紙鏍规嵁鍔╁姏妯″紡锛?    let batteryDrain = 0.001;
    switch(AppState.assistMode) {
        case 'eco':
            batteryDrain = 0.0005;
            break;
        case 'normal':
            batteryDrain = 0.001;
            break;
        case 'sport':
            batteryDrain = 0.0015;
            break;
        case 'turbo':
            batteryDrain = 0.002;
            break;
    }
    AppState.batteryLevel = Math.max(0, AppState.batteryLevel - batteryDrain);

    // 鏇存柊鐢垫睜鏄剧ず
    updateBatteryDisplay();
}

// 鏇存柊鏄剧ず
function updateDisplay() {
    elements.speed.textContent = AppState.currentSpeed.toFixed(1);
    elements.distance.textContent = AppState.distance.toFixed(2);
    elements.duration.textContent = formatTime(getTotalTime());
    elements.calories.textContent = AppState.calories;
    elements.avgSpeed.textContent = AppState.avgSpeed.toFixed(1);
}

// 閲嶇疆鏁版嵁
function resetData() {
    AppState.currentSpeed = 0;
    AppState.distance = 0;
    AppState.calories = 0;
    AppState.avgSpeed = 0;
    AppState.gpsRoute = [];
    AppState.usingRealGPS = false;

    // 娓呴櫎楠戣灞忓箷鍦板浘杞ㄨ抗
    if (typeof clearRidingScreenMapRoute === 'function') {
        clearRidingScreenMapRoute();
    }
}

// 閲嶇疆鏄剧ず
function resetDisplay() {
    elements.speed.textContent = '0.0';
    elements.distance.textContent = '0.00';
    elements.duration.textContent = '00:00:00';
    elements.calories.textContent = '0';
    elements.avgSpeed.textContent = '0.0';
}

// ========== GPS杩借釜鍔熻兘 ==========

// 鍒濆鍖朑PS杩借釜鍣?function initGPSTracker() {
    if (!gpsTracker) {
        gpsTracker = new RealGPSTracker();
    }

    // 娓呴櫎涔嬪墠鐨勮建杩?    if (window.mapManager && window.mapManager.isReady()) {
        window.mapManager.clearRoute();
    }

    // 妫€鏌PS鏄惁鍙敤
    if (!gpsTracker.isGPSAvailable()) {
        console.warn('[GPS] 璁惧涓嶆敮鎸丟PS,浣跨敤妯℃嫙妯″紡');
        AppState.usingRealGPS = false;
        return;
    }

    // 鍚姩GPS杩借釜
    gpsTracker.startTracking({
        onPositionUpdate: (position) => {
            console.log(`[GPS] 浣嶇疆鏇存柊 - 绾害:${position.lat.toFixed(6)}, 缁忓害:${position.lng.toFixed(6)}`);

            // 淇濆瓨褰撳墠浣嶇疆鍒?AppState
            AppState.currentPosition = position;

            // 鏇存柊鍦板浘鏍囪鍜岃建杩?            if (window.mapManager && window.mapManager.isReady()) {
                window.mapManager.updateMarker(position.lng, position.lat);
                window.mapManager.addRoutePoint(position.lng, position.lat);
            }

            // 鏇存柊楠戣灞忓箷鍦板浘
            updateRidingScreenMapPosition(position);
        },
        onDistanceUpdate: (data) => {
            // 鏇存柊璺濈鍜岄€熷害
            AppState.distance = data.distance;
            AppState.currentSpeed = data.speed;

            // 鏇存柊骞冲潎閫熷害
            const elapsedSeconds = getTotalTime(); // 宸茶繍琛屾€荤鏁?            if (elapsedSeconds > 0) {
                AppState.avgSpeed = (AppState.distance * 3600) / elapsedSeconds; // km/h
            } else {
                AppState.avgSpeed = 0;
            }

            // 鏇存柊闈濭PS鏁版嵁(鍗¤矾閲屻€佺數姹犵瓑)
            updateNonGPSData();

            console.log(`[GPS] 鏁版嵁鏇存柊 - 璺濈:${data.distance.toFixed(3)}km, 閫熷害:${data.speed.toFixed(1)}km/h`);
        },
        onError: (error) => {
            console.error('[GPS] 閿欒:', error.message);
            // GPS澶辫触鏃跺垏鎹㈠埌妯℃嫙妯″紡
            AppState.usingRealGPS = false;

            const t = i18n[AppState.settings.preferences.language] || i18n.zh;
            alert(error.message + '\n\n' + (AppState.settings.preferences.language === 'en' ?
                'Switched to simulation mode.' : '宸插垏鎹㈠埌妯℃嫙妯″紡銆?));
        }
    }).then(() => {
        AppState.usingRealGPS = true;
        console.log('[GPS] 鐪熷疄GPS杩借釜宸插惎鍔?);
    }).catch((error) => {
        console.error('[GPS] 鍚姩澶辫触:', error);
        AppState.usingRealGPS = false;
    });
}

// 鏇存柊闈濭PS鏁版嵁(鐢垫睜銆佸崱璺噷绛?
function updateNonGPSData() {
    // 璁＄畻鍗¤矾閲?(鍩轰簬璺濈鍜岄€熷害)
    const MET = 8; // 楠戣鐨凪ET鍊?    const weight = 70; // 鍋囪浣撻噸70kg
    const timeInHours = (getTotalTime() / 1000) / 3600;
    AppState.calories = Math.floor(MET * weight * timeInHours);

    // 妯℃嫙鐢垫睜娑堣€?    const batteryDrain = 0.0001 * AppState.currentSpeed; // 閫熷害瓒婂揩娑堣€楄秺蹇?    AppState.batteryLevel = Math.max(0, AppState.batteryLevel - batteryDrain);
}

// 鑾峰彇鎬绘椂闂达紙绉掞級
function getTotalTime() {
    if (!AppState.startTime) return 0;

    if (AppState.isPaused) {
        return Math.floor((AppState.pauseTime - AppState.startTime - AppState.pausedTime) / 1000);
    }

    return Math.floor((Date.now() - AppState.startTime - AppState.pausedTime) / 1000);
}

// 鏍煎紡鍖栨椂闂?function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// 澶勭悊搴曢儴瀵艰埅
function handleNavigation(event) {
    const page = event.currentTarget.dataset.page;

    // 绉婚櫎鎵€鏈夋縺娲荤姸鎬?    elements.navItems.forEach(item => {
        item.classList.remove('active');
    });

    // 娣诲姞褰撳墠婵€娲荤姸鎬?    event.currentTarget.classList.add('active');

    // 闅愯棌鎵€鏈夐〉闈?    document.querySelectorAll('.page-content').forEach(p => p.classList.add('hidden'));

    // 鏄剧ず瀵瑰簲椤甸潰
    switch(page) {
        case 'ride':
            document.getElementById('ridePage').classList.remove('hidden');
            break;
        case 'history':
            document.getElementById('historyPage').classList.remove('hidden');
            updateStatsDisplay();
            loadRideHistory(undefined, { force: false });
            break;
        case 'community':
            document.getElementById('communityPage').classList.remove('hidden');
            loadCommunityContent();
            break;
        case 'device':
            document.getElementById('devicePage').classList.remove('hidden');
            updateDevicePage();
            break;
        case 'profile':
            document.getElementById('profilePage').classList.remove('hidden');
            updateProfilePage();
            break;
    }
}

// ========== 娓告垙鍖栧姛鑳?==========

// 鍒濆鍖栨垚灏辩郴缁?function initAchievements() {
    const grid = document.getElementById('achievementsGrid');
    if (!grid) return;

    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    grid.innerHTML = '';

    ACHIEVEMENTS.forEach((achievement, index) => {
        const item = document.createElement('div');
        const unlocked = AppState.achievements.includes(achievement.id);
        item.className = `achievement-item ${unlocked ? 'unlocked' : 'locked'}`;

        const progress = getAchievementProgress(achievement);
        const progressPercent = Math.min(100, (progress / achievement.target) * 100);

        item.innerHTML = `
            <div class="achievement-icon">${achievement.icon}</div>
            <div class="achievement-name">${t[achievement.nameKey]}</div>
            <div class="achievement-desc">${t[achievement.descKey]}</div>
            ${!unlocked ? `
                <div class="achievement-progress">
                    <div class="achievement-progress-bar" style="width: ${progressPercent}%"></div>
                </div>
            ` : ''}
        `;

        grid.appendChild(item);
    });

    updateAchievementCount();
}

// 鑾峰彇鎴愬氨杩涘害
function getAchievementProgress(achievement) {
    switch(achievement.type) {
        case 'rides':
            return AppState.totalRides;
        case 'distance':
            return AppState.totalDistance;
        default:
            return 0;
    }
}

// 妫€鏌ュ苟瑙ｉ攣鎴愬氨
function checkAchievements(rideDistance) {
    ACHIEVEMENTS.forEach(achievement => {
        if (!AppState.achievements.includes(achievement.id)) {
            let shouldUnlock = false;

            switch(achievement.type) {
                case 'rides':
                    shouldUnlock = AppState.totalRides >= achievement.target;
                    break;
                case 'distance':
                    shouldUnlock = AppState.totalDistance >= achievement.target;
                    break;
                case 'battery_save':
                    shouldUnlock = AppState.batteryLevel > 70;
                    break;
            }

            if (shouldUnlock) {
                unlockAchievement(achievement);
            }
        }
    });

    initAchievements();
}

// 瑙ｉ攣鎴愬氨
function unlockAchievement(achievement) {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    AppState.achievements.push(achievement.id);

    // 鎴愬氨濂栧姳楠戣甯?    const achievementReward = 100;
    AppState.coins = (AppState.coins || 0) + achievementReward;

    showAchievementNotification(achievement, achievementReward);
    console.log('鎴愬氨瑙ｉ攣:', t[achievement.nameKey]);
}

// 鏄剧ず鎴愬氨閫氱煡
function showAchievementNotification(achievement, reward = 100) {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    const unlockTitle = AppState.settings.preferences.language === 'en' ? 'Achievement Unlocked!' : '鎴愬氨瑙ｉ攣锛?;

    const notification = document.createElement('div');
    notification.className = 'achievement-notification';
    notification.innerHTML = `
        <div class="notification-icon">${achievement.icon}</div>
        <div class="notification-content">
            <div class="notification-title">${unlockTitle}</div>
            <div class="notification-text">${t[achievement.nameKey]}</div>
            <div class="notification-reward">馃拵 +${reward}</div>
        </div>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideInDown 0.5s ease reverse';
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// 鏇存柊鎴愬氨璁℃暟
function updateAchievementCount() {
    const countElement = document.getElementById('achievementCount');
    if (countElement) {
        countElement.textContent = `${AppState.achievements.length}/${ACHIEVEMENTS.length} 宸茶В閿乣;
    }
}

// 鏇存柊缁熻鏄剧ず
function updateStatsDisplay() {
    const totalDistanceEl = document.getElementById('totalDistance');
    const totalRidesEl = document.getElementById('totalRides');
    const totalTimeEl = document.getElementById('totalTime');
    const dailyProgressEl = document.getElementById('dailyProgress');
    const dailyDistanceProgressEl = document.getElementById('dailyDistanceProgress');

    if (totalDistanceEl) totalDistanceEl.textContent = AppState.totalDistance.toFixed(1);
    if (totalRidesEl) totalRidesEl.textContent = AppState.totalRides;
    if (totalTimeEl) totalTimeEl.textContent = Math.floor(AppState.totalTime / 3600) + 'h';

    if (dailyProgressEl && dailyDistanceProgressEl) {
        const dailyGoal = 10; // 姣忔棩鐩爣10km
        const progress = Math.min(100, (AppState.dailyDistance / dailyGoal) * 100);
        dailyProgressEl.style.width = progress + '%';
        dailyDistanceProgressEl.textContent = AppState.dailyDistance.toFixed(1);
    }
}

// 鏇存柊鐢垫睜鏄剧ず
function updateBatteryDisplay() {
    const batteryLevelEl = document.getElementById('batteryLevel');
    const batteryBarFillEl = document.getElementById('batteryBarFill');

    if (batteryLevelEl) {
        batteryLevelEl.textContent = AppState.batteryLevel.toFixed(0) + '%';
    }

    if (batteryBarFillEl) {
        batteryBarFillEl.style.width = AppState.batteryLevel + '%';

        // 鐢甸噺浣庢椂鍙樼孩
        if (AppState.batteryLevel < 20) {
            batteryBarFillEl.classList.add('low');
        } else {
            batteryBarFillEl.classList.remove('low');
        }
    }
}

// 淇濆瓨娓告垙鏁版嵁
function saveGameData() {
    const gameData = {
        totalDistance: AppState.totalDistance,
        totalRides: AppState.totalRides,
        totalTime: AppState.totalTime,
        dailyDistance: AppState.dailyDistance,
        achievements: AppState.achievements,
        batteryLevel: AppState.batteryLevel,
        settings: AppState.settings
    };

    localStorage.setItem('besvGameData', JSON.stringify(gameData));
}

// 鍔犺浇娓告垙鏁版嵁
function loadGameData() {
    const savedData = localStorage.getItem('besvGameData');
    if (savedData) {
        try {
            const gameData = JSON.parse(savedData);
            AppState.totalDistance = gameData.totalDistance || 0;
            AppState.totalRides = gameData.totalRides || 0;
            AppState.totalTime = gameData.totalTime || 0;
            AppState.dailyDistance = gameData.dailyDistance || 0;
            AppState.achievements = gameData.achievements || [];
            AppState.batteryLevel = gameData.batteryLevel || 85;

            // 鍔犺浇璁剧疆
            if (gameData.settings) {
                AppState.settings = {
                    notifications: gameData.settings.notifications || AppState.settings.notifications,
                    privacy: gameData.settings.privacy || AppState.settings.privacy,
                    preferences: gameData.settings.preferences || AppState.settings.preferences
                };
            }
        } catch (e) {
            console.error('鍔犺浇鏁版嵁澶辫触:', e);
        }
    }
}

// ========== 鍥介檯鍖栬瑷€鍖?==========
const i18n = {
    zh: {
        // 瀵艰埅鏍?        nav_ride: '楠戣',
        nav_history: '鍘嗗彶',
        nav_community: '绀惧尯',
        nav_device: '璁惧',
        nav_profile: '鎴戠殑',

        // 楠戣椤甸潰
        ride_title: '寮€濮嬮獞琛?,
        ride_speed: '閫熷害',
        ride_distance: '璺濈',
        ride_time: '鏃堕棿',
        ride_calories: '鍗¤矾閲?,
        ride_avgSpeed: '骞冲潎閫熷害',
        ride_battery: '鐢垫睜鐢甸噺',
        ride_assist: '鍔╁姏妯″紡',
        ride_start: '寮€濮嬮獞琛?,
        ride_pause: '鏆傚仠',
        ride_resume: '缁х画',
        ride_stop: '缁撴潫',

        // 鍔╁姏妯″紡
        assist_mode: '鍔╁姏妯″紡',
        assist_eco: '鑺傝兘',
        assist_eco_name: '鐪佺數',
        assist_normal: '鏍囧噯',
        assist_sport: '杩愬姩',
        assist_turbo: '寮哄姏',
        assist_turbo_name: '鏋侀€?,

        // 鍘嗗彶椤甸潰
        history_title: '楠戣鍘嗗彶',
        history_empty: '鏆傛棤楠戣璁板綍',
        history_totalRides: '楠戣娆℃暟',
        history_totalDistance: '鎬婚噷绋?,
        history_totalTime: '楠戣鏃堕暱',
        history_monthStats: '鏈湀缁熻',
        history_period: '2025骞?0鏈?,
        history_challenge: '姣忔棩鎸戞垬',
        history_todayGoal: '浠婃棩楠戣鐩爣',
        history_consecutiveRide: '杩炵画楠戣',

        // 绀惧尯椤甸潰
        community_title: '绀惧尯',
        community_posts: '鍔ㄦ€?,
        community_routes: '璺嚎',
        community_teams: '杞﹂槦',

        // 璁惧椤甸潰
        device_title: '鎴戠殑璁惧',
        device_connect: '杩炴帴璁惧',
        device_disconnect: '鏂紑',
        device_connected: '宸茶繛鎺ヨ澶?,
        device_notConnected: '鏈繛鎺?,
        device_model: '鍨嬪彿',
        device_battery: '鐢垫睜',
        device_firmware: '鍥轰欢鐗堟湰',
        device_signal: '淇″彿寮哄害',
        device_signalStrong: '寮?,
        device_selectModel: '閫夋嫨鎮ㄧ殑BESV杞﹀瀷',
        device_searching: '姝ｅ湪鎼滅储璁惧...',
        device_backToModels: '杩斿洖杞﹀瀷閫夋嫨',
        device_pairing: '姝ｅ湪閰嶅...',
        device_besvModels: 'BESV 杞﹀瀷',
        device_terrainBike: '鍏ㄥ湴褰㈠北鍦拌溅',
        device_terrainDesc: '閫傚悎瓒婇噹鍜屽北鍦伴獞琛?,

        // 涓汉涓績
        profile_title: '涓汉涓績',
        profile_settings: '璁剧疆',
        profile_stats: '鎴戠殑鏁版嵁',
        profile_achievements: '鎴愬氨',
        profile_rides: '楠戣娆℃暟',
        profile_totalDistance: '鎬婚噷绋?km)',
        profile_coins: '楠戣甯?,
        profile_earn: '璧氬彇',
        profile_shop: '鎴戠殑鍟嗗煄',
        profile_signIn: '姣忔棩绛惧埌',
        profile_leaderboard: '鏈懆鎺掕姒?,
        profile_you: '浣?,

        // 璁剧疆椤甸潰
        settings_title: '璁剧疆',
        settings_appearance: '澶栬',
        settings_theme: '娣辫壊妯″紡',
        settings_themeOn: '宸插紑鍚?,
        settings_themeOff: '宸插叧闂?,
        settings_notification: '閫氱煡',
        settings_pushNotification: '鎺ㄩ€侀€氱煡',
        settings_rideReminder: '楠戣鎻愰啋',
        settings_socialNotification: '绀惧尯浜掑姩',
        settings_privacy: '闅愮',
        settings_publicData: '鍏紑楠戣鏁版嵁',
        settings_visibility: '鍔ㄦ€佸彲瑙佹€?,
        settings_allowFollow: '鍏佽闄岀敓浜哄叧娉?,
        settings_preferences: '鍋忓ソ',
        settings_language: '璇█',
        settings_distanceUnit: '璺濈鍗曚綅',
        settings_about: '鍏充簬',
        settings_version: '鐗堟湰',
        settings_userAgreement: '鐢ㄦ埛鍗忚',
        settings_privacyPolicy: '闅愮鏀跨瓥',
        settings_openSourceLicense: '寮€婧愯鍙?,
        settings_logout: '閫€鍑虹櫥褰?,
        settings_logoutConfirm: '纭畾瑕侀€€鍑虹櫥褰曞悧锛?,

        // 鍙鎬ч€夐」
        visibility_public: '鎵€鏈変汉',
        visibility_friends: '濂藉弸',
        visibility_private: '浠呰嚜宸?,

        // 鍗曚綅
        unit_km: '鍏噷',
        unit_kmh: 'km/h',
        unit_kcal: '鍗冨崱',
        unit_min: '鍒嗛挓',

        // 楠戣灞忓箷
        riding_heartRate: '蹇冪巼',
        riding_cadence: '韪忛',
        riding_avgSpeedLabel: '骞冲潎閫熷害',
        riding_duration: '杩愬姩鏃堕暱',
        riding_distanceLabel: '璺濈',

        // 鍦板浘鍜岀數姹?        map_loading: '鍦板浘鍔犺浇涓?..',
        battery_range: '棰勮缁埅',

        // 璁剧疆鎻忚堪
        desc_darkMode: '娣辫壊妯″紡宸插紑鍚?,
        desc_notification: '鎺ユ敹搴旂敤閫氱煡',
        desc_reminder: '姣忔棩楠戣浠诲姟鎻愰啋',
        desc_social: '鐐硅禐銆佽瘎璁洪€氱煡',
        desc_publicData: '浠栦汉鍙煡鐪嬫垜鐨勯獞琛岃褰?,
        desc_visibility: '璋佸彲浠ョ湅鎴戠殑鍔ㄦ€?,
        desc_allowFollow: '浠讳綍浜洪兘鍙互鍏虫敞鎴?,
        desc_language: '搴旂敤鏄剧ず璇█',
        desc_unit: '鍏噷鎴栬嫳閲?,
        desc_version: 'v1.0.0',

        // 閫€鍑虹櫥褰?        logout_desc: '鐧诲嚭褰撳墠璐﹀彿',

        // 楠戣鎬荤粨
        summary_title: '楠戣瀹屾垚锛?,
        summary_subtitle: '鍙堝畬鎴愪簡涓€娆＄簿褰╃殑楠戣',
        summary_totalDistance: '鎬婚噷绋?,
        summary_duration: '楠戣鏃堕暱',
        summary_avgSpeed: '骞冲潎閫熷害',
        summary_maxSpeed: '鏈€楂橀€熷害',
        summary_calories: '娑堣€楀崱璺噷',
        summary_assistMode: '鍔╁姏妯″紡',
        summary_share: '鍒嗕韩',
        summary_save: '淇濆瓨璁板綍',
        summary_done: '瀹屾垚',

        // 鐧诲綍椤甸潰
        login_title: '楠戣鍔╂墜',
        login_tagline: '鏅鸿兘楠戣 路 鐣呬韩鐢熸椿',
        login_welcome: '娆㈣繋鍥炴潵',
        login_subtitle: '鐧诲綍寮€濮嬫偍鐨勯獞琛屼箣鏃?,
        login_phone: '鎵嬫満鍙?,
        login_password: '瀵嗙爜',
        login_phonePlaceholder: '璇疯緭鍏ユ墜鏈哄彿',
        login_passwordPlaceholder: '璇疯緭鍏ュ瘑鐮?,
        login_rememberMe: '璁颁綇鎴?,
        login_forgotPassword: '蹇樿瀵嗙爜?',
        login_loginBtn: '鐧诲綍',
        login_or: '鎴?,
        login_registerBtn: '娉ㄥ唽鏂拌处鍙?,
        login_agreement: '鐧诲綍鍗宠〃绀哄悓鎰?,
        login_userAgreement: '鐢ㄦ埛鍗忚',
        login_and: '鍜?,
        login_privacyPolicy: '闅愮鏀跨瓥',

        // 楠戣灞忓箷鏁版嵁鏍囩
        riding_heartRateUnit: '蹇冪巼 (bpm)',
        riding_speedUnit: '閫熷害 (km/h)',
        riding_cadenceUnit: '韪忛 (rpm)',
        riding_avgSpeedUnit: '骞冲潎閫熷害 (km/h)',
        riding_distanceUnit: '璺濈 (km)',

        // 鐢垫睜鍜屽姪鍔?        battery_estimatedRange: '棰勮缁埅',
        assist_eco_full: '鐪佺數',
        assist_normal_full: '鏍囧噯',
        assist_sport_full: '杩愬姩',
        assist_turbo_full: '鏋侀€?,

        // 鍘嗗彶椤甸潰 - 鎸戞垬
        challenge_dailyTitle: '姣忔棩鎸戞垬',
        challenge_todayRide: '馃毚 浠婃棩楠戣鐩爣',
        challenge_consecutiveRide: '鈴憋笍 杩炵画楠戣',
        challenge_ecoMaster: '鈿?鐪佺數杈句汉',
        challenge_rideProgress: '楠戣',
        challenge_consecutiveDesc: '杩炵画楠戣 30 鍒嗛挓 (褰撳墠:',
        challenge_ecoDesc: '浣跨敤ECO妯″紡楠戣 5km (褰撳墠:',
        challenge_reward: '馃弳',
        achievement_unlocked: '宸茶В閿?,
        achievement_locked: '鏈В閿?,
        achievement_badges: '鎴愬氨鍕嬬珷',
        achievement_count: '宸茶В閿?,

        // 璁惧椤甸潰
        device_cityCommuter: '鍩庡競閫氬嫟杞?,
        device_cityDesc: '杞讳究鑸掗€傜殑鏃ュ父閫氬嫟閫夋嫨',
        device_foldingBike: '鎶樺彔鐢靛姩杞?,
        device_foldingDesc: '渚挎惡鍙姌鍙?閫傚悎澶氱鍦烘櫙',
        device_smartBike: '鏅鸿兘鐢靛姩杞?,
        device_smartDesc: '楂樻€ц兘鏅鸿兘楠戣浣撻獙',
        device_connectionHistory: '杩炴帴鍘嗗彶',

        // 绀惧尯椤甸潰
        community_feed: '鍔ㄦ€?,
        community_findTeammates: '鎵鹃槦鍙?,
        community_publish: '鍙戝竷',

        // 涓汉涓績
        profile_cyclingEnthusiast: '楠戣鐖卞ソ鑰?,
        profile_cyclingPro: '楠戣杈句汉',
        profile_eRider: '鐢靛姩楠戝＋',
        profile_speedStar: '閫熷害涔嬫槦',

        // 寮圭獥
        modal_publishContent: '鍙戝竷鍐呭',
        modal_post: '鍙戝笘',
        modal_shareRoute: '鍒嗕韩绾胯矾',
        modal_recruitTeammates: '鎷涘嫙闃熷弸',
        modal_postPlaceholder: '鍒嗕韩浣犵殑楠戣鏁呬簨...',
        modal_routeName: '绾胯矾鍚嶇О',
        modal_distance: '璺濈锛堝叕閲岋級',
        modal_difficulty: '闅惧害锛堢畝鍗?涓瓑/鍥伴毦锛?,
        modal_activityTime: '娲诲姩鏃堕棿',
        modal_departureLocation: '鍑哄彂鍦扮偣',
        modal_teamSize: '鎷涘嫙浜烘暟',
        modal_publish: '鍙戝竷',
        modal_send: '鍙戦€?,
        modal_cancel: '鍙栨秷',
        modal_close: '脳',
        modal_back: '杩斿洖',

        // 鑱婂ぉ
        chat_username: '鐢ㄦ埛鍚?,
        chat_inputPlaceholder: '杈撳叆娑堟伅...',

        // 鍟嗗煄
        shop_title: '馃彧 BESV鍟嗗煄',
        shop_virtualItems: '铏氭嫙瑁呮壆',
        shop_merchandise: 'BESV鍛ㄨ竟',
        shop_featureUnlocks: '鍔熻兘瑙ｉ攣',
        shop_confirmPurchase: '纭璐拱',
        shop_itemName: '鍟嗗搧鍚嶇О',
        shop_itemDesc: '鍟嗗搧鎻忚堪',
        shop_price: '浠锋牸:',
        shop_balance: '褰撳墠浣欓:',
        shop_confirm: '纭璐拱',

        // 绛惧埌
        signIn_title: '馃搮 姣忔棩绛惧埌',
        signIn_consecutive: '杩炵画绛惧埌',
        signIn_days: '澶?,
        signIn_bonus: '濂栧姳',
        signIn_now: '绔嬪嵆绛惧埌',

        // 甯栧瓙璇︽儏
        postDetail_title: '鍔ㄦ€佽鎯?,
        postDetail_allComments: '鍏ㄩ儴璇勮',
        postDetail_commentsCount: '鏉?,
        postDetail_commentPlaceholder: '璇寸偣浠€涔?..',
        postDetail_like: '馃憤',
        postDetail_comment: '馃挰',
        postDetail_share: '鈫楋笍 鍒嗕韩',

        // 闅惧害
        difficulty_easy: '绠€鍗?,
        difficulty_medium: '涓瓑',
        difficulty_hard: '鍥伴毦',

        // 闃熶紞鐘舵€?        team_recruiting: '鎷涘嫙涓?,

        // Alert娑堟伅
        alert_invalidPhone: '璇疯緭鍏ユ纭殑鎵嬫満鍙?,
        alert_passwordShort: '瀵嗙爜鑷冲皯6浣?,
        alert_registerDev: '娉ㄥ唽鍔熻兘寮€鍙戜腑...\n\n鎻愮ず锛氬綋鍓嶅彲浠ヤ娇鐢ㄤ换鎰?1浣嶆墜鏈哄彿鍜?浣嶄互涓婂瘑鐮佺洿鎺ョ櫥褰曚綋楠屽簲鐢?,
        alert_backWhileRiding: '纭畾瑕佽繑鍥炲悧锛熼獞琛屽皢缁х画鍦ㄥ悗鍙拌繍琛屻€?,
        alert_lockDev: '灞忓箷閿佸畾鍔熻兘寮€鍙戜腑...',
        alert_cameraDev: '鎷嶇収鍔熻兘寮€鍙戜腑...',
        alert_logoutConfirm: '纭畾瑕侀€€鍑虹櫥褰曞悧锛?,
        alert_joinTeam: '宸茬敵璇峰姞鍏?{team}"锛乗n\n闃熼暱灏嗕細閫氳繃绉佷俊涓庢偍鑱旂郴銆?,
        alert_publishSuccess: '鍙戝竷鎴愬姛锛?,
        alert_commentEmpty: '璇疯緭鍏ヨ瘎璁哄唴瀹?,
        alert_rideSaved: '楠戣璁板綍宸蹭繚瀛橈紒',
        alert_dataCopied: '楠戣鏁版嵁宸插鍒跺埌鍓创鏉匡紒',
        alert_shareUnavailable: '鍒嗕韩鍔熻兘鏆備笉鍙敤',
        alert_userAgreement: '鐢ㄦ埛鍗忚\n\n杩欓噷灏嗘樉绀哄畬鏁寸殑鐢ㄦ埛鍗忚鍐呭銆?,
        alert_privacyPolicy: '闅愮鏀跨瓥\n\n杩欓噷灏嗘樉绀哄畬鏁寸殑闅愮鏀跨瓥鍐呭銆?,
        alert_openSourceLicense: '寮€婧愯鍙痋n\n鏈簲鐢ㄤ娇鐢ㄤ簡浠ヤ笅寮€婧愮粍浠讹細...',
        alert_disconnectDevice: '纭畾瑕佹柇寮€涓庤澶囩殑杩炴帴鍚楋紵',
        alert_deviceDisconnected: '璁惧宸叉柇寮€杩炴帴',
        alert_deviceReconnected: '宸查噸鏂拌繛鎺ュ埌 {device}',
        alert_alreadyOwned: '鎮ㄥ凡鎷ユ湁璇ュ晢鍝?',
        alert_insufficientCoins: '楠戣甯佷笉瓒?',
        alert_outOfStock: '璇ュ晢鍝佸凡鍞絼!',
        alert_purchaseSuccess: '馃帀 璐拱鎴愬姛!\n\n宸茶幏寰? {icon} {name}\n鍓╀綑楠戣甯? 馃拵 {coins}',
        alert_alreadySignedIn: '浠婃棩宸茬鍒?',
        alert_signInSuccess: '鉁?绛惧埌鎴愬姛!\n\n鑾峰緱濂栧姳: 馃拵 {reward} 楠戣甯乗n杩炵画绛惧埌: {days} 澶?,
        alert_earningInfo: '馃拵 璧氬彇楠戣甯佺殑鏂瑰紡:\n\n1. 姣忔棩绛惧埌: 10-50甯乗n2. 瀹屾垚楠戣: 姣忓叕閲?0甯乗n3. 瑙ｉ攣鎴愬氨: 50-200甯乗n4. 鍙備笌鎸戞垬: 100-500甯乗n\n寮€濮嬮獞琛?璧氬彇鏇村濂栧姳鍚?',

        // 涓婚鍒囨崲
        theme_nightMode: '馃寵 澶滈棿妯″紡',
        theme_lightMode: '鈽€锔?鏄庝寒妯″紡',
        theme_switchToLight: '鍒囨崲鍒版槑浜ā寮?,
        theme_switchToDark: '鍒囨崲鍒板闂存ā寮?,

        // 鏃堕棿
        time_hoursAgo: '灏忔椂鍓?,
        time_yesterday: '鏄ㄥぉ',
        time_minutesAgo: '鍒嗛挓鍓?,

        // 鍏朵粬
        common_km: 'km',
        common_loading: '鍔犺浇涓?..',

        // 鍟嗗搧鍚嶇О
        item_avatar_gold: '閲戣壊澶村儚妗?,
        item_avatar_diamond: '閽荤煶澶村儚妗?,
        item_avatar_rainbow: '褰╄櫣澶村儚妗?,
        item_avatar_lightning: '闂數澶村儚妗?,
        item_avatar_fire: '鐏劙澶村儚妗?,
        item_title_legend: '閫熷害浼犲',
        item_title_eco: '鑺傝兘涓撳',
        item_title_explorer: '鎺㈢储鍏堥攱',
        item_title_king: '楠戣鐜嬭€?,
        item_theme_night: '澶滈棿妯″紡',
        item_theme_sakura: '妯辫姳涓婚',
        item_theme_ocean: '娴锋磱涓婚',
        item_theme_game: '鐢电珵涓婚',
        item_gear_gloves: 'BESV楠戣鎵嬪',
        item_gear_helmet: 'BESV楠戣澶寸洈',
        item_gear_bottle: 'BESV姘村６',
        item_gear_jersey: 'BESV楠戣鏈?,
        item_gear_backpack: 'BESV鑳屽寘',
        item_acc_keychain: 'BESV閽ュ寵鎵?,
        item_acc_sticker: 'BESV杞﹁创',
        item_acc_badge: 'BESV寰界珷',
        item_acc_holder: 'BESV鎵嬫満鏀灦',
        item_elec_earphone: 'BESV钃濈墮鑰虫満',
        item_elec_computer: '楠戣鐮佽〃',
        item_elec_light: '杞︾伅濂楄',

        // 鍟嗗搧鎻忚堪
        item_avatar_gold_desc: '褰版樉灏婅吹韬唤',
        item_avatar_diamond_desc: '鐠€鐠ㄥず鐩?,
        item_avatar_rainbow_desc: '缁氫附澶氬僵',
        item_avatar_lightning_desc: '閫熷害璞″緛',
        item_avatar_fire_desc: '鐕冪儳婵€鎯?,
        item_title_legend_desc: '閫熷害棰嗗煙鐨勪紶濂?,
        item_title_eco_desc: '鐜繚楠戣杈句汉',
        item_title_explorer_desc: '鍩庡競鎺㈢储鑰?,
        item_title_king_desc: '鑷抽珮鑽ｈ€€',
        item_theme_night_desc: '鎶ょ溂澶滈棿涓婚',
        item_theme_sakura_desc: '娴极妯辫姳瀛?,
        item_theme_ocean_desc: '娓呮柊娴锋磱椋?,
        item_theme_game_desc: '鐐叿鐢电珵椋庢牸',
        item_gear_gloves_desc: '涓撲笟楠戣瑁呭',
        item_gear_helmet_desc: '瀹夊叏绗竴',
        item_gear_bottle_desc: '淇濇俯杩愬姩姘村６',
        item_gear_jersey_desc: '涓撲笟楠戣鏈嶈',
        item_gear_backpack_desc: '澶у閲忛獞琛岃儗鍖?,
        item_acc_keychain_desc: '绮剧編閽ュ寵鎵?,
        item_acc_sticker_desc: '涓€ц溅韬创绾?,
        item_acc_badge_desc: '鏀惰棌寰界珷',
        item_acc_holder_desc: '楠戣鎵嬫満鏀灦',
        item_elec_earphone_desc: '鏃犵嚎钃濈墮鑰虫満',
        item_elec_computer_desc: '鏅鸿兘鐮佽〃',
        item_elec_light_desc: '鍓嶅悗杞︾伅',

        // 杞﹀瀷
        model_jf1: 'JF1',
        model_jr1: 'JR1',
        model_trs: 'TRS',
        model_psa1: 'PSA1',
        model_cf1: 'CF1',
        model_lx1: 'LX1',
        model_jf1_type: '鍩庡競閫氬嫟',
        model_jr1_type: '杩愬姩绔為€?,
        model_trs_type: '灞卞湴瓒婇噹',
        model_psa1_type: '鎶樺彔渚挎惡',
        model_cf1_type: '纰崇氦缁撮珮绔?,
        model_lx1_type: '闀跨画鑸棗鑸?,
        model_jf1_desc: '杞绘澗绌挎鍩庡競锛屾櫤鑳介€氬嫟棣栭€?,
        model_jr1_desc: '婢庢箖鍔ㄥ姏锛屾瀬鑷撮€熷害浣撻獙',
        model_trs_desc: '寰佹湇闄╁郴鍦板舰锛屾埛澶栨帰闄╁埄鍣?,
        model_psa1_desc: '杞诲阀渚挎惡锛岄殢鏃堕殢鍦板嚭琛?,
        model_cf1_desc: '椤剁骇鏉愯川锛岃交閲忓寲鏃楄埌',
        model_lx1_desc: '瓒呴暱缁埅锛屾棤蹇ц繙琛?,

        // 鎴愬氨
        achievement_first_ride: '棣栨楠戣',
        achievement_beginner: '鍏ラ棬楠戞墜',
        achievement_advanced: '杩涢樁楠戞墜',
        achievement_100km: '鐧鹃噷鎸戞垬',
        achievement_pro: '楠戣杈句汉',
        achievement_1000km: '鍗冮噷涔嬭',
        achievement_regular: '甯稿',
        achievement_loyal: '蹇犲疄鐢ㄦ埛',
        achievement_eco_master: '鐪佺數澶у笀',
        achievement_speed_king: '閫熷害涔嬬帇',
        achievement_early_bird: '鏅ㄩ獞杈句汉',
        achievement_energy_saver: '鑺傝兘鍏堥攱',
        achievement_first_ride_desc: '瀹屾垚绗竴娆￠獞琛?,
        achievement_beginner_desc: '绱楠戣10鍏噷',
        achievement_advanced_desc: '绱楠戣50鍏噷',
        achievement_100km_desc: '绱楠戣100鍏噷',
        achievement_pro_desc: '绱楠戣500鍏噷',
        achievement_1000km_desc: '绱楠戣1000鍏噷',
        achievement_regular_desc: '瀹屾垚10娆￠獞琛?,
        achievement_loyal_desc: '瀹屾垚50娆￠獞琛?,
        achievement_eco_master_desc: '浣跨敤ECO妯″紡楠戣20鍏噷',
        achievement_speed_king_desc: '杈惧埌鏈€楂橀€熷害40km/h',
        achievement_early_bird_desc: '瀹屾垚5娆℃棭鏅ㄩ獞琛?,
        achievement_energy_saver_desc: '鍗曟楠戣缁撴潫鏃剁數閲?70%'
    },
    en: {
        // Navigation
        nav_ride: 'Ride',
        nav_history: 'History',
        nav_community: 'Community',
        nav_device: 'Device',
        nav_profile: 'Profile',

        // Ride Page
        ride_title: 'Start Riding',
        ride_speed: 'Speed',
        ride_distance: 'Distance',
        ride_time: 'Time',
        ride_calories: 'Calories',
        ride_avgSpeed: 'Avg Speed',
        ride_battery: 'Battery',
        ride_assist: 'Assist Mode',
        ride_start: 'Start Ride',
        ride_pause: 'Pause',
        ride_resume: 'Resume',
        ride_stop: 'End Ride',

        // Assist Modes
        assist_mode: 'Assist Mode',
        assist_eco: 'Eco',
        assist_eco_name: 'Eco',
        assist_normal: 'Normal',
        assist_sport: 'Sport',
        assist_turbo: 'Turbo',
        assist_turbo_name: 'Turbo',

        // History Page
        history_title: 'Ride History',
        history_empty: 'No ride records',
        history_totalRides: 'Rides',
        history_totalDistance: 'Total Distance',
        history_totalTime: 'Ride Time',
        history_monthStats: 'Monthly Stats',
        history_period: 'October 2025',
        history_challenge: 'Daily Challenges',
        history_todayGoal: 'Today\'s Ride Goal',
        history_consecutiveRide: 'Continuous Ride',

        // Community Page
        community_title: 'Community',
        community_posts: 'Posts',
        community_routes: 'Routes',
        community_teams: 'Teams',

        // Device Page
        device_title: 'My Device',
        device_connect: 'Connect Device',
        device_disconnect: 'Disconnect',
        device_connected: 'Connected Device',
        device_notConnected: 'Not Connected',
        device_model: 'Model',
        device_battery: 'Battery',
        device_firmware: 'Firmware',
        device_signal: 'Signal',
        device_signalStrong: 'Strong',
        device_selectModel: 'Select Your BESV Model',
        device_searching: 'Searching for devices...',
        device_backToModels: 'Back to Model Selection',
        device_pairing: 'Pairing...',
        device_besvModels: 'BESV Models',
        device_terrainBike: 'All-Terrain Mountain Bike',
        device_terrainDesc: 'Ideal for off-road and mountain riding',

        // Profile
        profile_title: 'Profile',
        profile_settings: 'Settings',
        profile_stats: 'My Stats',
        profile_achievements: 'Achievements',
        profile_rides: 'Rides',
        profile_totalDistance: 'Total Distance (km)',
        profile_coins: 'Ride Coins',
        profile_earn: 'Earn',
        profile_shop: 'My Shop',
        profile_signIn: 'Daily Check-in',
        profile_leaderboard: 'Weekly Leaderboard',
        profile_you: 'You',

        // Settings Page
        settings_title: 'Settings',
        settings_appearance: 'Appearance',
        settings_theme: 'Dark Mode',
        settings_themeOn: 'On',
        settings_themeOff: 'Off',
        settings_notification: 'Notifications',
        settings_pushNotification: 'Push Notifications',
        settings_rideReminder: 'Ride Reminders',
        settings_socialNotification: 'Social Interactions',
        settings_privacy: 'Privacy',
        settings_publicData: 'Public Ride Data',
        settings_visibility: 'Post Visibility',
        settings_allowFollow: 'Allow Strangers to Follow',
        settings_preferences: 'Preferences',
        settings_language: 'Language',
        settings_distanceUnit: 'Distance Unit',
        settings_about: 'About',
        settings_version: 'Version',
        settings_userAgreement: 'User Agreement',
        settings_privacyPolicy: 'Privacy Policy',
        settings_openSourceLicense: 'Open Source License',
        settings_logout: 'Logout',
        settings_logoutConfirm: 'Are you sure you want to logout?',

        // Visibility Options
        visibility_public: 'Everyone',
        visibility_friends: 'Friends',
        visibility_private: 'Only Me',

        // Units
        unit_km: 'km',
        unit_kmh: 'km/h',
        unit_kcal: 'kcal',
        unit_min: 'min',

        // Riding Screen
        riding_heartRate: 'Heart Rate',
        riding_cadence: 'Cadence',
        riding_avgSpeedLabel: 'Avg Speed',
        riding_duration: 'Duration',
        riding_distanceLabel: 'Distance',

        // Map and Battery
        map_loading: 'Loading map...',
        battery_range: 'Est. Range',

        // Settings Descriptions
        desc_darkMode: 'Dark mode enabled',
        desc_notification: 'Receive app notifications',
        desc_reminder: 'Daily ride reminders',
        desc_social: 'Likes and comments',
        desc_publicData: 'Others can view my rides',
        desc_visibility: 'Who can see my posts',
        desc_allowFollow: 'Anyone can follow me',
        desc_language: 'App display language',
        desc_unit: 'Kilometers or miles',
        desc_version: 'v1.0.0',

        // Logout
        logout_desc: 'Sign out of your account',

        // Riding Summary
        summary_title: 'Ride Complete!',
        summary_subtitle: 'Another great ride completed',
        summary_totalDistance: 'Total Distance',
        summary_duration: 'Duration',
        summary_avgSpeed: 'Avg Speed',
        summary_maxSpeed: 'Max Speed',
        summary_calories: 'Calories Burned',
        summary_assistMode: 'Assist Mode',
        summary_share: 'Share',
        summary_save: 'Save Record',
        summary_done: 'Done',

        // Login Page
        login_title: 'Riding Assistant',
        login_tagline: 'Smart Riding 路 Enjoy Life',
        login_welcome: 'Welcome Back',
        login_subtitle: 'Log in to start your riding journey',
        login_phone: 'Phone Number',
        login_password: 'Password',
        login_phonePlaceholder: 'Please enter phone number',
        login_passwordPlaceholder: 'Please enter password',
        login_rememberMe: 'Remember Me',
        login_forgotPassword: 'Forgot Password?',
        login_loginBtn: 'Login',
        login_or: 'or',
        login_registerBtn: 'Register New Account',
        login_agreement: 'By logging in, you agree to',
        login_userAgreement: 'User Agreement',
        login_and: 'and',
        login_privacyPolicy: 'Privacy Policy',

        // Riding Screen Data Labels
        riding_heartRateUnit: 'Heart Rate (bpm)',
        riding_speedUnit: 'Speed (km/h)',
        riding_cadenceUnit: 'Cadence (rpm)',
        riding_avgSpeedUnit: 'Avg Speed (km/h)',
        riding_distanceUnit: 'Distance (km)',

        // Battery and Assist
        battery_estimatedRange: 'Est. Range',
        assist_eco_full: 'Eco',
        assist_normal_full: 'Normal',
        assist_sport_full: 'Sport',
        assist_turbo_full: 'Turbo',

        // History Page - Challenges
        challenge_dailyTitle: 'Daily Challenges',
        challenge_todayRide: '馃毚 Today\'s Ride Goal',
        challenge_consecutiveRide: '鈴憋笍 Continuous Ride',
        challenge_ecoMaster: '鈿?Eco Master',
        challenge_rideProgress: 'Ride',
        challenge_consecutiveDesc: 'Ride continuously for 30 minutes (Current:',
        challenge_ecoDesc: 'Use ECO mode for 5km (Current:',
        challenge_reward: '馃弳',
        achievement_unlocked: 'Unlocked',
        achievement_locked: 'Locked',
        achievement_badges: 'Achievement Badges',
        achievement_count: 'Unlocked',

        // Device Page
        device_cityCommuter: 'City Commuter',
        device_cityDesc: 'Light and comfortable for daily commutes',
        device_foldingBike: 'Folding E-Bike',
        device_foldingDesc: 'Portable and foldable, suitable for various scenarios',
        device_smartBike: 'Smart E-Bike',
        device_smartDesc: 'High-performance smart riding experience',
        device_connectionHistory: 'Connection History',

        // Community Page
        community_feed: 'Feed',
        community_findTeammates: 'Find Teammates',
        community_publish: 'Publish',

        // Profile
        profile_cyclingEnthusiast: 'Cycling Enthusiast',
        profile_cyclingPro: 'Cycling Pro',
        profile_eRider: 'E-Rider',
        profile_speedStar: 'Speed Star',

        // Modals
        modal_publishContent: 'Publish Content',
        modal_post: 'Post',
        modal_shareRoute: 'Share Route',
        modal_recruitTeammates: 'Recruit Teammates',
        modal_postPlaceholder: 'Share your riding story...',
        modal_routeName: 'Route Name',
        modal_distance: 'Distance (km)',
        modal_difficulty: 'Difficulty (Easy/Medium/Hard)',
        modal_activityTime: 'Activity Time',
        modal_departureLocation: 'Departure Location',
        modal_teamSize: 'Number of People',
        modal_publish: 'Publish',
        modal_send: 'Send',
        modal_cancel: 'Cancel',
        modal_close: '脳',
        modal_back: 'Back',

        // Chat
        chat_username: 'Username',
        chat_inputPlaceholder: 'Type a message...',

        // Shop
        shop_title: '馃彧 BESV Shop',
        shop_virtualItems: 'Virtual Items',
        shop_merchandise: 'BESV Merchandise',
        shop_featureUnlocks: 'Feature Unlocks',
        shop_confirmPurchase: 'Confirm Purchase',
        shop_itemName: 'Item Name',
        shop_itemDesc: 'Item Description',
        shop_price: 'Price:',
        shop_balance: 'Current Balance:',
        shop_confirm: 'Confirm Purchase',

        // Sign In
        signIn_title: '馃搮 Daily Check-in',
        signIn_consecutive: 'Consecutive Check-ins',
        signIn_days: 'Days',
        signIn_bonus: 'Bonus',
        signIn_now: 'Check In Now',

        // Post Detail
        postDetail_title: 'Post Details',
        postDetail_allComments: 'All Comments',
        postDetail_commentsCount: 'comments',
        postDetail_commentPlaceholder: 'Say something...',
        postDetail_like: '馃憤',
        postDetail_comment: '馃挰',
        postDetail_share: '鈫楋笍 Share',

        // Difficulty
        difficulty_easy: 'Easy',
        difficulty_medium: 'Medium',
        difficulty_hard: 'Hard',

        // Team Status
        team_recruiting: 'Recruiting',

        // Alert Messages
        alert_invalidPhone: 'Please enter a valid phone number',
        alert_passwordShort: 'Password must be at least 6 characters',
        alert_registerDev: 'Registration feature in development...\n\nNote: You can currently use any 11-digit phone number and 6+ character password to login',
        alert_backWhileRiding: 'Are you sure you want to go back? The ride will continue in the background.',
        alert_lockDev: 'Screen lock feature in development...',
        alert_cameraDev: 'Camera feature in development...',
        alert_logoutConfirm: 'Are you sure you want to logout?',
        alert_joinTeam: 'Application sent to join "{team}"!\n\nThe team leader will contact you via private message.',
        alert_publishSuccess: 'Published successfully!',
        alert_commentEmpty: 'Please enter comment content',
        alert_rideSaved: 'Ride record saved!',
        alert_dataCopied: 'Ride data copied to clipboard!',
        alert_shareUnavailable: 'Share feature not available',
        alert_userAgreement: 'User Agreement\n\nComplete user agreement will be displayed here.',
        alert_privacyPolicy: 'Privacy Policy\n\nComplete privacy policy will be displayed here.',
        alert_openSourceLicense: 'Open Source License\n\nThis app uses the following open source components:...',
        alert_disconnectDevice: 'Are you sure you want to disconnect the device?',
        alert_deviceDisconnected: 'Device disconnected',
        alert_deviceReconnected: 'Reconnected to {device}',
        alert_alreadyOwned: 'You already own this item!',
        alert_insufficientCoins: 'Insufficient coins!',
        alert_outOfStock: 'Out of stock!',
        alert_purchaseSuccess: '馃帀 Purchase Successful!\n\nReceived: {icon} {name}\nRemaining Coins: 馃拵 {coins}',
        alert_alreadySignedIn: 'Already signed in today!',
        alert_signInSuccess: '鉁?Check-in Successful!\n\nReward: 馃拵 {reward} Coins\nConsecutive Days: {days}',
        alert_earningInfo: '馃拵 How to Earn Coins:\n\n1. Daily Check-in: 10-50 coins\n2. Complete Rides: 10 coins per km\n3. Unlock Achievements: 50-200 coins\n4. Complete Challenges: 100-500 coins\n\nStart riding to earn more rewards!',

        // Theme Toggle
        theme_nightMode: '馃寵 Night Mode',
        theme_lightMode: '鈽€锔?Light Mode',
        theme_switchToLight: 'Switch to Light Mode',
        theme_switchToDark: 'Switch to Night Mode',

        // Time
        time_hoursAgo: 'hours ago',
        time_yesterday: 'Yesterday',
        time_minutesAgo: 'minutes ago',

        // Common
        common_km: 'km',
        common_loading: 'Loading...',

        // Shop Items
        item_avatar_gold: 'Gold Avatar Frame',
        item_avatar_diamond: 'Diamond Avatar Frame',
        item_avatar_rainbow: 'Rainbow Avatar Frame',
        item_avatar_lightning: 'Lightning Avatar Frame',
        item_avatar_fire: 'Fire Avatar Frame',
        item_title_legend: 'Speed Legend',
        item_title_eco: 'Eco Expert',
        item_title_explorer: 'Explorer Pioneer',
        item_title_king: 'Riding King',
        item_theme_night: 'Night Mode',
        item_theme_sakura: 'Sakura Theme',
        item_theme_ocean: 'Ocean Theme',
        item_theme_game: 'Gaming Theme',
        item_gear_gloves: 'BESV Riding Gloves',
        item_gear_helmet: 'BESV Riding Helmet',
        item_gear_bottle: 'BESV Water Bottle',
        item_gear_jersey: 'BESV Cycling Jersey',
        item_gear_backpack: 'BESV Backpack',
        item_acc_keychain: 'BESV Keychain',
        item_acc_sticker: 'BESV Stickers',
        item_acc_badge: 'BESV Badge',
        item_acc_holder: 'BESV Phone Holder',
        item_elec_earphone: 'BESV Bluetooth Earphones',
        item_elec_computer: 'Bike Computer',
        item_elec_light: 'Light Set',

        // Shop Item Descriptions
        item_avatar_gold_desc: 'Show your premium status',
        item_avatar_diamond_desc: 'Dazzling brilliance',
        item_avatar_rainbow_desc: 'Colorful and vibrant',
        item_avatar_lightning_desc: 'Symbol of speed',
        item_avatar_fire_desc: 'Burning passion',
        item_title_legend_desc: 'Legend in the speed realm',
        item_title_eco_desc: 'Eco-friendly riding expert',
        item_title_explorer_desc: 'City explorer',
        item_title_king_desc: 'Supreme glory',
        item_theme_night_desc: 'Eye-friendly night theme',
        item_theme_sakura_desc: 'Romantic cherry blossom season',
        item_theme_ocean_desc: 'Fresh ocean breeze',
        item_theme_game_desc: 'Cool gaming style',
        item_gear_gloves_desc: 'Professional riding gear',
        item_gear_helmet_desc: 'Safety first',
        item_gear_bottle_desc: 'Thermal sports bottle',
        item_gear_jersey_desc: 'Professional cycling clothing',
        item_gear_backpack_desc: 'Large capacity riding backpack',
        item_acc_keychain_desc: 'Exquisite keychain',
        item_acc_sticker_desc: 'Personalized bike stickers',
        item_acc_badge_desc: 'Collectible badge',
        item_acc_holder_desc: 'Riding phone holder',
        item_elec_earphone_desc: 'Wireless Bluetooth earphones',
        item_elec_computer_desc: 'Smart bike computer',
        item_elec_light_desc: 'Front and rear lights',

        // Bike Models
        model_jf1: 'JF1',
        model_jr1: 'JR1',
        model_trs: 'TRS',
        model_psa1: 'PSA1',
        model_cf1: 'CF1',
        model_lx1: 'LX1',
        model_jf1_type: 'City Commuter',
        model_jr1_type: 'Sport Racing',
        model_trs_type: 'Mountain Off-road',
        model_psa1_type: 'Folding Portable',
        model_cf1_type: 'Carbon Fiber Premium',
        model_lx1_type: 'Long-Range Flagship',
        model_jf1_desc: 'Easily navigate the city, smart commuting choice',
        model_jr1_desc: 'Powerful performance, ultimate speed experience',
        model_trs_desc: 'Conquer rugged terrain, outdoor adventure weapon',
        model_psa1_desc: 'Light and portable, travel anytime anywhere',
        model_cf1_desc: 'Top-tier materials, lightweight flagship',
        model_lx1_desc: 'Ultra-long range, worry-free long rides',

        // Achievements
        achievement_first_ride: 'First Ride',
        achievement_beginner: 'Beginner Rider',
        achievement_advanced: 'Advanced Rider',
        achievement_100km: '100km Challenge',
        achievement_pro: 'Riding Pro',
        achievement_1000km: '1000km Journey',
        achievement_regular: 'Regular',
        achievement_loyal: 'Loyal User',
        achievement_eco_master: 'Eco Master',
        achievement_speed_king: 'Speed King',
        achievement_early_bird: 'Early Bird',
        achievement_energy_saver: 'Energy Saver',
        achievement_first_ride_desc: 'Complete your first ride',
        achievement_beginner_desc: 'Ride a total of 10km',
        achievement_advanced_desc: 'Ride a total of 50km',
        achievement_100km_desc: 'Ride a total of 100km',
        achievement_pro_desc: 'Ride a total of 500km',
        achievement_1000km_desc: 'Ride a total of 1000km',
        achievement_regular_desc: 'Complete 10 rides',
        achievement_loyal_desc: 'Complete 50 rides',
        achievement_eco_master_desc: 'Ride 20km using ECO mode',
        achievement_speed_king_desc: 'Reach max speed of 40km/h',
        achievement_early_bird_desc: 'Complete 5 morning rides',
        achievement_energy_saver_desc: 'Finish ride with battery >70%'
    }
};

// 鍒囨崲璇█鍑芥暟
function switchLanguage(lang) {
    const t = i18n[lang] || i18n.zh;

    // 鏇存柊瀵艰埅鏍?    const navLabels = document.querySelectorAll('.nav-label');
    if (navLabels[0]) navLabels[0].textContent = t.nav_ride;
    if (navLabels[1]) navLabels[1].textContent = t.nav_history;
    if (navLabels[2]) navLabels[2].textContent = t.nav_community;
    if (navLabels[3]) navLabels[3].textContent = t.nav_device;
    if (navLabels[4]) navLabels[4].textContent = t.nav_profile;

    // 鏇存柊楠戣椤甸潰
    const rideTitle = document.querySelector('#ridePage h1');
    if (rideTitle) rideTitle.textContent = t.ride_title;

    // 鏇存柊鍔╁姏妯″紡鏍囩
    const assistModeLabel = document.querySelector('.assist-mode-panel .data-label');
    if (assistModeLabel) assistModeLabel.textContent = t.assist_mode;

    // 鏇存柊鍔╁姏妯″紡鎸夐挳
    const assistButtons = document.querySelectorAll('.assist-btn');
    assistButtons.forEach(btn => {
        const mode = btn.getAttribute('data-mode');
        if (mode === 'eco') btn.textContent = t.assist_eco;
        else if (mode === 'normal') btn.textContent = t.assist_normal;
        else if (mode === 'sport') btn.textContent = t.assist_sport;
        else if (mode === 'turbo') btn.textContent = t.assist_turbo;
    });

    // 鏇存柊鍔╁姏妯″紡鎸夐挳锛坢ode-name锛?    const modeNames = document.querySelectorAll('.mode-name');
    modeNames.forEach((name, index) => {
        const btn = name.closest('.assist-mode-btn');
        if (btn) {
            const mode = btn.getAttribute('data-mode');
            if (mode === 'eco') name.textContent = t.assist_eco_name;
            else if (mode === 'normal') name.textContent = t.assist_normal;
            else if (mode === 'sport') name.textContent = t.assist_sport;
            else if (mode === 'turbo') name.textContent = t.assist_turbo_name;
        }
    });

    // 鏇存柊楠戣椤甸潰鏁版嵁鏍囩
    const dataLabels = document.querySelectorAll('.data-label');
    dataLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text === '閫熷害' || text === 'Speed') label.textContent = t.ride_speed;
        else if (text === '璺濈' || text === 'Distance') label.textContent = t.ride_distance;
        else if (text === '鏃堕棿' || text === 'Time') label.textContent = t.ride_time;
        else if (text === '鍗¤矾閲? || text === 'Calories') label.textContent = t.ride_calories;
        else if (text === '骞冲潎閫熷害' || text === 'Avg Speed') label.textContent = t.ride_avgSpeed;
    });

    // 鏇存柊鎸夐挳鏂囨湰
    const btnTexts = document.querySelectorAll('.btn-text');
    btnTexts.forEach(btnText => {
        const text = btnText.textContent.trim();
        if (text === '寮€濮嬮獞琛? || text === 'Start Ride') btnText.textContent = t.ride_start;
        else if (text === '鏆傚仠' || text === 'Pause') btnText.textContent = t.ride_pause;
        else if (text === '缁撴潫' || text === 'End Ride') btnText.textContent = t.ride_stop;
    });

    // 鏇存柊鍘嗗彶椤甸潰
    const historyTitle = document.querySelector('#historyPage h1');
    if (historyTitle) historyTitle.textContent = t.history_title;

    // 鏇存柊鍘嗗彶椤甸潰缁熻
    const statsTitle = document.querySelector('.stats-title');
    if (statsTitle) {
        const text = statsTitle.textContent.trim();
        if (text === '鏈湀缁熻' || text === 'Monthly Stats') {
            statsTitle.textContent = t.history_monthStats;
        }
    }

    const statsPeriod = document.querySelector('.stats-period');
    if (statsPeriod) {
        const text = statsPeriod.textContent.trim();
        if (text.includes('2025骞?0鏈?) || text.includes('October 2025')) {
            statsPeriod.textContent = t.history_period;
        }
    }

    // 鏇存柊鍘嗗彶椤甸潰缁熻鏍囩
    const statLabels = document.querySelectorAll('.stat-label');
    statLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text.includes('鎬婚噷绋?) || text.includes('Total Distance')) {
            label.textContent = `${t.history_totalDistance} (km)`;
        } else if (text.includes('楠戣娆℃暟') || text.includes('Rides')) {
            label.textContent = t.history_totalRides;
        } else if (text.includes('楠戣鏃堕暱') || text.includes('Ride Time')) {
            label.textContent = t.history_totalTime;
        }
    });

    // 鏇存柊鎸戞垬鏍囬
    const challengeTitles = document.querySelectorAll('.challenge-title');
    challengeTitles.forEach(title => {
        const text = title.textContent.trim();
        if (text.includes('浠婃棩楠戣鐩爣') || text.includes('Today\'s Ride Goal')) {
            title.textContent = `馃毚 ${t.history_todayGoal}`;
        } else if (text.includes('杩炵画楠戣') || text.includes('Continuous Ride')) {
            title.textContent = `鈴憋笍 ${t.history_consecutiveRide}`;
        }
    });


    // 鏇存柊绀惧尯椤甸潰
    const communityTitle = document.querySelector('#communityPage h1');
    if (communityTitle) communityTitle.textContent = t.community_title;

    const communityTabs = document.querySelectorAll('.community-tab');
    if (communityTabs[0]) communityTabs[0].textContent = t.community_posts;
    if (communityTabs[1]) communityTabs[1].textContent = t.community_routes;
    if (communityTabs[2]) communityTabs[2].textContent = t.community_teams;

    // 鏇存柊璁惧椤甸潰
    const deviceTitle = document.querySelector('#devicePage h1');
    if (deviceTitle) deviceTitle.textContent = t.device_title;

    // 鏇存柊璁惧椤甸潰鍏冪礌
    const deviceStatusTitle = document.querySelector('.device-status-title');
    if (deviceStatusTitle) {
        const text = deviceStatusTitle.textContent.trim();
        if (text === '宸茶繛鎺ヨ澶? || text === 'Connected Device') {
            deviceStatusTitle.textContent = t.device_connected;
        }
    }

    const disconnectBtn = document.getElementById('disconnectBtn');
    if (disconnectBtn) {
        const text = disconnectBtn.textContent.trim();
        if (text === '鏂紑' || text === 'Disconnect') {
            disconnectBtn.textContent = t.device_disconnect;
        }
    }

    const deviceInfoLabels = document.querySelectorAll('.device-info-label');
    deviceInfoLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text === '鍨嬪彿' || text === 'Model') label.textContent = t.device_model;
        else if (text === '鐢垫睜' || text === 'Battery') label.textContent = t.device_battery;
        else if (text === '鍥轰欢鐗堟湰' || text === 'Firmware') label.textContent = t.device_firmware;
        else if (text === '淇″彿寮哄害' || text === 'Signal') label.textContent = t.device_signal;
    });

    const deviceSignalValue = document.querySelectorAll('.device-info-value');
    deviceSignalValue.forEach(value => {
        const text = value.textContent.trim();
        if (text === '寮? || text === 'Strong') value.textContent = t.device_signalStrong;
    });

    const sectionTitle = document.querySelector('.section-title');
    if (sectionTitle) {
        const text = sectionTitle.textContent.trim();
        if (text === '閫夋嫨鎮ㄧ殑BESV杞﹀瀷' || text === 'Select Your BESV Model') {
            sectionTitle.textContent = t.device_selectModel;
        }
    }


    const bikeShowcaseType = document.querySelectorAll('.bike-showcase-type');
    bikeShowcaseType.forEach(type => {
        const text = type.textContent.trim();
        if (text === '鍏ㄥ湴褰㈠北鍦拌溅' || text === 'All-Terrain Mountain Bike') {
            type.textContent = t.device_terrainBike;
        }
    });

    const bikeShowcaseDesc = document.querySelectorAll('.bike-showcase-desc');
    bikeShowcaseDesc.forEach(desc => {
        const text = desc.textContent.trim();
        if (text === '閫傚悎瓒婇噹鍜屽北鍦伴獞琛? || text === 'Ideal for off-road and mountain riding') {
            desc.textContent = t.device_terrainDesc;
        }
    });

    // 鏇存柊涓汉涓績
    const profileTitle = document.querySelector('#profilePage h1');
    if (profileTitle) profileTitle.textContent = t.profile_title;

    // 鏇存柊涓汉涓績鍏冪礌
    const statMiniLabels = document.querySelectorAll('.stat-mini-label');
    statMiniLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text === '楠戣娆℃暟' || text === 'Rides') label.textContent = t.profile_rides;
        else if (text.includes('鎬婚噷绋?) || text.includes('Total Distance')) label.textContent = t.profile_totalDistance;
    });

    const coinsLabel = document.querySelector('.coins-label');
    if (coinsLabel) {
        const text = coinsLabel.textContent.trim();
        if (text === '楠戣甯? || text === 'Ride Coins') {
            coinsLabel.textContent = t.profile_coins;
        }
    }

    const earnCoinsBtn = document.getElementById('earnCoinsBtn');
    if (earnCoinsBtn) {
        const text = earnCoinsBtn.textContent.trim();
        if (text === '璧氬彇' || text === 'Earn') {
            earnCoinsBtn.textContent = t.profile_earn;
        }
    }

    const shopBtnSpan = document.querySelector('#openShopBtn span:not(.shop-icon)');
    if (shopBtnSpan) {
        const text = shopBtnSpan.textContent.trim();
        if (text === '鎴戠殑鍟嗗煄' || text === 'My Shop') {
            shopBtnSpan.textContent = t.profile_shop;
        }
    }

    const signInBtnSpan = document.querySelector('#signInBtn span:not(.shop-icon)');
    if (signInBtnSpan) {
        const text = signInBtnSpan.textContent.trim();
        if (text === '姣忔棩绛惧埌' || text === 'Daily Check-in') {
            signInBtnSpan.textContent = t.profile_signIn;
        }
    }


    // 鏇存柊璁剧疆椤甸潰
    const settingsTitle = document.querySelector('#settingsPage h1');
    if (settingsTitle) settingsTitle.textContent = t.settings_title;

    const settingsThemeStatus = document.getElementById('settingsThemeStatus');
    if (settingsThemeStatus) {
        const isDark = AppState.theme === 'dark';
        settingsThemeStatus.textContent = isDark ? t.settings_themeOn : t.settings_themeOff;
    }

    // 鏇存柊璁剧疆椤甸潰鐨勬墍鏈夋爣棰?    const settingsThemeTitles = document.querySelectorAll('.settings-theme-title');
    settingsThemeTitles.forEach(title => {
        const text = title.textContent.trim();
        // 娣辫壊妯″紡
        if (text === '娣辫壊妯″紡' || text === 'Dark Mode') title.textContent = t.settings_theme;
        // 閫氱煡璁剧疆
        else if (text === '鎺ㄩ€侀€氱煡' || text === 'Push Notifications') title.textContent = t.settings_pushNotification;
        else if (text === '楠戣鎻愰啋' || text === 'Ride Reminders') title.textContent = t.settings_rideReminder;
        else if (text === '绀惧尯浜掑姩' || text === 'Social Interactions') title.textContent = t.settings_socialNotification;
        // 闅愮璁剧疆
        else if (text === '鍏紑楠戣鏁版嵁' || text === 'Public Ride Data') title.textContent = t.settings_publicData;
        else if (text === '鍔ㄦ€佸彲瑙佹€? || text === 'Post Visibility') title.textContent = t.settings_visibility;
        else if (text === '鍏佽闄岀敓浜哄叧娉? || text === 'Allow Strangers to Follow') title.textContent = t.settings_allowFollow;
        // 鍋忓ソ璁剧疆
        else if (text === '璇█' || text === 'Language') title.textContent = t.settings_language;
        else if (text === '璺濈鍗曚綅' || text === 'Distance Unit') title.textContent = t.settings_distanceUnit;
        // 鍏充簬
        else if (text === '鐗堟湰' || text === 'Version') title.textContent = t.settings_version;
        else if (text === '鐢ㄦ埛鍗忚' || text === 'User Agreement') title.textContent = t.settings_userAgreement;
        else if (text === '闅愮鏀跨瓥' || text === 'Privacy Policy') title.textContent = t.settings_privacyPolicy;
        else if (text === '寮€婧愯鍙? || text === 'Open Source License') title.textContent = t.settings_openSourceLicense;
    });

    // 鏇存柊璁剧疆鍒嗙粍鏍囬
    const settingsTitles = document.querySelectorAll('.achievements-title');
    settingsTitles.forEach(title => {
        const text = title.textContent.trim();
        if (text === '澶栬' || text === 'Appearance') title.textContent = t.settings_appearance;
        else if (text === '閫氱煡' || text === 'Notifications') title.textContent = t.settings_notification;
        else if (text === '闅愮' || text === 'Privacy') title.textContent = t.settings_privacy;
        else if (text === '鍋忓ソ' || text === 'Preferences') title.textContent = t.settings_preferences;
        else if (text === '鍏充簬' || text === 'About') title.textContent = t.settings_about;
        else if (text.includes('鎴愬氨鍕嬬珷') || text.includes('Achievement Badges')) title.textContent = t.achievement_badges;
        else if (text.includes('姣忔棩鎸戞垬') || text.includes('Daily Challenges')) title.textContent = t.challenge_dailyTitle;
        else if (text.includes('BESV 杞﹀瀷') || text.includes('BESV Models')) title.textContent = t.device_besvModels;
        else if (text.includes('杩炴帴鍘嗗彶') || text.includes('Connection History')) title.textContent = t.device_connectionHistory;
        else if (text.includes('鏈懆鎺掕姒?) || text.includes('Weekly Leaderboard')) title.textContent = t.profile_leaderboard;
    });

    // 鏇存柊鍙鎬ч€夐」锛堝姩鎬佸尮閰嶇幇鏈夋枃鏈級
    const privacyOptions = document.querySelectorAll('#privacySelect option');
    privacyOptions.forEach(option => {
        if (option.value === 'public') option.textContent = t.visibility_public;
        else if (option.value === 'friends') option.textContent = t.visibility_friends;
        else if (option.value === 'private') option.textContent = t.visibility_private;
    });

    // 鏇存柊閫€鍑虹櫥褰?    const logoutTitle = document.querySelector('.settings-logout-title');
    if (logoutTitle) logoutTitle.textContent = t.settings_logout;

    const logoutDesc = document.querySelector('.settings-logout-desc');
    if (logoutDesc) logoutDesc.textContent = t.logout_desc;

    // 鏇存柊楠戣灞忓箷鏍囩
    const ridingMetricLabels = document.querySelectorAll('.riding-metric-label');
    ridingMetricLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text.includes('蹇冪巼') || text.includes('Heart Rate')) {
            label.textContent = `${t.riding_heartRate} (bpm)`;
        } else if (text.includes('閫熷害') || text.includes('Speed')) {
            if (!text.includes('骞冲潎') && !text.includes('Avg')) {
                label.textContent = `${t.ride_speed} (km/h)`;
            }
        } else if (text.includes('韪忛') || text.includes('Cadence')) {
            label.textContent = `${t.riding_cadence} (rpm)`;
        }
    });

    const ridingStatLabels = document.querySelectorAll('.riding-stat-label');
    ridingStatLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text.includes('骞冲潎閫熷害') || text.includes('Avg Speed')) {
            label.textContent = `${t.riding_avgSpeedLabel} (km/h)`;
        } else if (text.includes('杩愬姩鏃堕暱') || text.includes('Duration')) {
            label.textContent = t.riding_duration;
        } else if (text.includes('璺濈') || text.includes('Distance')) {
            label.textContent = `${t.riding_distanceLabel} (km)`;
        }
    });

    // 鏇存柊鍦板浘鍔犺浇鎻愮ず
    const mapPlaceholder = document.querySelector('.map-placeholder p');
    if (mapPlaceholder) {
        const text = mapPlaceholder.textContent.trim();
        if (text.includes('鍦板浘鍔犺浇') || text.includes('Loading map')) {
            mapPlaceholder.textContent = t.map_loading;
        }
    }

    // 鏇存柊璁惧椤甸潰鏍囬鍜屽叾浠杝ection-title
    const sectionTitles = document.querySelectorAll('.section-title');
    sectionTitles.forEach(title => {
        const text = title.textContent.trim();
        if (text.includes('閫夋嫨鎮ㄧ殑BESV杞﹀瀷') || text.includes('Select Your BESV Model')) {
            title.textContent = t.device_selectModel;
        }
    });

    // 鏇存柊鎴愬氨璁℃暟鏂囨湰
    const achievementCount = document.getElementById('achievementCount');
    if (achievementCount) {
        const matches = achievementCount.textContent.match(/(\d+)\/(\d+)/);
        if (matches) {
            achievementCount.textContent = `${matches[0]} ${t.achievement_count}`;
        }
    }


    // 鏇存柊鐢垫睜缁埅鎻愮ず
    const batteryStatus = document.querySelector('.battery-status');
    if (batteryStatus) {
        const text = batteryStatus.textContent.trim();
        if (text.includes('棰勮缁埅') || text.includes('Est. Range')) {
            const km = text.match(/\d+/);
            if (km) {
                batteryStatus.textContent = `${t.battery_range} ${km[0]}km`;
            }
        }
    }

    // 鏇存柊璁剧疆鎻忚堪
    const settingsDescs = document.querySelectorAll('.settings-theme-desc');
    settingsDescs.forEach(desc => {
        const text = desc.textContent.trim();
        if (text.includes('鎺ユ敹搴旂敤閫氱煡') || text.includes('Receive app')) {
            desc.textContent = t.desc_notification;
        } else if (text.includes('姣忔棩楠戣') || text.includes('Daily ride')) {
            desc.textContent = t.desc_reminder;
        } else if (text.includes('鐐硅禐銆佽瘎璁?) || text.includes('Likes and comments')) {
            desc.textContent = t.desc_social;
        } else if (text.includes('浠栦汉鍙煡鐪?) || text.includes('Others can view')) {
            desc.textContent = t.desc_publicData;
        } else if (text.includes('璋佸彲浠ョ湅') || text.includes('Who can see')) {
            desc.textContent = t.desc_visibility;
        } else if (text.includes('浠讳綍浜洪兘鍙互') || text.includes('Anyone can follow')) {
            desc.textContent = t.desc_allowFollow;
        } else if (text.includes('搴旂敤鏄剧ず璇█') || text.includes('App display language')) {
            desc.textContent = t.desc_language;
        } else if (text.includes('鍏噷鎴栬嫳閲?) || text.includes('Kilometers or miles')) {
            desc.textContent = t.desc_unit;
        } else if (text === 'v1.0.0') {
            desc.textContent = t.desc_version;
        }
    });

    // 鏇存柊楠戣鎬荤粨椤甸潰
    const summaryTitle = document.querySelector('.summary-title');
    if (summaryTitle) {
        const text = summaryTitle.textContent.trim();
        if (text === '楠戣瀹屾垚锛? || text === 'Ride Complete!') {
            summaryTitle.textContent = t.summary_title;
        }
    }

    const summarySubtitle = document.querySelector('.summary-subtitle');
    if (summarySubtitle) {
        const text = summarySubtitle.textContent.trim();
        if (text === '鍙堝畬鎴愪簡涓€娆＄簿褰╃殑楠戣' || text === 'Another great ride completed') {
            summarySubtitle.textContent = t.summary_subtitle;
        }
    }

    // 鏇存柊楠戣鎬荤粨缁熻鏍囩
    const summaryStatLabels = document.querySelectorAll('.stat-label');
    summaryStatLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text.includes('鎬婚噷绋?) || text.includes('Total Distance')) {
            label.textContent = `${t.summary_totalDistance} (km)`;
        } else if (text === '楠戣鏃堕暱' || text === 'Duration') {
            label.textContent = t.summary_duration;
        }
    });

    // 鏇存柊楠戣鎬荤粨璇︾粏鏍囩
    const statItemLabels = document.querySelectorAll('.stat-item-label');
    statItemLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text === '骞冲潎閫熷害' || text === 'Avg Speed') label.textContent = t.summary_avgSpeed;
        else if (text === '鏈€楂橀€熷害' || text === 'Max Speed') label.textContent = t.summary_maxSpeed;
        else if (text === '娑堣€楀崱璺噷' || text === 'Calories Burned') label.textContent = t.summary_calories;
        else if (text === '鍔╁姏妯″紡' || text === 'Assist Mode') label.textContent = t.summary_assistMode;
    });

    // 鏇存柊楠戣鎬荤粨鎸夐挳
    const summaryShareBtn = document.querySelector('#summaryShareBtn span');
    if (summaryShareBtn) {
        const text = summaryShareBtn.textContent.trim();
        if (text === '鍒嗕韩' || text === 'Share') {
            summaryShareBtn.textContent = t.summary_share;
        }
    }

    const summarySaveBtn = document.querySelector('#summarySaveBtn span');
    if (summarySaveBtn) {
        const text = summarySaveBtn.textContent.trim();
        if (text === '淇濆瓨璁板綍' || text === 'Save Record') {
            summarySaveBtn.textContent = t.summary_save;
        }
    }

    const summaryCloseBtn = document.getElementById('closeSummaryBtn');
    if (summaryCloseBtn) {
        const text = summaryCloseBtn.textContent.trim();
        if (text === '瀹屾垚' || text === 'Done') {
            summaryCloseBtn.textContent = t.summary_done;
        }
    }

    // 鏇存柊鐧诲綍椤甸潰
    const loginBrandTagline = document.querySelector('.brand-tagline');
    if (loginBrandTagline) {
        const text = loginBrandTagline.textContent.trim();
        if (text.includes('鏅鸿兘楠戣') || text.includes('Smart Riding')) {
            loginBrandTagline.textContent = t.login_tagline;
        }
    }

    const loginTitle = document.querySelector('.login-title');
    if (loginTitle) {
        const text = loginTitle.textContent.trim();
        if (text === '娆㈣繋鍥炴潵' || text === 'Welcome Back') {
            loginTitle.textContent = t.login_welcome;
        }
    }

    const loginSubtitle = document.querySelector('.login-subtitle');
    if (loginSubtitle) {
        const text = loginSubtitle.textContent.trim();
        if (text.includes('鐧诲綍寮€濮?) || text.includes('Log in to start')) {
            loginSubtitle.textContent = t.login_subtitle;
        }
    }

    const formLabels = document.querySelectorAll('.form-label span:not(.label-icon)');
    formLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text === '鎵嬫満鍙? || text === 'Phone Number') label.textContent = t.login_phone;
        else if (text === '瀵嗙爜' || text === 'Password') label.textContent = t.login_password;
    });

    const phoneInput = document.getElementById('phoneInput');
    if (phoneInput) {
        phoneInput.placeholder = t.login_phonePlaceholder;
    }

    const passwordInput = document.getElementById('passwordInput');
    if (passwordInput) {
        passwordInput.placeholder = t.login_passwordPlaceholder;
    }

    const rememberMeLabel = document.querySelector('.checkbox-label span:not(.checkbox-custom)');
    if (rememberMeLabel) {
        const text = rememberMeLabel.textContent.trim();
        if (text === '璁颁綇鎴? || text === 'Remember Me') {
            rememberMeLabel.textContent = t.login_rememberMe;
        }
    }

    const forgotPasswordLink = document.querySelector('.form-options .link-text');
    if (forgotPasswordLink) {
        const text = forgotPasswordLink.textContent.trim();
        if (text.includes('蹇樿瀵嗙爜') || text.includes('Forgot Password')) {
            forgotPasswordLink.textContent = t.login_forgotPassword;
        }
    }

    const loginBtnSpan = document.querySelector('.btn-login span');
    if (loginBtnSpan) {
        const text = loginBtnSpan.textContent.trim();
        if (text === '鐧诲綍' || text === 'Login') {
            loginBtnSpan.textContent = t.login_loginBtn;
        }
    }

    const dividerSpan = document.querySelector('.divider span');
    if (dividerSpan) {
        const text = dividerSpan.textContent.trim();
        if (text === '鎴? || text === 'or') {
            dividerSpan.textContent = t.login_or;
        }
    }

    const registerBtnSpan = document.querySelector('.btn-register span');
    if (registerBtnSpan) {
        const text = registerBtnSpan.textContent.trim();
        if (text === '娉ㄥ唽鏂拌处鍙? || text === 'Register New Account') {
            registerBtnSpan.textContent = t.login_registerBtn;
        }
    }

    // 鏇存柊寮圭獥鏍囬
    const modalTitles = document.querySelectorAll('.modal-title');
    modalTitles.forEach(title => {
        const text = title.textContent.trim();
        if (text === '鍙戝竷鍐呭' || text === 'Publish Content') title.textContent = t.modal_publishContent;
        else if (text === '纭璐拱' || text === 'Confirm Purchase') title.textContent = t.shop_confirmPurchase;
        else if (text.includes('BESV鍟嗗煄') || text.includes('BESV Shop')) title.textContent = t.shop_title;
        else if (text.includes('姣忔棩绛惧埌') || text.includes('Daily Check-in')) title.textContent = t.signIn_title;
        else if (text === '鍔ㄦ€佽鎯? || text === 'Post Details') title.textContent = t.postDetail_title;
    });

    // 鏇存柊鍟嗗煄鍒嗙被鏍囩
    const shopTabs = document.querySelectorAll('.shop-tab');
    if (shopTabs.length > 0) {
        shopTabs.forEach(tab => {
            const category = tab.dataset.category;
            if (category === 'avatar') tab.textContent = t.shop_virtualItems;
            else if (category === 'product') tab.textContent = t.shop_merchandise;
            else if (category === 'unlock') tab.textContent = t.shop_featureUnlocks;
        });
    }

    // 閲嶆柊娓叉煋甯︽湁i18n鐨勫唴瀹?    if (document.getElementById('shopItemsGrid') && !document.getElementById('shopModal').classList.contains('hidden')) {
        const activeTab = document.querySelector('.shop-tab.active');
        if (activeTab) {
            renderShopItems(activeTab.dataset.category);
        }
    }

    if (document.getElementById('bikeModelsGrid')) {
        renderBikeModels();
    }

    if (document.getElementById('achievementsGrid')) {
        initAchievements();
    }

    console.log('Language switched to:', lang);
}

// ========== 鍚姩椤靛拰鐧诲綍閫昏緫 ==========

// 鍚姩椤甸潰鎺у埗
function showSplashScreen() {
    const splashScreen = document.getElementById('splashScreen');
    const loginScreen = document.getElementById('loginScreen');

    // 2绉掑悗闅愯棌鍚姩椤?    setTimeout(() => {
        splashScreen.classList.add('hidden');

        // 妫€鏌ユ槸鍚﹀凡鐧诲綍
        const savedUser = localStorage.getItem('besvUser');
        if (savedUser) {
            try {
                AppState.user = JSON.parse(savedUser);
                AppState.isLoggedIn = true;
                showMainApp();
            } catch (e) {
                console.error('鍔犺浇鐢ㄦ埛鏁版嵁澶辫触:', e);
                loginScreen.classList.remove('hidden');
            }
        } else {
            loginScreen.classList.remove('hidden');
        }
    }, 2000);
}

// 鏄剧ず涓诲簲鐢?function showMainApp() {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('mainContent').classList.remove('hidden');
    document.getElementById('bottomNav').classList.remove('hidden');

    // 榛樿鏄剧ず楠戣椤甸潰(闅愯棌鍏朵粬椤甸潰)
    document.querySelectorAll('.page-content').forEach(page => {
        if (page.id === 'ridePage') {
            page.classList.remove('hidden');
        } else {
            page.classList.add('hidden');
        }
    });

    // 璁剧疆搴曢儴瀵艰埅鐨勭涓€涓寜閽负婵€娲荤姸鎬?    const firstNavItem = document.querySelector('.nav-item');
    if (firstNavItem) {
        firstNavItem.classList.add('active');
    }

    // 涓婚〉闈笉鍐嶆樉绀哄湴鍥撅紝鍙湁楠戣鐣岄潰鎵嶆樉绀哄湴鍥?    // initMap();
}

// 鐧诲綍澶勭悊
async function handleLogin(event) {
    event.preventDefault();

    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    const phone = document.getElementById('phoneInput').value;
    const password = document.getElementById('passwordInput').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    // 绠€鍗曠殑楠岃瘉
    if (!phone || phone.length !== 11) {
        alert(t.alert_invalidPhone);
        return;
    }

    if (!password || password.length < 6) {
        alert(t.alert_passwordShort);
        return;
    }

    // 鏄剧ず鍔犺浇鎻愮ず
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span>鐧诲綍涓?..</span>';
    submitBtn.disabled = true;

    try {
        // 浣跨敤Firebase鐧诲綍
        const result = await window.firebaseAuthManager.login(phone, password);

        if (result.success) {
            console.log('鉁?Firebase鐧诲綍鎴愬姛:', result.user.uid);

            // 鑾峰彇鐢ㄦ埛璧勬枡
            const profile = await window.firebaseAuthManager.getUserProfile(result.user.uid);

            // 鏇存柊搴旂敤鐘舵€?            AppState.user = {
                uid: result.user.uid,
                phone: phone,
                name: profile?.displayName || `楠戣鑰?{phone.slice(-4)}`,
                avatar: profile?.avatar || '馃懁',
                loginTime: Date.now(),
                profile: profile
            };
            AppState.isLoggedIn = true;

            // 濡傛灉閫夋嫨璁颁綇鎴戯紝淇濆瓨鍒發ocalStorage
            if (rememberMe) {
                localStorage.setItem('besvRememberMe', 'true');
            }

            // 鏄剧ず涓诲簲鐢?            showMainApp();

            // 鍔犺浇鐢ㄦ埛鏁版嵁
            await loadUserData();

            console.log('鉁?鐢ㄦ埛鏁版嵁鍔犺浇瀹屾垚');
        } else {
            // 鐧诲綍澶辫触
            alert(result.error || '鐧诲綍澶辫触锛岃绋嶅悗閲嶈瘯');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    } catch (error) {
        console.error('鉂?鐧诲綍閿欒:', error);
        alert('鐧诲綍澶辫触: ' + error.message);
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// 娉ㄥ唽鎸夐挳澶勭悊
function handleRegister() {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    alert(t.alert_registerDev);
}

// 鍔犺浇鐢ㄦ埛鏁版嵁
async function loadUserData() {
    if (!window.firebaseAuthManager || !AppState.isLoggedIn) {
        return;
    }

    try {
        const user = AppState.user;
        const profile = user.profile;

        if (profile) {
            AppState.totalDistance = profile.totalDistance || 0;
            AppState.totalRides = profile.totalRides || 0;
            AppState.totalTime = profile.totalDuration || 0;
            AppState.coins = profile.coins || 0;

            updateStatsDisplay();
            updateProfileDisplay();

            console.log("[Profile] User data loaded");
        }

        const rideHistory = await window.firebaseAuthManager.getRideHistory(20);
        console.log(`[History] Loaded ${rideHistory.length} ride records`);
        AppState.rideHistory = Array.isArray(rideHistory) ? rideHistory : [];
        AppState.rideHistoryLoaded = AppState.rideHistory.length > 0;
        displayRidesList(AppState.rideHistory);

    } catch (error) {
        console.error('[Profile] Failed to load user data:', error);
    }
}

// 加载骑行历史记录
async function loadRideHistory(limit = 10, options = {}) {
    if (!window.firebaseAuthManager || !AppState.isLoggedIn) {
        return;
    }

    const { force = false } = options;

    if (AppState.rideHistoryLoaded && AppState.rideHistory.length > 0 && !force) {
        displayRidesList(AppState.rideHistory);
        return;
    }

    try {
        const rides = await window.firebaseAuthManager.getRideHistory(limit);
        AppState.rideHistory = Array.isArray(rides) ? rides : [];
        AppState.rideHistoryLoaded = AppState.rideHistory.length > 0;
        displayRidesList(AppState.rideHistory);
    } catch (error) {
        console.error('[History] Failed to load ride history:', error);
        displayRidesList([]);
    }
}

// 渲染骑行记录列表
function displayRidesList(rides = []) {
    const container = document.getElementById('ridesHistoryList');
    const emptyState = document.getElementById('ridesEmptyState');
    const ridesCount = document.getElementById('ridesCount');

    if (!container) {
        return;
    }

    AppState.selectedRide = null;

    container.querySelectorAll('.ride-history-card').forEach(card => card.remove());

    if (!rides || rides.length === 0) {
        if (ridesCount) {
            ridesCount.textContent = '0 条记录';
        }
        if (emptyState) {
            emptyState.classList.remove('hidden');
        }
        return;
    }

    if (ridesCount) {
        ridesCount.textContent = `${rides.length} 条记录`;
    }
    if (emptyState) {
        emptyState.classList.add('hidden');
    }

    rides.forEach((ride, index) => {
        const card = createRideCard(ride, index);
        if (card) {
            container.appendChild(card);
        }
    });
}

// 创建单个骑行记录卡片
function createRideCard(ride, index) {
    if (!ride) {
        return null;
    }

    const card = document.createElement('div');
    card.className = 'ride-history-card';
    const rawId = String(ride.id || `ride-${index}`);
    const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
    card.dataset.rideId = rawId;

    const rideDate = getRideDate(ride);
    const dateLabel = rideDate ? `${rideDate.getMonth() + 1}月${rideDate.getDate()}日` : '--';
    const timeLabel = rideDate
        ? `${String(rideDate.getHours()).padStart(2, '0')}:${String(rideDate.getMinutes()).padStart(2, '0')}`
        : '--:--';

    const distance = Number(ride.distance) || 0;
    const duration = Number(ride.duration) || 0;
    const avgSpeed = Number(ride.avgSpeed) || 0;

    card.innerHTML = `
        <div class="ride-card-header">
            <div class="ride-card-icon">🚴</div>
            <div class="ride-card-info">
                <div class="ride-card-title">骑行 #${index + 1}</div>
                <div class="ride-card-date">${dateLabel} ${timeLabel}</div>
            </div>
        </div>
        <div class="ride-card-stats">
            <div class="ride-card-stat">
                <span class="stat-label">距离</span>
                <span class="stat-value">${distance.toFixed(2)} km</span>
            </div>
            <div class="ride-card-stat">
                <span class="stat-label">时长</span>
                <span class="stat-value">${formatTime(duration)}</span>
            </div>
            <div class="ride-card-stat">
                <span class="stat-label">均速</span>
                <span class="stat-value">${avgSpeed.toFixed(1)} km/h</span>
            </div>
        </div>
        <div class="ride-card-preview">
            <div class="ride-preview-map" id="preview-map-${safeId}">
                <div class="map-preview-placeholder">🗺️</div>
            </div>
        </div>
    `;

    card.addEventListener('click', () => showRideDetail(ride));

    return card;
}

// 显示骑行详情
function showRideDetail(ride) {
    if (!ride) {
        return;
    }

    const modal = document.getElementById('rideDetailModal');
    if (!modal) {
        return;
    }

    modal.dataset.rideId = ride.id || '';
    AppState.selectedRide = ride;

    const distance = Number(ride.distance) || 0;
    const duration = Number(ride.duration) || 0;
    const avgSpeed = Number(ride.avgSpeed) || 0;
    const calories = Number(ride.calories) || 0;

    document.getElementById('rideDetailDistance').textContent = distance.toFixed(2);
    document.getElementById('rideDetailDuration').textContent = formatTime(duration);
    document.getElementById('rideDetailAvgSpeed').textContent = avgSpeed.toFixed(1);
    document.getElementById('rideDetailCalories').textContent = Math.round(calories);
    document.getElementById('rideDetailAssistMode').textContent = ride.assistMode || 'NORMAL';

    const startTime = getRideDate(ride);
    const endTime = startTime ? new Date(startTime.getTime() + duration * 1000) : null;

    document.getElementById('rideDetailStartTime').textContent = startTime
        ? startTime.toLocaleString('zh-CN')
        : '--';
    document.getElementById('rideDetailEndTime').textContent = endTime
        ? endTime.toLocaleString('zh-CN')
        : '--';

    const route = Array.isArray(ride.gpsRoute) ? ride.gpsRoute : [];
    initRideDetailMap(route);

    modal.classList.remove('hidden');
}

// 初始化骑行详情地图
function initRideDetailMap(gpsRoute = []) {
    const container = document.getElementById('rideDetailMapContainer');
    if (!container) {
        return;
    }

    if (typeof AMap === 'undefined') {
        container.innerHTML = '<div class="map-preview-placeholder">地图加载失败</div>';
        return;
    }

    let mapEl = container.querySelector('#ride-detail-amap');
    if (!mapEl) {
        container.innerHTML = '<div id="ride-detail-amap" style="width: 100%; height: 100%;"></div>';
        mapEl = container.querySelector('#ride-detail-amap');
    }

    if (!rideDetailMapInstance) {
        rideDetailMapInstance = new AMap.Map('ride-detail-amap', {
            zoom: 15,
            mapStyle: 'amap://styles/dark',
            showIndoorMap: false,
            resizeEnable: true
        });
    }

    if (rideDetailPolyline && rideDetailMapInstance) {
        rideDetailMapInstance.remove(rideDetailPolyline);
        rideDetailPolyline = null;
    }
    if (rideDetailMarkers.length && rideDetailMapInstance) {
        rideDetailMapInstance.remove(rideDetailMarkers);
        rideDetailMarkers = [];
    }

    const path = gpsRoute
        .map(point => [Number(point.lng), Number(point.lat)])
        .filter(coords => !Number.isNaN(coords[0]) && !Number.isNaN(coords[1]));

    if (path.length === 0) {
        container.innerHTML = '<div class="map-preview-placeholder">暂无轨迹数据</div>';
        rideDetailPolyline = null;
        rideDetailMarkers = [];
        rideDetailMapInstance = null;
        return;
    }

    rideDetailPolyline = new AMap.Polyline({
        path,
        strokeColor: '#FF4D00',
        strokeWeight: 6,
        strokeOpacity: 0.9,
        lineJoin: 'round',
        lineCap: 'round'
    });
    rideDetailMapInstance.add(rideDetailPolyline);

    const startMarker = new AMap.Marker({
        position: path[0],
        label: { content: '起点', direction: 'top' }
    });
    const endMarker = new AMap.Marker({
        position: path[path.length - 1],
        label: { content: '终点', direction: 'top' }
    });

    rideDetailMarkers.push(startMarker, endMarker);
    rideDetailMapInstance.add(rideDetailMarkers);

    rideDetailMapInstance.setFitView([rideDetailPolyline, ...rideDetailMarkers]);
}

// 获取骑行记录的日期
function getRideDate(ride) {
    if (!ride) {
        return null;
    }

    if (ride.createdAt && typeof ride.createdAt.toDate === 'function') {
        return ride.createdAt.toDate();
    }

    if (typeof ride.createdAt === 'number') {
        return new Date(ride.createdAt);
    }

    if (typeof ride.timestamp === 'number') {
        return new Date(ride.timestamp);
    }

    return null;
}

function handleShareRide() {
    if (!AppState.selectedRide) {
        alert('当前没有可分享的骑行记录');
        return;
    }

    const ride = AppState.selectedRide;
    const rideDate = getRideDate(ride);
    const shareText = [
        '🚴 BESV 骑行记录',
        rideDate ? `时间：${rideDate.toLocaleString('zh-CN')}` : '',
        `距离：${(Number(ride.distance) || 0).toFixed(2)} km`,
        `时长：${formatTime(Number(ride.duration) || 0)}`,
        `均速：${(Number(ride.avgSpeed) || 0).toFixed(1)} km/h`
    ].filter(Boolean).join('\n');

    if (navigator.share) {
        navigator.share({
            title: 'BESV 骑行记录',
            text: shareText
        }).catch(err => {
            console.warn('[History] share failed:', err);
            alert('分享未完成，请稍后重试');
        });
    } else {
        navigator.clipboard?.writeText(shareText)
            .then(() => alert('骑行记录已复制到剪贴板，快去分享吧！'))
            .catch(() => alert('已生成骑行总结：\n\n' + shareText));
    }
}

function handleDeleteRide() {
    if (!AppState.selectedRide) {
        alert('当前没有可删除的骑行记录');
        return;
    }

    const confirmed = confirm('确定要删除这条骑行记录吗？此操作无法撤销。');
    if (!confirmed) {
        return;
    }

    alert('删除功能正在规划中，当前版本暂不支持直接删除记录。');
}

function updateProfileDisplay() {
    const profileName = document.getElementById('profileName');
    const profileAvatar = document.getElementById('profileAvatarText');
    const profileTotalRides = document.getElementById('profileTotalRides');
    const profileTotalDistance = document.getElementById('profileTotalDistance');
    const userCoins = document.getElementById('userCoins');

    if (AppState.user) {
        if (profileName) profileName.textContent = AppState.user.name;
        if (profileAvatar) profileAvatar.textContent = AppState.user.avatar;
        if (profileTotalRides) profileTotalRides.textContent = AppState.totalRides;
        if (profileTotalDistance) profileTotalDistance.textContent = AppState.totalDistance.toFixed(1);
        if (userCoins) userCoins.textContent = AppState.coins;
    }
}

// 鏄剧ず璁剧疆鑿滃崟
function showSettingsMenu() {
    const currentTheme = AppState.theme === 'dark' ? '馃寵 澶滈棿妯″紡' : '鈽€锔?鏄庝寒妯″紡';
    const nextTheme = AppState.theme === 'dark' ? '鍒囨崲鍒版槑浜ā寮? : '鍒囨崲鍒板闂存ā寮?;

    const menu = `
銆愯缃彍鍗曘€?
1. 涓婚璁剧疆
   褰撳墠: ${currentTheme}
   ${nextTheme}

2. 閫€鍑虹櫥褰?
璇烽€夋嫨鎿嶄綔:
鈥?杈撳叆 1 鍒囨崲涓婚
鈥?杈撳叆 2 閫€鍑虹櫥褰?鈥?鐐瑰嚮"鍙栨秷"杩斿洖
    `.trim();

    const choice = prompt(menu);

    if (choice === '1') {
        toggleTheme();
    } else if (choice === '2') {
        handleLogout();
    }
}

// 鍒囨崲涓婚
function toggleTheme() {
    AppState.theme = AppState.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('besvTheme', AppState.theme);
    applyTheme();
}

// 搴旂敤涓婚
function applyTheme() {
    if (AppState.theme === 'light') {
        document.body.classList.add('light-mode');
    } else {
        document.body.classList.remove('light-mode');
    }
}

// ========== 楠戣涓叏灞忛〉闈?==========

// 鏄剧ず楠戣涓〉闈?function showRidingScreen() {
    const ridingScreen = document.getElementById('ridingScreen');
    const mainContent = document.getElementById('mainContent');
    const bottomNav = document.getElementById('bottomNav');

    if (ridingScreen) {
        ridingScreen.classList.remove('hidden');
        mainContent.classList.add('hidden');
        bottomNav.classList.add('hidden');

        // 鍒濆鍖栭獞琛屽睆骞曠殑鍦板浘
        initRidingScreenMap();

        // 鍚姩璁惧鏂瑰悜鐩戝惉
        startDeviceOrientationTracking();

        // 寮€濮嬫洿鏂伴獞琛屼腑椤甸潰鏁版嵁
        startRidingScreenUpdate();
    }
}

// 鍒濆鍖栭獞琛屽睆骞曠殑鍦板浘
let ridingMapInstance = null;
let ridingMapMarker = null;
let ridingMapPolyline = null;
let ridingRoutePoints = [];

// 楠戣璇︽儏鍦板浘瀹炰緥
let rideDetailMapInstance = null;
let rideDetailPolyline = null;
let rideDetailMarkers = [];

// 鏂瑰悜璺熻釜鐩稿叧
let currentHeading = 0; // 褰撳墠鏂瑰悜瑙掑害锛?-360搴︼紝0=鍖楋級
let lastGPSPosition = null; // 涓婁竴涓狦PS浣嶇疆锛岀敤浜庤绠楄繍鍔ㄦ柟鍚?let deviceOrientationHandler = null; // 璁惧鏂瑰悜鐩戝惉鍣?
function initRidingScreenMap() {
    console.log('馃椇锔?寮€濮嬪垵濮嬪寲楠戣灞忓箷鍦板浘...');

    // 濡傛灉鍦板浘杩樻湭鍒濆鍖栵紝鍒欏垱寤烘柊鍦板浘
    if (!ridingMapInstance) {
        const container = document.getElementById('riding-amap-container');
        console.log('馃摝 鍦板浘瀹瑰櫒:', container);
        console.log('馃審 AMap瀵硅薄:', typeof AMap);

        if (container && typeof AMap !== 'undefined') {
            try {
                // 浣跨敤褰撳墠浣嶇疆鎴栭粯璁や綅缃?                const center = AppState.currentPosition.lat && AppState.currentPosition.lng
                    ? [AppState.currentPosition.lng, AppState.currentPosition.lat]
                    : [120.153576, 30.287459];

                console.log('馃搷 鍦板浘涓績鐐?', center);

                // 绛夊緟涓€灏忔鏃堕棿纭繚 DOM 瀹屽叏娓叉煋
                setTimeout(() => {
                    ridingMapInstance = new AMap.Map('riding-amap-container', {
                        zoom: 16,
                        center: center,
                        viewMode: '2D',
                        pitch: 0,
                        rotation: 0,
                        mapStyle: 'amap://styles/dark',
                        showIndoorMap: false,
                        features: ['bg', 'road', 'building']
                    });

                    console.log('鉁?楠戣灞忓箷鍦板浘鍒濆鍖栨垚鍔?, ridingMapInstance);

                    // 娣诲姞瀹氫綅鎸夐挳浜嬩欢
                    const relocateBtn = document.getElementById('ridingRelocateBtn');
                    if (relocateBtn) {
                        relocateBtn.addEventListener('click', () => {
                            if (AppState.currentPosition.lat && AppState.currentPosition.lng) {
                                ridingMapInstance.setCenter([
                                    AppState.currentPosition.lng,
                                    AppState.currentPosition.lat
                                ]);
                                ridingMapInstance.setZoom(16);
                            }
                        });
                    }
                }, 100);
            } catch (error) {
                console.error('鉂?楠戣灞忓箷鍦板浘鍒濆鍖栧け璐?', error);
            }
        } else {
            if (!container) console.error('鉂?鎵句笉鍒板湴鍥惧鍣?#riding-amap-container');
            if (typeof AMap === 'undefined') console.error('鉂?AMap 瀵硅薄鏈畾涔?);
        }
    } else {
        console.log('鈩癸笍 鍦板浘宸插瓨鍦紝鏇存柊涓績鐐?);
        // 濡傛灉鍦板浘宸插瓨鍦紝鏇存柊涓績鐐?        if (AppState.currentPosition.lat && AppState.currentPosition.lng) {
            ridingMapInstance.setCenter([
                AppState.currentPosition.lng,
                AppState.currentPosition.lat
            ]);
        }
    }
}

// 鍚姩璁惧鏂瑰悜鐩戝惉锛堜娇鐢ㄩ檧铻轰华/缃楃洏锛?function startDeviceOrientationTracking() {
    // 妫€鏌ユ槸鍚︽敮鎸丏eviceOrientation
    if (!window.DeviceOrientationEvent) {
        console.log('[鏂瑰悜] 璁惧涓嶆敮鎸丏eviceOrientation锛屽皢浣跨敤GPS璁＄畻鏂瑰悜');
        return false;
    }

    // 璇锋眰鏉冮檺锛坕OS 13+闇€瑕侊級
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
            .then(permissionState => {
                if (permissionState === 'granted') {
                    attachOrientationListener();
                } else {
                    console.log('[鏂瑰悜] 鐢ㄦ埛鎷掔粷浜嗘柟鍚戜紶鎰熷櫒鏉冮檺锛屽皢浣跨敤GPS璁＄畻鏂瑰悜');
                }
            })
            .catch(error => {
                console.error('[鏂瑰悜] 璇锋眰鏉冮檺澶辫触:', error);
            });
    } else {
        // Android鍜屾棫鐗坕OS涓嶉渶瑕佽姹傛潈闄?        attachOrientationListener();
    }

    return true;
}

// 闄勫姞鏂瑰悜鐩戝惉鍣?function attachOrientationListener() {
    deviceOrientationHandler = (event) => {
        // event.alpha: 0-360搴︼紝璁惧缁昛杞存棆杞紙鎸囧崡閽堟柟鍚戯級
        // event.beta: -180鍒?80搴︼紝璁惧缁昘杞存棆杞紙鍓嶅悗鍊炬枩锛?        // event.gamma: -90鍒?0搴︼紝璁惧缁昚杞存棆杞紙宸﹀彸鍊炬枩锛?
        if (event.alpha !== null) {
            // alpha鍊硷細0搴︽槸鍖楋紝90搴︽槸涓滐紝180搴︽槸鍗楋紝270搴︽槸瑗?            // 鎴戜滑闇€瑕佸皢鍏惰浆鎹负鍦板浘鏂瑰悜锛?搴?鍖楋紝椤烘椂閽堝鍔狅級
            currentHeading = event.alpha;
            console.log(`[鏂瑰悜] 璁惧鏂瑰悜鏇存柊: ${currentHeading.toFixed(1)}掳`);

            // 鏇存柊鏍囪鏃嬭浆
            updateMarkerRotation(currentHeading);
        }
    };

    // 浼樺厛浣跨敤deviceorientationabsolute锛堢粷瀵规柟鍚戯紝鐩稿浜庡湴鐞冨寳鏋侊級
    if ('ondeviceorientationabsolute' in window) {
        window.addEventListener('deviceorientationabsolute', deviceOrientationHandler, true);
        console.log('[鏂瑰悜] 宸插惎鍔ㄧ粷瀵规柟鍚戠洃鍚?);
    } else {
        window.addEventListener('deviceorientation', deviceOrientationHandler, true);
        console.log('[鏂瑰悜] 宸插惎鍔ㄧ浉瀵规柟鍚戠洃鍚?);
    }
}

// 鍋滄璁惧鏂瑰悜鐩戝惉
function stopDeviceOrientationTracking() {
    if (deviceOrientationHandler) {
        window.removeEventListener('deviceorientationabsolute', deviceOrientationHandler, true);
        window.removeEventListener('deviceorientation', deviceOrientationHandler, true);
        deviceOrientationHandler = null;
        console.log('[鏂瑰悜] 宸插仠姝㈡柟鍚戠洃鍚?);
    }
}

// 浠嶨PS杩愬姩杞ㄨ抗璁＄畻鏂瑰悜
function calculateHeadingFromGPS(currentPos, lastPos) {
    if (!lastPos || !currentPos) return null;

    const lat1 = lastPos.lat * Math.PI / 180;
    const lat2 = currentPos.lat * Math.PI / 180;
    const dLng = (currentPos.lng - lastPos.lng) * Math.PI / 180;

    // 浣跨敤鍙嶆鍒囧嚱鏁拌绠楁柟浣嶈
    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) -
              Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

    let bearing = Math.atan2(y, x) * 180 / Math.PI;

    // 杞崲涓?-360搴?    bearing = (bearing + 360) % 360;

    return bearing;
}

// 鏇存柊鏍囪鏃嬭浆瑙掑害
function updateMarkerRotation(angle) {
    if (ridingMapMarker && angle !== null && angle !== undefined) {
        // 楂樺痉鍦板浘鐨刟ngle灞炴€э細0搴﹀悜鍙筹紝閫嗘椂閽堜负姝?        // 鎴戜滑闇€瑕佽浆鎹細0搴﹀悜涓婏紙鍖楋級锛岄『鏃堕拡涓烘
        // 杞崲鍏紡锛欰MapAngle = 90 - heading
        const amapAngle = 90 - angle;
        ridingMapMarker.setAngle(amapAngle);
    }
}

// 鏇存柊楠戣灞忓箷鍦板浘浣嶇疆
function updateRidingScreenMapPosition(position) {
    if (!ridingMapInstance) return;

    const lngLat = [position.lng, position.lat];

    // 璁＄畻GPS杩愬姩鏂瑰悜锛堜綔涓哄鐢級
    if (lastGPSPosition && !deviceOrientationHandler) {
        // 濡傛灉娌℃湁璁惧鏂瑰悜浼犳劅鍣紝浣跨敤GPS璁＄畻鏂瑰悜
        const gpsHeading = calculateHeadingFromGPS(position, lastGPSPosition);
        if (gpsHeading !== null) {
            currentHeading = gpsHeading;
            console.log(`[鏂瑰悜] GPS璁＄畻鏂瑰悜: ${currentHeading.toFixed(1)}掳`);
        }
    }

    // 鏇存柊涓婁竴涓狦PS浣嶇疆
    lastGPSPosition = { lat: position.lat, lng: position.lng };

    // 鍒涘缓鎴栨洿鏂版爣璁?    if (!ridingMapMarker) {
        ridingMapMarker = new AMap.Marker({
            position: lngLat,
            icon: new AMap.Icon({
                size: new AMap.Size(40, 40),
                image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxOCIgZmlsbD0iI0ZGNEQwMCIgb3BhY2l0eT0iMC4zIi8+CiAgPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNGRjREMDAiLz4KICA8cGF0aCBkPSJNMjAgMTBMMjQgMTZIMTZMMjAgMTBaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4=',
                imageSize: new AMap.Size(40, 40)
            }),
            offset: new AMap.Pixel(-20, -20),
            angle: 0, // 鍒濆瑙掑害
            map: ridingMapInstance
        });
        console.log('[鍦板浘] 鏍囪宸插垱寤?);
    } else {
        ridingMapMarker.setPosition(lngLat);
    }

    // 鏇存柊鏍囪鏃嬭浆锛堟棤璁轰娇鐢ㄥ摢绉嶆柟鍚戞簮锛?    updateMarkerRotation(currentHeading);

    // 娣诲姞杞ㄨ抗鐐?    ridingRoutePoints.push(lngLat);

    // 鍒涘缓鎴栨洿鏂拌建杩圭嚎
    if (ridingRoutePoints.length >= 2) {
        if (!ridingMapPolyline) {
            ridingMapPolyline = new AMap.Polyline({
                path: ridingRoutePoints,
                strokeColor: '#FF4D00',
                strokeWeight: 6,
                strokeOpacity: 0.9,
                lineJoin: 'round',
                lineCap: 'round',
                map: ridingMapInstance
            });
        } else {
            ridingMapPolyline.setPath(ridingRoutePoints);
        }
    }

    // 鍦板浘璺熼殢褰撳墠浣嶇疆
    ridingMapInstance.setCenter(lngLat);
}

// 娓呴櫎楠戣灞忓箷鍦板浘杞ㄨ抗
function clearRidingScreenMapRoute() {
    ridingRoutePoints = [];
    if (ridingMapPolyline) {
        ridingMapInstance.remove(ridingMapPolyline);
        ridingMapPolyline = null;
    }
    if (ridingMapMarker) {
        ridingMapInstance.remove(ridingMapMarker);
        ridingMapMarker = null;
    }
}

// 闅愯棌楠戣涓〉闈?function hideRidingScreen() {
    const ridingScreen = document.getElementById('ridingScreen');
    const mainContent = document.getElementById('mainContent');
    const bottomNav = document.getElementById('bottomNav');

    if (ridingScreen) {
        ridingScreen.classList.add('hidden');
        mainContent.classList.remove('hidden');
        bottomNav.classList.remove('hidden');

        // 鍋滄鏇存柊楠戣涓〉闈㈡暟鎹?        stopRidingScreenUpdate();

        // 鍋滄璁惧鏂瑰悜鐩戝惉
        stopDeviceOrientationTracking();

        // 閲嶇疆鏂瑰悜杩借釜鍙橀噺
        currentHeading = 0;
        lastGPSPosition = null;
    }
}

// 鏇存柊楠戣涓〉闈㈡暟鎹?let ridingScreenUpdateInterval = null;

function startRidingScreenUpdate() {
    updateRidingScreenData();
    ridingScreenUpdateInterval = setInterval(updateRidingScreenData, 1000);
}

function stopRidingScreenUpdate() {
    if (ridingScreenUpdateInterval) {
        clearInterval(ridingScreenUpdateInterval);
        ridingScreenUpdateInterval = null;
    }
}

function updateRidingScreenData() {
    // 鏇存柊閫熷害
    const ridingSpeed = document.getElementById('ridingSpeed');
    if (ridingSpeed) {
        ridingSpeed.textContent = AppState.currentSpeed.toFixed(1);
    }

    // 鏇存柊骞冲潎閫熷害
    const ridingAvgSpeed = document.getElementById('ridingAvgSpeed');
    if (ridingAvgSpeed) {
        ridingAvgSpeed.textContent = AppState.avgSpeed.toFixed(1);
    }

    // 鏇存柊璺濈
    const ridingDistance = document.getElementById('ridingDistance');
    if (ridingDistance) {
        ridingDistance.textContent = AppState.distance.toFixed(2);
    }

    // 鏇存柊鏃堕暱
    const ridingDuration = document.getElementById('ridingDuration');
    if (ridingDuration) {
        ridingDuration.textContent = formatTime(getTotalTime());
    }
}

// 鍒濆鍖栭獞琛屼腑椤甸潰浜嬩欢鐩戝惉
function initRidingScreen() {
    const ridingBackBtn = document.getElementById('ridingBackBtn');
    const ridingPauseBtn = document.getElementById('ridingPauseBtn');
    const ridingLockBtn = document.getElementById('ridingLockBtn');
    const ridingCameraBtn = document.getElementById('ridingCameraBtn');
    const ridingContinueBtn = document.getElementById('ridingContinueBtn');
    const ridingStopBtn = document.getElementById('ridingStopBtn');

    if (ridingBackBtn) {
        ridingBackBtn.addEventListener('click', () => {
            const t = i18n[AppState.settings.preferences.language] || i18n.zh;
            if (confirm(t.alert_backWhileRiding)) {
                hideRidingScreen();
            }
        });
    }

    if (ridingPauseBtn) {
        ridingPauseBtn.addEventListener('click', () => {
            pauseRiding();
            // 鏄剧ず缁х画鍜岀粨鏉熸寜閽紝闅愯棌鏆傚仠鎸夐挳
            showPauseButtons();
        });
    }

    if (ridingContinueBtn) {
        ridingContinueBtn.addEventListener('click', () => {
            continueRiding();
            hidePauseButtons();
        });
    }

    if (ridingStopBtn) {
        // 闀挎寜缁撴潫鍔熻兘
        initLongPressStop(ridingStopBtn);
    }

    if (ridingLockBtn) {
        ridingLockBtn.addEventListener('click', () => {
            const t = i18n[AppState.settings.preferences.language] || i18n.zh;
            alert(t.alert_lockDev);
        });
    }

    if (ridingCameraBtn) {
        ridingCameraBtn.addEventListener('click', () => {
            const t = i18n[AppState.settings.preferences.language] || i18n.zh;
            alert(t.alert_cameraDev);
        });
    }
}

// 鏄剧ず鏆傚仠鐘舵€佹寜閽紙缁х画鍜岀粨鏉燂級
function showPauseButtons() {
    const pauseBtn = document.getElementById('ridingPauseBtn');
    const continueBtn = document.getElementById('ridingContinueBtn');
    const stopBtn = document.getElementById('ridingStopBtn');

    if (pauseBtn) pauseBtn.classList.add('hidden');
    if (continueBtn) continueBtn.classList.remove('hidden');
    if (stopBtn) stopBtn.classList.remove('hidden');
}

// 闅愯棌鏆傚仠鐘舵€佹寜閽紙鏄剧ず鏆傚仠鎸夐挳锛?function hidePauseButtons() {
    const pauseBtn = document.getElementById('ridingPauseBtn');
    const continueBtn = document.getElementById('ridingContinueBtn');
    const stopBtn = document.getElementById('ridingStopBtn');

    if (pauseBtn) pauseBtn.classList.remove('hidden');
    if (continueBtn) continueBtn.classList.add('hidden');
    if (stopBtn) stopBtn.classList.add('hidden');
}

// 缁х画楠戣
function continueRiding() {
    if (AppState.isPaused) {
        AppState.isPaused = false;
        AppState.pausedTime += Date.now() - AppState.pauseTime;
        startUpdating();
        console.log('缁х画楠戣');
    }
}

// 鍒濆鍖栭暱鎸夌粨鏉熸寜閽?function initLongPressStop(button) {
    let pressTimer = null;
    let pressStartTime = 0;
    const pressDuration = 2000; // 闀挎寜2绉?    const progressCircle = button.querySelector('.progress-fill');
    const circumference = 226.195; // 鍦嗗懆闀?= 2 * 蟺 * 36

    const startPress = () => {
        // 娣诲姞鎸変笅鐘舵€佺被锛屾樉绀鸿繘搴︽潯
        button.classList.add('pressing');

        pressStartTime = Date.now();
        pressTimer = setInterval(() => {
            const elapsed = Date.now() - pressStartTime;
            const progress = Math.min(elapsed / pressDuration, 1);
            const offset = circumference * (1 - progress);

            if (progressCircle) {
                progressCircle.style.strokeDashoffset = offset;
            }

            if (progress >= 1) {
                endPress(true);
            }
        }, 16); // 绾?0fps
    };

    const endPress = (completed = false) => {
        // 绉婚櫎鎸変笅鐘舵€佺被锛岄殣钘忚繘搴︽潯
        button.classList.remove('pressing');

        if (pressTimer) {
            clearInterval(pressTimer);
            pressTimer = null;
        }

        // 閲嶇疆杩涘害鏉?        if (progressCircle) {
            progressCircle.style.strokeDashoffset = circumference;
        }

        if (completed) {
            // 瀹屾垚闀挎寜锛岀粨鏉熼獞琛?            hidePauseButtons();
            stopRiding();
            hideRidingScreen();
        }
    };

    // 榧犳爣/瑙︽懜浜嬩欢
    button.addEventListener('mousedown', startPress);
    button.addEventListener('mouseup', () => endPress(false));
    button.addEventListener('mouseleave', () => endPress(false));

    button.addEventListener('touchstart', (e) => {
        e.preventDefault();
        startPress();
    });
    button.addEventListener('touchend', (e) => {
        e.preventDefault();
        endPress(false);
    });
    button.addEventListener('touchcancel', (e) => {
        e.preventDefault();
        endPress(false);
    });
}

// 閫€鍑虹櫥褰?async function handleLogout() {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    if (confirm(t.alert_logoutConfirm)) {
        try {
            // Firebase閫€鍑虹櫥褰?            await window.firebaseAuthManager.logout();

            AppState.isLoggedIn = false;
            AppState.user = null;
            localStorage.removeItem('besvUser');
            localStorage.removeItem('besvRememberMe');

            // 闅愯棌涓诲簲鐢?            document.getElementById('mainContent').classList.add('hidden');
            document.getElementById('bottomNav').classList.add('hidden');

            // 鏄剧ず鐧诲綍鐣岄潰
            document.getElementById('loginScreen').classList.remove('hidden');

            // 閲嶇疆琛ㄥ崟
            document.getElementById('loginForm').reset();

            console.log('鉁?宸查€€鍑虹櫥褰?);
        } catch (error) {
            console.error('鉂?閫€鍑虹櫥褰曞け璐?', error);
            alert('閫€鍑虹櫥褰曞け璐ワ紝璇风◢鍚庨噸璇?);
        }
    }
}

// ========== 绀惧尯鍔熻兘 ==========

// 妯℃嫙绀惧尯鏁版嵁
const MOCK_POSTS = [
    {
        id: 1,
        username: '楠戣杈句汉',
        avatar: '馃毚',
        time: '2灏忔椂鍓?,
        content: '浠婂ぉ楠戣浜?0鍏噷锛屽ぉ姘旇秴绾уソ锛佹部閫旈鏅編涓嶈儨鏀讹紝BESV鐢靛姩杞︾殑缁埅鑳藉姏澶浜嗭紒',
        likes: 23,
        comments: 5,
        liked: false
    },
    {
        id: 2,
        username: '鐢靛姩楠戝＋',
        avatar: '鈿?,
        time: '5灏忔椂鍓?,
        content: '鏈夋病鏈変汉鏄庡ぉ鎯充竴璧峰幓瑗挎箹楠戣锛熸垜鍑嗗鏃╀笂7鐐瑰嚭鍙戯紝棰勮楠戣30鍏噷宸﹀彸銆?,
        likes: 15,
        comments: 8,
        liked: false
    },
    {
        id: 3,
        username: '閫熷害涔嬫槦',
        avatar: '馃専',
        time: '鏄ㄥぉ',
        content: '鍒氬垰瑙ｉ攣浜?鐧鹃噷鎸戞垬"鎴愬氨锛佽繖涓湀宸茬粡楠戣浜?20鍏噷锛岀户缁姞娌癸紒',
        likes: 42,
        comments: 12,
        liked: false
    }
];

// 妯℃嫙璇勮鏁版嵁
const MOCK_COMMENTS = {
    1: [
        { id: 1, username: '灞卞湴椋炰緺', avatar: '馃彅锔?, time: '1灏忔椂鍓?, content: '澶帀瀹充簡锛佹垜涔熸兂鎸戞垬50鍏噷锛? },
        { id: 2, username: '鐢靛姩鏂版墜', avatar: '馃敯', time: '1灏忔椂鍓?, content: '璇烽棶鐢ㄧ殑鏄摢娆捐溅鍨嬶紵缁埅鐪熺殑杩欎箞濂藉悧锛? },
        { id: 3, username: '鐜繚楠戝＋', avatar: '馃尡', time: '30鍒嗛挓鍓?, content: '楠戣涓嶄粎鍋ュ悍杩樼幆淇濓紝鏀寔锛? },
        { id: 4, username: '楠戣杈句汉', avatar: '馃毚', time: '20鍒嗛挓鍓?, content: '鎴戠敤鐨勬槸LX1锛岀画鑸?20鍏噷锛屼粖澶╄繕鍓?0%鐢甸噺銆? },
        { id: 5, username: '鍩庡競鎺㈢储鑰?, avatar: '馃椇锔?, time: '10鍒嗛挓鍓?, content: '涓嬫涓€璧风粍闃熼獞琛屽惂锛? }
    ],
    2: [
        { id: 1, username: '鏃╄捣楦?, avatar: '馃惁', time: '4灏忔椂鍓?, content: '鎴戝彲浠ワ紒姝ｅソ鏄庡ぉ浼戞伅' },
        { id: 2, username: '瑗挎箹甯稿', avatar: '馃彏锔?, time: '3灏忔椂鍓?, content: '瑗挎箹鏃╀笂7鐐逛汉杩樹笉澶氾紝鏅壊瓒呯編' },
        { id: 3, username: '鍛ㄦ湯楠戝＋', avatar: '鈿?, time: '2灏忔椂鍓?, content: '绠楁垜涓€涓紒' },
        { id: 4, username: '楠戣灏忕櫧', avatar: '馃啎', time: '1灏忔椂鍓?, content: '鏂版墜鍙互鍙傚姞鍚楋紵' },
        { id: 5, username: '鐢靛姩楠戝＋', avatar: '鈿?, time: '1灏忔椂鍓?, content: '褰撶劧鍙互锛佸ぇ瀹朵竴璧烽獞锛岃矾绾垮緢骞崇紦' },
        { id: 6, username: '鎽勫奖鐖卞ソ鑰?, avatar: '馃摲', time: '30鍒嗛挓鍓?, content: '鎴戝甫鐩告満锛屽府澶у鎷嶇収锛? },
        { id: 7, username: '浣撹兘鏁欑粌', avatar: '馃挭', time: '20鍒嗛挓鍓?, content: '璁板緱鍋氬ソ鐑韩杩愬姩鍝? },
        { id: 8, username: '瑁呭鍏?, avatar: '馃帓', time: '10鍒嗛挓鍓?, content: '寤鸿甯︿笂姘村拰闃叉檼闇? }
    ],
    3: [
        { id: 1, username: '鎴愬氨鐚庝汉', avatar: '馃弳', time: '鏄ㄥぉ', content: '鎭枩锛佹垜涔熷湪鍐茶繖涓垚灏? },
        { id: 2, username: '鏁版嵁鐙傞瓟', avatar: '馃搳', time: '鏄ㄥぉ', content: '120鍏噷鏄釜濂芥垚缁╋紒' },
        { id: 3, username: '绔為€熺帺瀹?, avatar: '馃弫', time: '鏄ㄥぉ', content: '鍔犳补锛佷笅涓洰鏍囨槸鍗冮噷涔嬭锛? },
        { id: 4, username: '鍋ヨ韩杈句汉', avatar: '馃挭', time: '鏄ㄥぉ', content: '鍧氭寔灏辨槸鑳滃埄' },
        { id: 5, username: '閲岀▼鐜?, avatar: '馃憫', time: '鏄ㄥぉ', content: '娆㈣繋鍔犲叆鐧鹃噷淇变箰閮紒' },
        { id: 6, username: '閫熷害涔嬫槦', avatar: '馃専', time: '鏄ㄥぉ', content: '璋㈣阿澶у鐨勯紦鍔憋紒缁х画鍔犳补馃挭' },
        { id: 7, username: '鏂版槦楠戞墜', avatar: '猸?, time: '20灏忔椂鍓?, content: '鍚戜綘瀛︿範锛? },
        { id: 8, username: '鑰佸徃鏈?, avatar: '馃殫', time: '18灏忔椂鍓?, content: '淇濇寔杩欎釜鑺傚锛屾湀搴曡兘鍒?00鍏噷' },
        { id: 9, username: '楠戣鏁欑粌', avatar: '馃帗', time: '15灏忔椂鍓?, content: '寤鸿閫傚綋浼戞伅锛屼笉瑕佽繃搴︾柌鍔? },
        { id: 10, username: '瑁呭娴嬭瘎', avatar: '馃敡', time: '12灏忔椂鍓?, content: '浣犵敤鐨勪粈涔堣溅锛熷垎浜竴涓嬩綋楠屽憲' },
        { id: 11, username: '璺嚎瑙勫垝甯?, avatar: '馃椇锔?, time: '10灏忔椂鍓?, content: '鏈夋病鏈夋帹鑽愮殑楠戣璺嚎锛? },
        { id: 12, username: '澶滈獞鐖卞ソ鑰?, avatar: '馃寵', time: '8灏忔椂鍓?, content: '澶滈獞涔熷緢鏈夋剰鎬濓紝瑕佷笉瑕佽瘯璇曪紵' }
    ]
};

const MOCK_ROUTES = [
    {
        id: 1,
        username: '璺嚎涓撳',
        avatar: '馃椇锔?,
        name: '鐜タ婀栫粡鍏歌矾绾?,
        distance: 15.2,
        difficulty: 'easy',
        description: '閫傚悎鏂版墜鐨勭粡鍏歌矾绾匡紝娌挎箹楠戣锛岄鏅紭缇庯紝璺喌鑹ソ銆?,
        likes: 156
    },
    {
        id: 2,
        username: '灞卞湴鐖卞ソ鑰?,
        avatar: '鉀帮笍',
        name: '鐏甸殣瀵虹櫥灞辫矾绾?,
        distance: 28.5,
        difficulty: 'hard',
        description: '鎸戞垬鎬ц矾绾匡紝鍖呭惈灞卞湴鐖潯锛岄€傚悎鏈夌粡楠岀殑楠戞墜銆傜粓鐐规湁缇庝附鐨勭伒闅愬銆?,
        likes: 89
    },
    {
        id: 3,
        username: '鍩庡競鎺㈢储鑰?,
        avatar: '馃彊锔?,
        name: '鏉窞鍩庡競澶滈獞',
        distance: 22.0,
        difficulty: 'medium',
        description: '澶滄櫄鍩庡競楠戣璺嚎锛岄€斿緞閽辨睙鏂板煄銆佸競姘戜腑蹇冪瓑鍦版爣寤虹瓚銆?,
        likes: 124
    }
];

const MOCK_TEAMS = [
    {
        id: 1,
        username: '鍛ㄦ湯楠戣鍥?,
        avatar: '馃懃',
        date: '鏈懆鍏?08:00',
        location: '瑗挎箹鏂囧寲骞垮満',
        size: 8,
        current: 5,
        description: '鍛ㄦ湯浼戦棽楠戣锛岃矾绾胯交鏉撅紝閫傚悎鎵€鏈夋按骞崇殑楠戝弸銆傛杩庢柊浜哄姞鍏ワ紒'
    },
    {
        id: 2,
        username: '鏃╅笩楠戣闃?,
        avatar: '馃寘',
        date: '姣忓懆涓変簲 06:30',
        location: '閽卞姹熻竟',
        size: 10,
        current: 8,
        description: '鏅ㄩ獞闃熶紞闀挎湡鎷涘嫙锛佷韩鍙楁竻鏅ㄧ殑鏂伴矞绌烘皵锛屼竴璧疯繋鎺ユ棩鍑恒€?
    }
];

// 鍔犺浇绀惧尯鍐呭
function loadCommunityContent() {
    // 鍔犺浇鍔ㄦ€?    renderPosts();
    // 鍔犺浇璺嚎
    renderRoutes();
    // 鍔犺浇闃熷弸鎷涘嫙
    renderTeams();
}

// 娓叉煋甯栧瓙鍒楄〃
function renderPosts() {
    const postsList = document.getElementById('postsList');
    if (!postsList) return;

    postsList.innerHTML = '';

    const posts = AppState.communityPosts.length > 0 ? AppState.communityPosts : MOCK_POSTS;

    posts.forEach(post => {
        const postCard = document.createElement('div');
        postCard.className = 'post-card';
        postCard.innerHTML = `
            <div class="post-header">
                <div class="post-avatar" data-user="${post.username}">${post.avatar}</div>
                <div class="post-user-info">
                    <div class="post-username">${post.username}</div>
                    <div class="post-time">${post.time}</div>
                </div>
            </div>
            <div class="post-content">${post.content}</div>
            <div class="post-footer">
                <div class="post-action">
                    <span class="post-action-icon">馃憤</span>
                    <span>${post.likes}</span>
                </div>
                <div class="post-action">
                    <span class="post-action-icon">馃挰</span>
                    <span>${post.comments}</span>
                </div>
                <div class="post-action">
                    <span class="post-action-icon">鈫楋笍</span>
                    <span>鍒嗕韩</span>
                </div>
            </div>
        `;

        // 鐐瑰嚮甯栧瓙鍗＄墖鎵撳紑璇︽儏锛堥櫎浜嗗ご鍍忥級
        postCard.addEventListener('click', (e) => {
            // 濡傛灉鐐瑰嚮鐨勬槸澶村儚锛屼笉鎵撳紑璇︽儏椤?            if (e.target.classList.contains('post-avatar') || e.target.closest('.post-avatar')) {
                return;
            }
            openPostDetail(post.id);
        });

        // 鐐瑰嚮澶村儚鎵撳紑绉佽亰
        const avatar = postCard.querySelector('.post-avatar');
        avatar.addEventListener('click', (e) => {
            e.stopPropagation(); // 闃绘浜嬩欢鍐掓场
            openChat(post.username, post.avatar);
        });

        postsList.appendChild(postCard);
    });
}

// 娓叉煋璺嚎鍒楄〃
function renderRoutes() {
    const routesList = document.getElementById('routesList');
    if (!routesList) return;

    routesList.innerHTML = '';

    const routes = AppState.communityRoutes.length > 0 ? AppState.communityRoutes : MOCK_ROUTES;

    routes.forEach(route => {
        const routeCard = document.createElement('div');
        routeCard.className = 'route-card';

        let difficultyClass = 'easy';
        let difficultyText = '绠€鍗?;
        if (route.difficulty === 'medium') {
            difficultyClass = 'medium';
            difficultyText = '涓瓑';
        } else if (route.difficulty === 'hard') {
            difficultyClass = 'hard';
            difficultyText = '鍥伴毦';
        }

        routeCard.innerHTML = `
            <div class="route-header">
                <div>
                    <div class="route-title">${route.name}</div>
                    <div class="post-header" style="margin-bottom: 0;">
                        <div class="post-avatar" data-user="${route.username}" style="width: 32px; height: 32px; font-size: 16px;">${route.avatar}</div>
                        <div class="post-username" style="font-size: 14px;">${route.username}</div>
                    </div>
                </div>
                <div class="route-difficulty ${difficultyClass}">${difficultyText}</div>
            </div>
            <div class="route-stats">
                <div class="route-stat-item">
                    <span class="route-stat-icon">馃搷</span>
                    <span>${route.distance} km</span>
                </div>
                <div class="route-stat-item">
                    <span class="route-stat-icon">馃憤</span>
                    <span>${route.likes}</span>
                </div>
            </div>
            <div class="post-content" style="margin-bottom: 0;">${route.description}</div>
        `;

        // 鐐瑰嚮澶村儚鎵撳紑绉佽亰
        const avatar = routeCard.querySelector('.post-avatar');
        avatar.addEventListener('click', () => openChat(route.username, route.avatar));

        routesList.appendChild(routeCard);
    });
}

// 娓叉煋闃熷弸鎷涘嫙鍒楄〃
function renderTeams() {
    const teamsList = document.getElementById('teamsList');
    if (!teamsList) return;

    teamsList.innerHTML = '';

    const teams = AppState.communityTeams.length > 0 ? AppState.communityTeams : MOCK_TEAMS;

    teams.forEach(team => {
        const teamCard = document.createElement('div');
        teamCard.className = 'team-card';
        teamCard.innerHTML = `
            <div class="team-header">
                <div class="post-avatar" data-user="${team.username}" style="width: 48px; height: 48px; font-size: 24px;">${team.avatar}</div>
                <div class="post-user-info">
                    <div class="post-username">${team.username}</div>
                    <div class="team-badge">鎷涘嫙涓?${team.current}/${team.size}</div>
                </div>
            </div>
            <div class="team-info">
                <div class="team-info-item">
                    <span class="team-info-icon">馃搮</span>
                    <span>${team.date}</span>
                </div>
                <div class="team-info-item">
                    <span class="team-info-icon">馃搷</span>
                    <span>${team.location}</span>
                </div>
            </div>
            <div class="post-content">${team.description}</div>
            <button class="btn-join" data-team="${team.id}">鍔犲叆闃熶紞</button>
        `;

        // 鐐瑰嚮澶村儚鎵撳紑绉佽亰
        const avatar = teamCard.querySelector('.post-avatar');
        avatar.addEventListener('click', () => openChat(team.username, team.avatar));

        // 鐐瑰嚮鍔犲叆鎸夐挳
        const joinBtn = teamCard.querySelector('.btn-join');
        joinBtn.addEventListener('click', () => {
            const t = i18n[AppState.settings.preferences.language] || i18n.zh;
            alert(t.alert_joinTeam.replace('{team}', team.username));
            openChat(team.username, team.avatar);
        });

        teamsList.appendChild(teamCard);
    });
}

// 绀惧尯鏍囩鍒囨崲
function initCommunityTabs() {
    const tabs = document.querySelectorAll('.community-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // 绉婚櫎鎵€鏈夋縺娲荤姸鎬?            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // 闅愯棌鎵€鏈夊唴瀹?            document.querySelectorAll('.community-tab-content').forEach(c => c.classList.add('hidden'));

            // 鏄剧ず瀵瑰簲鍐呭
            const tabType = tab.dataset.tab;
            document.getElementById(tabType + 'Tab').classList.remove('hidden');
        });
    });
}

// 鍙戝竷鎸夐挳鍜屾ā鎬佹
function initPostModal() {
    const fabBtn = document.getElementById('fabBtn');
    const postModal = document.getElementById('postModal');
    const closeBtn = document.getElementById('closePostModal');
    const postForm = document.getElementById('postForm');
    const postTypeBtns = document.querySelectorAll('.post-type-btn');

    let currentPostType = 'post';

    // 鎵撳紑鍙戝竷妯℃€佹
    if (fabBtn) {
        fabBtn.addEventListener('click', () => {
            postModal.classList.remove('hidden');
        });
    }

    // 鍏抽棴妯℃€佹
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            postModal.classList.add('hidden');
            postForm.reset();
        });
    }

    // 鐐瑰嚮鑳屾櫙鍏抽棴
    postModal.addEventListener('click', (e) => {
        if (e.target === postModal) {
            postModal.classList.add('hidden');
            postForm.reset();
        }
    });

    // 鍙戝竷绫诲瀷鍒囨崲
    postTypeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            postTypeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentPostType = btn.dataset.type;

            // 鏄剧ず/闅愯棌瀵瑰簲瀛楁
            document.getElementById('routeFields').classList.add('hidden');
            document.getElementById('teamFields').classList.add('hidden');

            if (currentPostType === 'route') {
                document.getElementById('routeFields').classList.remove('hidden');
                document.getElementById('postContent').placeholder = '鎻忚堪杩欐潯璺嚎鐨勭壒鐐?..';
            } else if (currentPostType === 'team') {
                document.getElementById('teamFields').classList.remove('hidden');
                document.getElementById('postContent').placeholder = '鎻忚堪娲诲姩璇︽儏...';
            } else {
                document.getElementById('postContent').placeholder = '鍒嗕韩浣犵殑楠戣鏁呬簨...';
            }
        });
    });

    // 鎻愪氦鍙戝竷
    postForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const content = document.getElementById('postContent').value;

        if (currentPostType === 'post') {
            // 鍙戝竷鏅€氬笘瀛?            const newPost = {
                id: Date.now(),
                username: AppState.user?.name || '楠戣鐖卞ソ鑰?,
                avatar: '馃毚',
                time: '鍒氬垰',
                content: content,
                likes: 0,
                comments: 0
            };
            AppState.communityPosts.unshift(newPost);
            renderPosts();
        } else if (currentPostType === 'route') {
            // 鍒嗕韩璺嚎
            const newRoute = {
                id: Date.now(),
                username: AppState.user?.name || '楠戣鐖卞ソ鑰?,
                avatar: '馃椇锔?,
                name: document.getElementById('routeName').value,
                distance: parseFloat(document.getElementById('routeDistance').value),
                difficulty: document.getElementById('routeDifficulty').value === '鍥伴毦' ? 'hard' :
                           document.getElementById('routeDifficulty').value === '涓瓑' ? 'medium' : 'easy',
                description: content,
                likes: 0
            };
            AppState.communityRoutes.unshift(newRoute);
            renderRoutes();

            // 鍒囨崲鍒拌矾绾挎爣绛?            document.querySelector('.community-tab[data-tab="routes"]').click();
        } else if (currentPostType === 'team') {
            // 鎷涘嫙闃熷弸
            const newTeam = {
                id: Date.now(),
                username: AppState.user?.name || '楠戣鐖卞ソ鑰?,
                avatar: '馃懃',
                date: document.getElementById('teamDate').value,
                location: document.getElementById('teamLocation').value,
                size: parseInt(document.getElementById('teamSize').value),
                current: 1,
                description: content
            };
            AppState.communityTeams.unshift(newTeam);
            renderTeams();

            // 鍒囨崲鍒版壘闃熷弸鏍囩
            document.querySelector('.community-tab[data-tab="teams"]').click();
        }

        const t = i18n[AppState.settings.preferences.language] || i18n.zh;
        alert(t.alert_publishSuccess);
        postModal.classList.add('hidden');
        postForm.reset();
    });
}

// 鎵撳紑绉佽亰绐楀彛
function openChat(username, avatar) {
    const chatModal = document.getElementById('chatModal');
    const chatUserName = document.getElementById('chatUserName');
    const chatUserAvatar = document.getElementById('chatUserAvatar');
    const chatMessages = document.getElementById('chatMessages');

    AppState.currentChatUser = { username, avatar };
    chatUserName.textContent = username;
    chatUserAvatar.textContent = avatar;

    // 鍔犺浇鑱婂ぉ璁板綍锛堟ā鎷燂級
    chatMessages.innerHTML = `
        <div class="chat-message">
            <div class="chat-message-avatar">${avatar}</div>
            <div class="chat-message-content">浣犲ソ锛佸緢楂樺叴璁よ瘑浣犮€?/div>
        </div>
        <div class="chat-message sent">
            <div class="chat-message-avatar">馃毚</div>
            <div class="chat-message-content">浣犲ソ锛佹垜鐪嬪埌浣犲彂鐨勫笘瀛愪簡锛屽緢鏈夋剰鎬濄€?/div>
        </div>
    `;

    chatModal.classList.remove('hidden');
}

// ========== 甯栧瓙璇︽儏鍔熻兘 ==========

let currentPost = null;

// 鎵撳紑甯栧瓙璇︽儏
function openPostDetail(postId) {
    const posts = AppState.communityPosts.length > 0 ? AppState.communityPosts : MOCK_POSTS;
    const post = posts.find(p => p.id === postId);

    if (!post) return;

    currentPost = post;

    // 濉厖甯栧瓙淇℃伅
    document.getElementById('postDetailAvatar').textContent = post.avatar;
    document.getElementById('postDetailUsername').textContent = post.username;
    document.getElementById('postDetailTime').textContent = post.time;
    document.getElementById('postDetailText').textContent = post.content;
    document.getElementById('postDetailLikes').textContent = post.likes;
    document.getElementById('postDetailCommentCount').textContent = post.comments;

    // 鏇存柊鐐硅禐鎸夐挳鐘舵€?    const likeBtn = document.getElementById('postDetailLikeBtn');
    if (post.liked) {
        likeBtn.classList.add('liked');
    } else {
        likeBtn.classList.remove('liked');
    }

    // 娓叉煋璇勮
    renderPostComments(postId);

    // 鏄剧ず妯℃€佺獥鍙?    document.getElementById('postDetailModal').classList.remove('hidden');
}

// 鍏抽棴甯栧瓙璇︽儏
function closePostDetail() {
    document.getElementById('postDetailModal').classList.add('hidden');
    currentPost = null;
}

// 娓叉煋璇勮鍒楄〃
function renderPostComments(postId) {
    const commentsList = document.getElementById('commentsList');
    const commentsCountText = document.getElementById('commentsCountText');

    if (!commentsList) return;

    const comments = MOCK_COMMENTS[postId] || [];
    commentsCountText.textContent = `${comments.length}鏉;

    if (comments.length === 0) {
        commentsList.innerHTML = '<div class="no-comments">鏆傛棤璇勮锛屽揩鏉ユ姠娌欏彂鍚</div>';
        return;
    }

    commentsList.innerHTML = comments.map(comment => `
        <div class="comment-item">
            <div class="comment-avatar">${comment.avatar}</div>
            <div class="comment-content">
                <div class="comment-header">
                    <span class="comment-username">${comment.username}</span>
                    <span class="comment-time">${comment.time}</span>
                </div>
                <div class="comment-text">${comment.content}</div>
            </div>
        </div>
    `).join('');
}

// 鍒囨崲鐐硅禐鐘舵€?function togglePostLike() {
    if (!currentPost) return;

    const posts = AppState.communityPosts.length > 0 ? AppState.communityPosts : MOCK_POSTS;
    const post = posts.find(p => p.id === currentPost.id);

    if (!post) return;

    post.liked = !post.liked;
    post.likes += post.liked ? 1 : -1;

    // 鏇存柊UI
    document.getElementById('postDetailLikes').textContent = post.likes;
    const likeBtn = document.getElementById('postDetailLikeBtn');

    if (post.liked) {
        likeBtn.classList.add('liked');
    } else {
        likeBtn.classList.remove('liked');
    }

    // 鏇存柊鍒楄〃涓殑鐐硅禐鏁?    renderPosts();
}

// 鍙戦€佽瘎璁?function sendComment() {
    if (!currentPost) return;

    const commentInput = document.getElementById('commentInput');
    const content = commentInput.value.trim();
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    if (!content) {
        alert(t.alert_commentEmpty);
        return;
    }

    // 鍒涘缓鏂拌瘎璁?    const newComment = {
        id: Date.now(),
        username: AppState.user?.name || '楠戣鐖卞ソ鑰?,
        avatar: AppState.user?.avatar || '馃懁',
        time: '鍒氬垰',
        content: content
    };

    // 娣诲姞鍒拌瘎璁哄垪琛?    if (!MOCK_COMMENTS[currentPost.id]) {
        MOCK_COMMENTS[currentPost.id] = [];
    }
    MOCK_COMMENTS[currentPost.id].unshift(newComment);

    // 鏇存柊甯栧瓙璇勮鏁?    const posts = AppState.communityPosts.length > 0 ? AppState.communityPosts : MOCK_POSTS;
    const post = posts.find(p => p.id === currentPost.id);
    if (post) {
        post.comments++;
        document.getElementById('postDetailCommentCount').textContent = post.comments;
    }

    // 閲嶆柊娓叉煋璇勮鍒楄〃
    renderPostComments(currentPost.id);

    // 娓呯┖杈撳叆妗?    commentInput.value = '';

    // 鏇存柊甯栧瓙鍒楄〃
    renderPosts();
}

// 鍒濆鍖栧笘瀛愯鎯呭姛鑳?function initPostDetail() {
    // 鍏抽棴鎸夐挳
    const closeBtn = document.getElementById('closePostDetailModal');
    if (closeBtn) {
        closeBtn.addEventListener('click', closePostDetail);
    }

    // 鐐硅禐鎸夐挳
    const likeBtn = document.getElementById('postDetailLikeBtn');
    if (likeBtn) {
        likeBtn.addEventListener('click', togglePostLike);
    }

    // 鍙戦€佽瘎璁烘寜閽?    const sendBtn = document.getElementById('sendCommentBtn');
    if (sendBtn) {
        sendBtn.addEventListener('click', sendComment);
    }

    // 璇勮杈撳叆妗嗗洖杞﹀彂閫?    const commentInput = document.getElementById('commentInput');
    if (commentInput) {
        commentInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendComment();
            }
        });
    }

    // 鐐瑰嚮鑳屾櫙鍏抽棴
    const modal = document.getElementById('postDetailModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closePostDetail();
            }
        });
    }
}

// ========== 楠戣鎬荤粨鍔熻兘 ==========

// 鏄剧ず楠戣鎬荤粨椤甸潰
function showRidingSummary(data) {
    const modal = document.getElementById('ridingSummaryModal');
    if (!modal) return;

    // 濉厖鏁版嵁
    document.getElementById('summaryDistance').textContent = data.distance.toFixed(2);
    document.getElementById('summaryDuration').textContent = formatTime(data.duration);
    document.getElementById('summaryAvgSpeed').textContent = data.avgSpeed.toFixed(1);
    document.getElementById('summaryMaxSpeed').textContent = data.maxSpeed.toFixed(1);
    document.getElementById('summaryCalories').textContent = data.calories;
    document.getElementById('summaryAssistMode').textContent = data.assistMode;

    // 妫€鏌ユ槸鍚︽湁鏂版垚灏?    const achievementsDiv = document.getElementById('summaryAchievements');
    achievementsDiv.innerHTML = '';

    // 濡傛灉鑾峰緱浜嗛獞琛屽竵锛屾樉绀烘垚灏辨彁绀?    if (data.coinsEarned > 0) {
        const achievementItem = document.createElement('div');
        achievementItem.className = 'summary-achievement-item';
        achievementItem.innerHTML = `
            <div class="achievement-badge">馃拵</div>
            <div class="achievement-text">
                <div class="achievement-name">楠戣濂栧姳</div>
                <div class="achievement-desc">鑾峰緱 ${data.coinsEarned} 楠戣甯?/div>
            </div>
        `;
        achievementsDiv.appendChild(achievementItem);
    }

    // 妫€鏌ラ噷绋嬬鎴愬氨
    if (data.distance >= 10) {
        const achievementItem = document.createElement('div');
        achievementItem.className = 'summary-achievement-item';
        achievementItem.innerHTML = `
            <div class="achievement-badge">馃弳</div>
            <div class="achievement-text">
                <div class="achievement-name">闀块€旈獞澹?/div>
                <div class="achievement-desc">鍗曟楠戣瓒呰繃10鍏噷</div>
            </div>
        `;
        achievementsDiv.appendChild(achievementItem);
    }

    // 鏄剧ず妯℃€佺獥鍙?    modal.classList.remove('hidden');
}

// 鍏抽棴楠戣鎬荤粨椤甸潰
function closeRidingSummary() {
    const modal = document.getElementById('ridingSummaryModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

// 淇濆瓨楠戣璁板綍
function saveRidingRecord() {
    // 鑾峰彇褰撳墠鏄剧ず鐨勬暟鎹?    const distance = parseFloat(document.getElementById('summaryDistance').textContent);
    const duration = document.getElementById('summaryDuration').textContent;
    const avgSpeed = parseFloat(document.getElementById('summaryAvgSpeed').textContent);
    const calories = parseInt(document.getElementById('summaryCalories').textContent);

    // 鍒涘缓楠戣璁板綍
    const record = {
        id: Date.now(),
        date: new Date().toISOString(),
        distance: distance,
        duration: duration,
        avgSpeed: avgSpeed,
        calories: calories,
        timestamp: Date.now()
    };

    // 淇濆瓨鍒板巻鍙茶褰?    if (!AppState.ridingHistory) {
        AppState.ridingHistory = [];
    }
    AppState.ridingHistory.unshift(record);

    // 淇濆瓨鍒發ocalStorage
    saveGameData();

    // 鏄剧ず鎴愬姛鎻愮ず
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    alert(t.alert_rideSaved);

    // 鍏抽棴鎬荤粨椤甸潰
    closeRidingSummary();

    // 鏇存柊鍘嗗彶璁板綍椤甸潰锛堝鏋滄湁鐨勮瘽锛?    updateHistoryDisplay();
}

// 鍒嗕韩楠戣鎴愭灉
function shareRidingResult() {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    const distance = document.getElementById('summaryDistance').textContent;
    const duration = document.getElementById('summaryDuration').textContent;
    const avgSpeed = document.getElementById('summaryAvgSpeed').textContent;

    const shareText = `馃毚 鎴戝垰瀹屾垚浜嗕竴娆＄簿褰╃殑楠戣锛?馃搷 璺濈: ${distance} km
鈴憋笍 鏃堕暱: ${duration}
鈿?骞冲潎閫熷害: ${avgSpeed} km/h

#BESV楠戣 #鐢靛姩鑷杞;

    // 灏濊瘯浣跨敤Web Share API
    if (navigator.share) {
        navigator.share({
            title: 'BESV楠戣璁板綍',
            text: shareText
        }).then(() => {
            console.log('鍒嗕韩鎴愬姛');
        }).catch((error) => {
            console.log('鍒嗕韩鍙栨秷', error);
        });
    } else {
        // 闄嶇骇鏂规锛氬鍒跺埌鍓创鏉?        if (navigator.clipboard) {
            navigator.clipboard.writeText(shareText).then(() => {
                alert(t.alert_dataCopied);
            }).catch(() => {
                alert(t.alert_shareUnavailable);
            });
        } else {
            alert(t.alert_shareUnavailable);
        }
    }
}

// 鍒濆鍖栭獞琛屾€荤粨鍔熻兘
function initRidingSummary() {
    const closeSummaryBtn = document.getElementById('closeSummaryBtn');
    const summarySaveBtn = document.getElementById('summarySaveBtn');
    const summaryShareBtn = document.getElementById('summaryShareBtn');

    if (closeSummaryBtn) {
        closeSummaryBtn.addEventListener('click', closeRidingSummary);
    }

    if (summarySaveBtn) {
        summarySaveBtn.addEventListener('click', saveRidingRecord);
    }

    if (summaryShareBtn) {
        summaryShareBtn.addEventListener('click', shareRidingResult);
    }
}

// ========== 璁剧疆鍔熻兘 ==========

// 鍒濆鍖栬缃姛鑳?function initSettings() {
    const profileSettingsBtn = document.getElementById('profileSettingsBtn');
    const settingsBackBtn = document.getElementById('settingsBackBtn');
    const settingsThemeToggle = document.getElementById('settingsThemeToggle');
    const settingsThemeStatus = document.getElementById('settingsThemeStatus');
    const settingsLogoutBtn = document.getElementById('settingsLogoutBtn');

    // 鐐瑰嚮榻胯疆鍥炬爣锛屽鑸埌璁剧疆椤甸潰
    if (profileSettingsBtn) {
        profileSettingsBtn.addEventListener('click', () => {
            navigateToPage('settings');
        });
    }

    // 杩斿洖鎸夐挳锛屼粠璁剧疆椤甸潰杩斿洖鍒?鎴戠殑"椤甸潰
    if (settingsBackBtn) {
        settingsBackBtn.addEventListener('click', () => {
            navigateToPage('profile');
        });
    }

    // 涓婚鍒囨崲
    if (settingsThemeToggle && settingsThemeStatus) {
        // 鏍规嵁褰撳墠涓婚璁剧疆寮€鍏崇姸鎬佸拰鏂囧瓧
        settingsThemeToggle.checked = AppState.theme === 'dark';
        settingsThemeStatus.textContent = AppState.theme === 'dark' ? '宸插紑鍚? : '宸插叧闂?;

        // 鐩戝惉鍒囨崲浜嬩欢
        settingsThemeToggle.addEventListener('change', () => {
            toggleTheme();
            settingsThemeStatus.textContent = AppState.theme === 'dark' ? '宸插紑鍚? : '宸插叧闂?;
        });
    }

    // 閫€鍑虹櫥褰?    if (settingsLogoutBtn) {
        settingsLogoutBtn.addEventListener('click', () => {
            handleLogout();
        });
    }

    // 鍒濆鍖栭€氱煡璁剧疆
    const pushNotificationToggle = document.getElementById('notificationToggle');
    const rideReminderToggle = document.getElementById('rideReminderToggle');
    const socialNotificationToggle = document.getElementById('socialToggle');

    if (pushNotificationToggle) {
        pushNotificationToggle.checked = AppState.settings.notifications.push;
        pushNotificationToggle.addEventListener('change', (e) => {
            AppState.settings.notifications.push = e.target.checked;
            saveGameData();
        });
    }

    if (rideReminderToggle) {
        rideReminderToggle.checked = AppState.settings.notifications.rideReminder;
        rideReminderToggle.addEventListener('change', (e) => {
            AppState.settings.notifications.rideReminder = e.target.checked;
            saveGameData();
        });
    }

    if (socialNotificationToggle) {
        socialNotificationToggle.checked = AppState.settings.notifications.socialInteraction;
        socialNotificationToggle.addEventListener('change', (e) => {
            AppState.settings.notifications.socialInteraction = e.target.checked;
            saveGameData();
        });
    }

    // 鍒濆鍖栭殣绉佽缃?    const publicDataToggle = document.getElementById('publicDataToggle');
    const visibilitySelect = document.getElementById('privacySelect');
    const allowFollowToggle = document.getElementById('allowFollowToggle');

    if (publicDataToggle) {
        publicDataToggle.checked = AppState.settings.privacy.publicData;
        publicDataToggle.addEventListener('change', (e) => {
            AppState.settings.privacy.publicData = e.target.checked;
            saveGameData();
        });
    }

    if (visibilitySelect) {
        visibilitySelect.value = AppState.settings.privacy.visibility;
        visibilitySelect.addEventListener('change', (e) => {
            AppState.settings.privacy.visibility = e.target.value;
            saveGameData();
        });
    }

    if (allowFollowToggle) {
        allowFollowToggle.checked = AppState.settings.privacy.allowFollow;
        allowFollowToggle.addEventListener('change', (e) => {
            AppState.settings.privacy.allowFollow = e.target.checked;
            saveGameData();
        });
    }

    // 鍒濆鍖栧亸濂借缃?    const languageSelect = document.getElementById('languageSelect');
    const distanceUnitSelect = document.getElementById('distanceUnitSelect');

    if (languageSelect) {
        languageSelect.value = AppState.settings.preferences.language;
        languageSelect.addEventListener('change', (e) => {
            AppState.settings.preferences.language = e.target.value;
            saveGameData();
            switchLanguage(e.target.value);
        });
    }

    if (distanceUnitSelect) {
        distanceUnitSelect.value = AppState.settings.preferences.distanceUnit;
        distanceUnitSelect.addEventListener('change', (e) => {
            AppState.settings.preferences.distanceUnit = e.target.value;
            saveGameData();
            // 杩欓噷鍙互娣诲姞鍗曚綅杞崲閫昏緫
        });
    }

    // 鍒濆鍖栧叧浜庨〉闈㈤摼鎺?    const userAgreementLink = document.getElementById('userAgreementLink');
    const privacyPolicyLink = document.getElementById('privacyPolicyLink');
    const openSourceLicenseLink = document.getElementById('openSourceLicenseLink');

    if (userAgreementLink) {
        userAgreementLink.addEventListener('click', () => {
            const t = i18n[AppState.settings.preferences.language] || i18n.zh;
            alert(t.alert_userAgreement);
        });
    }

    if (privacyPolicyLink) {
        privacyPolicyLink.addEventListener('click', () => {
            const t = i18n[AppState.settings.preferences.language] || i18n.zh;
            alert(t.alert_privacyPolicy);
        });
    }

    if (openSourceLicenseLink) {
        openSourceLicenseLink.addEventListener('click', () => {
            const t = i18n[AppState.settings.preferences.language] || i18n.zh;
            alert(t.alert_openSourceLicense);
        });
    }
}

// 瀵艰埅鍒版寚瀹氶〉闈?function navigateToPage(pageName) {
    // 闅愯棌鎵€鏈夐〉闈?    const pages = ['ridePage', 'historyPage', 'devicePage', 'communityPage', 'profilePage', 'settingsPage'];
    pages.forEach(page => {
        const pageElement = document.getElementById(page);
        if (pageElement) {
            pageElement.classList.add('hidden');
        }
    });

    // 鏄剧ず鐩爣椤甸潰
    const targetPage = document.getElementById(pageName + 'Page');
    if (targetPage) {
        targetPage.classList.remove('hidden');
    }

    // 濡傛灉瀵艰埅鍒拌缃〉闈紝闅愯棌搴曢儴瀵艰埅鏍?    const bottomNav = document.getElementById('bottomNav');
    if (bottomNav) {
        if (pageName === 'settings') {
            bottomNav.classList.add('hidden');
        } else {
            bottomNav.classList.remove('hidden');
        }
    }

    // 濡傛灉涓嶆槸璁剧疆椤甸潰锛屾洿鏂板簳閮ㄥ鑸爮鐨勬縺娲荤姸鎬?    if (pageName !== 'settings') {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.dataset.page === pageName) {
                item.classList.add('active');
            }
        });
    }
}

// 鍒濆鍖栫鑱婂姛鑳?function initChatModal() {
    const chatModal = document.getElementById('chatModal');
    const closeBtn = document.getElementById('closeChatModal');
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendMessageBtn');
    const chatMessages = document.getElementById('chatMessages');

    // 鍏抽棴妯℃€佹
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            chatModal.classList.add('hidden');
        });
    }

    // 鐐瑰嚮鑳屾櫙鍏抽棴
    chatModal.addEventListener('click', (e) => {
        if (e.target === chatModal) {
            chatModal.classList.add('hidden');
        }
    });

    // 鍙戦€佹秷鎭?    const sendMessage = () => {
        const message = chatInput.value.trim();
        if (!message) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message sent';
        messageDiv.innerHTML = `
            <div class="chat-message-avatar">馃毚</div>
            <div class="chat-message-content">${message}</div>
        `;

        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        chatInput.value = '';

        // 妯℃嫙瀵规柟鍥炲
        setTimeout(() => {
            const replyDiv = document.createElement('div');
            replyDiv.className = 'chat-message';
            replyDiv.innerHTML = `
                <div class="chat-message-avatar">${AppState.currentChatUser?.avatar || '馃懁'}</div>
                <div class="chat-message-content">鏀跺埌锛佹垜浠彲浠ョ害涓椂闂翠竴璧烽獞琛屻€?/div>
            `;
            chatMessages.appendChild(replyDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 1000);
    };

    if (sendBtn) {
        sendBtn.addEventListener('click', sendMessage);
    }

    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
}

// ========== 璁惧杩炴帴鍔熻兘 ==========

// 娓叉煋杞﹀瀷閫夋嫨
function renderBikeModels() {
    const grid = document.getElementById('bikeModelsGrid');
    if (!grid) return;

    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    grid.innerHTML = '';

    BESV_MODELS.forEach(model => {
        const card = document.createElement('div');
        card.className = 'bike-model-card';
        card.innerHTML = `
            <div class="bike-model-icon">${model.icon}</div>
            <div class="bike-model-name">${t[model.nameKey]}</div>
            <div class="bike-model-type">${t[model.typeKey]}</div>
        `;

        card.addEventListener('click', () => selectBikeModel(model));
        grid.appendChild(card);
    });
}

// 閫夋嫨杞﹀瀷
function selectBikeModel(model) {
    AppState.selectedModel = model;

    // 鍦ㄨ澶囬〉闈㈠唴鍒囨崲锛氶殣钘忚溅鍨嬮€夋嫨锛屾樉绀鸿摑鐗欐壂鎻?    document.getElementById('bikeSelection').classList.add('hidden');
    document.getElementById('bluetoothScan').classList.remove('hidden');

    // 寮€濮嬫壂鎻?    startBluetoothScan(model);
}

// 杩斿洖杞﹀瀷閫夋嫨
function backToModelSelection() {
    document.getElementById('bluetoothScan').classList.add('hidden');
    document.getElementById('bikeSelection').classList.remove('hidden');
    AppState.selectedModel = null;
}

// 寮€濮嬭摑鐗欐壂鎻?function startBluetoothScan(model) {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    const scanDevices = document.getElementById('scanDevices');
    scanDevices.innerHTML = '';

    // 妯℃嫙鎵弿杩囩▼锛?绉掑悗鏄剧ず璁惧
    setTimeout(() => {
        // 鐢熸垚妯℃嫙璁惧ID
        const deviceId = 'BESV-' + model.id.toUpperCase() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();

        const pairText = AppState.settings.preferences.language === 'en' ? 'Pair' : '閰嶅';

        const deviceItem = document.createElement('div');
        deviceItem.className = 'scan-device-item';
        deviceItem.innerHTML = `
            <div class="scan-device-info">
                <div class="scan-device-name">${t[model.nameKey]} ${model.icon}</div>
                <div class="scan-device-id">${deviceId}</div>
            </div>
            <button class="btn-pair">${pairText}</button>
        `;

        const pairBtn = deviceItem.querySelector('.btn-pair');
        pairBtn.addEventListener('click', () => pairDevice(model, deviceId));

        scanDevices.appendChild(deviceItem);
    }, 3000);
}

// 閰嶅璁惧
function pairDevice(model, deviceId) {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    // 闅愯棌鎵弿鐣岄潰锛屾樉绀洪厤瀵硅繘搴?    document.getElementById('bluetoothScan').classList.add('hidden');
    document.getElementById('pairingProgress').classList.remove('hidden');

    // 妯℃嫙閰嶅杩囩▼锛?绉掑悗瀹屾垚
    setTimeout(() => {
        const device = {
            id: deviceId,
            name: t[model.nameKey],
            nameKey: model.nameKey,
            model: model,
            deviceId: deviceId,
            battery: model.battery,
            range: model.range,
            serial: 'SN' + Date.now().toString().substr(-8),
            pairedAt: Date.now(),
            lastConnected: new Date().toLocaleString('zh-CN')
        };

        AppState.connectedDevice = device;

        // 淇濆瓨鍒發ocalStorage
        saveDeviceToStorage(device);

        // 娣诲姞鍒板巻鍙茶褰?        addToDeviceHistory(device);

        // 鏇存柊璁惧椤甸潰鏄剧ず
        updateDevicePage();

        // 鏇存柊楠戣椤甸潰
        updateRidePageWithDevice(device);

        console.log('璁惧閰嶅鎴愬姛:', device);
    }, 2000);
}

// 鏂紑杩炴帴
function disconnectDevice() {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    if (confirm(t.alert_disconnectDevice)) {
        const device = AppState.connectedDevice;

        if (device) {
            // 娣诲姞鍒板巻鍙茶褰?            const existingIndex = AppState.deviceHistory.findIndex(d => d.deviceId === device.deviceId);
            if (existingIndex === -1) {
                AppState.deviceHistory.unshift({
                    ...device,
                    lastConnected: new Date().toLocaleString('zh-CN')
                });
                // 鍙繚鐣欐渶杩?涓?                if (AppState.deviceHistory.length > 3) {
                    AppState.deviceHistory.pop();
                }
            } else {
                AppState.deviceHistory[existingIndex].lastConnected = new Date().toLocaleString('zh-CN');
            }
        }

        AppState.connectedDevice = null;
        localStorage.removeItem('besvConnectedDevice');

        // 鏇存柊璁惧椤甸潰
        updateDevicePage();

        // 閲嶇疆楠戣椤甸潰
        updateRidePageWithDevice(null);

        alert(t.alert_deviceDisconnected);
    }
}

// 淇濆瓨璁惧鍒發ocalStorage
function saveDeviceToStorage(device) {
    localStorage.setItem('besvConnectedDevice', JSON.stringify(device));
}

// 鍔犺浇宸蹭繚瀛樼殑璁惧
function loadSavedDevice() {
    const savedDevice = localStorage.getItem('besvConnectedDevice');
    if (savedDevice) {
        try {
            const device = JSON.parse(savedDevice);
            AppState.connectedDevice = device;
            updateDevicePage();
            updateRidePageWithDevice(device);
        } catch (e) {
            console.error('鍔犺浇璁惧澶辫触:', e);
        }
    }
}

// 娣诲姞鍒板巻鍙茶褰?function addToDeviceHistory(device) {
    const history = AppState.deviceHistory;

    // 妫€鏌ユ槸鍚﹀凡瀛樺湪
    const existingIndex = history.findIndex(d => d.deviceId === device.deviceId);
    if (existingIndex > -1) {
        history.splice(existingIndex, 1);
    }

    // 娣诲姞鍒板紑澶?    history.unshift(device);

    // 鍙繚鐣欐渶杩?涓?    if (history.length > 3) {
        history.pop();
    }
}

// 鏇存柊楠戣椤甸潰鐨勮澶囩姸鎬?function updateRidePageWithDevice(device) {
    const batteryLevel = document.getElementById('batteryLevel');
    const batteryStatus = document.querySelector('.battery-status');
    const batteryBarFill = document.getElementById('batteryBarFill');

    if (device) {
        // 鏄剧ず璁惧淇℃伅
        batteryLevel.textContent = device.battery + '%';
        batteryStatus.textContent = `${device.model.name} 路 棰勮缁埅 ${device.range}km`;
        batteryBarFill.style.width = device.battery + '%';

        // 鏇存柊AppState
        AppState.batteryLevel = device.battery;
    } else {
        // 鏄剧ず鏈繛鎺ョ姸鎬?        batteryLevel.textContent = '--';
        batteryStatus.textContent = '鏈繛鎺ヨ澶?;
        batteryBarFill.style.width = '0%';
    }
}

// ========== 璁惧椤甸潰绠＄悊 ==========
function updateDevicePage() {
    const connectedSection = document.getElementById('deviceConnectedSection');
    const emptySection = document.getElementById('deviceEmptySection');
    const connectedDeviceName = document.getElementById('connectedDeviceName');
    const bikeSelection = document.getElementById('bikeSelection');
    const bluetoothScan = document.getElementById('bluetoothScan');
    const pairingProgress = document.getElementById('pairingProgress');

    if (AppState.connectedDevice) {
        // 鏄剧ず宸茶繛鎺ョ姸鎬?        connectedSection.classList.remove('hidden');
        emptySection.classList.add('hidden');

        if (connectedDeviceName) {
            connectedDeviceName.textContent = AppState.connectedDevice.name;
        }
    } else {
        // 鏄剧ず鏈繛鎺ョ姸鎬?- 鏄剧ず杞﹀瀷閫夋嫨
        connectedSection.classList.add('hidden');
        emptySection.classList.remove('hidden');

        // 閲嶇疆涓鸿溅鍨嬮€夋嫨鐣岄潰
        if (bikeSelection) bikeSelection.classList.remove('hidden');
        if (bluetoothScan) bluetoothScan.classList.add('hidden');
        if (pairingProgress) pairingProgress.classList.add('hidden');

        // 娓叉煋杞﹀瀷
        renderBikeModels();
    }

    // 娓叉煋杩炴帴鍘嗗彶
    renderDeviceHistory();
}

function renderDeviceHistory() {
    const historyList = document.getElementById('deviceHistoryList');
    if (!historyList) return;

    if (AppState.deviceHistory.length === 0) {
        historyList.innerHTML = '';
        return;
    }

    historyList.innerHTML = `
        <div class="device-history-section">
            <div class="history-header">
                <h3 class="history-title">杩炴帴鍘嗗彶</h3>
            </div>
            ${AppState.deviceHistory.map(device => `
                <div class="history-item">
                    <div class="history-item-info">
                        <div class="history-item-name">${device.name}</div>
                        <div class="history-item-time">涓婃杩炴帴: ${device.lastConnected}</div>
                    </div>
                    <button class="btn-reconnect" onclick="reconnectDevice('${device.id}')">閲嶆柊杩炴帴</button>
                </div>
            `).join('')}
        </div>
    `;
}

function reconnectDevice(deviceId) {
    const device = AppState.deviceHistory.find(d => d.deviceId === deviceId);
    if (device) {
        AppState.connectedDevice = device;
        saveDeviceToStorage(device);
        updateDevicePage();
        updateRidePageWithDevice(device);
        const t = i18n[AppState.settings.preferences.language] || i18n.zh;
        alert(t.alert_deviceReconnected.replace('{device}', device.name));
    }
}

// ========== 涓汉涓績鍔熻兘 ==========

function updateProfilePage() {
    // 鏇存柊鐢ㄦ埛鍚?    const profileName = document.getElementById('profileName');
    if (profileName && AppState.user) {
        profileName.textContent = AppState.user.name || '楠戣鐖卞ソ鑰?;
    }

    // 鏇存柊澶村儚
    const profileAvatar = document.getElementById('profileAvatarText');
    if (profileAvatar && AppState.user?.avatar) {
        profileAvatar.textContent = AppState.user.avatar;
    }

    // 鏇存柊缁熻鏁版嵁
    const profileTotalRides = document.getElementById('profileTotalRides');
    const profileTotalDistance = document.getElementById('profileTotalDistance');

    if (profileTotalRides) {
        profileTotalRides.textContent = AppState.totalRides;
    }

    if (profileTotalDistance) {
        profileTotalDistance.textContent = AppState.totalDistance.toFixed(1);
    }

    // 鏇存柊璐у竵浣欓
    const userCoins = document.getElementById('userCoins');
    if (userCoins) {
        userCoins.textContent = AppState.coins || 0;
    }
}

// 缂栬緫鐢ㄦ埛鍚?function editUserName() {
    const currentName = AppState.user?.name || '楠戣鐖卞ソ鑰?;
    const newName = prompt('璇疯緭鍏ユ柊鐨勬樀绉帮細', currentName);

    if (newName && newName.trim()) {
        if (AppState.user) {
            AppState.user.name = newName.trim();
        } else {
            AppState.user = { name: newName.trim() };
        }

        // 淇濆瓨鍒發ocalStorage
        const savedUser = localStorage.getItem('besvUser');
        if (savedUser) {
            try {
                const user = JSON.parse(savedUser);
                user.name = newName.trim();
                localStorage.setItem('besvUser', JSON.stringify(user));
            } catch (e) {
                console.error('淇濆瓨鐢ㄦ埛鍚嶅け璐?', e);
            }
        }

        // 鏇存柊鏄剧ず
        document.getElementById('profileName').textContent = newName.trim();
    }
}

// 缂栬緫澶村儚
function editUserAvatar() {
    const avatars = ['馃懁', '馃毚', '馃毚鈥嶁檪锔?, '馃毚鈥嶁檧锔?, '馃弮', '馃弮鈥嶁檪锔?, '馃弮鈥嶁檧锔?, '鈿?, '馃専', '馃拵', '馃敟', '馃幆', '馃弳', '馃憫', '馃Ω', '馃Ω鈥嶁檪锔?, '馃Ω鈥嶁檧锔?];

    const currentAvatar = AppState.user?.avatar || '馃懁';
    const avatarList = avatars.map((emoji, index) =>
        `${index + 1}. ${emoji} ${emoji === currentAvatar ? '(褰撳墠)' : ''}`
    ).join('\n');

    const choice = prompt(
        `閫夋嫨澶村儚锛堣緭鍏ユ暟瀛?-${avatars.length}锛夛細\n\n${avatarList}`,
        '1'
    );

    const index = parseInt(choice) - 1;
    if (index >= 0 && index < avatars.length) {
        const newAvatar = avatars[index];

        if (AppState.user) {
            AppState.user.avatar = newAvatar;
        } else {
            AppState.user = { avatar: newAvatar };
        }

        // 淇濆瓨鍒發ocalStorage
        const savedUser = localStorage.getItem('besvUser');
        if (savedUser) {
            try {
                const user = JSON.parse(savedUser);
                user.avatar = newAvatar;
                localStorage.setItem('besvUser', JSON.stringify(user));
            } catch (e) {
                console.error('淇濆瓨澶村儚澶辫触:', e);
            }
        }

        // 鏇存柊鏄剧ず
        document.getElementById('profileAvatarText').textContent = newAvatar;
    }
}

// ========== 鍟嗗煄绯荤粺 ==========

let currentShopCategory = 'avatar';
let selectedPurchaseItem = null;

// 鎵撳紑鍟嗗煄
function openShop() {
    const shopModal = document.getElementById('shopModal');
    const shopCoinsDisplay = document.getElementById('shopCoinsDisplay');

    if (shopModal && shopCoinsDisplay) {
        shopCoinsDisplay.textContent = AppState.coins || 0;
        shopModal.classList.remove('hidden');
        renderShopItems(currentShopCategory);
    }
}

// 鍏抽棴鍟嗗煄
function closeShop() {
    const shopModal = document.getElementById('shopModal');
    if (shopModal) {
        shopModal.classList.add('hidden');
    }
}

// 鍒囨崲鍟嗗煄鍒嗙被
function switchShopCategory(category) {
    currentShopCategory = category;

    // 鏇存柊鏍囩鏍峰紡
    document.querySelectorAll('.shop-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.category === category) {
            tab.classList.add('active');
        }
    });

    // 娓叉煋鍟嗗搧
    renderShopItems(category);
}

// 娓叉煋鍟嗗搧鍒楄〃
function renderShopItems(category) {
    const grid = document.getElementById('shopItemsGrid');
    if (!grid) return;

    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    let items = [];
    if (category === 'avatar') {
        // 铏氭嫙瑁呮壆 (澶村儚妗嗐€佺О鍙枫€佷富棰?
        items = SHOP_ITEMS.filter(item =>
            item.type === 'avatar' || item.type === 'title' || item.type === 'theme'
        );
    } else if (category === 'product') {
        // BESV鍛ㄨ竟
        items = SHOP_ITEMS.filter(item => item.type === 'product');
    } else if (category === 'unlock') {
        // 鍔熻兘瑙ｉ攣
        items = SHOP_ITEMS.filter(item => item.type === 'unlock');
    }

    grid.innerHTML = items.map(item => {
        const isOwned = AppState.ownedItems?.includes(item.id);
        const stockText = AppState.settings.preferences.language === 'en' ? 'Stock:' : '搴撳瓨:';
        const stockInfo = item.stock !== undefined
            ? `<div class="item-stock ${item.stock < 5 ? 'low-stock' : ''}">${stockText} ${item.stock}</div>`
            : '';

        return `
            <div class="shop-item ${isOwned ? 'owned' : ''}" data-item-id="${item.id}">
                <span class="item-icon">${item.icon}</span>
                <div class="item-name">${t[item.nameKey]}</div>
                <div class="item-desc">${t[item.descKey]}</div>
                <div class="item-price">
                    <span class="coins-icon-small">馃拵</span>
                    <span>${item.price}</span>
                </div>
                ${stockInfo}
            </div>
        `;
    }).join('');

    // 缁戝畾鐐瑰嚮浜嬩欢
    grid.querySelectorAll('.shop-item').forEach(itemEl => {
        itemEl.addEventListener('click', () => {
            const itemId = itemEl.dataset.itemId;
            const item = SHOP_ITEMS.find(i => i.id === itemId);
            if (item) {
                showPurchaseConfirm(item);
            }
        });
    });
}

// 鏄剧ず璐拱纭
function showPurchaseConfirm(item) {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    const isOwned = AppState.ownedItems?.includes(item.id);
    if (isOwned) {
        const alreadyOwnedText = AppState.settings.preferences.language === 'en' ? 'You already own this item!' : '鎮ㄥ凡鎷ユ湁璇ュ晢鍝?';
        alert(alreadyOwnedText);
        return;
    }

    const purchaseModal = document.getElementById('purchaseModal');
    if (!purchaseModal) return;

    selectedPurchaseItem = item;

    // 鏇存柊鍐呭
    document.getElementById('purchaseItemIcon').textContent = item.icon;
    document.getElementById('purchaseItemName').textContent = t[item.nameKey];
    document.getElementById('purchaseItemDesc').textContent = t[item.descKey];
    document.getElementById('purchaseItemPrice').textContent = item.price;
    document.getElementById('purchaseUserBalance').textContent = AppState.coins || 0;

    // 妫€鏌ユ槸鍚︽湁瓒冲鐨勮揣甯?    const confirmBtn = document.getElementById('confirmPurchaseBtn');
    if (confirmBtn) {
        confirmBtn.disabled = (AppState.coins || 0) < item.price;
    }

    purchaseModal.classList.remove('hidden');
}

// 鍏抽棴璐拱纭
function closePurchaseConfirm() {
    const purchaseModal = document.getElementById('purchaseModal');
    if (purchaseModal) {
        purchaseModal.classList.add('hidden');
        selectedPurchaseItem = null;
    }
}

// 纭璐拱
function confirmPurchase() {
    if (!selectedPurchaseItem) return;

    const item = selectedPurchaseItem;
    const currentCoins = AppState.coins || 0;
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    // 妫€鏌ヤ綑棰?    if (currentCoins < item.price) {
        alert(t.alert_insufficientCoins);
        return;
    }

    // 妫€鏌ュ簱瀛?    if (item.stock !== undefined && item.stock <= 0) {
        alert(t.alert_outOfStock);
        return;
    }

    // 鎵ｉ櫎璐у竵
    AppState.coins -= item.price;

    // 娣诲姞鍒版嫢鏈夊垪琛?    if (!AppState.ownedItems) {
        AppState.ownedItems = [];
    }
    AppState.ownedItems.push(item.id);

    // 鍑忓皯搴撳瓨
    if (item.stock !== undefined) {
        item.stock--;
    }

    // 娣诲姞鍏戞崲璁板綍
    if (!AppState.exchangeHistory) {
        AppState.exchangeHistory = [];
    }
    AppState.exchangeHistory.push({
        itemId: item.id,
        itemName: item.name,
        price: item.price,
        timestamp: Date.now()
    });

    // 淇濆瓨鏁版嵁
    saveAppState();

    // 鏇存柊鏄剧ず
    updateProfilePage();
    document.getElementById('shopCoinsDisplay').textContent = AppState.coins;

    // 鍏抽棴纭妗?    closePurchaseConfirm();

    // 閲嶆柊娓叉煋鍟嗗搧鍒楄〃
    renderShopItems(currentShopCategory);

    // 鏄剧ず璐拱鎴愬姛
    const itemName = t[item.nameKey] || item.name;
    const message = t.alert_purchaseSuccess
        .replace('{icon}', item.icon)
        .replace('{name}', itemName)
        .replace('{coins}', AppState.coins);
    alert(message);
}

// ========== 姣忔棩绛惧埌绯荤粺 ==========

// 鎵撳紑绛惧埌绐楀彛
function openSignIn() {
    const signInModal = document.getElementById('signInModal');
    if (!signInModal) return;

    // 鏇存柊杩炵画绛惧埌澶╂暟
    const streakDays = document.getElementById('streakDays');
    if (streakDays) {
        streakDays.textContent = AppState.dailySignIn?.consecutiveDays || 0;
    }

    // 鏇存柊鏃ュ巻鏄剧ず
    updateSignInCalendar();

    // 妫€鏌ヤ粖澶╂槸鍚﹀凡绛惧埌
    const today = new Date().toDateString();
    const lastSignDate = AppState.dailySignIn?.lastSignDate;
    const hasSignedToday = lastSignDate === today;

    const signInBtn = document.getElementById('doSignInBtn');
    if (signInBtn) {
        signInBtn.disabled = hasSignedToday;
        signInBtn.textContent = hasSignedToday ? '浠婃棩宸茬鍒? : '绔嬪嵆绛惧埌';
    }

    signInModal.classList.remove('hidden');
}

// 鍏抽棴绛惧埌绐楀彛
function closeSignIn() {
    const signInModal = document.getElementById('signInModal');
    if (signInModal) {
        signInModal.classList.add('hidden');
    }
}

// 鏇存柊绛惧埌鏃ュ巻
function updateSignInCalendar() {
    const consecutiveDays = AppState.dailySignIn?.consecutiveDays || 0;
    const calendarDays = document.querySelectorAll('.calendar-day');

    calendarDays.forEach((dayEl, index) => {
        const dayNum = index + 1;

        // 绉婚櫎鎵€鏈夌姸鎬佺被
        dayEl.classList.remove('signed', 'today');

        // 鏍囪宸茬鍒扮殑澶╂暟
        if (dayNum <= consecutiveDays) {
            dayEl.classList.add('signed');
        }

        // 鏍囪浠婂ぉ
        if (dayNum === consecutiveDays + 1) {
            dayEl.classList.add('today');
        }
    });
}

// 鎵ц绛惧埌
function doSignIn() {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (!AppState.dailySignIn) {
        AppState.dailySignIn = {
            lastSignDate: null,
            consecutiveDays: 0
        };
    }

    const lastSignDate = AppState.dailySignIn.lastSignDate;
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    // 妫€鏌ユ槸鍚﹀凡绛惧埌
    if (lastSignDate === today) {
        alert(t.alert_alreadySignedIn);
        return;
    }

    // 璁＄畻杩炵画澶╂暟
    if (lastSignDate === yesterday) {
        // 杩炵画绛惧埌
        AppState.dailySignIn.consecutiveDays++;
    } else {
        // 涓柇,閲嶆柊寮€濮?        AppState.dailySignIn.consecutiveDays = 1;
    }

    // 鏇存柊鏈€鍚庣鍒版棩鏈?    AppState.dailySignIn.lastSignDate = today;

    // 璁＄畻濂栧姳
    let reward = 10;
    if (AppState.dailySignIn.consecutiveDays === 7) {
        reward = 50; // 绗?澶╁鍔?        AppState.dailySignIn.consecutiveDays = 0; // 閲嶇疆鍛ㄦ湡
    }

    // 鍙戞斁濂栧姳
    AppState.coins = (AppState.coins || 0) + reward;

    // 淇濆瓨鏁版嵁
    saveAppState();

    // 鏇存柊鏄剧ず
    updateProfilePage();
    updateSignInCalendar();

    const streakDays = document.getElementById('streakDays');
    if (streakDays) {
        streakDays.textContent = AppState.dailySignIn.consecutiveDays;
    }

    // 绂佺敤绛惧埌鎸夐挳
    const signInBtn = document.getElementById('doSignInBtn');
    if (signInBtn) {
        signInBtn.disabled = true;
        signInBtn.textContent = t.alert_alreadySignedIn;
    }

    // 鏄剧ず濂栧姳鎻愮ず
    const message = t.alert_signInSuccess
        .replace('{reward}', reward)
        .replace('{days}', AppState.dailySignIn.consecutiveDays);
    alert(message);
}

// 璧氬彇璐у竵鎻愮ず
function showEarnCoinsInfo() {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    alert(t.alert_earningInfo);
}

// 鍒濆鍖栦釜浜轰腑蹇冨姛鑳?function initProfilePage() {
    const editNameBtn = document.getElementById('editNameBtn');
    const editAvatarBtn = document.getElementById('editAvatarBtn');

    if (editNameBtn) {
        editNameBtn.addEventListener('click', editUserName);
    }

    if (editAvatarBtn) {
        editAvatarBtn.addEventListener('click', editUserAvatar);
    }
}

// 鍒濆鍖栧晢鍩庡姛鑳?function initShop() {
    // 鎵撳紑鍟嗗煄鎸夐挳
    const openShopBtn = document.getElementById('openShopBtn');
    if (openShopBtn) {
        openShopBtn.addEventListener('click', openShop);
    }

    // 鍏抽棴鍟嗗煄鎸夐挳
    const closeShopBtn = document.getElementById('closeShopModal');
    if (closeShopBtn) {
        closeShopBtn.addEventListener('click', closeShop);
    }

    // 鍒嗙被鍒囨崲
    document.querySelectorAll('.shop-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            switchShopCategory(tab.dataset.category);
        });
    });

    // 鍏抽棴璐拱纭
    const closePurchaseBtn = document.getElementById('closePurchaseModal');
    if (closePurchaseBtn) {
        closePurchaseBtn.addEventListener('click', closePurchaseConfirm);
    }

    const cancelPurchaseBtn = document.getElementById('cancelPurchaseBtn');
    if (cancelPurchaseBtn) {
        cancelPurchaseBtn.addEventListener('click', closePurchaseConfirm);
    }

    // 纭璐拱
    const confirmPurchaseBtn = document.getElementById('confirmPurchaseBtn');
    if (confirmPurchaseBtn) {
        confirmPurchaseBtn.addEventListener('click', confirmPurchase);
    }

    // 璧氬彇璐у竵鎻愮ず
    const earnCoinsBtn = document.getElementById('earnCoinsBtn');
    if (earnCoinsBtn) {
        earnCoinsBtn.addEventListener('click', showEarnCoinsInfo);
    }
}

// 鍒濆鍖栫鍒板姛鑳?function initSignIn() {
    // 鎵撳紑绛惧埌绐楀彛
    const signInBtn = document.getElementById('signInBtn');
    if (signInBtn) {
        signInBtn.addEventListener('click', openSignIn);
    }

    // 鍏抽棴绛惧埌绐楀彛
    const closeSignInBtn = document.getElementById('closeSignInModal');
    if (closeSignInBtn) {
        closeSignInBtn.addEventListener('click', closeSignIn);
    }

    // 鎵ц绛惧埌
    const doSignInBtn = document.getElementById('doSignInBtn');
    if (doSignInBtn) {
        doSignInBtn.addEventListener('click', doSignIn);
    }
}

// 鍚姩搴旂敤
document.addEventListener('DOMContentLoaded', () => {
    // 搴旂敤淇濆瓨鐨勪富棰?    applyTheme();

    // 搴旂敤淇濆瓨鐨勮瑷€
    switchLanguage(AppState.settings.preferences.language);

    // 鏄剧ず鍚姩椤?    showSplashScreen();

    // 璁剧疆Firebase璁よ瘉鐘舵€佺洃鍚?    if (window.firebaseAuthManager) {
        window.firebaseAuthManager.setAuthCallback(async (isLoggedIn, user) => {
            if (isLoggedIn && user) {
                console.log('馃攼 Firebase璁よ瘉鐘舵€? 宸茬櫥褰?);
                AppState.isLoggedIn = true;
                AppState.user = {
                    uid: user.uid,
                    phone: user.profile?.phone || '',
                    name: user.profile?.displayName || '楠戣鑰?,
                    avatar: user.profile?.avatar || '馃懁',
                    profile: user.profile
                };

                // 濡傛灉鍚姩椤佃繕鍦ㄦ樉绀?鍒欐樉绀轰富搴旂敤
                const splashScreen = document.getElementById('splashScreen');
                const loginScreen = document.getElementById('loginScreen');
                if (!splashScreen.classList.contains('hidden') ||
                    !loginScreen.classList.contains('hidden')) {
                    showMainApp();
                    await loadUserData();
                }
            } else {
                console.log('馃攼 Firebase璁よ瘉鐘舵€? 鏈櫥褰?);
            }
        });

        // 寮€濮嬬洃鍚璇佺姸鎬?        window.firebaseAuthManager.observeAuthState();
    }

    // 缁戝畾鐧诲綍琛ㄥ崟
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // 缁戝畾娉ㄥ唽鎸夐挳
    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) {
        registerBtn.addEventListener('click', handleRegister);
    }

    // 鍒濆鍖栦富搴旂敤
    init();

    // 鍒濆鍖栫ぞ鍖哄姛鑳?    initCommunityTabs();
    initPostModal();
    initChatModal();

    // 鍒濆鍖栦釜浜轰腑蹇?    initProfilePage();

    // 鍒濆鍖栧晢鍩庡拰绛惧埌
    initShop();
    initSignIn();

    // 鍒濆鍖栭獞琛屼腑椤甸潰
    initRidingScreen();

    // 鍒濆鍖栧笘瀛愯鎯呭姛鑳?    initPostDetail();

    // 鍒濆鍖栬缃姛鑳?    initSettings();

    // 鍒濆鍖栭獞琛屾€荤粨鍔熻兘
    initRidingSummary();

    // 鍔犺浇宸蹭繚瀛樼殑璁惧
    setTimeout(() => {
        loadSavedDevice();
    }, 500);
});








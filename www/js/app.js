// Capacitor 环境检测和初始化
const isCapacitor = typeof window.Capacitor !== 'undefined' && window.Capacitor.isNativePlatform();

if (isCapacitor) {
    console.log('📱 运行在 Capacitor 原生环境');

    // 等待 Capacitor 就绪后初始化原生插件
    document.addEventListener('DOMContentLoaded', async () => {
        try {
            const { SplashScreen, StatusBar, App } = window.Capacitor.Plugins;

            // 隐藏启动屏幕
            setTimeout(async () => {
                await SplashScreen.hide();
                console.log('✅ 启动屏幕已隐藏');
            }, 2000);

            // 设置状态栏（深色主题）
            try {
                await StatusBar.setBackgroundColor({ color: '#1a1a1a' });
                await StatusBar.setStyle({ style: 'DARK' });
                console.log('✅ 状态栏配置完成');
            } catch (e) {
                console.warn('⚠️ 状态栏配置失败:', e);
            }

            // 监听应用状态变化（前台/后台）
            App.addListener('appStateChange', ({ isActive }) => {
                console.log('📱 应用状态变化:', isActive ? '前台' : '后台');

                if (!isActive && AppState.isRiding) {
                    console.log('⚠️ 应用进入后台，骑行继续追踪');
                    // 可以在这里添加后台追踪逻辑
                }

                if (isActive) {
                    console.log('✅ 应用返回前台');
                    // 刷新地图显示等
                    if (window.mapManager && window.mapManager.map) {
                        setTimeout(() => {
                            try {
                                window.mapManager.map.setFitView();
                            } catch (e) {
                                console.warn('地图刷新失败:', e);
                            }
                        }, 100);
                    }
                }
            });

            // 监听 Android 返回按钮
            App.addListener('backButton', ({ canGoBack }) => {
                console.log('📱 返回按钮，可返回:', canGoBack);

                // 如果在骑行屏幕，先提示
                if (document.getElementById('ridingScreen').classList.contains('active')) {
                    const confirmExit = confirm('正在骑行中，确定要退出吗？');
                    if (!confirmExit) {
                        return;
                    }
                }

                if (!canGoBack) {
                    // 如果没有历史记录，退出应用
                    App.exitApp();
                } else {
                    // 否则返回上一页
                    window.history.back();
                }
            });

            console.log('✅ Capacitor 插件初始化完成');

        } catch (error) {
            console.error('❌ Capacitor 初始化失败:', error);
        }
    });
} else {
    console.log('🌐 运行在浏览器环境');
}

// GPS追踪器实例
let gpsTracker = null;

// 应用状态管理
const AppState = {
    isRiding: false,
    isPaused: false,
    startTime: null,
    pausedTime: 0,
    currentSpeed: 0,
    distance: 0,
    calories: 0,
    avgSpeed: 0,
    updateInterval: null,
    // BESV 电动车特有状态
    batteryLevel: 85,
    assistMode: 'normal',
    // GPS追踪数据
    gpsRoute: [],
    usingRealGPS: false,
    currentPosition: { lat: null, lng: null },
    // 游戏化数据
    totalDistance: 0,
    totalRides: 0,
    totalTime: 0,
    dailyDistance: 0,
    achievements: [],
    // 用户状态
    isLoggedIn: false,
    user: null,
    isOnline: true,
    // 社区数据
    communityPosts: [],
    communityRoutes: [],
    communityTeams: [],
    currentChatUser: null,
    chatMessages: [],
    // 设备连接状态
    connectedDevice: null,
    deviceHistory: [],
    selectedModel: null,
    // 虚拟货币系统
    coins: 100, // 初始赠送100骑行币
    ownedItems: [],
    activeAvatarFrame: null,
    activeTitle: null,
    activeTheme: 'default',
    exchangeHistory: [],
    dailySignIn: {
        lastSignDate: null,
        consecutiveDays: 0
    },
    // 主题模式
    theme: localStorage.getItem('besvTheme') || 'dark',
    // 应用设置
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

// 商品数据库
const SHOP_ITEMS = [
    // 头像框
    { id: 'avatar_gold', nameKey: 'item_avatar_gold', type: 'avatar', price: 500, icon: '🟡', descKey: 'item_avatar_gold_desc' },
    { id: 'avatar_diamond', nameKey: 'item_avatar_diamond', type: 'avatar', price: 1000, icon: '💎', descKey: 'item_avatar_diamond_desc' },
    { id: 'avatar_rainbow', nameKey: 'item_avatar_rainbow', type: 'avatar', price: 1500, icon: '🌈', descKey: 'item_avatar_rainbow_desc' },
    { id: 'avatar_lightning', nameKey: 'item_avatar_lightning', type: 'avatar', price: 800, icon: '⚡', descKey: 'item_avatar_lightning_desc' },
    { id: 'avatar_fire', nameKey: 'item_avatar_fire', type: 'avatar', price: 1200, icon: '🔥', descKey: 'item_avatar_fire_desc' },

    // 称号徽章
    { id: 'title_legend', nameKey: 'item_title_legend', type: 'title', price: 600, icon: '⚡', descKey: 'item_title_legend_desc' },
    { id: 'title_eco', nameKey: 'item_title_eco', type: 'title', price: 500, icon: '🌱', descKey: 'item_title_eco_desc' },
    { id: 'title_explorer', nameKey: 'item_title_explorer', type: 'title', price: 700, icon: '🗺️', descKey: 'item_title_explorer_desc' },
    { id: 'title_king', nameKey: 'item_title_king', type: 'title', price: 2000, icon: '👑', descKey: 'item_title_king_desc' },

    // 主题皮肤
    { id: 'theme_night', nameKey: 'item_theme_night', type: 'theme', price: 300, icon: '🌙', descKey: 'item_theme_night_desc' },
    { id: 'theme_sakura', nameKey: 'item_theme_sakura', type: 'theme', price: 500, icon: '🌸', descKey: 'item_theme_sakura_desc' },
    { id: 'theme_ocean', nameKey: 'item_theme_ocean', type: 'theme', price: 500, icon: '🌊', descKey: 'item_theme_ocean_desc' },
    { id: 'theme_game', nameKey: 'item_theme_game', type: 'theme', price: 800, icon: '🎮', descKey: 'item_theme_game_desc' },

    // BESV周边
    { id: 'gear_gloves', nameKey: 'item_gear_gloves', type: 'product', price: 5000, icon: '🧤', descKey: 'item_gear_gloves_desc', stock: 50 },
    { id: 'gear_helmet', nameKey: 'item_gear_helmet', type: 'product', price: 8000, icon: '⛑️', descKey: 'item_gear_helmet_desc', stock: 30 },
    { id: 'gear_bottle', nameKey: 'item_gear_bottle', type: 'product', price: 3000, icon: '🍶', descKey: 'item_gear_bottle_desc', stock: 100 },
    { id: 'gear_jersey', nameKey: 'item_gear_jersey', type: 'product', price: 10000, icon: '👕', descKey: 'item_gear_jersey_desc', stock: 20 },
    { id: 'gear_backpack', nameKey: 'item_gear_backpack', type: 'product', price: 6000, icon: '🎒', descKey: 'item_gear_backpack_desc', stock: 40 },

    // 配件
    { id: 'acc_keychain', nameKey: 'item_acc_keychain', type: 'product', price: 1000, icon: '🔑', descKey: 'item_acc_keychain_desc', stock: 200 },
    { id: 'acc_sticker', nameKey: 'item_acc_sticker', type: 'product', price: 800, icon: '🏷️', descKey: 'item_acc_sticker_desc', stock: 150 },
    { id: 'acc_badge', nameKey: 'item_acc_badge', type: 'product', price: 500, icon: '🎖️', descKey: 'item_acc_badge_desc', stock: 300 },
    { id: 'acc_holder', nameKey: 'item_acc_holder', type: 'product', price: 2000, icon: '📱', descKey: 'item_acc_holder_desc', stock: 80 },

    // 电子产品
    { id: 'elec_earphone', nameKey: 'item_elec_earphone', type: 'product', price: 15000, icon: '🎧', descKey: 'item_elec_earphone_desc', stock: 15 },
    { id: 'elec_computer', nameKey: 'item_elec_computer', type: 'product', price: 8000, icon: '⌚', descKey: 'item_elec_computer_desc', stock: 25 },
    { id: 'elec_light', nameKey: 'item_elec_light', type: 'product', price: 5000, icon: '💡', descKey: 'item_elec_light_desc', stock: 60 }
];

// BESV车型数据库 - 18款真实车型
const BESV_MODELS = [
    // J系列 - 运动公路系列 (4款)
    {
        id: 'jf1',
        nameKey: 'model_jf1',
        typeKey: 'model_jf1_type',
        series: 'J',
        category: 'city',
        icon: '🏙️',
        image: 'images/bike/J/JF1.webp',
        maxSpeed: 25,
        range: 80,
        battery: 252,
        weight: 16.3,
        descKey: 'model_jf1_desc'
    },
    {
        id: 'jr1',
        nameKey: 'model_jr1',
        typeKey: 'model_jr1_type',
        series: 'J',
        category: 'sport',
        icon: '⚡',
        image: 'images/bike/J/JR1.webp',
        maxSpeed: 25,
        range: 80,
        battery: 252,
        weight: 15.7,
        descKey: 'model_jr1_desc'
    },
    {
        id: 'jg1',
        nameKey: 'model_jg1',
        typeKey: 'model_jg1_type',
        series: 'J',
        category: 'sport',
        icon: '🚵',
        image: 'images/bike/J/JG1.webp',
        maxSpeed: 25,
        range: 75,
        battery: 252,
        weight: 15.8,
        descKey: 'model_jg1_desc'
    },
    {
        id: 'jgr1',
        nameKey: 'model_jgr1',
        typeKey: 'model_jgr1_type',
        series: 'J',
        category: 'sport',
        icon: '🏆',
        image: 'images/bike/J/JGR1,1.webp',
        maxSpeed: 25,
        range: 90,
        battery: 360,
        weight: 17.3,
        descKey: 'model_jgr1_desc'
    },

    // CF系列 - 城市优雅系列 (2款)
    {
        id: 'cf1_lena',
        nameKey: 'model_cf1_lena',
        typeKey: 'model_cf1_lena_type',
        series: 'CF',
        category: 'city',
        icon: '💎',
        image: 'images/bike/CF/CF1 LENA.webp',
        maxSpeed: 25,
        range: 80,
        battery: 252,
        weight: 21.5,
        descKey: 'model_cf1_lena_desc'
    },
    {
        id: 'cf1_lino',
        nameKey: 'model_cf1_lino',
        typeKey: 'model_cf1_lino_type',
        series: 'CF',
        category: 'city',
        icon: '✨',
        image: 'images/bike/CF/CF1 LINO.webp',
        maxSpeed: 25,
        range: 90,
        battery: 378,
        weight: 22,
        descKey: 'model_cf1_lino_desc'
    },

    // PS系列 - 折叠便携系列 (4款)
    {
        id: 'psa1',
        nameKey: 'model_psa1',
        typeKey: 'model_psa1_type',
        series: 'PS',
        category: 'folding',
        icon: '📦',
        image: 'images/bike/PS/PSA1.webp',
        maxSpeed: 25,
        range: 60,
        battery: 252,
        weight: 18.6,
        descKey: 'model_psa1_desc'
    },
    {
        id: 'psa2',
        nameKey: 'model_psa2',
        typeKey: 'model_psa2_type',
        series: 'PS',
        category: 'folding',
        icon: '🎯',
        image: 'images/bike/PS/PSA2.webp',
        maxSpeed: 25,
        range: 90,
        battery: 382,
        weight: 19.6,
        descKey: 'model_psa2_desc'
    },
    {
        id: 'psf1',
        nameKey: 'model_psf1',
        typeKey: 'model_psf1_type',
        series: 'PS',
        category: 'folding',
        icon: '🎒',
        image: 'images/bike/PS/PSF1.webp',
        maxSpeed: 25,
        range: 70,
        battery: 378,
        weight: 18.3,
        descKey: 'model_psf1_desc'
    },
    {
        id: 'psf2',
        nameKey: 'model_psf2',
        typeKey: 'model_psf2_type',
        series: 'PS',
        category: 'folding',
        icon: '💼',
        image: 'images/bike/PS/PSF2.webp',
        maxSpeed: 25,
        range: 95,
        battery: 382,
        weight: 18.9,
        descKey: 'model_psf2_desc'
    },

    // TR系列 - 山地越野系列 (2款)
    {
        id: 'trs1_3',
        nameKey: 'model_trs1_3',
        typeKey: 'model_trs1_3_type',
        series: 'TR',
        category: 'mountain',
        icon: '⛰️',
        image: 'images/bike/TR/TRS1.3.webp',
        maxSpeed: 25,
        range: 120,
        battery: 630,
        weight: 24,
        descKey: 'model_trs1_3_desc'
    },
    {
        id: 'trx_urban',
        nameKey: 'model_trx_urban',
        typeKey: 'model_trx_urban_type',
        series: 'TR',
        category: 'mountain',
        icon: '🏔️',
        image: 'images/bike/TR/TRX URBAN 1.3.webp',
        maxSpeed: 25,
        range: 110,
        battery: 630,
        weight: 26.6,
        descKey: 'model_trx_urban_desc'
    },

    // SMALO系列 - AI智能系列 (2款)
    {
        id: 'lx2',
        nameKey: 'model_lx2',
        typeKey: 'model_lx2_type',
        series: 'SMALO',
        category: 'city',
        icon: '🔋',
        image: 'images/bike/SMALO/LX2.webp',
        maxSpeed: 32,
        range: 119,
        battery: 504,
        weight: 23,
        descKey: 'model_lx2_desc'
    },
    {
        id: 'px2',
        nameKey: 'model_px2',
        typeKey: 'model_px2_type',
        series: 'SMALO',
        category: 'folding',
        icon: '🤖',
        image: 'images/bike/SMALO/PX2.webp',
        maxSpeed: 32,
        range: 80,
        battery: 365,
        weight: 21.4,
        descKey: 'model_px2_desc'
    },

    // VOTANI系列 - 荷兰城市系列 (4款)
    {
        id: 'f3',
        nameKey: 'model_f3',
        typeKey: 'model_f3_type',
        series: 'VOTANI',
        category: 'folding',
        icon: '🚲',
        image: 'images/bike/VOTANI/F3.webp',
        maxSpeed: 25,
        range: 70,
        battery: 252,
        weight: 20.8,
        descKey: 'model_f3_desc'
    },
    {
        id: 'h3',
        nameKey: 'model_h3',
        typeKey: 'model_h3_type',
        series: 'VOTANI',
        category: 'city',
        icon: '🧺',
        image: 'images/bike/VOTANI/H3.webp',
        maxSpeed: 25,
        range: 80,
        battery: 252,
        weight: 22,
        descKey: 'model_h3_desc'
    },
    {
        id: 'q3',
        nameKey: 'model_q3',
        typeKey: 'model_q3_type',
        series: 'VOTANI',
        category: 'city',
        icon: '🌷',
        image: 'images/bike/VOTANI/Q3.webp',
        maxSpeed: 25,
        range: 80,
        battery: 252,
        weight: 23,
        descKey: 'model_q3_desc'
    },
    {
        id: 'q5',
        nameKey: 'model_q5',
        typeKey: 'model_q5_type',
        series: 'VOTANI',
        category: 'city',
        icon: '🌸',
        image: 'images/bike/VOTANI/Q5.webp',
        maxSpeed: 25,
        range: 86,
        battery: 360,
        weight: 23.1,
        descKey: 'model_q5_desc'
    }
];

// 成就系统定义
const ACHIEVEMENTS = [
    { id: 'first_ride', nameKey: 'achievement_first_ride', icon: '🚴', descKey: 'achievement_first_ride_desc', target: 1, type: 'rides', unlocked: false },
    { id: 'distance_10', nameKey: 'achievement_beginner', icon: '🏃', descKey: 'achievement_beginner_desc', target: 10, type: 'distance', unlocked: false },
    { id: 'distance_50', nameKey: 'achievement_advanced', icon: '🚴‍♂️', descKey: 'achievement_advanced_desc', target: 50, type: 'distance', unlocked: false },
    { id: 'distance_100', nameKey: 'achievement_100km', icon: '🏆', descKey: 'achievement_100km_desc', target: 100, type: 'distance', unlocked: false },
    { id: 'distance_500', nameKey: 'achievement_pro', icon: '🎖️', descKey: 'achievement_pro_desc', target: 500, type: 'distance', unlocked: false },
    { id: 'distance_1000', nameKey: 'achievement_1000km', icon: '👑', descKey: 'achievement_1000km_desc', target: 1000, type: 'distance', unlocked: false },
    { id: 'rides_10', nameKey: 'achievement_regular', icon: '⭐', descKey: 'achievement_regular_desc', target: 10, type: 'rides', unlocked: false },
    { id: 'rides_50', nameKey: 'achievement_loyal', icon: '💎', descKey: 'achievement_loyal_desc', target: 50, type: 'rides', unlocked: false },
    { id: 'eco_mode', nameKey: 'achievement_eco_master', icon: '🌱', descKey: 'achievement_eco_master_desc', target: 20, type: 'eco_distance', unlocked: false },
    { id: 'speed_master', nameKey: 'achievement_speed_king', icon: '⚡', descKey: 'achievement_speed_king_desc', target: 40, type: 'max_speed', unlocked: false },
    { id: 'early_bird', nameKey: 'achievement_early_bird', icon: '🌅', descKey: 'achievement_early_bird_desc', target: 5, type: 'morning_rides', unlocked: false },
    { id: 'battery_saver', nameKey: 'achievement_energy_saver', icon: '🔋', descKey: 'achievement_energy_saver_desc', target: 1, type: 'battery_save', unlocked: false }
];

// Toast通知管理器
const ToastManager = {
    container: null,
    toasts: [],

    init() {
        this.container = document.getElementById('toastContainer');
        if (!this.container) {
            console.error('❌ Toast容器未找到');
        }
    },

    show(options) {
        const { type = 'info', title, message, duration = 3000 } = options;

        if (!this.container) this.init();
        if (!this.container) return;

        // 创建Toast元素
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        // 选择图标
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type] || icons.info}</div>
            <div class="toast-content">
                ${title ? `<div class="toast-title">${title}</div>` : ''}
                <div class="toast-message">${message}</div>
            </div>
            <div class="toast-close">×</div>
        `;

        // 添加到容器
        this.container.appendChild(toast);
        this.toasts.push(toast);

        // 点击关闭
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.remove(toast);
        });

        // 点击Toast本身也可以关闭
        toast.addEventListener('click', () => {
            this.remove(toast);
        });

        // 自动关闭
        if (duration > 0) {
            setTimeout(() => {
                this.remove(toast);
            }, duration);
        }

        return toast;
    },

    remove(toast) {
        if (!toast) return;

        toast.classList.add('toast-exit');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
            const index = this.toasts.indexOf(toast);
            if (index > -1) {
                this.toasts.splice(index, 1);
            }
        }, 300);
    },

    success(message, title = '成功') {
        return this.show({ type: 'success', title, message });
    },

    error(message, title = '错误') {
        return this.show({ type: 'error', title, message, duration: 5000 });
    },

    warning(message, title = '警告') {
        return this.show({ type: 'warning', title, message });
    },

    info(message, title) {
        return this.show({ type: 'info', title, message });
    }
};

// 统一登录检查函数
function requireLogin(actionName = '此操作') {
    if (!AppState.isLoggedIn) {
        ToastManager.warning(`请先登录后再${actionName}`, '需要登录');
        // 可以在这里添加跳转到登录页的逻辑
        setTimeout(() => {
            // 跳转到登录页
            const mainContent = document.querySelector('.main-content');
            if (mainContent) {
                mainContent.classList.add('hidden');
            }
            const loginScreen = document.getElementById('loginScreen');
            if (loginScreen) {
                loginScreen.classList.remove('hidden');
                // 添加登录状态的body类
                document.body.classList.add('login-active');
            }
        }, 1500);
        return false;
    }
    return true;
}

// DOM 元素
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

// 初始化应用
function init() {
    loadGameData();
    bindEvents();
    initAchievements();
    updateStatsDisplay();
    setupNetworkMonitoring();

    // 地图将在登录后的 showMainApp() 中初始化

    console.log('BESV 骑行应用已启动');
}

// 设置网络状态监听
function setupNetworkMonitoring() {
    // 初始化在线状态
    AppState.isOnline = navigator.onLine;

    // 监听在线事件
    window.addEventListener('online', () => {
        AppState.isOnline = true;
        console.log('🌐 网络已连接');
        ToastManager.success('网络已恢复', '在线');
    });

    // 监听离线事件
    window.addEventListener('offline', () => {
        AppState.isOnline = false;
        console.log('📵 网络已断开');
        ToastManager.warning('网络已断开，部分功能可能不可用', '离线');
    });

    // 初始状态提示
    if (!AppState.isOnline) {
        console.warn('⚠️ 当前处于离线状态');
    }
}

// 主页面不再显示地图，只在骑行界面显示
// 初始化地图 (已废弃 - 主页面不再使用地图)
/*
function initMap() {
    // 延迟执行，确保DOM已渲染且地图SDK和MapManager都已加载
    setTimeout(() => {
        // 等待地图SDK加载完成
        if (typeof AMap === 'undefined') {
            console.warn('⚠️ 高德地图SDK未加载，1秒后重试');
            setTimeout(initMap, 1000);
            return;
        }

        // 检查MapManager是否就绪
        if (!window.mapManager) {
            console.warn('⚠️ MapManager未初始化，1秒后重试');
            setTimeout(initMap, 1000);
            return;
        }

        // 在mapContainer中初始化地图
        const mapContainer = document.getElementById('mapContainer');
        if (!mapContainer) {
            console.error('❌ mapContainer元素未找到');
            return;
        }

        // 检查容器是否可见
        if (mapContainer.offsetParent === null) {
            console.warn('⚠️ mapContainer不可见，1秒后重试');
            setTimeout(initMap, 1000);
            return;
        }

        // 清空占位符
        mapContainer.innerHTML = '<div id="amap-container" style="width: 100%; height: 100%;"></div>';

        // 初始化地图
        const result = window.mapManager.initMap('amap-container', {
            zoom: 15,
            center: [120.153576, 30.287459], // 明确设置杭州中心
            mapStyle: 'amap://styles/dark' // 暗色主题
        });

        if (result) {
            console.log('✅ 地图已初始化，中心点:', window.mapManager.getCenter());

            // 确保地图渲染完成后再设置中心点
            setTimeout(() => {
                window.mapManager.setCenter(120.153576, 30.287459);
                window.mapManager.setZoom(15);
                console.log('✅ 地图中心点已确认设置');
            }, 500);
        } else {
            console.error('❌ 地图初始化失败');
        }
    }, 800); // 增加到800ms，确保DOM完全渲染
}
*/

// 绑定事件
function bindEvents() {
    elements.startBtn.addEventListener('click', startRiding);
    elements.pauseBtn.addEventListener('click', pauseRiding);
    elements.stopBtn.addEventListener('click', stopRiding);

    elements.navItems.forEach(item => {
        item.addEventListener('click', handleNavigation);
    });

    // 助力模式切换
    document.querySelectorAll('.assist-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.assist-mode-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            AppState.assistMode = btn.dataset.mode;
            console.log('切换助力模式:', AppState.assistMode);
        });
    });

    // 设备页面事件监听
    const disconnectBtn = document.getElementById('disconnectBtn');
    if (disconnectBtn) {
        disconnectBtn.addEventListener('click', () => {
            disconnectDevice();
        });
    }

    // 返回车型选择按钮
    const backToModelsBtn = document.getElementById('backToModelsBtn');
    if (backToModelsBtn) {
        backToModelsBtn.addEventListener('click', () => {
            backToModelSelection();
        });
    }

    // 关闭骑行详情modal
    const closeRideDetailModal = document.getElementById('closeRideDetailModal');
    if (closeRideDetailModal) {
        closeRideDetailModal.addEventListener('click', () => {
            const modal = document.getElementById('rideDetailModal');
            if (modal) {
                modal.classList.add('hidden');
            }
        });
    }
}

// 开始骑行
function startRiding() {
    if (AppState.isRiding && AppState.isPaused) {
        // 继续骑行
        AppState.isPaused = false;
        AppState.pausedTime += Date.now() - AppState.pauseTime;
    } else {
        // 新的骑行
        AppState.isRiding = true;
        AppState.isPaused = false;
        AppState.startTime = Date.now();
        AppState.pausedTime = 0;
        resetData();

        // 初始化GPS追踪器
        initGPSTracker();
    }

    // 显示骑行中全屏页面
    showRidingScreen();

    // 更新UI
    elements.startBtn.classList.add('hidden');
    elements.pauseBtn.classList.remove('hidden');
    elements.stopBtn.classList.remove('hidden');

    // 开始更新数据
    startUpdating();

    console.log('骑行已开始');
}

// 暂停骑行
function pauseRiding() {
    AppState.isPaused = true;
    AppState.pauseTime = Date.now();

    // 更新UI
    elements.pauseBtn.classList.add('hidden');
    elements.startBtn.classList.remove('hidden');
    elements.startBtn.querySelector('.btn-text').textContent = '继续';

    // 停止更新
    stopUpdating();

    console.log('骑行已暂停');
}

// 停止骑行
function stopRiding() {
    const totalTime = getTotalTime();
    const rideDistance = AppState.distance;

    // 停止GPS追踪
    let gpsData = null;
    if (gpsTracker && gpsTracker.isTracking) {
        gpsData = gpsTracker.stopTracking();
        AppState.gpsRoute = gpsData.routePoints || [];
        console.log(`[GPS] 停止追踪 - 记录了 ${gpsData.pointsCount} 个GPS点`);
    }

    // 更新总统计数据
    AppState.totalDistance += rideDistance;
    AppState.totalRides += 1;
    AppState.totalTime += totalTime;
    AppState.dailyDistance += rideDistance;

    // 检查并解锁成就
    checkAchievements(rideDistance);

    // 计算骑行币奖励 (每公里10币)
    const coinsEarned = Math.floor(rideDistance * 10);
    if (coinsEarned > 0) {
        AppState.coins = (AppState.coins || 0) + coinsEarned;
    }

    // 保存数据到本地
    saveGameData();

    // 保存到云端Firebase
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

    // 异步保存到云端(不阻塞UI)
    if (window.firebaseAuthManager && AppState.isLoggedIn) {
        window.firebaseAuthManager.saveRideRecord(rideData)
            .then(result => {
                if (result.success) {
                    console.log('✅ 骑行记录已保存到云端:', result.rideId);
                } else {
                    console.warn('⚠️ 云端保存失败,数据已保存在本地:', result.error);
                }
            })
            .catch(error => {
                console.error('❌ 云端保存错误:', error);
            });
    }

    // 显示骑行总结页面
    showRidingSummary(rideData);

    // 重置状态
    AppState.isRiding = false;
    AppState.isPaused = false;
    AppState.startTime = null;
    AppState.pausedTime = 0;
    AppState.gpsRoute = [];
    AppState.usingRealGPS = false;

    // 更新UI
    elements.startBtn.classList.remove('hidden');
    elements.pauseBtn.classList.add('hidden');
    elements.stopBtn.classList.add('hidden');
    elements.startBtn.querySelector('.btn-text').textContent = '开始骑行';

    // 停止更新
    stopUpdating();

    // 重置显示数据
    resetDisplay();

    // 更新统计显示
    updateStatsDisplay();

    console.log('骑行已结束');
}

// 开始数据更新
function startUpdating() {
    AppState.updateInterval = setInterval(() => {
        updateRidingData();
        updateDisplay();
    }, 1000);
}

// 停止数据更新
function stopUpdating() {
    if (AppState.updateInterval) {
        clearInterval(AppState.updateInterval);
        AppState.updateInterval = null;
    }
}

// 更新骑行数据
function updateRidingData() {
    // 如果使用真实GPS,数据已经在GPS回调中更新,这里只需要更新模拟数据
    if (AppState.usingRealGPS) {
        // GPS模式下,只更新电池和卡路里等非GPS数据
        updateNonGPSData();
        return;
    }

    // 模拟模式 - 根据助力模式调整速度范围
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

    // 模拟速度变化
    AppState.currentSpeed = speedRange.min + Math.random() * (speedRange.max - speedRange.min);

    // 计算距离（速度 * 时间）
    AppState.distance += (AppState.currentSpeed / 3600);

    // 计算平均速度
    const totalTime = getTotalTime();
    if (totalTime > 0) {
        AppState.avgSpeed = (AppState.distance / totalTime) * 3600;
    }

    // 计算卡路里消耗
    AppState.calories = Math.round(70 * AppState.distance * 1.036);

    // 模拟电池消耗（根据助力模式）
    let batteryDrain = 0.001;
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

    // 更新电池显示
    updateBatteryDisplay();
}

// 更新显示
function updateDisplay() {
    elements.speed.textContent = AppState.currentSpeed.toFixed(1);
    elements.distance.textContent = AppState.distance.toFixed(2);
    elements.duration.textContent = formatTime(getTotalTime());
    elements.calories.textContent = AppState.calories;
    elements.avgSpeed.textContent = AppState.avgSpeed.toFixed(1);
}

// 重置数据
function resetData() {
    AppState.currentSpeed = 0;
    AppState.distance = 0;
    AppState.calories = 0;
    AppState.avgSpeed = 0;
    AppState.gpsRoute = [];
    AppState.usingRealGPS = false;

    // 清除骑行屏幕地图轨迹
    if (typeof clearRidingScreenMapRoute === 'function') {
        clearRidingScreenMapRoute();
    }
}

// 重置显示
function resetDisplay() {
    elements.speed.textContent = '0.0';
    elements.distance.textContent = '0.00';
    elements.duration.textContent = '00:00:00';
    elements.calories.textContent = '0';
    elements.avgSpeed.textContent = '0.0';
}

// ========== GPS追踪功能 ==========

// 初始化GPS追踪器
function initGPSTracker() {
    if (!gpsTracker) {
        gpsTracker = new RealGPSTracker();
    }

    // 清除之前的轨迹
    if (window.mapManager && window.mapManager.isReady()) {
        window.mapManager.clearRoute();
    }

    // 检查GPS是否可用
    if (!gpsTracker.isGPSAvailable()) {
        console.warn('[GPS] 设备不支持GPS,使用模拟模式');
        AppState.usingRealGPS = false;
        return;
    }

    // 启动GPS追踪
    gpsTracker.startTracking({
        onPositionUpdate: (position) => {
            console.log(`[GPS] 位置更新 - 纬度:${position.lat.toFixed(6)}, 经度:${position.lng.toFixed(6)}`);

            // 保存当前位置到 AppState
            AppState.currentPosition = position;

            // 更新地图标记和轨迹
            if (window.mapManager && window.mapManager.isReady()) {
                window.mapManager.updateMarker(position.lng, position.lat);
                window.mapManager.addRoutePoint(position.lng, position.lat);
            }

            // 更新骑行屏幕地图
            updateRidingScreenMapPosition(position);
        },
        onDistanceUpdate: (data) => {
            // 更新距离和速度
            AppState.distance = data.distance;
            AppState.currentSpeed = data.speed;

            // 更新平均速度
            const elapsedSeconds = getTotalTime(); // 已运行总秒数
            if (elapsedSeconds > 0) {
                AppState.avgSpeed = (AppState.distance * 3600) / elapsedSeconds; // km/h
            } else {
                AppState.avgSpeed = 0;
            }

            // 更新非GPS数据(卡路里、电池等)
            updateNonGPSData();

            console.log(`[GPS] 数据更新 - 距离:${data.distance.toFixed(3)}km, 速度:${data.speed.toFixed(1)}km/h`);
        },
        onError: (error) => {
            console.error('[GPS] 错误:', error.message);
            // GPS失败时切换到模拟模式
            AppState.usingRealGPS = false;

            const t = i18n[AppState.settings.preferences.language] || i18n.zh;
            alert(error.message + '\n\n' + (AppState.settings.preferences.language === 'en' ?
                'Switched to simulation mode.' : '已切换到模拟模式。'));
        }
    }).then(() => {
        AppState.usingRealGPS = true;
        console.log('[GPS] 真实GPS追踪已启动');
    }).catch((error) => {
        console.error('[GPS] 启动失败:', error);
        AppState.usingRealGPS = false;
    });
}

// 更新非GPS数据(电池、卡路里等)
function updateNonGPSData() {
    // 计算卡路里 (基于距离和速度)
    const MET = 8; // 骑行的MET值
    const weight = 70; // 假设体重70kg
    const timeInHours = (getTotalTime() / 1000) / 3600;
    AppState.calories = Math.floor(MET * weight * timeInHours);

    // 模拟电池消耗
    const batteryDrain = 0.0001 * AppState.currentSpeed; // 速度越快消耗越快
    AppState.batteryLevel = Math.max(0, AppState.batteryLevel - batteryDrain);
}

// 获取总时间（秒）
function getTotalTime() {
    if (!AppState.startTime) return 0;

    if (AppState.isPaused) {
        return Math.floor((AppState.pauseTime - AppState.startTime - AppState.pausedTime) / 1000);
    }

    return Math.floor((Date.now() - AppState.startTime - AppState.pausedTime) / 1000);
}

// 格式化时间
function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// 格式化时长(用于骑行记录显示)
function formatDuration(seconds) {
    // 获取当前语言
    const lang = AppState.settings.preferences.language || 'zh';
    const t = i18n[lang];

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
        return `${hours}${t.time_hoursShort} ${minutes}${t.time_minutesShort}`;
    }
    return `${minutes}${t.time_minutesShort}`;
}

// 处理底部导航
function handleNavigation(event) {
    const page = event.currentTarget.dataset.page;

    // 如果离开社区页面，取消实时监听
    const communityPage = document.getElementById('communityPage');
    if (communityPage && !communityPage.classList.contains('hidden') && page !== 'community') {
        CommunityManager.unsubscribeAll();
        console.log('👋 离开社区页面，已取消实时监听');
    }

    // 移除所有激活状态
    elements.navItems.forEach(item => {
        item.classList.remove('active');
    });

    // 添加当前激活状态
    event.currentTarget.classList.add('active');

    // 隐藏所有页面
    document.querySelectorAll('.page-content').forEach(p => p.classList.add('hidden'));

    // 显示对应页面
    switch(page) {
        case 'ride':
            document.getElementById('ridePage').classList.remove('hidden');
            break;
        case 'history':
            document.getElementById('historyPage').classList.remove('hidden');
            updateStatsDisplay();
            loadRideHistory();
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

// ========== 游戏化功能 ==========

// 初始化成就系统
function initAchievements() {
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

// 获取成就进度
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

// 检查并解锁成就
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

// 解锁成就
function unlockAchievement(achievement) {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    AppState.achievements.push(achievement.id);

    // 成就奖励骑行币
    const achievementReward = 100;
    AppState.coins = (AppState.coins || 0) + achievementReward;

    showAchievementNotification(achievement, achievementReward);
    console.log('成就解锁:', t[achievement.nameKey]);
}

// 显示成就通知
function showAchievementNotification(achievement, reward = 100) {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    const notification = document.createElement('div');
    notification.className = 'achievement-notification';
    notification.innerHTML = `
        <div class="notification-icon">${achievement.icon}</div>
        <div class="notification-content">
            <div class="notification-title">${t.achievement_unlocked_title}</div>
            <div class="notification-text">${t[achievement.nameKey]}</div>
            <div class="notification-reward">💎 +${reward}</div>
        </div>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideInDown 0.5s ease reverse';
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// 更新成就计数
function updateAchievementCount() {
    const countElement = document.getElementById('achievementCount');
    if (countElement) {
        countElement.textContent = `${AppState.achievements.length}/${ACHIEVEMENTS.length} 已解锁`;
    }
}

// 更新统计显示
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
        const dailyGoal = 10; // 每日目标10km
        const progress = Math.min(100, (AppState.dailyDistance / dailyGoal) * 100);
        dailyProgressEl.style.width = progress + '%';
        dailyDistanceProgressEl.textContent = AppState.dailyDistance.toFixed(1);
    }
}

// 更新电池显示
function updateBatteryDisplay() {
    const batteryLevelEl = document.getElementById('batteryLevel');
    const batteryBarFillEl = document.getElementById('batteryBarFill');

    if (batteryLevelEl) {
        batteryLevelEl.textContent = AppState.batteryLevel.toFixed(0) + '%';
    }

    if (batteryBarFillEl) {
        batteryBarFillEl.style.width = AppState.batteryLevel + '%';

        // 电量低时变红
        if (AppState.batteryLevel < 20) {
            batteryBarFillEl.classList.add('low');
        } else {
            batteryBarFillEl.classList.remove('low');
        }
    }
}

// 保存游戏数据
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

// 加载游戏数据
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

            // 加载设置
            if (gameData.settings) {
                AppState.settings = {
                    notifications: gameData.settings.notifications || AppState.settings.notifications,
                    privacy: gameData.settings.privacy || AppState.settings.privacy,
                    preferences: gameData.settings.preferences || AppState.settings.preferences
                };
            }
        } catch (e) {
            console.error('加载数据失败:', e);
        }
    }
}

// ========== 骑行记录功能 ==========

// 加载骑行历史记录
async function loadRideHistory() {
    if (!window.firebaseAuthManager || !AppState.isLoggedIn) {
        console.warn('⚠️ 用户未登录,无法加载骑行记录');
        return;
    }

    try {
        console.log('📖 开始加载骑行历史记录...');
        const rides = await window.firebaseAuthManager.getRideHistory(10);

        if (rides && rides.length > 0) {
            console.log(`✅ 加载了 ${rides.length} 条骑行记录`);
            displayRidesList(rides);
        } else {
            console.log('📭 暂无骑行记录');
            // 显示空状态
            const container = document.getElementById('ridesHistoryList');
            const emptyState = document.getElementById('ridesEmptyState');
            const ridesCount = document.getElementById('ridesCount');

            if (container) container.innerHTML = '';
            if (emptyState) emptyState.classList.remove('hidden');
            if (ridesCount) ridesCount.textContent = '0 条记录';
        }
    } catch (error) {
        console.error('❌ 加载骑行记录失败:', error);
    }
}

// 渲染骑行记录列表
function displayRidesList(rides) {
    const container = document.getElementById('ridesHistoryList');
    const emptyState = document.getElementById('ridesEmptyState');
    const ridesCount = document.getElementById('ridesCount');

    // 获取当前语言
    const lang = AppState.settings.preferences.language || 'zh';
    const t = i18n[lang];

    if (!container) {
        console.error('❌ ridesHistoryList 容器未找到');
        return;
    }

    // 隐藏空状态
    if (emptyState) {
        emptyState.classList.add('hidden');
    }

    // 更新计数
    if (ridesCount) {
        ridesCount.textContent = t.history_recordsCount.replace('{count}', rides.length);
    }

    // 清空容器
    container.innerHTML = '';

    // 生成骑行记录卡片
    rides.forEach((ride, index) => {
        const card = createRideCard(ride, index);
        container.appendChild(card);
    });

    console.log(`✅ 显示了 ${rides.length} 条骑行记录`);
}

// 根据距离获取图标颜色
function getRideIconColor(distance) {
    if (distance < 5) return '#4A90E2';  // 蓝色：短距离
    if (distance < 10) return '#50C878'; // 绿色：中距离
    return '#FF6B35';  // 橙色：长距离
}

// 格式化骑行时间为具体时间
function formatRideTime(timestamp) {
    const now = new Date();
    const rideDate = new Date(timestamp);

    // 获取当前语言
    const lang = AppState.settings.preferences.language || 'zh';
    const t = i18n[lang];

    // 计算天数差
    const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const rideDateOnly = new Date(rideDate.getFullYear(), rideDate.getMonth(), rideDate.getDate());
    const diffDays = Math.floor((nowDate - rideDateOnly) / (1000 * 60 * 60 * 24));

    // 格式化时间
    const timeStr = `${String(rideDate.getHours()).padStart(2, '0')}:${String(rideDate.getMinutes()).padStart(2, '0')}`;

    if (diffDays === 0) {
        return `${t.time_today} ${timeStr}`;
    } else if (diffDays === 1) {
        return `${t.time_yesterday} ${timeStr}`;
    } else {
        // 超过1天，显示月-日格式
        return `${rideDate.getMonth() + 1}-${rideDate.getDate()}`;
    }
}

// 创建单个骑行记录卡片
function createRideCard(ride, index) {
    const card = document.createElement('div');
    card.className = 'ride-list-item';
    card.dataset.rideId = ride.id;

    // 获取当前语言
    const lang = AppState.settings.preferences.language || 'zh';
    const t = i18n[lang];

    // 获取时间戳
    let timestamp;
    if (ride.createdAt && ride.createdAt.seconds) {
        // Firestore Timestamp
        timestamp = ride.createdAt.seconds * 1000;
    } else if (ride.createdAt) {
        timestamp = ride.createdAt;
    } else {
        timestamp = Date.now();
    }

    // 确保数据有效
    const distance = ride.distance || 0;
    const duration = ride.duration || 0;
    const avgSpeed = ride.avgSpeed || 0;
    const calories = ride.calories || 0;

    // 获取图标颜色
    const iconColor = getRideIconColor(distance);

    // 格式化时间
    const formattedTime = formatRideTime(timestamp);

    // 格式化时长
    const durationStr = formatDuration(duration);

    // 构建卡片HTML（双行布局）
    card.innerHTML = `
        <div class="ride-icon" style="background: ${iconColor};">🚴</div>
        <div class="ride-info">
            <div class="ride-info-top">
                <span class="ride-title">${t.history_rideNumber.replace('{number}', index + 1)}</span>
                <span class="ride-time">${formattedTime}</span>
            </div>
            <div class="ride-info-bottom">
                ${distance.toFixed(1)}km · ${durationStr} · ${avgSpeed.toFixed(1)}km/h · ${calories}kcal
            </div>
        </div>
    `;

    // 添加点击事件
    card.addEventListener('click', () => {
        showRideDetail(ride);
    });

    return card;
}

// 显示骑行详情
function showRideDetail(ride) {
    const modal = document.getElementById('rideDetailModal');
    if (!modal) {
        console.error('❌ rideDetailModal 未找到');
        return;
    }

    // 获取当前语言
    const lang = AppState.settings.preferences.language || 'zh';
    const t = i18n[lang];

    console.log('📄 显示骑行详情:', ride);

    // 确保数据有效
    const distance = ride.distance || 0;
    const duration = ride.duration || 0;
    const avgSpeed = ride.avgSpeed || 0;
    const calories = ride.calories || 0;
    const assistMode = ride.assistMode || 'NORMAL';

    // 填充数据
    const distanceEl = document.getElementById('rideDetailDistance');
    const durationEl = document.getElementById('rideDetailDuration');
    const avgSpeedEl = document.getElementById('rideDetailAvgSpeed');
    const caloriesEl = document.getElementById('rideDetailCalories');
    const assistModeEl = document.getElementById('rideDetailAssistMode');

    if (distanceEl) distanceEl.textContent = distance.toFixed(2);
    if (durationEl) durationEl.textContent = formatTime(duration);
    if (avgSpeedEl) avgSpeedEl.textContent = avgSpeed.toFixed(1);
    if (caloriesEl) caloriesEl.textContent = calories;
    if (assistModeEl) assistModeEl.textContent = translateAssistMode(assistMode, lang);

    // 格式化时间
    let startTime;
    if (ride.createdAt && ride.createdAt.seconds) {
        startTime = new Date(ride.createdAt.seconds * 1000);
    } else if (ride.createdAt) {
        startTime = new Date(ride.createdAt);
    } else {
        startTime = new Date();
    }
    const endTime = new Date(startTime.getTime() + duration * 1000);

    const startTimeEl = document.getElementById('rideDetailStartTime');
    const endTimeEl = document.getElementById('rideDetailEndTime');

    if (startTimeEl) startTimeEl.textContent = formatDateTime(startTime, lang);
    if (endTimeEl) endTimeEl.textContent = formatDateTime(endTime, lang);

    // 显示地图和轨迹
    if (ride.gpsRoute && ride.gpsRoute.length > 0) {
        console.log(`🗺️ 绘制轨迹,共 ${ride.gpsRoute.length} 个点`);
        initRideDetailMap(ride.gpsRoute);
    } else {
        console.warn('⚠️ 该骑行记录没有GPS轨迹');
        const mapContainer = document.getElementById('rideDetailMapContainer');
        if (mapContainer) {
            mapContainer.innerHTML = `<div class="map-placeholder">${t.detail_noGpsRoute}</div>`;
        }
    }

    // 显示模态窗口
    modal.classList.remove('hidden');
}

// 初始化详情页面地图
function initRideDetailMap(gpsRoute) {
    const container = document.getElementById('rideDetailMapContainer');
    if (!container) {
        console.error('❌ rideDetailMapContainer 未找到');
        return;
    }

    // 获取当前语言
    const lang = AppState.settings.preferences.language || 'zh';
    const t = i18n[lang];

    // 检查高德地图是否已加载
    if (typeof AMap === 'undefined') {
        console.error('❌ 高德地图SDK未加载');
        container.innerHTML = `<div class="map-placeholder">${t.map_loadError}</div>`;
        return;
    }

    // 创建地图容器
    container.innerHTML = '<div id="ride-detail-amap" style="width: 100%; height: 100%;"></div>';

    // 延迟初始化,确保DOM已渲染
    setTimeout(() => {
        try {
            // 创建临时地图实例
            const detailMap = new AMap.Map('ride-detail-amap', {
                zoom: 15,
                mapStyle: AppState.theme === 'light' ? 'amap://styles/light' : 'amap://styles/dark'
            });

            console.log('✅ 骑行详情地图初始化成功');

            // 绘制轨迹
            if (gpsRoute.length > 0) {
                // 转换GPS坐标格式
                const path = gpsRoute.map(point => [point.lng, point.lat]);

                // 创建轨迹线
                const polyline = new AMap.Polyline({
                    path: path,
                    strokeColor: '#FF4D00',
                    strokeWeight: 6,
                    strokeOpacity: 0.9,
                    lineJoin: 'round',
                    lineCap: 'round'
                });

                detailMap.add(polyline);
                console.log('✅ 轨迹线绘制成功');

                // 添加起点标记
                const startMarker = new AMap.Marker({
                    position: path[0],
                    title: t.map_startPoint,
                    content: `<div style="background: #00FF88; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px; box-shadow: 0 2px 8px rgba(0,255,136,0.5);">${t.map_startMarker}</div>`
                });

                // 添加终点标记
                const endMarker = new AMap.Marker({
                    position: path[path.length - 1],
                    title: t.map_endPoint,
                    content: `<div style="background: #FF0000; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px; box-shadow: 0 2px 8px rgba(255,0,0,0.5);">${t.map_endMarker}</div>`
                });

                detailMap.add([startMarker, endMarker]);
                console.log('✅ 起终点标记添加成功');

                // 自动适应视野
                detailMap.setFitView();
                console.log('✅ 地图视野已适应');
            }
        } catch (error) {
            console.error('❌ 初始化骑行详情地图失败:', error);
            container.innerHTML = `<div class="map-placeholder">${t.map_initError}</div>`;
        }
    }, 300);
}

// ========== 国际化语言包 ==========
const i18n = {
    zh: {
        // 导航栏
        nav_ride: '骑行',
        nav_history: '历史',
        nav_community: '社区',
        nav_device: '设备',
        nav_profile: '我的',

        // 骑行页面
        ride_title: '开始骑行',
        ride_speed: '速度',
        ride_distance: '距离',
        ride_time: '时间',
        ride_calories: '卡路里',
        ride_avgSpeed: '平均速度',
        ride_battery: '电池电量',
        ride_assist: '助力模式',
        ride_start: '开始骑行',
        ride_pause: '暂停',
        ride_resume: '继续',
        ride_stop: '结束',

        // 助力模式
        assist_mode: '助力模式',
        assist_eco: '节能',
        assist_eco_name: '省电',
        assist_normal: '标准',
        assist_sport: '运动',
        assist_turbo: '强力',
        assist_turbo_name: '极速',

        // 历史页面
        history_title: '骑行历史',
        history_empty: '暂无骑行记录',
        history_totalRides: '骑行次数',
        history_totalDistance: '总里程',
        history_totalTime: '骑行时长',
        history_monthStats: '本月统计',
        history_period: '2025年10月',
        history_challenge: '每日挑战',
        history_todayGoal: '今日骑行目标',
        history_consecutiveRide: '连续骑行',
        history_records: '骑行记录',
        history_recordsCount: '{count} 条记录',
        history_emptyHint: '开始你的第一次骑行吧！',
        history_rideNumber: '骑行 #{number}',
        history_totalDistanceKm: '总里程 (km)',

        // 社区页面
        community_title: '社区',
        community_posts: '动态',
        community_routes: '路线',
        community_teams: '车队',

        // 设备页面
        device_title: '我的设备',
        device_connect: '连接设备',
        device_disconnect: '断开',
        device_connected: '已连接设备',
        device_notConnected: '未连接',
        device_model: '型号',
        device_battery: '电池',
        device_firmware: '固件版本',
        device_signal: '信号强度',
        device_signalStrong: '强',
        device_selectModel: '选择您的BESV车型',
        device_searching: '正在搜索设备...',
        device_backToModels: '返回车型选择',
        device_pairing: '正在配对...',
        device_pair: '配对',
        device_reconnect: '重新连接',
        device_lastConnected: '上次连接',
        device_noResults: '未找到匹配的车型',
        device_showcase_title: '热门车型推荐',
        device_showcase_subtitle: '精选4款明星产品',
        device_spec_battery: '电池',
        device_spec_weight: '重量',
        device_spec_range: '续航',
        device_besvModels: 'BESV 车型',
        device_terrainBike: '全地形山地车',
        device_terrainDesc: '适合越野和山地骑行',

        // 个人中心
        profile_title: '个人中心',
        profile_settings: '设置',
        profile_stats: '我的数据',
        profile_achievements: '成就',
        profile_rides: '骑行次数',
        profile_totalDistance: '总里程(km)',
        profile_coins: '骑行币',
        profile_earn: '赚取',
        profile_shop: '我的商城',
        profile_signIn: '每日签到',
        profile_leaderboard: '本周排行榜',
        profile_you: '你',

        // 排行榜
        leaderboard_title: '排行榜',
        leaderboard_weekly: '本周排行',
        leaderboard_total: '总榜',
        leaderboard_weeklyRank: '本周排名',
        leaderboard_totalRank: '总榜排名',
        leaderboard_yourRank: '你的排名',
        leaderboard_notRanked: '开始骑行，冲击排行榜！',
        leaderboard_noData: '暂无排行数据',
        leaderboard_loadError: '加载失败，请稍后重试',
        leaderboard_rank: '第 {rank} 名',
        leaderboard_me: '我',

        // 设置页面
        settings_title: '设置',
        settings_appearance: '外观',
        settings_theme: '深色模式',
        settings_themeOn: '已开启',
        settings_themeOff: '已关闭',
        settings_notification: '通知',
        settings_pushNotification: '推送通知',
        settings_rideReminder: '骑行提醒',
        settings_socialNotification: '社区互动',
        settings_privacy: '隐私',
        settings_publicData: '公开骑行数据',
        settings_visibility: '动态可见性',
        settings_allowFollow: '允许陌生人关注',
        settings_preferences: '偏好',
        settings_language: '语言',
        settings_distanceUnit: '距离单位',
        settings_about: '关于',
        settings_version: '版本',
        settings_userAgreement: '用户协议',
        settings_privacyPolicy: '隐私政策',
        settings_openSourceLicense: '开源许可',
        settings_logout: '退出登录',
        settings_logoutConfirm: '确定要退出登录吗？',

        // 可见性选项
        visibility_public: '所有人',
        visibility_friends: '好友',
        visibility_private: '仅自己',

        // 单位
        unit_km: '公里',
        unit_kmh: 'km/h',
        unit_kcal: '千卡',
        unit_min: '分钟',

        // 骑行屏幕
        riding_heartRate: '心率',
        riding_cadence: '踏频',
        riding_avgSpeedLabel: '平均速度',
        riding_duration: '运动时长',
        riding_distanceLabel: '距离',

        // 地图和电池
        map_loading: '地图加载中...',
        map_loadError: '地图加载失败',
        map_initError: '地图初始化失败',
        map_startPoint: '起点',
        map_endPoint: '终点',
        map_startMarker: '起',
        map_endMarker: '终',
        battery_range: '预计续航',

        // 设置描述
        desc_darkMode: '深色模式已开启',
        desc_notification: '接收应用通知',
        desc_reminder: '每日骑行任务提醒',
        desc_social: '点赞、评论通知',
        desc_publicData: '他人可查看我的骑行记录',
        desc_visibility: '谁可以看我的动态',
        desc_allowFollow: '任何人都可以关注我',
        desc_language: '应用显示语言',
        desc_unit: '公里或英里',
        desc_version: 'v1.0.0',

        // 退出登录
        logout_desc: '登出当前账号',

        // 骑行总结
        summary_title: '骑行完成！',
        summary_subtitle: '又完成了一次精彩的骑行',
        summary_totalDistance: '总里程',
        summary_duration: '骑行时长',
        summary_avgSpeed: '平均速度',
        summary_maxSpeed: '最高速度',
        summary_calories: '消耗卡路里',
        summary_assistMode: '助力模式',
        summary_share: '分享',
        summary_save: '保存记录',
        summary_done: '完成',

        // 骑行详情
        detail_title: '骑行详情',
        detail_totalDistance: '总距离',
        detail_duration: '骑行时长',
        detail_avgSpeed: '平均速度',
        detail_calories: '消耗卡路里',
        detail_startTime: '开始时间',
        detail_endTime: '结束时间',
        detail_assistMode: '助力模式',
        detail_noGpsRoute: '该骑行记录没有GPS轨迹',

        // 登录页面
        login_title: '骑行助手',
        login_tagline: '智能骑行 · 畅享生活',
        login_welcome: '欢迎回来',
        login_subtitle: '登录开始您的骑行之旅',
        login_phone: '手机号',
        login_password: '密码',
        login_phonePlaceholder: '请输入手机号',
        login_passwordPlaceholder: '请输入密码',
        login_rememberMe: '记住我',
        login_forgotPassword: '忘记密码?',
        login_loginBtn: '登录',
        login_or: '或',
        login_registerBtn: '注册新账号',
        login_agreement: '登录即表示同意',
        login_userAgreement: '用户协议',
        login_and: '和',
        login_privacyPolicy: '隐私政策',

        // 骑行屏幕数据标签
        riding_heartRateUnit: '心率 (bpm)',
        riding_speedUnit: '速度 (km/h)',
        riding_cadenceUnit: '踏频 (rpm)',
        riding_avgSpeedUnit: '平均速度 (km/h)',
        riding_distanceUnit: '距离 (km)',

        // 电池和助力
        battery_estimatedRange: '预计续航',
        assist_eco_full: '省电',
        assist_normal_full: '标准',
        assist_sport_full: '运动',
        assist_turbo_full: '极速',

        // 历史页面 - 挑战
        challenge_dailyTitle: '每日挑战',
        challenge_todayRide: '🚴 今日骑行目标',
        challenge_consecutiveRide: '⏱️ 连续骑行',
        challenge_ecoMaster: '⚡ 省电达人',
        challenge_rideProgress: '骑行',
        challenge_consecutiveDesc: '连续骑行 30 分钟 (当前:',
        challenge_ecoDesc: '使用ECO模式骑行 5km (当前:',
        challenge_reward: '🏆',
        achievement_unlocked: '已解锁',
        achievement_locked: '未解锁',
        achievement_badges: '成就勋章',
        achievement_count: '已解锁',
        achievement_unlocked_title: '成就解锁！',

        // 设备页面
        device_cityCommuter: '城市通勤车',
        device_cityDesc: '轻便舒适的日常通勤选择',
        device_foldingBike: '折叠电动车',
        device_foldingDesc: '便携可折叠,适合多种场景',
        device_smartBike: '智能电动车',
        device_smartDesc: '高性能智能骑行体验',
        device_connectionHistory: '连接历史',

        // 社区页面
        community_feed: '动态',
        community_findTeammates: '找队友',
        community_publish: '发布',

        // 个人中心
        profile_cyclingEnthusiast: '骑行爱好者',
        profile_cyclingPro: '骑行达人',
        profile_eRider: '电动骑士',
        profile_speedStar: '速度之星',

        // 弹窗
        modal_publishContent: '发布内容',
        modal_post: '发帖',
        modal_shareRoute: '分享线路',
        modal_recruitTeammates: '招募队友',
        modal_postPlaceholder: '分享你的骑行故事...',
        modal_routeName: '线路名称',
        modal_distance: '距离（公里）',
        modal_difficulty: '难度（简单/中等/困难）',
        modal_activityTime: '活动时间',
        modal_departureLocation: '出发地点',
        modal_teamSize: '招募人数',
        modal_publish: '发布',
        modal_send: '发送',
        modal_cancel: '取消',
        modal_close: '×',
        modal_back: '返回',

        // 聊天
        chat_username: '用户名',
        chat_inputPlaceholder: '输入消息...',

        // 商城
        shop_title: '🏪 BESV商城',
        shop_virtualItems: '虚拟装扮',
        shop_merchandise: 'BESV周边',
        shop_featureUnlocks: '功能解锁',
        shop_confirmPurchase: '确认购买',
        shop_itemName: '商品名称',
        shop_itemDesc: '商品描述',
        shop_price: '价格:',
        shop_balance: '当前余额:',
        shop_confirm: '确认购买',
        shop_stock: '库存:',
        shop_already_owned: '您已拥有该商品!',

        // 签到
        signIn_title: '📅 每日签到',
        signIn_consecutive: '连续签到',
        signIn_days: '天',
        signIn_bonus: '奖励',
        signIn_now: '立即签到',

        // 帖子详情
        postDetail_title: '动态详情',
        postDetail_allComments: '全部评论',
        postDetail_commentsCount: '条',
        postDetail_commentPlaceholder: '说点什么...',
        postDetail_like: '👍',
        postDetail_comment: '💬',
        postDetail_share: '↗️ 分享',

        // 分享
        share_rideComplete: '🚴 我刚完成了一次精彩的骑行！',
        share_distance: '📍 距离:',
        share_duration: '⏱️ 时长:',
        share_avgSpeed: '⚡ 平均速度:',
        share_hashtags: '#BESV骑行 #电动自行车',
        share_title: 'BESV骑行记录',

        // 难度
        difficulty_easy: '简单',
        difficulty_medium: '中等',
        difficulty_hard: '困难',

        // 队伍状态
        team_recruiting: '招募中',

        // Alert消息
        alert_invalidPhone: '请输入正确的手机号',
        alert_passwordShort: '密码至少6位',
        alert_registerDev: '注册功能开发中...\n\n提示：当前可以使用任意11位手机号和6位以上密码直接登录体验应用',
        alert_backWhileRiding: '确定要返回吗？骑行将继续在后台运行。',
        alert_lockDev: '屏幕锁定功能开发中...',
        alert_cameraDev: '拍照功能开发中...',
        alert_logoutConfirm: '确定要退出登录吗？',
        alert_joinTeam: '已申请加入"{team}"！\n\n队长将会通过私信与您联系。',
        alert_publishSuccess: '发布成功！',
        alert_commentEmpty: '请输入评论内容',
        alert_rideSaved: '骑行记录已保存！',
        alert_dataCopied: '骑行数据已复制到剪贴板！',
        alert_shareUnavailable: '分享功能暂不可用',
        alert_userAgreement: '用户协议\n\n这里将显示完整的用户协议内容。',
        alert_privacyPolicy: '隐私政策\n\n这里将显示完整的隐私政策内容。',
        alert_openSourceLicense: '开源许可\n\n本应用使用了以下开源组件：...',
        alert_disconnectDevice: '确定要断开与设备的连接吗？',
        alert_deviceDisconnected: '设备已断开连接',
        alert_deviceReconnected: '已重新连接到 {device}',
        alert_alreadyOwned: '您已拥有该商品!',
        alert_insufficientCoins: '骑行币不足!',
        alert_outOfStock: '该商品已售罄!',
        alert_purchaseSuccess: '🎉 购买成功!\n\n已获得: {icon} {name}\n剩余骑行币: 💎 {coins}',
        alert_alreadySignedIn: '今日已签到!',
        alert_signInSuccess: '✅ 签到成功!\n\n获得奖励: 💎 {reward} 骑行币\n连续签到: {days} 天',
        alert_earningInfo: '💎 赚取骑行币的方式:\n\n1. 每日签到: 10-50币\n2. 完成骑行: 每公里10币\n3. 解锁成就: 50-200币\n4. 参与挑战: 100-500币\n\n开始骑行,赚取更多奖励吧!',

        // 主题切换
        theme_nightMode: '🌙 夜间模式',
        theme_lightMode: '☀️ 明亮模式',
        theme_switchToLight: '切换到明亮模式',
        theme_switchToDark: '切换到夜间模式',

        // 时间
        time_hoursAgo: '小时前',
        time_yesterday: '昨天',
        time_minutesAgo: '分钟前',
        time_justNow: '刚刚',
        time_today: '今天',
        time_daysAgo: '{days}天前',
        time_hours: '小时',
        time_minutes: '分钟',
        time_hoursShort: '时',
        time_minutesShort: '分',

        // 其他
        common_km: 'km',
        common_loading: '加载中...',

        // 商品名称
        item_avatar_gold: '金色头像框',
        item_avatar_diamond: '钻石头像框',
        item_avatar_rainbow: '彩虹头像框',
        item_avatar_lightning: '闪电头像框',
        item_avatar_fire: '火焰头像框',
        item_title_legend: '速度传奇',
        item_title_eco: '节能专家',
        item_title_explorer: '探索先锋',
        item_title_king: '骑行王者',
        item_theme_night: '夜间模式',
        item_theme_sakura: '樱花主题',
        item_theme_ocean: '海洋主题',
        item_theme_game: '电竞主题',
        item_gear_gloves: 'BESV骑行手套',
        item_gear_helmet: 'BESV骑行头盔',
        item_gear_bottle: 'BESV水壶',
        item_gear_jersey: 'BESV骑行服',
        item_gear_backpack: 'BESV背包',
        item_acc_keychain: 'BESV钥匙扣',
        item_acc_sticker: 'BESV车贴',
        item_acc_badge: 'BESV徽章',
        item_acc_holder: 'BESV手机支架',
        item_elec_earphone: 'BESV蓝牙耳机',
        item_elec_computer: '骑行码表',
        item_elec_light: '车灯套装',

        // 商品描述
        item_avatar_gold_desc: '彰显尊贵身份',
        item_avatar_diamond_desc: '璀璨夺目',
        item_avatar_rainbow_desc: '绚丽多彩',
        item_avatar_lightning_desc: '速度象征',
        item_avatar_fire_desc: '燃烧激情',
        item_title_legend_desc: '速度领域的传奇',
        item_title_eco_desc: '环保骑行达人',
        item_title_explorer_desc: '城市探索者',
        item_title_king_desc: '至高荣耀',
        item_theme_night_desc: '护眼夜间主题',
        item_theme_sakura_desc: '浪漫樱花季',
        item_theme_ocean_desc: '清新海洋风',
        item_theme_game_desc: '炫酷电竞风格',
        item_gear_gloves_desc: '专业骑行装备',
        item_gear_helmet_desc: '安全第一',
        item_gear_bottle_desc: '保温运动水壶',
        item_gear_jersey_desc: '专业骑行服装',
        item_gear_backpack_desc: '大容量骑行背包',
        item_acc_keychain_desc: '精美钥匙扣',
        item_acc_sticker_desc: '个性车身贴纸',
        item_acc_badge_desc: '收藏徽章',
        item_acc_holder_desc: '骑行手机支架',
        item_elec_earphone_desc: '无线蓝牙耳机',
        item_elec_computer_desc: '智能码表',
        item_elec_light_desc: '前后车灯',

        // 车型 - 18款BESV真实车型
        // J系列 (4款)
        model_jf1: 'JF1',
        model_jr1: 'JR1',
        model_jg1: 'JG1',
        model_jgr1: 'JGR1.1',
        model_jf1_type: '城市通勤',
        model_jr1_type: '运动竞速',
        model_jg1_type: '砾石公路',
        model_jgr1_type: '竞技砾石',
        model_jf1_desc: '轻松穿梭城市，智能通勤首选',
        model_jr1_desc: '公路运动，极致速度体验',
        model_jg1_desc: '多地形适应，砾石探险利器',
        model_jgr1_desc: '增强性能，竞技级砾石公路车',

        // CF系列 (2款)
        model_cf1_lena: 'CF1 LENA',
        model_cf1_lino: 'CF1 LINO',
        model_cf1_lena_type: '优雅城市',
        model_cf1_lino_type: '城市精英',
        model_cf1_lena_desc: '优雅设计，都市女性专属',
        model_cf1_lino_desc: 'MotoGP工艺，城市精英之选',

        // PS系列 (4款)
        model_psa1: 'PSA1',
        model_psa2: 'PSA2',
        model_psf1: 'PSF1',
        model_psf2: 'PSF2',
        model_psa1_type: '紧凑城市',
        model_psa2_type: 'AI紧凑',
        model_psf1_type: '折叠便携',
        model_psf2_type: 'AI折叠',
        model_psa1_desc: '20寸小轮，城市穿梭灵活',
        model_psa2_desc: 'AI学习模式，智能骑行体验',
        model_psf1_desc: '轻巧折叠，随时随地出行',
        model_psf2_desc: 'AI智能折叠，高端便携之选',

        // TR系列 (2款)
        model_trs1_3: 'TRS1.3',
        model_trx_urban: 'TRX URBAN 1.3',
        model_trs1_3_type: '全避震山地',
        model_trx_urban_type: '城市山地',
        model_trs1_3_desc: '全避震系统，征服极限地形',
        model_trx_urban_desc: '硬尾山地，城市越野两用',

        // SMALO系列 (2款)
        model_lx2: 'SMALO LX2',
        model_px2: 'SMALO PX2',
        model_lx2_type: 'AI长续航',
        model_px2_type: 'AI便携',
        model_lx2_desc: 'AI驱动，119km超长续航',
        model_px2_desc: 'AI智能，20寸便携设计',

        // VOTANI系列 (4款)
        model_f3: 'VOTANI F3',
        model_h3: 'VOTANI H3',
        model_q3: 'VOTANI Q3',
        model_q5: 'VOTANI Q5',
        model_f3_type: '荷兰折叠',
        model_h3_type: '荷兰迷你',
        model_q3_type: '荷兰城市',
        model_q5_type: '荷兰舒适',
        model_f3_desc: '荷兰设计，轻便折叠',
        model_h3_desc: '经典篮筐，荷兰风情',
        model_q3_desc: '低跨点设计，优雅舒适',
        model_q5_desc: '86km续航，家庭出行首选',

        // 车型筛选器
        filter_all: '全部',
        filter_city: '城市通勤',
        filter_sport: '运动竞速',
        filter_mountain: '山地越野',
        filter_folding: '折叠便携',
        search_placeholder: '搜索车型...',
        series_all: '全部',
        series_j: 'J系列',
        series_cf: 'CF系列',
        series_ps: 'PS系列',
        series_tr: 'TR系列',
        series_smalo: 'SMALO',
        series_votani: 'VOTANI',

        // 成就
        achievement_first_ride: '首次骑行',
        achievement_beginner: '入门骑手',
        achievement_advanced: '进阶骑手',
        achievement_100km: '百里挑战',
        achievement_pro: '骑行达人',
        achievement_1000km: '千里之行',
        achievement_regular: '常客',
        achievement_loyal: '忠实用户',
        achievement_eco_master: '省电大师',
        achievement_speed_king: '速度之王',
        achievement_early_bird: '晨骑达人',
        achievement_energy_saver: '节能先锋',
        achievement_first_ride_desc: '完成第一次骑行',
        achievement_beginner_desc: '累计骑行10公里',
        achievement_advanced_desc: '累计骑行50公里',
        achievement_100km_desc: '累计骑行100公里',
        achievement_pro_desc: '累计骑行500公里',
        achievement_1000km_desc: '累计骑行1000公里',
        achievement_regular_desc: '完成10次骑行',
        achievement_loyal_desc: '完成50次骑行',
        achievement_eco_master_desc: '使用ECO模式骑行20公里',
        achievement_speed_king_desc: '达到最高速度40km/h',
        achievement_early_bird_desc: '完成5次早晨骑行',
        achievement_energy_saver_desc: '单次骑行结束时电量>70%'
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
        history_records: 'Ride Records',
        history_recordsCount: '{count} Records',
        history_emptyHint: 'Start your first ride!',
        history_rideNumber: 'Ride #{number}',
        history_totalDistanceKm: 'Total Distance (km)',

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
        device_pair: 'Pair',
        device_reconnect: 'Reconnect',
        device_lastConnected: 'Last Connected',
        device_noResults: 'No matching models found',
        device_showcase_title: 'Featured Models',
        device_showcase_subtitle: 'Top 4 Star Products',
        device_spec_battery: 'Battery',
        device_spec_weight: 'Weight',
        device_spec_range: 'Range',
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

        // Leaderboard
        leaderboard_title: 'Leaderboard',
        leaderboard_weekly: 'This Week',
        leaderboard_total: 'All Time',
        leaderboard_weeklyRank: 'Weekly Rank',
        leaderboard_totalRank: 'Total Rank',
        leaderboard_yourRank: 'Your Rank',
        leaderboard_notRanked: 'Start riding to compete on the leaderboard!',
        leaderboard_noData: 'No ranking data available',
        leaderboard_loadError: 'Failed to load, please try again',
        leaderboard_rank: 'Rank #{rank}',
        leaderboard_me: 'Me',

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
        map_loadError: 'Failed to load map',
        map_initError: 'Failed to initialize map',
        map_startPoint: 'Start Point',
        map_endPoint: 'End Point',
        map_startMarker: 'S',
        map_endMarker: 'E',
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

        // Ride Details
        detail_title: 'Ride Details',
        detail_totalDistance: 'Total Distance',
        detail_duration: 'Duration',
        detail_avgSpeed: 'Avg Speed',
        detail_calories: 'Calories Burned',
        detail_startTime: 'Start Time',
        detail_endTime: 'End Time',
        detail_assistMode: 'Assist Mode',
        detail_noGpsRoute: 'This ride has no GPS route',

        // Login Page
        login_title: 'Riding Assistant',
        login_tagline: 'Smart Riding · Enjoy Life',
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
        challenge_todayRide: '🚴 Today\'s Ride Goal',
        challenge_consecutiveRide: '⏱️ Continuous Ride',
        challenge_ecoMaster: '⚡ Eco Master',
        challenge_rideProgress: 'Ride',
        challenge_consecutiveDesc: 'Ride continuously for 30 minutes (Current:',
        challenge_ecoDesc: 'Use ECO mode for 5km (Current:',
        challenge_reward: '🏆',
        achievement_unlocked: 'Unlocked',
        achievement_locked: 'Locked',
        achievement_badges: 'Achievement Badges',
        achievement_count: 'Unlocked',
        achievement_unlocked_title: 'Achievement Unlocked!',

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
        modal_close: '×',
        modal_back: 'Back',

        // Chat
        chat_username: 'Username',
        chat_inputPlaceholder: 'Type a message...',

        // Shop
        shop_title: '🏪 BESV Shop',
        shop_virtualItems: 'Virtual Items',
        shop_merchandise: 'BESV Merchandise',
        shop_featureUnlocks: 'Feature Unlocks',
        shop_confirmPurchase: 'Confirm Purchase',
        shop_itemName: 'Item Name',
        shop_itemDesc: 'Item Description',
        shop_price: 'Price:',
        shop_balance: 'Current Balance:',
        shop_confirm: 'Confirm Purchase',
        shop_stock: 'Stock:',
        shop_already_owned: 'You already own this item!',

        // Sign In
        signIn_title: '📅 Daily Check-in',
        signIn_consecutive: 'Consecutive Check-ins',
        signIn_days: 'Days',
        signIn_bonus: 'Bonus',
        signIn_now: 'Check In Now',

        // Post Detail
        postDetail_title: 'Post Details',
        postDetail_allComments: 'All Comments',
        postDetail_commentsCount: 'comments',
        postDetail_commentPlaceholder: 'Say something...',
        postDetail_like: '👍',
        postDetail_comment: '💬',
        postDetail_share: '↗️ Share',

        // Share
        share_rideComplete: '🚴 I just completed a great ride!',
        share_distance: '📍 Distance:',
        share_duration: '⏱️ Duration:',
        share_avgSpeed: '⚡ Avg Speed:',
        share_hashtags: '#BESVRide #EBike',
        share_title: 'BESV Ride Record',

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
        alert_purchaseSuccess: '🎉 Purchase Successful!\n\nReceived: {icon} {name}\nRemaining Coins: 💎 {coins}',
        alert_alreadySignedIn: 'Already signed in today!',
        alert_signInSuccess: '✅ Check-in Successful!\n\nReward: 💎 {reward} Coins\nConsecutive Days: {days}',
        alert_earningInfo: '💎 How to Earn Coins:\n\n1. Daily Check-in: 10-50 coins\n2. Complete Rides: 10 coins per km\n3. Unlock Achievements: 50-200 coins\n4. Complete Challenges: 100-500 coins\n\nStart riding to earn more rewards!',

        // Theme Toggle
        theme_nightMode: '🌙 Night Mode',
        theme_lightMode: '☀️ Light Mode',
        theme_switchToLight: 'Switch to Light Mode',
        theme_switchToDark: 'Switch to Night Mode',

        // Time
        time_hoursAgo: 'hours ago',
        time_yesterday: 'Yesterday',
        time_minutesAgo: 'minutes ago',
        time_justNow: 'Just now',
        time_today: 'Today',
        time_daysAgo: '{days} days ago',
        time_hours: 'hours',
        time_minutes: 'minutes',
        time_hoursShort: 'h',
        time_minutesShort: 'min',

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

        // Bike Models - 18 Real BESV Models
        // J Series (4 models)
        model_jf1: 'JF1',
        model_jr1: 'JR1',
        model_jg1: 'JG1',
        model_jgr1: 'JGR1.1',
        model_jf1_type: 'City Commuter',
        model_jr1_type: 'Sport Racing',
        model_jg1_type: 'Gravel Road',
        model_jgr1_type: 'Performance Gravel',
        model_jf1_desc: 'Easily navigate the city, smart commuting choice',
        model_jr1_desc: 'Road sport, ultimate speed experience',
        model_jg1_desc: 'Multi-terrain adaptation, gravel adventure weapon',
        model_jgr1_desc: 'Enhanced performance, competition-level gravel bike',

        // CF Series (2 models)
        model_cf1_lena: 'CF1 LENA',
        model_cf1_lino: 'CF1 LINO',
        model_cf1_lena_type: 'Elegant City',
        model_cf1_lino_type: 'City Elite',
        model_cf1_lena_desc: 'Elegant design, exclusive for urban women',
        model_cf1_lino_desc: 'MotoGP craft, city elite choice',

        // PS Series (4 models)
        model_psa1: 'PSA1',
        model_psa2: 'PSA2',
        model_psf1: 'PSF1',
        model_psf2: 'PSF2',
        model_psa1_type: 'Compact City',
        model_psa2_type: 'AI Compact',
        model_psf1_type: 'Folding Portable',
        model_psf2_type: 'AI Folding',
        model_psa1_desc: '20-inch wheels, agile city commute',
        model_psa2_desc: 'AI learning mode, smart riding experience',
        model_psf1_desc: 'Light and foldable, travel anytime anywhere',
        model_psf2_desc: 'AI smart folding, premium portable choice',

        // TR Series (2 models)
        model_trs1_3: 'TRS1.3',
        model_trx_urban: 'TRX URBAN 1.3',
        model_trs1_3_type: 'Full Suspension MTB',
        model_trx_urban_type: 'Urban MTB',
        model_trs1_3_desc: 'Full suspension system, conquer extreme terrain',
        model_trx_urban_desc: 'Hardtail MTB, urban and off-road dual-use',

        // SMALO Series (2 models)
        model_lx2: 'SMALO LX2',
        model_px2: 'SMALO PX2',
        model_lx2_type: 'AI Long-Range',
        model_px2_type: 'AI Portable',
        model_lx2_desc: 'AI-powered, 119km ultra-long range',
        model_px2_desc: 'AI smart, 20-inch portable design',

        // VOTANI Series (4 models)
        model_f3: 'VOTANI F3',
        model_h3: 'VOTANI H3',
        model_q3: 'VOTANI Q3',
        model_q5: 'VOTANI Q5',
        model_f3_type: 'Dutch Folding',
        model_h3_type: 'Dutch Mini',
        model_q3_type: 'Dutch City',
        model_q5_type: 'Dutch Comfort',
        model_f3_desc: 'Dutch design, lightweight folding',
        model_h3_desc: 'Classic basket, Dutch charm',
        model_q3_desc: 'Low step-through, elegant comfort',
        model_q5_desc: '86km range, family ride choice',

        // Bike Filters
        filter_all: 'All',
        filter_city: 'City',
        filter_sport: 'Sport',
        filter_mountain: 'Mountain',
        filter_folding: 'Folding',
        search_placeholder: 'Search models...',
        series_all: 'All',
        series_j: 'J Series',
        series_cf: 'CF Series',
        series_ps: 'PS Series',
        series_tr: 'TR Series',
        series_smalo: 'SMALO',
        series_votani: 'VOTANI',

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

// 工具函数：翻译助力模式
function translateAssistMode(mode, lang = 'zh') {
    const t = i18n[lang] || i18n.zh;
    const modeMap = {
        'ECO': t.assist_eco_full,
        'NORMAL': t.assist_normal_full,
        'SPORT': t.assist_sport_full,
        'TURBO': t.assist_turbo_full
    };
    return modeMap[mode.toUpperCase()] || mode;
}

// 工具函数：根据当前语言格式化日期时间
function formatDateTime(date, lang = 'zh') {
    const locale = lang === 'zh' ? 'zh-CN' : 'en-US';
    return date.toLocaleString(locale);
}

// 切换语言函数
function switchLanguage(lang) {
    const t = i18n[lang] || i18n.zh;

    // 更新导航栏
    const navLabels = document.querySelectorAll('.nav-label');
    if (navLabels[0]) navLabels[0].textContent = t.nav_ride;
    if (navLabels[1]) navLabels[1].textContent = t.nav_history;
    if (navLabels[2]) navLabels[2].textContent = t.nav_community;
    if (navLabels[3]) navLabels[3].textContent = t.nav_device;
    if (navLabels[4]) navLabels[4].textContent = t.nav_profile;

    // 更新骑行页面
    const rideTitle = document.querySelector('#ridePage h1');
    if (rideTitle) rideTitle.textContent = t.ride_title;

    // 更新助力模式标签
    const assistModeLabel = document.querySelector('.assist-mode-panel .data-label');
    if (assistModeLabel) assistModeLabel.textContent = t.assist_mode;

    // 更新助力模式按钮
    const assistButtons = document.querySelectorAll('.assist-btn');
    assistButtons.forEach(btn => {
        const mode = btn.getAttribute('data-mode');
        if (mode === 'eco') btn.textContent = t.assist_eco;
        else if (mode === 'normal') btn.textContent = t.assist_normal;
        else if (mode === 'sport') btn.textContent = t.assist_sport;
        else if (mode === 'turbo') btn.textContent = t.assist_turbo;
    });

    // 更新助力模式按钮（mode-name）
    const modeNames = document.querySelectorAll('.mode-name');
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

    // 更新骑行页面数据标签
    const dataLabels = document.querySelectorAll('.data-label');
    dataLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text === '速度' || text === 'Speed') label.textContent = t.ride_speed;
        else if (text === '距离' || text === 'Distance') label.textContent = t.ride_distance;
        else if (text === '时间' || text === 'Time') label.textContent = t.ride_time;
        else if (text === '卡路里' || text === 'Calories') label.textContent = t.ride_calories;
        else if (text === '平均速度' || text === 'Avg Speed') label.textContent = t.ride_avgSpeed;
    });

    // 更新按钮文本
    const btnTexts = document.querySelectorAll('.btn-text');
    btnTexts.forEach(btnText => {
        const text = btnText.textContent.trim();
        if (text === '开始骑行' || text === 'Start Ride') btnText.textContent = t.ride_start;
        else if (text === '暂停' || text === 'Pause') btnText.textContent = t.ride_pause;
        else if (text === '结束' || text === 'End Ride') btnText.textContent = t.ride_stop;
    });

    // 更新历史页面
    const historyTitle = document.querySelector('#historyPage h1');
    if (historyTitle) historyTitle.textContent = t.history_title;

    // 更新历史页面统计
    const statsTitle = document.querySelector('.stats-title');
    if (statsTitle) {
        const text = statsTitle.textContent.trim();
        if (text === '本月统计' || text === 'Monthly Stats') {
            statsTitle.textContent = t.history_monthStats;
        }
    }

    const statsPeriod = document.querySelector('.stats-period');
    if (statsPeriod) {
        const text = statsPeriod.textContent.trim();
        if (text.includes('2025年10月') || text.includes('October 2025')) {
            statsPeriod.textContent = t.history_period;
        }
    }

    // 更新历史页面统计标签
    const statLabels = document.querySelectorAll('.stat-label');
    statLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text.includes('总里程') || text.includes('Total Distance')) {
            label.textContent = `${t.history_totalDistance} (km)`;
        } else if (text.includes('骑行次数') || text.includes('Rides')) {
            label.textContent = t.history_totalRides;
        } else if (text.includes('骑行时长') || text.includes('Ride Time')) {
            label.textContent = t.history_totalTime;
        }
    });

    // 更新挑战标题
    const challengeTitles = document.querySelectorAll('.challenge-title');
    challengeTitles.forEach(title => {
        const text = title.textContent.trim();
        if (text.includes('今日骑行目标') || text.includes('Today\'s Ride Goal')) {
            title.textContent = `🚴 ${t.history_todayGoal}`;
        } else if (text.includes('连续骑行') || text.includes('Continuous Ride')) {
            title.textContent = `⏱️ ${t.history_consecutiveRide}`;
        }
    });

    // 更新骑行记录标题
    const ridesHistoryTitle = document.querySelector('.rides-history-section .achievements-title');
    if (ridesHistoryTitle) {
        const text = ridesHistoryTitle.textContent.trim();
        if (text === '骑行记录' || text === 'Ride Records') {
            ridesHistoryTitle.textContent = t.history_records;
        }
    }

    // 更新社区页面
    const communityTitle = document.querySelector('#communityPage h1');
    if (communityTitle) communityTitle.textContent = t.community_title;

    const communityTabs = document.querySelectorAll('.community-tab');
    if (communityTabs[0]) communityTabs[0].textContent = t.community_posts;
    if (communityTabs[1]) communityTabs[1].textContent = t.community_routes;
    if (communityTabs[2]) communityTabs[2].textContent = t.community_teams;

    // 更新设备页面
    const deviceTitle = document.querySelector('#devicePage h1');
    if (deviceTitle) deviceTitle.textContent = t.device_title;

    // 更新设备页面元素
    const deviceStatusTitle = document.querySelector('.device-status-title');
    if (deviceStatusTitle) {
        const text = deviceStatusTitle.textContent.trim();
        if (text === '已连接设备' || text === 'Connected Device') {
            deviceStatusTitle.textContent = t.device_connected;
        }
    }

    const disconnectBtn = document.getElementById('disconnectBtn');
    if (disconnectBtn) {
        const text = disconnectBtn.textContent.trim();
        if (text === '断开' || text === 'Disconnect') {
            disconnectBtn.textContent = t.device_disconnect;
        }
    }

    const deviceInfoLabels = document.querySelectorAll('.device-info-label');
    deviceInfoLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text === '型号' || text === 'Model') label.textContent = t.device_model;
        else if (text === '电池' || text === 'Battery') label.textContent = t.device_battery;
        else if (text === '固件版本' || text === 'Firmware') label.textContent = t.device_firmware;
        else if (text === '信号强度' || text === 'Signal') label.textContent = t.device_signal;
    });

    const deviceSignalValue = document.querySelectorAll('.device-info-value');
    deviceSignalValue.forEach(value => {
        const text = value.textContent.trim();
        if (text === '强' || text === 'Strong') value.textContent = t.device_signalStrong;
    });

    const sectionTitle = document.querySelector('.section-title');
    if (sectionTitle) {
        const text = sectionTitle.textContent.trim();
        if (text === '选择您的BESV车型' || text === 'Select Your BESV Model') {
            sectionTitle.textContent = t.device_selectModel;
        }
    }


    // 更新热门车型展示卡片（按顺序：JGR1.1, TRX URBAN 1.3, PSF2, SMALO LX2）
    const bikeShowcaseTypes = document.querySelectorAll('.bike-showcase-type');
    if (bikeShowcaseTypes.length >= 4) {
        bikeShowcaseTypes[0].textContent = t.model_jgr1_type;
        bikeShowcaseTypes[1].textContent = t.model_trx_urban_type;
        bikeShowcaseTypes[2].textContent = t.model_psf2_type;
        bikeShowcaseTypes[3].textContent = t.model_lx2_type;
    }

    const bikeShowcaseDescs = document.querySelectorAll('.bike-showcase-desc');
    if (bikeShowcaseDescs.length >= 4) {
        bikeShowcaseDescs[0].textContent = t.model_jgr1_desc;
        bikeShowcaseDescs[1].textContent = t.model_trx_urban_desc;
        bikeShowcaseDescs[2].textContent = t.model_psf2_desc;
        bikeShowcaseDescs[3].textContent = t.model_lx2_desc;
    }

    // 更新车型系列标签
    const seriesTabs = document.querySelectorAll('.series-tab .tab-text');
    seriesTabs.forEach(tab => {
        const text = tab.textContent.trim();
        if (text === '全部' || text === 'All') tab.textContent = t.series_all;
        else if (text === 'J系列' || text === 'J Series') tab.textContent = t.series_j;
        else if (text === 'CF系列' || text === 'CF Series') tab.textContent = t.series_cf;
        else if (text === 'PS系列' || text === 'PS Series') tab.textContent = t.series_ps;
        else if (text === 'TR系列' || text === 'TR Series') tab.textContent = t.series_tr;
        else if (text === 'SMALO' || text === 'SMALO') tab.textContent = t.series_smalo;
        else if (text === 'VOTANI' || text === 'VOTANI') tab.textContent = t.series_votani;
    });

    // 更新类型筛选下拉框选项
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        const options = categoryFilter.querySelectorAll('option');
        options.forEach(option => {
            const value = option.value;
            if (value === 'all') option.textContent = t.filter_all;
            else if (value === 'city') option.textContent = t.filter_city;
            else if (value === 'sport') option.textContent = t.filter_sport;
            else if (value === 'mountain') option.textContent = t.filter_mountain;
            else if (value === 'folding') option.textContent = t.filter_folding;
        });
    }

    // 更新搜索框占位符
    const bikeSearch = document.getElementById('bikeSearch');
    if (bikeSearch) {
        bikeSearch.placeholder = t.search_placeholder;
    }

    // 更新扫描文本
    const scanText = document.querySelector('.scan-text');
    if (scanText) {
        const text = scanText.textContent.trim();
        if (text === '正在搜索设备...' || text === 'Searching for devices...') {
            scanText.textContent = t.device_searching;
        }
    }

    // 更新配对文本
    const pairingText = document.querySelector('.pairing-text');
    if (pairingText) {
        const text = pairingText.textContent.trim();
        if (text === '正在配对...' || text === 'Pairing...') {
            pairingText.textContent = t.device_pairing;
        }
    }

    // 更新返回车型选择按钮
    const backToModelsBtn = document.getElementById('backToModelsBtn');
    if (backToModelsBtn) {
        const text = backToModelsBtn.textContent.trim();
        if (text === '返回车型选择' || text === 'Back to Model Selection') {
            backToModelsBtn.textContent = t.device_backToModels;
        }
    }

    // 更新热门车型推荐标题
    const showcaseTitles = document.querySelectorAll('.achievements-title');
    showcaseTitles.forEach(title => {
        const text = title.textContent.trim();
        if (text === '热门车型推荐' || text === 'Featured Models') {
            title.textContent = t.device_showcase_title;
        } else if (text === '连接历史' || text === 'Connection History') {
            title.textContent = t.device_connectionHistory;
        }
    });

    // 更新热门车型推荐副标题
    const showcaseSubtitle = document.querySelector('.achievements-subtitle');
    if (showcaseSubtitle) {
        const text = showcaseSubtitle.textContent.trim();
        if (text === '精选4款明星产品' || text === 'Top 4 Star Products') {
            showcaseSubtitle.textContent = t.device_showcase_subtitle;
        }
    }

    // 更新个人中心
    const profileTitle = document.querySelector('#profilePage h1');
    if (profileTitle) profileTitle.textContent = t.profile_title;

    // 更新个人中心元素
    const statMiniLabels = document.querySelectorAll('.stat-mini-label');
    statMiniLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text === '骑行次数' || text === 'Rides') label.textContent = t.profile_rides;
        else if (text.includes('总里程') || text.includes('Total Distance')) label.textContent = t.profile_totalDistance;
    });

    const coinsLabel = document.querySelector('.coins-label');
    if (coinsLabel) {
        const text = coinsLabel.textContent.trim();
        if (text === '骑行币' || text === 'Ride Coins') {
            coinsLabel.textContent = t.profile_coins;
        }
    }

    const earnCoinsBtn = document.getElementById('earnCoinsBtn');
    if (earnCoinsBtn) {
        const text = earnCoinsBtn.textContent.trim();
        if (text === '赚取' || text === 'Earn') {
            earnCoinsBtn.textContent = t.profile_earn;
        }
    }

    const shopBtnSpan = document.querySelector('#openShopBtn span:not(.shop-icon)');
    if (shopBtnSpan) {
        const text = shopBtnSpan.textContent.trim();
        if (text === '我的商城' || text === 'My Shop') {
            shopBtnSpan.textContent = t.profile_shop;
        }
    }

    const signInBtnSpan = document.querySelector('#signInBtn span:not(.shop-icon)');
    if (signInBtnSpan) {
        const text = signInBtnSpan.textContent.trim();
        if (text === '每日签到' || text === 'Daily Check-in') {
            signInBtnSpan.textContent = t.profile_signIn;
        }
    }


    // 更新设置页面
    const settingsTitle = document.querySelector('#settingsPage h1');
    if (settingsTitle) settingsTitle.textContent = t.settings_title;

    const settingsThemeStatus = document.getElementById('settingsThemeStatus');
    if (settingsThemeStatus) {
        const isDark = AppState.theme === 'dark';
        settingsThemeStatus.textContent = isDark ? t.settings_themeOn : t.settings_themeOff;
    }

    // 更新设置页面的所有标题
    const settingsThemeTitles = document.querySelectorAll('.settings-theme-title');
    settingsThemeTitles.forEach(title => {
        const text = title.textContent.trim();
        // 深色模式
        if (text === '深色模式' || text === 'Dark Mode') title.textContent = t.settings_theme;
        // 通知设置
        else if (text === '推送通知' || text === 'Push Notifications') title.textContent = t.settings_pushNotification;
        else if (text === '骑行提醒' || text === 'Ride Reminders') title.textContent = t.settings_rideReminder;
        else if (text === '社区互动' || text === 'Social Interactions') title.textContent = t.settings_socialNotification;
        // 隐私设置
        else if (text === '公开骑行数据' || text === 'Public Ride Data') title.textContent = t.settings_publicData;
        else if (text === '动态可见性' || text === 'Post Visibility') title.textContent = t.settings_visibility;
        else if (text === '允许陌生人关注' || text === 'Allow Strangers to Follow') title.textContent = t.settings_allowFollow;
        // 偏好设置
        else if (text === '语言' || text === 'Language') title.textContent = t.settings_language;
        else if (text === '距离单位' || text === 'Distance Unit') title.textContent = t.settings_distanceUnit;
        // 关于
        else if (text === '版本' || text === 'Version') title.textContent = t.settings_version;
        else if (text === '用户协议' || text === 'User Agreement') title.textContent = t.settings_userAgreement;
        else if (text === '隐私政策' || text === 'Privacy Policy') title.textContent = t.settings_privacyPolicy;
        else if (text === '开源许可' || text === 'Open Source License') title.textContent = t.settings_openSourceLicense;
    });

    // 更新设置分组标题
    const settingsTitles = document.querySelectorAll('.achievements-title');
    settingsTitles.forEach(title => {
        const text = title.textContent.trim();
        if (text === '外观' || text === 'Appearance') title.textContent = t.settings_appearance;
        else if (text === '通知' || text === 'Notifications') title.textContent = t.settings_notification;
        else if (text === '隐私' || text === 'Privacy') title.textContent = t.settings_privacy;
        else if (text === '偏好' || text === 'Preferences') title.textContent = t.settings_preferences;
        else if (text === '关于' || text === 'About') title.textContent = t.settings_about;
        else if (text.includes('成就勋章') || text.includes('Achievement Badges')) title.textContent = t.achievement_badges;
        else if (text.includes('每日挑战') || text.includes('Daily Challenges')) title.textContent = t.challenge_dailyTitle;
        else if (text.includes('BESV 车型') || text.includes('BESV Models')) title.textContent = t.device_besvModels;
        else if (text.includes('连接历史') || text.includes('Connection History')) title.textContent = t.device_connectionHistory;
        else if (text.includes('本周排行榜') || text.includes('Weekly Leaderboard')) title.textContent = t.profile_leaderboard;
    });

    // 更新可见性选项（动态匹配现有文本）
    const privacyOptions = document.querySelectorAll('#privacySelect option');
    privacyOptions.forEach(option => {
        if (option.value === 'public') option.textContent = t.visibility_public;
        else if (option.value === 'friends') option.textContent = t.visibility_friends;
        else if (option.value === 'private') option.textContent = t.visibility_private;
    });

    // 更新退出登录
    const logoutTitle = document.querySelector('.settings-logout-title');
    if (logoutTitle) logoutTitle.textContent = t.settings_logout;

    const logoutDesc = document.querySelector('.settings-logout-desc');
    if (logoutDesc) logoutDesc.textContent = t.logout_desc;

    // 更新骑行屏幕标签
    const ridingMetricLabels = document.querySelectorAll('.riding-metric-label');
    ridingMetricLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text.includes('心率') || text.includes('Heart Rate')) {
            label.textContent = `${t.riding_heartRate} (bpm)`;
        } else if (text.includes('速度') || text.includes('Speed')) {
            if (!text.includes('平均') && !text.includes('Avg')) {
                label.textContent = `${t.ride_speed} (km/h)`;
            }
        } else if (text.includes('踏频') || text.includes('Cadence')) {
            label.textContent = `${t.riding_cadence} (rpm)`;
        }
    });

    const ridingStatLabels = document.querySelectorAll('.riding-stat-label');
    ridingStatLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text.includes('平均速度') || text.includes('Avg Speed')) {
            label.textContent = `${t.riding_avgSpeedLabel} (km/h)`;
        } else if (text.includes('运动时长') || text.includes('Duration')) {
            label.textContent = t.riding_duration;
        } else if (text.includes('距离') || text.includes('Distance')) {
            label.textContent = `${t.riding_distanceLabel} (km)`;
        }
    });

    // 更新地图加载提示
    const mapPlaceholder = document.querySelector('.map-placeholder p');
    if (mapPlaceholder) {
        const text = mapPlaceholder.textContent.trim();
        if (text.includes('地图加载') || text.includes('Loading map')) {
            mapPlaceholder.textContent = t.map_loading;
        }
    }

    // 更新设备页面标题和其他section-title
    const sectionTitles = document.querySelectorAll('.section-title');
    sectionTitles.forEach(title => {
        const text = title.textContent.trim();
        if (text.includes('选择您的BESV车型') || text.includes('Select Your BESV Model')) {
            title.textContent = t.device_selectModel;
        }
    });

    // 更新成就计数文本
    const achievementCount = document.getElementById('achievementCount');
    if (achievementCount) {
        const matches = achievementCount.textContent.match(/(\d+)\/(\d+)/);
        if (matches) {
            achievementCount.textContent = `${matches[0]} ${t.achievement_count}`;
        }
    }


    // 更新电池续航提示
    const batteryStatus = document.querySelector('.battery-status');
    if (batteryStatus) {
        const text = batteryStatus.textContent.trim();
        if (text.includes('预计续航') || text.includes('Est. Range')) {
            const km = text.match(/\d+/);
            if (km) {
                batteryStatus.textContent = `${t.battery_range} ${km[0]}km`;
            }
        }
    }

    // 更新设置描述
    const settingsDescs = document.querySelectorAll('.settings-theme-desc');
    settingsDescs.forEach(desc => {
        const text = desc.textContent.trim();
        if (text.includes('接收应用通知') || text.includes('Receive app')) {
            desc.textContent = t.desc_notification;
        } else if (text.includes('每日骑行') || text.includes('Daily ride')) {
            desc.textContent = t.desc_reminder;
        } else if (text.includes('点赞、评论') || text.includes('Likes and comments')) {
            desc.textContent = t.desc_social;
        } else if (text.includes('他人可查看') || text.includes('Others can view')) {
            desc.textContent = t.desc_publicData;
        } else if (text.includes('谁可以看') || text.includes('Who can see')) {
            desc.textContent = t.desc_visibility;
        } else if (text.includes('任何人都可以') || text.includes('Anyone can follow')) {
            desc.textContent = t.desc_allowFollow;
        } else if (text.includes('应用显示语言') || text.includes('App display language')) {
            desc.textContent = t.desc_language;
        } else if (text.includes('公里或英里') || text.includes('Kilometers or miles')) {
            desc.textContent = t.desc_unit;
        } else if (text === 'v1.0.0') {
            desc.textContent = t.desc_version;
        }
    });

    // 更新骑行总结页面
    const summaryTitle = document.querySelector('.summary-title');
    if (summaryTitle) {
        const text = summaryTitle.textContent.trim();
        if (text === '骑行完成！' || text === 'Ride Complete!') {
            summaryTitle.textContent = t.summary_title;
        }
    }

    const summarySubtitle = document.querySelector('.summary-subtitle');
    if (summarySubtitle) {
        const text = summarySubtitle.textContent.trim();
        if (text === '又完成了一次精彩的骑行' || text === 'Another great ride completed') {
            summarySubtitle.textContent = t.summary_subtitle;
        }
    }

    // 更新骑行总结统计标签
    const summaryStatLabels = document.querySelectorAll('.stat-label');
    summaryStatLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text.includes('总里程') || text.includes('Total Distance')) {
            label.textContent = `${t.summary_totalDistance} (km)`;
        } else if (text === '骑行时长' || text === 'Duration') {
            label.textContent = t.summary_duration;
        }
    });

    // 更新骑行总结详细标签
    const statItemLabels = document.querySelectorAll('.stat-item-label');
    statItemLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text === '平均速度' || text === 'Avg Speed') label.textContent = t.summary_avgSpeed;
        else if (text === '最高速度' || text === 'Max Speed') label.textContent = t.summary_maxSpeed;
        else if (text === '消耗卡路里' || text === 'Calories Burned') label.textContent = t.summary_calories;
        else if (text === '助力模式' || text === 'Assist Mode') label.textContent = t.summary_assistMode;
    });

    // 更新骑行总结按钮
    const summaryShareBtn = document.querySelector('#summaryShareBtn span');
    if (summaryShareBtn) {
        const text = summaryShareBtn.textContent.trim();
        if (text === '分享' || text === 'Share') {
            summaryShareBtn.textContent = t.summary_share;
        }
    }

    const summarySaveBtn = document.querySelector('#summarySaveBtn span');
    if (summarySaveBtn) {
        const text = summarySaveBtn.textContent.trim();
        if (text === '保存记录' || text === 'Save Record') {
            summarySaveBtn.textContent = t.summary_save;
        }
    }

    const summaryCloseBtn = document.getElementById('closeSummaryBtn');
    if (summaryCloseBtn) {
        const text = summaryCloseBtn.textContent.trim();
        if (text === '完成' || text === 'Done') {
            summaryCloseBtn.textContent = t.summary_done;
        }
    }

    // 更新登录页面
    const loginBrandTagline = document.querySelector('.brand-tagline');
    if (loginBrandTagline) {
        const text = loginBrandTagline.textContent.trim();
        if (text.includes('智能骑行') || text.includes('Smart Riding')) {
            loginBrandTagline.textContent = t.login_tagline;
        }
    }

    const loginTitle = document.querySelector('.login-title');
    if (loginTitle) {
        const text = loginTitle.textContent.trim();
        if (text === '欢迎回来' || text === 'Welcome Back') {
            loginTitle.textContent = t.login_welcome;
        }
    }

    const loginSubtitle = document.querySelector('.login-subtitle');
    if (loginSubtitle) {
        const text = loginSubtitle.textContent.trim();
        if (text.includes('登录开始') || text.includes('Log in to start')) {
            loginSubtitle.textContent = t.login_subtitle;
        }
    }

    const formLabels = document.querySelectorAll('.form-label span:not(.label-icon)');
    formLabels.forEach(label => {
        const text = label.textContent.trim();
        if (text === '手机号' || text === 'Phone Number') label.textContent = t.login_phone;
        else if (text === '密码' || text === 'Password') label.textContent = t.login_password;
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
        if (text === '记住我' || text === 'Remember Me') {
            rememberMeLabel.textContent = t.login_rememberMe;
        }
    }

    const forgotPasswordLink = document.querySelector('.form-options .link-text');
    if (forgotPasswordLink) {
        const text = forgotPasswordLink.textContent.trim();
        if (text.includes('忘记密码') || text.includes('Forgot Password')) {
            forgotPasswordLink.textContent = t.login_forgotPassword;
        }
    }

    const loginBtnSpan = document.querySelector('.btn-login span');
    if (loginBtnSpan) {
        const text = loginBtnSpan.textContent.trim();
        if (text === '登录' || text === 'Login') {
            loginBtnSpan.textContent = t.login_loginBtn;
        }
    }

    const dividerSpan = document.querySelector('.divider span');
    if (dividerSpan) {
        const text = dividerSpan.textContent.trim();
        if (text === '或' || text === 'or') {
            dividerSpan.textContent = t.login_or;
        }
    }

    const registerBtnSpan = document.querySelector('.btn-register span');
    if (registerBtnSpan) {
        const text = registerBtnSpan.textContent.trim();
        if (text === '注册新账号' || text === 'Register New Account') {
            registerBtnSpan.textContent = t.login_registerBtn;
        }
    }

    // 更新弹窗标题
    const modalTitles = document.querySelectorAll('.modal-title');
    modalTitles.forEach(title => {
        const text = title.textContent.trim();
        if (text === '发布内容' || text === 'Publish Content') title.textContent = t.modal_publishContent;
        else if (text === '确认购买' || text === 'Confirm Purchase') title.textContent = t.shop_confirmPurchase;
        else if (text.includes('BESV商城') || text.includes('BESV Shop')) title.textContent = t.shop_title;
        else if (text.includes('每日签到') || text.includes('Daily Check-in')) title.textContent = t.signIn_title;
        else if (text === '动态详情' || text === 'Post Details') title.textContent = t.postDetail_title;
    });

    // 更新商城分类标签
    const shopTabs = document.querySelectorAll('.shop-tab');
    if (shopTabs.length > 0) {
        shopTabs.forEach(tab => {
            const category = tab.dataset.category;
            if (category === 'avatar') tab.textContent = t.shop_virtualItems;
            else if (category === 'product') tab.textContent = t.shop_merchandise;
            else if (category === 'unlock') tab.textContent = t.shop_featureUnlocks;
        });
    }

    // 更新购买确认弹窗
    const priceLabel = document.querySelector('.price-label');
    if (priceLabel) {
        const text = priceLabel.textContent.trim();
        if (text === '价格:' || text === 'Price:') {
            priceLabel.textContent = t.shop_price;
        }
    }

    const purchaseBalance = document.querySelector('.purchase-balance');
    if (purchaseBalance) {
        const span = purchaseBalance.querySelector('span:first-child');
        if (span) {
            const text = span.textContent.trim();
            if (text === '当前余额:' || text === 'Current Balance:') {
                span.textContent = t.shop_balance + ' ';
            }
        }
    }

    const cancelPurchaseBtn = document.getElementById('cancelPurchaseBtn');
    if (cancelPurchaseBtn) {
        const text = cancelPurchaseBtn.textContent.trim();
        if (text === '取消' || text === 'Cancel') {
            cancelPurchaseBtn.textContent = t.modal_cancel;
        }
    }

    const confirmPurchaseBtn = document.getElementById('confirmPurchaseBtn');
    if (confirmPurchaseBtn) {
        const text = confirmPurchaseBtn.textContent.trim();
        if (text === '确认购买' || text === 'Confirm Purchase') {
            confirmPurchaseBtn.textContent = t.shop_confirm;
        }
    }

    // 重新渲染带有i18n的内容
    if (document.getElementById('shopItemsGrid') && !document.getElementById('shopModal').classList.contains('hidden')) {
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

    // 刷新骑行记录列表以应用新语言
    if (window.firebaseAuthManager && window.firebaseAuthManager.getCurrentUser()) {
        loadRidesHistory().catch(err => console.log('刷新骑行记录时出错:', err));
    }

    console.log('Language switched to:', lang);
}

// ========== 启动页和登录逻辑 ==========

// 启动页面控制
function showSplashScreen() {
    const splashScreen = document.getElementById('splashScreen');
    const loginScreen = document.getElementById('loginScreen');
    const bottomNav = document.getElementById('bottomNav');

    // 确保底部导航栏被隐藏（登录页面不需要导航栏）
    if (bottomNav) {
        bottomNav.classList.add('hidden');
        bottomNav.style.display = 'none';
    }

    // 2秒后隐藏启动页
    setTimeout(() => {
        splashScreen.classList.add('hidden');

        // 检查是否已登录
        const savedUser = localStorage.getItem('besvUser');
        if (savedUser) {
            try {
                AppState.user = JSON.parse(savedUser);
                AppState.isLoggedIn = true;
                showMainApp();
            } catch (e) {
                console.error('加载用户数据失败:', e);
                loginScreen.classList.remove('hidden');
                // 添加登录状态的body类
                document.body.classList.add('login-active');
                // 加载失败时确保导航栏隐藏
                if (bottomNav) {
                    bottomNav.classList.add('hidden');
                    bottomNav.style.display = 'none';
                }
            }
        } else {
            loginScreen.classList.remove('hidden');
            // 添加登录状态的body类
            document.body.classList.add('login-active');
            // 未登录时确保导航栏隐藏
            if (bottomNav) {
                bottomNav.classList.add('hidden');
                bottomNav.style.display = 'none';
            }
        }
    }, 2000);
}

// 显示主应用
function showMainApp() {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('mainContent').classList.remove('hidden');

    // 移除登录状态的body类
    document.body.classList.remove('login-active');

    const bottomNav = document.getElementById('bottomNav');
    bottomNav.classList.remove('hidden');
    bottomNav.style.display = 'flex';

    // 默认显示骑行页面(隐藏其他页面)
    document.querySelectorAll('.page-content').forEach(page => {
        if (page.id === 'ridePage') {
            page.classList.remove('hidden');
        } else {
            page.classList.add('hidden');
        }
    });

    // 设置底部导航的第一个按钮为激活状态
    const firstNavItem = document.querySelector('.nav-item');
    if (firstNavItem) {
        firstNavItem.classList.add('active');
    }

    // 主页面不再显示地图，只有骑行界面才显示地图
    // initMap();
}

// 登录处理
async function handleLogin(event) {
    event.preventDefault();

    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    const phone = document.getElementById('phoneInput').value;
    const password = document.getElementById('passwordInput').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    // 简单的验证
    if (!phone || phone.length !== 11) {
        alert(t.alert_invalidPhone);
        return;
    }

    if (!password || password.length < 6) {
        alert(t.alert_passwordShort);
        return;
    }

    // 显示加载提示
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span>登录中...</span>';
    submitBtn.disabled = true;

    try {
        // 使用Firebase登录
        const result = await window.firebaseAuthManager.login(phone, password);

        if (result.success) {
            console.log('✅ Firebase登录成功:', result.user.uid);

            // 获取用户资料
            const profile = await window.firebaseAuthManager.getUserProfile(result.user.uid);

            // 更新应用状态
            AppState.user = {
                uid: result.user.uid,
                phone: phone,
                name: profile?.displayName || `骑行者${phone.slice(-4)}`,
                avatar: profile?.avatar || '👤',
                loginTime: Date.now(),
                profile: profile
            };
            AppState.isLoggedIn = true;

            // 保存完整用户信息到localStorage（包含uid）
            localStorage.setItem('besvUser', JSON.stringify(AppState.user));
            console.log('💾 用户信息已保存到localStorage，uid:', AppState.user.uid);

            // 如果选择记住我，保存到localStorage
            if (rememberMe) {
                localStorage.setItem('besvRememberMe', 'true');
            }

            // 显示主应用
            showMainApp();

            // 加载用户数据
            await loadUserData();

            console.log('✅ 用户数据加载完成');
        } else {
            // 登录失败
            alert(result.error || '登录失败，请稍后重试');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    } catch (error) {
        console.error('❌ 登录错误:', error);
        alert('登录失败: ' + error.message);
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// 注册按钮处理
function handleRegister() {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    alert(t.alert_registerDev);
}

// 加载用户数据
async function loadUserData() {
    if (!window.firebaseAuthManager || !AppState.isLoggedIn) {
        return;
    }

    try {
        const user = AppState.user;
        const profile = user.profile;

        if (profile) {
            // 更新用户显示信息
            AppState.totalDistance = profile.totalDistance || 0;
            AppState.totalRides = profile.totalRides || 0;
            AppState.totalTime = profile.totalDuration || 0;
            AppState.coins = profile.coins || 0;

            // 更新UI显示
            updateStatsDisplay();
            updateProfileDisplay();

            console.log('✅ 用户数据加载成功');
        }

        // 加载骑行历史记录
        const rideHistory = await window.firebaseAuthManager.getRideHistory(20);
        console.log(`✅ 加载了 ${rideHistory.length} 条骑行记录`);

        // 可以在这里处理骑行历史数据,例如显示在历史页面
        if (rideHistory.length > 0) {
            // TODO: 更新历史页面显示
            console.log('最近的骑行:', rideHistory[0]);
        }

    } catch (error) {
        console.error('❌ 加载用户数据失败:', error);
    }
}

// 更新个人中心显示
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

// 显示设置菜单
function showSettingsMenu() {
    const currentTheme = AppState.theme === 'dark' ? '🌙 夜间模式' : '☀️ 明亮模式';
    const nextTheme = AppState.theme === 'dark' ? '切换到明亮模式' : '切换到夜间模式';

    const menu = `
【设置菜单】

1. 主题设置
   当前: ${currentTheme}
   ${nextTheme}

2. 退出登录

请选择操作:
• 输入 1 切换主题
• 输入 2 退出登录
• 点击"取消"返回
    `.trim();

    const choice = prompt(menu);

    if (choice === '1') {
        toggleTheme();
    } else if (choice === '2') {
        handleLogout();
    }
}

// 切换主题
function toggleTheme() {
    AppState.theme = AppState.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('besvTheme', AppState.theme);
    applyTheme();
}

// 同步所有地图实例的主题
function syncMapTheme(theme) {
    const mapStyle = theme === 'light' ? 'amap://styles/light' : 'amap://styles/dark';

    // 同步骑行实时地图
    if (window.ridingMapInstance && window.ridingMapInstance.setMapStyle) {
        window.ridingMapInstance.setMapStyle(mapStyle);
        console.log(`🗺️ 骑行地图主题已切换为: ${theme}`);
    }

    // 同步MapManager实例（如果使用）
    if (window.mapManager && window.mapManager.isReady()) {
        window.mapManager.setMapStyle(theme);
    }
}

// 应用主题
function applyTheme() {
    if (AppState.theme === 'light') {
        document.body.classList.add('light-mode');
        syncMapTheme('light');
    } else {
        document.body.classList.remove('light-mode');
        syncMapTheme('dark');
    }
}

// ========== 骑行中全屏页面 ==========

// 显示骑行中页面
function showRidingScreen() {
    const ridingScreen = document.getElementById('ridingScreen');
    const mainContent = document.getElementById('mainContent');
    const bottomNav = document.getElementById('bottomNav');

    if (ridingScreen) {
        ridingScreen.classList.remove('hidden');
        mainContent.classList.add('hidden');
        bottomNav.classList.add('hidden');

        // 初始化骑行屏幕的地图
        initRidingScreenMap();

        // 启动设备方向监听
        startDeviceOrientationTracking();

        // 开始更新骑行中页面数据
        startRidingScreenUpdate();
    }
}

// 初始化骑行屏幕的地图
let ridingMapInstance = null;
let ridingMapMarker = null;
let ridingMapPolyline = null;
let ridingRoutePoints = [];

// 方向跟踪相关
let currentHeading = 0; // 当前方向角度（0-360度，0=北）
let lastGPSPosition = null; // 上一个GPS位置，用于计算运动方向
let deviceOrientationHandler = null; // 设备方向监听器

function initRidingScreenMap() {
    console.log('🗺️ 开始初始化骑行屏幕地图...');

    // 如果地图还未初始化，则创建新地图
    if (!ridingMapInstance) {
        const container = document.getElementById('riding-amap-container');
        console.log('📦 地图容器:', container);
        console.log('🌏 AMap对象:', typeof AMap);

        if (container && typeof AMap !== 'undefined') {
            try {
                // 使用当前位置或默认位置
                const center = AppState.currentPosition.lat && AppState.currentPosition.lng
                    ? [AppState.currentPosition.lng, AppState.currentPosition.lat]
                    : [120.153576, 30.287459];

                console.log('📍 地图中心点:', center);

                // 等待一小段时间确保 DOM 完全渲染
                setTimeout(() => {
                    ridingMapInstance = new AMap.Map('riding-amap-container', {
                        zoom: 16,
                        center: center,
                        viewMode: '2D',
                        pitch: 0,
                        rotation: 0,
                        mapStyle: AppState.theme === 'light' ? 'amap://styles/light' : 'amap://styles/dark',
                        showIndoorMap: false,
                        features: ['bg', 'road', 'building']
                    });

                    console.log('✅ 骑行屏幕地图初始化成功', ridingMapInstance);

                    // 添加定位按钮事件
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
                console.error('❌ 骑行屏幕地图初始化失败:', error);
            }
        } else {
            if (!container) console.error('❌ 找不到地图容器 #riding-amap-container');
            if (typeof AMap === 'undefined') console.error('❌ AMap 对象未定义');
        }
    } else {
        console.log('ℹ️ 地图已存在，更新中心点');
        // 如果地图已存在，更新中心点
        if (AppState.currentPosition.lat && AppState.currentPosition.lng) {
            ridingMapInstance.setCenter([
                AppState.currentPosition.lng,
                AppState.currentPosition.lat
            ]);
        }
    }
}

// 启动设备方向监听（使用陀螺仪/罗盘）
function startDeviceOrientationTracking() {
    // 检查是否支持DeviceOrientation
    if (!window.DeviceOrientationEvent) {
        console.log('[方向] 设备不支持DeviceOrientation，将使用GPS计算方向');
        return false;
    }

    // 请求权限（iOS 13+需要）
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
            .then(permissionState => {
                if (permissionState === 'granted') {
                    attachOrientationListener();
                } else {
                    console.log('[方向] 用户拒绝了方向传感器权限，将使用GPS计算方向');
                }
            })
            .catch(error => {
                console.error('[方向] 请求权限失败:', error);
            });
    } else {
        // Android和旧版iOS不需要请求权限
        attachOrientationListener();
    }

    return true;
}

// 附加方向监听器
function attachOrientationListener() {
    deviceOrientationHandler = (event) => {
        // event.alpha: 0-360度，设备绕Z轴旋转（指南针方向）
        // event.beta: -180到180度，设备绕X轴旋转（前后倾斜）
        // event.gamma: -90到90度，设备绕Y轴旋转（左右倾斜）

        if (event.alpha !== null) {
            // alpha值：0度是北，90度是东，180度是南，270度是西
            // 我们需要将其转换为地图方向（0度=北，顺时针增加）
            currentHeading = event.alpha;
            console.log(`[方向] 设备方向更新: ${currentHeading.toFixed(1)}°`);

            // 更新标记旋转
            updateMarkerRotation(currentHeading);
        }
    };

    // 优先使用deviceorientationabsolute（绝对方向，相对于地球北极）
    if ('ondeviceorientationabsolute' in window) {
        window.addEventListener('deviceorientationabsolute', deviceOrientationHandler, true);
        console.log('[方向] 已启动绝对方向监听');
    } else {
        window.addEventListener('deviceorientation', deviceOrientationHandler, true);
        console.log('[方向] 已启动相对方向监听');
    }
}

// 停止设备方向监听
function stopDeviceOrientationTracking() {
    if (deviceOrientationHandler) {
        window.removeEventListener('deviceorientationabsolute', deviceOrientationHandler, true);
        window.removeEventListener('deviceorientation', deviceOrientationHandler, true);
        deviceOrientationHandler = null;
        console.log('[方向] 已停止方向监听');
    }
}

// 从GPS运动轨迹计算方向
function calculateHeadingFromGPS(currentPos, lastPos) {
    if (!lastPos || !currentPos) return null;

    const lat1 = lastPos.lat * Math.PI / 180;
    const lat2 = currentPos.lat * Math.PI / 180;
    const dLng = (currentPos.lng - lastPos.lng) * Math.PI / 180;

    // 使用反正切函数计算方位角
    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) -
              Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

    let bearing = Math.atan2(y, x) * 180 / Math.PI;

    // 转换为0-360度
    bearing = (bearing + 360) % 360;

    return bearing;
}

// 更新标记旋转角度
function updateMarkerRotation(angle) {
    if (ridingMapMarker && angle !== null && angle !== undefined) {
        // 高德地图的angle属性：0度向右，逆时针为正
        // 我们需要转换：0度向上（北），顺时针为正
        // 转换公式：AMapAngle = 90 - heading
        const amapAngle = 90 - angle;
        ridingMapMarker.setAngle(amapAngle);
    }
}

// 更新骑行屏幕地图位置
function updateRidingScreenMapPosition(position) {
    if (!ridingMapInstance) return;

    const lngLat = [position.lng, position.lat];

    // 计算GPS运动方向（作为备用）
    if (lastGPSPosition && !deviceOrientationHandler) {
        // 如果没有设备方向传感器，使用GPS计算方向
        const gpsHeading = calculateHeadingFromGPS(position, lastGPSPosition);
        if (gpsHeading !== null) {
            currentHeading = gpsHeading;
            console.log(`[方向] GPS计算方向: ${currentHeading.toFixed(1)}°`);
        }
    }

    // 更新上一个GPS位置
    lastGPSPosition = { lat: position.lat, lng: position.lng };

    // 创建或更新标记
    if (!ridingMapMarker) {
        ridingMapMarker = new AMap.Marker({
            position: lngLat,
            icon: new AMap.Icon({
                size: new AMap.Size(40, 40),
                image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxOCIgZmlsbD0iI0ZGNEQwMCIgb3BhY2l0eT0iMC4zIi8+CiAgPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNGRjREMDAiLz4KICA8cGF0aCBkPSJNMjAgMTBMMjQgMTZIMTZMMjAgMTBaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4=',
                imageSize: new AMap.Size(40, 40)
            }),
            offset: new AMap.Pixel(-20, -20),
            angle: 0, // 初始角度
            map: ridingMapInstance
        });
        console.log('[地图] 标记已创建');
    } else {
        ridingMapMarker.setPosition(lngLat);
    }

    // 更新标记旋转（无论使用哪种方向源）
    updateMarkerRotation(currentHeading);

    // 添加轨迹点
    ridingRoutePoints.push(lngLat);

    // 创建或更新轨迹线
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

    // 地图跟随当前位置
    ridingMapInstance.setCenter(lngLat);
}

// 清除骑行屏幕地图轨迹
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

// 隐藏骑行中页面
function hideRidingScreen() {
    const ridingScreen = document.getElementById('ridingScreen');
    const mainContent = document.getElementById('mainContent');
    const bottomNav = document.getElementById('bottomNav');

    if (ridingScreen) {
        ridingScreen.classList.add('hidden');
        mainContent.classList.remove('hidden');
        bottomNav.classList.remove('hidden');

        // 停止更新骑行中页面数据
        stopRidingScreenUpdate();

        // 停止设备方向监听
        stopDeviceOrientationTracking();

        // 重置方向追踪变量
        currentHeading = 0;
        lastGPSPosition = null;
    }
}

// 更新骑行中页面数据
let ridingScreenUpdateInterval = null;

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
    // 更新速度
    const ridingSpeed = document.getElementById('ridingSpeed');
    if (ridingSpeed) {
        ridingSpeed.textContent = AppState.currentSpeed.toFixed(1);
    }

    // 更新平均速度
    const ridingAvgSpeed = document.getElementById('ridingAvgSpeed');
    if (ridingAvgSpeed) {
        ridingAvgSpeed.textContent = AppState.avgSpeed.toFixed(1);
    }

    // 更新距离
    const ridingDistance = document.getElementById('ridingDistance');
    if (ridingDistance) {
        ridingDistance.textContent = AppState.distance.toFixed(2);
    }

    // 更新时长
    const ridingDuration = document.getElementById('ridingDuration');
    if (ridingDuration) {
        ridingDuration.textContent = formatTime(getTotalTime());
    }
}

// 初始化骑行中页面事件监听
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
            // 显示继续和结束按钮，隐藏暂停按钮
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
        // 长按结束功能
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

// 显示暂停状态按钮（继续和结束）
function showPauseButtons() {
    const pauseBtn = document.getElementById('ridingPauseBtn');
    const continueBtn = document.getElementById('ridingContinueBtn');
    const stopBtn = document.getElementById('ridingStopBtn');

    if (pauseBtn) pauseBtn.classList.add('hidden');
    if (continueBtn) continueBtn.classList.remove('hidden');
    if (stopBtn) stopBtn.classList.remove('hidden');
}

// 隐藏暂停状态按钮（显示暂停按钮）
function hidePauseButtons() {
    const pauseBtn = document.getElementById('ridingPauseBtn');
    const continueBtn = document.getElementById('ridingContinueBtn');
    const stopBtn = document.getElementById('ridingStopBtn');

    if (pauseBtn) pauseBtn.classList.remove('hidden');
    if (continueBtn) continueBtn.classList.add('hidden');
    if (stopBtn) stopBtn.classList.add('hidden');
}

// 继续骑行
function continueRiding() {
    if (AppState.isPaused) {
        AppState.isPaused = false;
        AppState.pausedTime += Date.now() - AppState.pauseTime;
        startUpdating();
        console.log('继续骑行');
    }
}

// 初始化长按结束按钮
function initLongPressStop(button) {
    let pressTimer = null;
    let pressStartTime = 0;
    const pressDuration = 2000; // 长按2秒
    const progressCircle = button.querySelector('.progress-fill');
    const circumference = 226.195; // 圆周长 = 2 * π * 36

    const startPress = () => {
        // 添加按下状态类，显示进度条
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
        }, 16); // 约60fps
    };

    const endPress = (completed = false) => {
        // 移除按下状态类，隐藏进度条
        button.classList.remove('pressing');

        if (pressTimer) {
            clearInterval(pressTimer);
            pressTimer = null;
        }

        // 重置进度条
        if (progressCircle) {
            progressCircle.style.strokeDashoffset = circumference;
        }

        if (completed) {
            // 完成长按，结束骑行
            hidePauseButtons();
            stopRiding();
            hideRidingScreen();
        }
    };

    // 鼠标/触摸事件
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

// 退出登录
async function handleLogout() {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    if (confirm(t.alert_logoutConfirm)) {
        try {
            // Firebase退出登录
            await window.firebaseAuthManager.logout();

            AppState.isLoggedIn = false;
            AppState.user = null;
            localStorage.removeItem('besvUser');
            localStorage.removeItem('besvRememberMe');

            // 隐藏主应用
            document.getElementById('mainContent').classList.add('hidden');
            document.getElementById('bottomNav').classList.add('hidden');

            // 显示登录界面
            document.getElementById('loginScreen').classList.remove('hidden');
            // 添加登录状态的body类
            document.body.classList.add('login-active');

            // 重置表单
            document.getElementById('loginForm').reset();

            console.log('✅ 已退出登录');
        } catch (error) {
            console.error('❌ 退出登录失败:', error);
            alert('退出登录失败，请稍后重试');
        }
    }
}

// ========== 社区功能 ==========

// Firebase 社区数据管理
const CommunityManager = {
    // 保存帖子到Firebase
    async savePost(post) {
        if (!window.firebaseDB || !window.firebaseModules || !AppState.isLoggedIn) {
            console.warn('⚠️ Firebase未就绪或用户未登录,无法保存帖子');
            return { success: false, error: 'Not authenticated' };
        }

        // 检查用户UID是否存在
        if (!AppState.user?.uid) {
            console.error('❌ 用户UID缺失，无法保存帖子', AppState.user);
            ToastManager.error('用户信息异常，请重新登录', '发布失败');
            return { success: false, error: 'User UID missing' };
        }

        try {
            const { collection, doc, setDoc, Timestamp } = window.firebaseModules;
            const postRef = doc(collection(window.firebaseDB, 'community_posts'), post.id.toString());

            const postData = {
                ...post,
                userId: AppState.user.uid,
                createdAt: Timestamp.now(),
                updatedAt: Timestamp.now()
            };

            await setDoc(postRef, postData);
            console.log('✅ 帖子保存成功:', post.id);
            return { success: true, postId: post.id };
        } catch (error) {
            console.error('❌ 保存帖子失败:', error);
            console.error('📝 调试信息:', {
                postId: post.id,
                userId: AppState.user?.uid,
                isLoggedIn: AppState.isLoggedIn,
                firebaseReady: !!window.firebaseDB,
                errorCode: error.code,
                errorMessage: error.message
            });
            return { success: false, error: error.message };
        }
    },

    // 加载帖子列表
    async loadPosts(limit = 20) {
        if (!window.firebaseDB || !window.firebaseModules) {
            console.warn('⚠️ Firebase未就绪,使用模拟数据');
            return MOCK_POSTS;
        }

        try {
            const { collection, getDocs, query, orderBy, limit: firestoreLimit } = window.firebaseModules;
            const postsRef = collection(window.firebaseDB, 'community_posts');
            const q = query(postsRef, orderBy('createdAt', 'desc'), firestoreLimit(limit));

            const snapshot = await getDocs(q);
            const posts = [];

            snapshot.forEach(doc => {
                const data = doc.data();
                posts.push({
                    id: doc.id,
                    username: data.username,
                    avatar: data.avatar,
                    time: this.formatTime(data.createdAt),
                    content: data.content,
                    likes: data.likes || 0,
                    comments: data.comments || 0,
                    liked: data.likedBy?.includes(AppState.user?.uid) || false
                });
            });

            console.log(`✅ 加载了 ${posts.length} 条帖子`);
            return posts;
        } catch (error) {
            console.error('❌ 加载帖子失败:', error);
            return MOCK_POSTS;
        }
    },

    // 点赞/取消点赞
    async toggleLike(postId) {
        if (!window.firebaseDB || !window.firebaseModules || !AppState.isLoggedIn) {
            console.warn('⚠️ 用户未登录,无法点赞');
            return { success: false };
        }

        try {
            const { doc, getDoc, updateDoc, arrayUnion, arrayRemove } = window.firebaseModules;
            const postRef = doc(window.firebaseDB, 'community_posts', postId.toString());
            const postSnap = await getDoc(postRef);

            if (!postSnap.exists()) {
                return { success: false, error: 'Post not found' };
            }

            const postData = postSnap.data();
            const likedBy = postData.likedBy || [];
            const isLiked = likedBy.includes(AppState.user.uid);

            if (isLiked) {
                // 取消点赞
                await updateDoc(postRef, {
                    likes: (postData.likes || 0) - 1,
                    likedBy: arrayRemove(AppState.user.uid)
                });
            } else {
                // 点赞
                await updateDoc(postRef, {
                    likes: (postData.likes || 0) + 1,
                    likedBy: arrayUnion(AppState.user.uid)
                });
            }

            console.log(`✅ 点赞状态已更新: ${postId}`);
            return { success: true, liked: !isLiked };
        } catch (error) {
            console.error('❌ 更新点赞失败:', error);
            return { success: false, error: error.message };
        }
    },

    // 保存评论
    async saveComment(postId, comment) {
        if (!window.firebaseDB || !window.firebaseModules || !AppState.isLoggedIn) {
            console.warn('⚠️ 用户未登录,无法评论');
            return { success: false };
        }

        try {
            const { collection, doc, setDoc, updateDoc, increment, Timestamp } = window.firebaseModules;

            // 保存评论
            const commentRef = doc(collection(window.firebaseDB, 'community_comments'), comment.id.toString());
            await setDoc(commentRef, {
                ...comment,
                postId: postId.toString(),  // 统一转为字符串类型
                userId: AppState.user.uid,
                createdAt: Timestamp.now()
            });

            // 更新帖子评论数
            const postRef = doc(window.firebaseDB, 'community_posts', postId.toString());
            await updateDoc(postRef, {
                comments: increment(1)
            });

            console.log('✅ 评论保存成功:', comment.id);
            return { success: true, commentId: comment.id };
        } catch (error) {
            console.error('❌ 保存评论失败:', error);
            return { success: false, error: error.message };
        }
    },

    // 加载评论（支持分页）
    async loadComments(postId, limit = 20, lastDoc = null) {
        if (!window.firebaseDB || !window.firebaseModules) {
            console.warn('⚠️ Firebase未就绪,使用模拟数据');
            return { comments: MOCK_COMMENTS[postId] || [], hasMore: false };
        }

        try {
            const { collection, getDocs, query, where, orderBy, limit: firestoreLimit, startAfter } = window.firebaseModules;
            const commentsRef = collection(window.firebaseDB, 'community_comments');

            // 统一转为字符串类型
            const postIdStr = postId.toString();
            console.log(`🔍 查询评论 - postId: ${postIdStr} (类型: ${typeof postIdStr})`);

            let q = query(
                commentsRef,
                where('postId', '==', postIdStr),
                orderBy('createdAt', 'desc'),
                firestoreLimit(limit + 1) // 多加载一条用于判断是否还有更多
            );

            // 如果有lastDoc，从它之后开始查询
            if (lastDoc) {
                q = query(q, startAfter(lastDoc));
            }

            const snapshot = await getDocs(q);
            const comments = [];
            let newLastDoc = null;

            snapshot.forEach((doc, index) => {
                if (index < limit) {
                    const data = doc.data();
                    comments.push({
                        id: doc.id,
                        username: data.username,
                        avatar: data.avatar,
                        time: this.formatTime(data.createdAt),
                        content: data.content
                    });
                    newLastDoc = doc;
                }
            });

            const hasMore = snapshot.size > limit;
            console.log(`✅ 加载了 ${comments.length} 条评论，还有更多: ${hasMore}，查询文档数: ${snapshot.size}`);
            return { comments, hasMore, lastDoc: newLastDoc };
        } catch (error) {
            console.error('❌ 加载评论失败:', error);
            console.error('错误详情:', error.message, error.code);
            return { comments: MOCK_COMMENTS[postId] || [], hasMore: false };
        }
    },

    // 保存路线
    async saveRoute(route) {
        if (!window.firebaseDB || !window.firebaseModules || !AppState.isLoggedIn) {
            return { success: false };
        }

        try {
            const { collection, doc, setDoc, Timestamp } = window.firebaseModules;
            const routeRef = doc(collection(window.firebaseDB, 'community_routes'), route.id.toString());

            await setDoc(routeRef, {
                ...route,
                userId: AppState.user.uid,
                createdAt: Timestamp.now()
            });

            console.log('✅ 路线保存成功:', route.id);
            return { success: true, routeId: route.id };
        } catch (error) {
            console.error('❌ 保存路线失败:', error);
            return { success: false, error: error.message };
        }
    },

    // 加载路线
    async loadRoutes(limit = 20) {
        if (!window.firebaseDB || !window.firebaseModules) {
            return MOCK_ROUTES;
        }

        try {
            const { collection, getDocs, query, orderBy, limit: firestoreLimit } = window.firebaseModules;
            const routesRef = collection(window.firebaseDB, 'community_routes');
            const q = query(routesRef, orderBy('createdAt', 'desc'), firestoreLimit(limit));

            const snapshot = await getDocs(q);
            const routes = [];

            snapshot.forEach(doc => {
                const data = doc.data();
                routes.push({
                    id: doc.id,
                    username: data.username,
                    avatar: data.avatar,
                    name: data.name,
                    distance: data.distance,
                    difficulty: data.difficulty,
                    description: data.description,
                    likes: data.likes || 0
                });
            });

            console.log(`✅ 加载了 ${routes.length} 条路线`);
            return routes;
        } catch (error) {
            console.error('❌ 加载路线失败:', error);
            return MOCK_ROUTES;
        }
    },

    // 保存队伍招募
    async saveTeam(team) {
        if (!window.firebaseDB || !window.firebaseModules || !AppState.isLoggedIn) {
            return { success: false };
        }

        try {
            const { collection, doc, setDoc, Timestamp } = window.firebaseModules;
            const teamRef = doc(collection(window.firebaseDB, 'community_teams'), team.id.toString());

            await setDoc(teamRef, {
                ...team,
                userId: AppState.user.uid,
                createdAt: Timestamp.now()
            });

            console.log('✅ 队伍保存成功:', team.id);
            return { success: true, teamId: team.id };
        } catch (error) {
            console.error('❌ 保存队伍失败:', error);
            return { success: false, error: error.message };
        }
    },

    // 加载队伍
    async loadTeams(limit = 20) {
        if (!window.firebaseDB || !window.firebaseModules) {
            return MOCK_TEAMS;
        }

        try {
            const { collection, getDocs, query, orderBy, limit: firestoreLimit } = window.firebaseModules;
            const teamsRef = collection(window.firebaseDB, 'community_teams');
            const q = query(teamsRef, orderBy('createdAt', 'desc'), firestoreLimit(limit));

            const snapshot = await getDocs(q);
            const teams = [];

            snapshot.forEach(doc => {
                const data = doc.data();
                teams.push({
                    id: doc.id,
                    username: data.username,
                    avatar: data.avatar,
                    date: data.date,
                    location: data.location,
                    size: data.size,
                    current: data.current || 1,
                    description: data.description
                });
            });

            console.log(`✅ 加载了 ${teams.length} 个队伍`);
            return teams;
        } catch (error) {
            console.error('❌ 加载队伍失败:', error);
            return MOCK_TEAMS;
        }
    },

    // 格式化时间
    formatTime(timestamp) {
        if (!timestamp) return '刚刚';

        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return '刚刚';
        if (minutes < 60) return `${minutes}分钟前`;
        if (hours < 24) return `${hours}小时前`;
        if (days === 1) return '昨天';
        if (days < 7) return `${days}天前`;

        return date.toLocaleDateString('zh-CN');
    },

    // 存储取消订阅函数
    unsubscribers: {
        posts: null,
        routes: null,
        teams: null,
        comments: null  // 评论实时监听取消订阅函数
    },

    // 订阅帖子实时更新
    subscribeToPostsRealtime(callback, limit = 20) {
        if (!window.firebaseDB || !window.firebaseModules) {
            console.warn('⚠️ Firebase未就绪,无法订阅实时更新');
            return null;
        }

        try {
            const { collection, query, orderBy, limit: firestoreLimit, onSnapshot } = window.firebaseModules;
            const postsRef = collection(window.firebaseDB, 'community_posts');
            const q = query(postsRef, orderBy('createdAt', 'desc'), firestoreLimit(limit));

            const unsubscribe = onSnapshot(q, (snapshot) => {
                const posts = [];
                snapshot.forEach(doc => {
                    const data = doc.data();
                    posts.push({
                        id: doc.id,
                        username: data.username,
                        avatar: data.avatar,
                        time: this.formatTime(data.createdAt),
                        content: data.content,
                        likes: data.likes || 0,
                        comments: data.comments || 0,
                        liked: data.likedBy?.includes(AppState.user?.uid) || false,
                        likedBy: data.likedBy || []
                    });
                });

                console.log(`🔄 实时更新: ${posts.length} 条帖子`);
                callback(posts);
            }, (error) => {
                console.error('❌ 帖子实时监听错误:', error);
            });

            this.unsubscribers.posts = unsubscribe;
            return unsubscribe;
        } catch (error) {
            console.error('❌ 订阅帖子实时更新失败:', error);
            return null;
        }
    },

    // 订阅路线实时更新
    subscribeToRoutesRealtime(callback, limit = 20) {
        if (!window.firebaseDB || !window.firebaseModules) {
            return null;
        }

        try {
            const { collection, query, orderBy, limit: firestoreLimit, onSnapshot } = window.firebaseModules;
            const routesRef = collection(window.firebaseDB, 'community_routes');
            const q = query(routesRef, orderBy('createdAt', 'desc'), firestoreLimit(limit));

            const unsubscribe = onSnapshot(q, (snapshot) => {
                const routes = [];
                snapshot.forEach(doc => {
                    const data = doc.data();
                    routes.push({
                        id: doc.id,
                        username: data.username,
                        avatar: data.avatar,
                        name: data.name,
                        distance: data.distance,
                        difficulty: data.difficulty,
                        description: data.description,
                        likes: data.likes || 0
                    });
                });

                console.log(`🔄 实时更新: ${routes.length} 条路线`);
                callback(routes);
            }, (error) => {
                console.error('❌ 路线实时监听错误:', error);
            });

            this.unsubscribers.routes = unsubscribe;
            return unsubscribe;
        } catch (error) {
            console.error('❌ 订阅路线实时更新失败:', error);
            return null;
        }
    },

    // 订阅团队实时更新
    subscribeToTeamsRealtime(callback, limit = 20) {
        if (!window.firebaseDB || !window.firebaseModules) {
            return null;
        }

        try {
            const { collection, query, orderBy, limit: firestoreLimit, onSnapshot } = window.firebaseModules;
            const teamsRef = collection(window.firebaseDB, 'community_teams');
            const q = query(teamsRef, orderBy('createdAt', 'desc'), firestoreLimit(limit));

            const unsubscribe = onSnapshot(q, (snapshot) => {
                const teams = [];
                snapshot.forEach(doc => {
                    const data = doc.data();
                    teams.push({
                        id: doc.id,
                        username: data.username,
                        avatar: data.avatar,
                        title: data.title,
                        description: data.description,
                        time: data.time,
                        location: data.location,
                        members: data.members || 1,
                        maxMembers: data.maxMembers || 10
                    });
                });

                console.log(`🔄 实时更新: ${teams.length} 个团队`);
                callback(teams);
            }, (error) => {
                console.error('❌ 团队实时监听错误:', error);
            });

            this.unsubscribers.teams = unsubscribe;
            return unsubscribe;
        } catch (error) {
            console.error('❌ 订阅团队实时更新失败:', error);
            return null;
        }
    },

    // 订阅评论实时更新
    subscribeToCommentsRealtime(postId, callback, limit = 20) {
        if (!window.firebaseDB || !window.firebaseModules) {
            console.warn('⚠️ Firebase未就绪,无法订阅评论实时更新');
            return null;
        }

        try {
            const { collection, query, where, orderBy, limit: firestoreLimit, onSnapshot } = window.firebaseModules;
            const commentsRef = collection(window.firebaseDB, 'community_comments');

            // 统一转为字符串类型
            const postIdStr = postId.toString();
            const q = query(
                commentsRef,
                where('postId', '==', postIdStr),
                orderBy('createdAt', 'desc'),
                firestoreLimit(limit)
            );

            const unsubscribe = onSnapshot(q, (snapshot) => {
                const comments = [];
                snapshot.forEach(doc => {
                    const data = doc.data();
                    comments.push({
                        id: doc.id,
                        username: data.username,
                        avatar: data.avatar,
                        time: this.formatTime(data.createdAt),
                        content: data.content
                    });
                });

                console.log(`🔄 实时更新: ${comments.length} 条评论`);
                callback(comments);
            }, (error) => {
                console.error('❌ 评论实时监听错误:', error);
            });

            this.unsubscribers.comments = unsubscribe;
            return unsubscribe;
        } catch (error) {
            console.error('❌ 订阅评论实时更新失败:', error);
            return null;
        }
    },

    // 取消评论订阅
    unsubscribeComments() {
        if (this.unsubscribers.comments) {
            this.unsubscribers.comments();
            this.unsubscribers.comments = null;
            console.log('✅ 已取消评论实时监听');
        }
    },

    // 取消所有订阅
    unsubscribeAll() {
        if (this.unsubscribers.posts) {
            this.unsubscribers.posts();
            this.unsubscribers.posts = null;
            console.log('✅ 已取消帖子实时监听');
        }
        if (this.unsubscribers.routes) {
            this.unsubscribers.routes();
            this.unsubscribers.routes = null;
            console.log('✅ 已取消路线实时监听');
        }
        if (this.unsubscribers.teams) {
            this.unsubscribers.teams();
            this.unsubscribers.teams = null;
            console.log('✅ 已取消团队实时监听');
        }
        if (this.unsubscribers.comments) {
            this.unsubscribers.comments();
            this.unsubscribers.comments = null;
            console.log('✅ 已取消评论实时监听');
        }
    }
};

// 模拟社区数据
const MOCK_POSTS = [
    {
        id: 1,
        username: '骑行达人',
        avatar: '🚴',
        time: '2小时前',
        content: '今天骑行了50公里，天气超级好！沿途风景美不胜收，BESV电动车的续航能力太棒了！',
        likes: 23,
        comments: 5,
        liked: false
    },
    {
        id: 2,
        username: '电动骑士',
        avatar: '⚡',
        time: '5小时前',
        content: '有没有人明天想一起去西湖骑行？我准备早上7点出发，预计骑行30公里左右。',
        likes: 15,
        comments: 8,
        liked: false
    },
    {
        id: 3,
        username: '速度之星',
        avatar: '🌟',
        time: '昨天',
        content: '刚刚解锁了"百里挑战"成就！这个月已经骑行了120公里，继续加油！',
        likes: 42,
        comments: 12,
        liked: false
    }
];

// 模拟评论数据
const MOCK_COMMENTS = {
    "1": [
        { id: 1, username: '山地飞侠', avatar: '🏔️', time: '1小时前', content: '太厉害了！我也想挑战50公里！' },
        { id: 2, username: '电动新手', avatar: '🔰', time: '1小时前', content: '请问用的是哪款车型？续航真的这么好吗？' },
        { id: 3, username: '环保骑士', avatar: '🌱', time: '30分钟前', content: '骑行不仅健康还环保，支持！' },
        { id: 4, username: '骑行达人', avatar: '🚴', time: '20分钟前', content: '我用的是LX1，续航120公里，今天还剩30%电量。' },
        { id: 5, username: '城市探索者', avatar: '🗺️', time: '10分钟前', content: '下次一起组队骑行吧！' }
    ],
    "2": [
        { id: 1, username: '早起鸟', avatar: '🐦', time: '4小时前', content: '我可以！正好明天休息' },
        { id: 2, username: '西湖常客', avatar: '🏞️', time: '3小时前', content: '西湖早上7点人还不多，景色超美' },
        { id: 3, username: '周末骑士', avatar: '⚡', time: '2小时前', content: '算我一个！' },
        { id: 4, username: '骑行小白', avatar: '🆕', time: '1小时前', content: '新手可以参加吗？' },
        { id: 5, username: '电动骑士', avatar: '⚡', time: '1小时前', content: '当然可以！大家一起骑，路线很平缓' },
        { id: 6, username: '摄影爱好者', avatar: '📷', time: '30分钟前', content: '我带相机，帮大家拍照！' },
        { id: 7, username: '体能教练', avatar: '💪', time: '20分钟前', content: '记得做好热身运动哦' },
        { id: 8, username: '装备党', avatar: '🎒', time: '10分钟前', content: '建议带上水和防晒霜' }
    ],
    "3": [
        { id: 1, username: '成就猎人', avatar: '🏆', time: '昨天', content: '恭喜！我也在冲这个成就' },
        { id: 2, username: '数据狂魔', avatar: '📊', time: '昨天', content: '120公里是个好成绩！' },
        { id: 3, username: '竞速玩家', avatar: '🏁', time: '昨天', content: '加油！下个目标是千里之行！' },
        { id: 4, username: '健身达人', avatar: '💪', time: '昨天', content: '坚持就是胜利' },
        { id: 5, username: '里程王', avatar: '👑', time: '昨天', content: '欢迎加入百里俱乐部！' },
        { id: 6, username: '速度之星', avatar: '🌟', time: '昨天', content: '谢谢大家的鼓励！继续加油💪' },
        { id: 7, username: '新星骑手', avatar: '⭐', time: '20小时前', content: '向你学习！' },
        { id: 8, username: '老司机', avatar: '🚗', time: '18小时前', content: '保持这个节奏，月底能到200公里' },
        { id: 9, username: '骑行教练', avatar: '🎓', time: '15小时前', content: '建议适当休息，不要过度疲劳' },
        { id: 10, username: '装备测评', avatar: '🔧', time: '12小时前', content: '你用的什么车？分享一下体验呗' },
        { id: 11, username: '路线规划师', avatar: '🗺️', time: '10小时前', content: '有没有推荐的骑行路线？' },
        { id: 12, username: '夜骑爱好者', avatar: '🌙', time: '8小时前', content: '夜骑也很有意思，要不要试试？' }
    ]
};

const MOCK_ROUTES = [
    {
        id: 1,
        username: '路线专家',
        avatar: '🗺️',
        name: '环西湖经典路线',
        distance: 15.2,
        difficulty: 'easy',
        description: '适合新手的经典路线，沿湖骑行，风景优美，路况良好。',
        likes: 156
    },
    {
        id: 2,
        username: '山地爱好者',
        avatar: '⛰️',
        name: '灵隐寺登山路线',
        distance: 28.5,
        difficulty: 'hard',
        description: '挑战性路线，包含山地爬坡，适合有经验的骑手。终点有美丽的灵隐寺。',
        likes: 89
    },
    {
        id: 3,
        username: '城市探索者',
        avatar: '🏙️',
        name: '杭州城市夜骑',
        distance: 22.0,
        difficulty: 'medium',
        description: '夜晚城市骑行路线，途径钱江新城、市民中心等地标建筑。',
        likes: 124
    }
];

const MOCK_TEAMS = [
    {
        id: 1,
        username: '周末骑行团',
        avatar: '👥',
        date: '本周六 08:00',
        location: '西湖文化广场',
        size: 8,
        current: 5,
        description: '周末休闲骑行，路线轻松，适合所有水平的骑友。欢迎新人加入！'
    },
    {
        id: 2,
        username: '早鸟骑行队',
        avatar: '🌅',
        date: '每周三五 06:30',
        location: '钱塘江边',
        size: 10,
        current: 8,
        description: '晨骑队伍长期招募！享受清晨的新鲜空气，一起迎接日出。'
    }
];

// 显示加载骨架屏
function showLoadingSkeleton(type) {
    const skeletonId = `${type}LoadingSkeleton`;
    const listId = `${type}List`;

    const skeleton = document.getElementById(skeletonId);
    const list = document.getElementById(listId);

    if (skeleton) {
        skeleton.classList.remove('hidden');
    }
    if (list) {
        list.classList.add('hidden');
    }
}

// 隐藏加载骨架屏
function hideLoadingSkeleton(type) {
    const skeletonId = `${type}LoadingSkeleton`;
    const listId = `${type}List`;

    const skeleton = document.getElementById(skeletonId);
    const list = document.getElementById(listId);

    if (skeleton) {
        skeleton.classList.add('hidden');
    }
    if (list) {
        list.classList.remove('hidden');
    }
}

// 加载社区内容（使用实时监听）
async function loadCommunityContent() {
    console.log('📱 开始加载社区内容（实时监听模式）...');

    // 先取消之前的订阅（如果存在）
    CommunityManager.unsubscribeAll();

    // 显示加载骨架屏
    showLoadingSkeleton('posts');
    showLoadingSkeleton('routes');
    showLoadingSkeleton('teams');

    // 订阅帖子实时更新
    let postsFirstLoad = true;
    CommunityManager.subscribeToPostsRealtime((posts) => {
        // 智能合并：保留本地5分钟内的新帖子（防止发帖后被实时监听清空）
        const now = Date.now();
        const localNewPosts = AppState.communityPosts.filter(p => {
            const postAge = now - p.id;  // id是时间戳
            return postAge < 5 * 60 * 1000 &&           // 5分钟内
                   !posts.some(fp => fp.id === p.id);   // 且Firebase没有
        });

        if (posts.length > 0) {
            // 合并Firebase数据和本地新帖子（本地优先显示）
            const mergedPosts = [...localNewPosts, ...posts];
            AppState.communityPosts = mergedPosts;
        } else if (localNewPosts.length > 0) {
            // Firebase返回空，但保留本地新帖子
            AppState.communityPosts = localNewPosts;
        } else {
            AppState.communityPosts = posts;
        }

        // 首次加载时隐藏骨架屏
        if (postsFirstLoad) {
            hideLoadingSkeleton('posts');
            postsFirstLoad = false;
        }
        renderPosts();
    });

    // 订阅路线实时更新
    let routesFirstLoad = true;
    CommunityManager.subscribeToRoutesRealtime((routes) => {
        if (routes.length > 0) {
            AppState.communityRoutes = routes;
        }
        // 首次加载时隐藏骨架屏
        if (routesFirstLoad) {
            hideLoadingSkeleton('routes');
            routesFirstLoad = false;
        }
        renderRoutes();
    });

    // 订阅团队实时更新
    let teamsFirstLoad = true;
    CommunityManager.subscribeToTeamsRealtime((teams) => {
        if (teams.length > 0) {
            AppState.communityTeams = teams;
        }
        // 首次加载时隐藏骨架屏
        if (teamsFirstLoad) {
            hideLoadingSkeleton('teams');
            teamsFirstLoad = false;
        }
        renderTeams();
    });

    console.log('✅ 社区内容实时监听已启动');
}

// 渲染帖子列表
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
                    <span class="post-action-icon">👍</span>
                    <span>${post.likes}</span>
                </div>
                <div class="post-action">
                    <span class="post-action-icon">💬</span>
                    <span>${post.comments}</span>
                </div>
                <div class="post-action">
                    <span class="post-action-icon">↗️</span>
                    <span>分享</span>
                </div>
            </div>
        `;

        // 为点赞按钮添加 data-post-id 和 liked 类（用于后续局部更新）
        const likeAction = postCard.querySelector('.post-action:first-child');
        likeAction.setAttribute('data-post-id', post.id);
        if (post.liked) {
            likeAction.classList.add('liked');
        }

        // 点击点赞按钮
        likeAction.addEventListener('click', async (e) => {
            e.stopPropagation(); // 阻止事件冒泡到帖子卡片
            await togglePostLikeInList(post.id, likeAction);
        });

        // 点击帖子卡片打开详情（除了头像和点赞按钮）
        postCard.addEventListener('click', (e) => {
            // 如果点击的是头像或点赞按钮，不打开详情页
            if (e.target.classList.contains('post-avatar') ||
                e.target.closest('.post-avatar') ||
                e.target.closest('.post-action')) {
                return;
            }
            openPostDetail(post.id);
        });

        // 点击头像打开私聊
        const avatar = postCard.querySelector('.post-avatar');
        avatar.addEventListener('click', (e) => {
            e.stopPropagation(); // 阻止事件冒泡
            openChat(post.username, post.avatar);
        });

        postsList.appendChild(postCard);
    });
}

// 渲染路线列表
function renderRoutes() {
    const routesList = document.getElementById('routesList');
    if (!routesList) return;

    routesList.innerHTML = '';

    const routes = AppState.communityRoutes.length > 0 ? AppState.communityRoutes : MOCK_ROUTES;

    routes.forEach(route => {
        const routeCard = document.createElement('div');
        routeCard.className = 'route-card';

        let difficultyClass = 'easy';
        let difficultyText = '简单';
        if (route.difficulty === 'medium') {
            difficultyClass = 'medium';
            difficultyText = '中等';
        } else if (route.difficulty === 'hard') {
            difficultyClass = 'hard';
            difficultyText = '困难';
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
                    <span class="route-stat-icon">📍</span>
                    <span>${route.distance} km</span>
                </div>
                <div class="route-stat-item route-like-btn ${route.liked ? 'liked' : ''}" data-route-id="${route.id}">
                    <span class="route-stat-icon">👍</span>
                    <span class="route-likes-count">${route.likes}</span>
                </div>
            </div>
            <div class="post-content" style="margin-bottom: 0;">${route.description}</div>
        `;

        // 点击头像打开私聊
        const avatar = routeCard.querySelector('.post-avatar');
        avatar.addEventListener('click', (e) => {
            e.stopPropagation();
            openChat(route.username, route.avatar);
        });

        // 点击路线卡片 - 可以添加路线详情页面
        routeCard.addEventListener('click', (e) => {
            // 如果点击的是点赞按钮,不触发路线详情
            if (e.target.closest('.route-like-btn')) return;
            if (e.target.closest('.post-avatar')) return;

            console.log('打开路线详情:', route);
            // TODO: 实现路线详情页面
        });

        // 点赞按钮
        const likeBtn = routeCard.querySelector('.route-like-btn');
        if (likeBtn) {
            likeBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                await toggleRouteLike(route);
            });
        }

        routesList.appendChild(routeCard);
    });
}

// 切换路线点赞状态
async function toggleRouteLike(route) {
    if (!AppState.isLoggedIn) {
        const t = i18n[AppState.settings.preferences.language] || i18n.zh;
        alert('请先登录');
        return;
    }

    // 本地更新
    route.liked = !route.liked;
    route.likes += route.liked ? 1 : -1;

    // 尝试保存到Firebase
    try {
        const { doc, updateDoc, arrayUnion, arrayRemove } = window.firebaseModules;
        const routeRef = doc(window.firebaseDB, 'community_routes', route.id.toString());

        if (route.liked) {
            await updateDoc(routeRef, {
                likes: route.likes,
                likedBy: arrayUnion(AppState.user.uid)
            });
        } else {
            await updateDoc(routeRef, {
                likes: route.likes,
                likedBy: arrayRemove(AppState.user.uid)
            });
        }
        console.log('✅ 路线点赞状态已更新');
    } catch (error) {
        console.warn('⚠️ Firebase更新失败,仅本地更新:', error);
    }

    // 重新渲染
    renderRoutes();
}

// 渲染队友招募列表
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
                    <div class="team-badge">招募中 ${team.current}/${team.size}</div>
                </div>
            </div>
            <div class="team-info">
                <div class="team-info-item">
                    <span class="team-info-icon">📅</span>
                    <span>${team.date}</span>
                </div>
                <div class="team-info-item">
                    <span class="team-info-icon">📍</span>
                    <span>${team.location}</span>
                </div>
            </div>
            <div class="post-content">${team.description}</div>
            <button class="btn-join" data-team="${team.id}">加入队伍</button>
        `;

        // 点击头像打开私聊
        const avatar = teamCard.querySelector('.post-avatar');
        avatar.addEventListener('click', () => openChat(team.username, team.avatar));

        // 点击加入按钮
        const joinBtn = teamCard.querySelector('.btn-join');
        joinBtn.addEventListener('click', () => {
            const t = i18n[AppState.settings.preferences.language] || i18n.zh;
            alert(t.alert_joinTeam.replace('{team}', team.username));
            openChat(team.username, team.avatar);
        });

        teamsList.appendChild(teamCard);
    });
}

// 社区标签切换
function initCommunityTabs() {
    const tabs = document.querySelectorAll('.community-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // 移除所有激活状态
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // 隐藏所有内容
            document.querySelectorAll('.community-tab-content').forEach(c => c.classList.add('hidden'));

            // 显示对应内容
            const tabType = tab.dataset.tab;
            document.getElementById(tabType + 'Tab').classList.remove('hidden');
        });
    });
}

// 发布按钮和模态框
function initPostModal() {
    const fabBtn = document.getElementById('fabBtn');
    const postModal = document.getElementById('postModal');
    const closeBtn = document.getElementById('closePostModal');
    const postForm = document.getElementById('postForm');
    const postTypeBtns = document.querySelectorAll('.post-type-btn');

    let currentPostType = 'post';

    // 打开发布模态框
    if (fabBtn) {
        fabBtn.addEventListener('click', () => {
            postModal.classList.remove('hidden');
        });
    }

    // 关闭模态框
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            postModal.classList.add('hidden');
            postForm.reset();
        });
    }

    // 点击背景关闭
    postModal.addEventListener('click', (e) => {
        if (e.target === postModal) {
            postModal.classList.add('hidden');
            postForm.reset();
        }
    });

    // 发布类型切换
    postTypeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            postTypeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentPostType = btn.dataset.type;

            // 显示/隐藏对应字段
            document.getElementById('routeFields').classList.add('hidden');
            document.getElementById('teamFields').classList.add('hidden');

            if (currentPostType === 'route') {
                document.getElementById('routeFields').classList.remove('hidden');
                document.getElementById('postContent').placeholder = '描述这条路线的特点...';
            } else if (currentPostType === 'team') {
                document.getElementById('teamFields').classList.remove('hidden');
                document.getElementById('postContent').placeholder = '描述活动详情...';
            } else {
                document.getElementById('postContent').placeholder = '分享你的骑行故事...';
            }
        });
    });

    // 提交发布
    postForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const content = document.getElementById('postContent').value;
        const t = i18n[AppState.settings.preferences.language] || i18n.zh;

        if (currentPostType === 'post') {
            // 发布普通帖子
            const newPost = {
                id: Date.now(),
                username: AppState.user?.name || '骑行爱好者',
                avatar: AppState.user?.avatar || '🚴',
                time: '刚刚',
                content: content,
                likes: 0,
                comments: 0,
                liked: false,
                likedBy: []
            };

            // 保存到Firebase
            const result = await CommunityManager.savePost(newPost);
            if (result.success) {
                AppState.communityPosts.unshift(newPost);
                renderPosts();
                ToastManager.success('帖子发布成功！');
            } else {
                console.warn('⚠️ Firebase保存失败,仅本地显示');
                AppState.communityPosts.unshift(newPost);
                renderPosts();
                ToastManager.warning('帖子已发布，但未同步到云端');
            }
        } else if (currentPostType === 'route') {
            // 分享路线
            const newRoute = {
                id: Date.now(),
                username: AppState.user?.name || '骑行爱好者',
                avatar: '🗺️',
                name: document.getElementById('routeName').value,
                distance: parseFloat(document.getElementById('routeDistance').value),
                difficulty: document.getElementById('routeDifficulty').value === '困难' ? 'hard' :
                           document.getElementById('routeDifficulty').value === '中等' ? 'medium' : 'easy',
                description: content,
                likes: 0
            };

            // 保存到Firebase
            const result = await CommunityManager.saveRoute(newRoute);
            if (result.success) {
                AppState.communityRoutes.unshift(newRoute);
                renderRoutes();
            } else {
                console.warn('⚠️ Firebase保存失败,仅本地显示');
                AppState.communityRoutes.unshift(newRoute);
                renderRoutes();
            }

            // 切换到路线标签
            document.querySelector('.community-tab[data-tab="routes"]').click();
        } else if (currentPostType === 'team') {
            // 招募队友
            const newTeam = {
                id: Date.now(),
                username: AppState.user?.name || '骑行爱好者',
                avatar: '👥',
                date: document.getElementById('teamDate').value,
                location: document.getElementById('teamLocation').value,
                size: parseInt(document.getElementById('teamSize').value),
                current: 1,
                description: content
            };

            // 保存到Firebase
            const result = await CommunityManager.saveTeam(newTeam);
            if (result.success) {
                AppState.communityTeams.unshift(newTeam);
                renderTeams();
            } else {
                console.warn('⚠️ Firebase保存失败,仅本地显示');
                AppState.communityTeams.unshift(newTeam);
                renderTeams();
            }

            // 切换到找队友标签
            document.querySelector('.community-tab[data-tab="teams"]').click();
        }

        alert(t.alert_publishSuccess);
        postModal.classList.add('hidden');
        postForm.reset();
    });
}

// 打开私聊窗口
function openChat(username, avatar) {
    const chatModal = document.getElementById('chatModal');
    const chatUserName = document.getElementById('chatUserName');
    const chatUserAvatar = document.getElementById('chatUserAvatar');
    const chatMessages = document.getElementById('chatMessages');

    AppState.currentChatUser = { username, avatar };
    chatUserName.textContent = username;
    chatUserAvatar.textContent = avatar;

    // 加载聊天记录（模拟）
    chatMessages.innerHTML = `
        <div class="chat-message">
            <div class="chat-message-avatar">${avatar}</div>
            <div class="chat-message-content">你好！很高兴认识你。</div>
        </div>
        <div class="chat-message sent">
            <div class="chat-message-avatar">🚴</div>
            <div class="chat-message-content">你好！我看到你发的帖子了，很有意思。</div>
        </div>
    `;

    chatModal.classList.remove('hidden');
}

// ========== 帖子详情功能 ==========

let currentPost = null;

// 打开帖子详情
function openPostDetail(postId) {
    const posts = AppState.communityPosts.length > 0 ? AppState.communityPosts : MOCK_POSTS;
    const post = posts.find(p => p.id === postId);

    if (!post) return;

    currentPost = post;

    // 填充帖子信息
    document.getElementById('postDetailAvatar').textContent = post.avatar;
    document.getElementById('postDetailUsername').textContent = post.username;
    document.getElementById('postDetailTime').textContent = post.time;
    document.getElementById('postDetailText').textContent = post.content;
    document.getElementById('postDetailLikes').textContent = post.likes;
    document.getElementById('postDetailCommentCount').textContent = post.comments;

    // 更新点赞按钮状态
    const likeBtn = document.getElementById('postDetailLikeBtn');
    if (post.liked) {
        likeBtn.classList.add('liked');
    } else {
        likeBtn.classList.remove('liked');
    }

    // 订阅该帖子的评论实时更新
    CommunityManager.subscribeToCommentsRealtime(postId, (comments) => {
        renderPostCommentsSync(comments);
    });

    // 显示全屏页面
    const postDetailScreen = document.getElementById('postDetailScreen');
    postDetailScreen.classList.remove('hidden');

    // 隐藏底部导航栏
    const bottomNav = document.querySelector('.bottom-nav');
    if (bottomNav) {
        bottomNav.style.display = 'none';
    }
}

// 关闭帖子详情
function closePostDetail() {
    const postDetailScreen = document.getElementById('postDetailScreen');
    postDetailScreen.classList.add('hidden');
    currentPost = null;

    // 取消评论实时监听
    CommunityManager.unsubscribeComments();

    // 显示底部导航栏
    const bottomNav = document.querySelector('.bottom-nav');
    if (bottomNav) {
        bottomNav.style.display = 'flex';
    }
}

// 渲染评论列表
// 渲染帖子评论（同步版本，用于实时监听回调）
function renderPostCommentsSync(comments) {
    const commentsList = document.getElementById('commentsList');
    const commentsCountText = document.getElementById('commentsCountText');

    if (!commentsList) return;

    commentsCountText.textContent = `${comments.length}条`;

    if (comments.length === 0) {
        commentsList.innerHTML = '<div class="no-comments">暂无评论，快来抢沙发吧~</div>';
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

// 渲染帖子评论（异步版本，从Firebase加载）
async function renderPostComments(postId) {
    const commentsList = document.getElementById('commentsList');
    const commentsCountText = document.getElementById('commentsCountText');

    if (!commentsList) return;

    // 从Firebase加载评论
    const { comments } = await CommunityManager.loadComments(postId);
    commentsCountText.textContent = `${comments.length}条`;

    if (comments.length === 0) {
        commentsList.innerHTML = '<div class="no-comments">暂无评论，快来抢沙发吧~</div>';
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

// 切换列表中帖子的点赞状态（局部更新，不重新渲染整个列表）
async function togglePostLikeInList(postId, likeActionElement) {
    const posts = AppState.communityPosts.length > 0 ? AppState.communityPosts : MOCK_POSTS;
    const post = posts.find(p => p.id === postId);

    if (!post) return;

    // 调用Firebase更新点赞状态
    const result = await CommunityManager.toggleLike(postId);

    if (result.success) {
        // Firebase更新成功,更新本地状态
        post.liked = result.liked;
        post.likes += result.liked ? 1 : -1;
    } else {
        // Firebase失败,仅更新本地
        console.warn('⚠️ Firebase点赞失败,仅本地更新');
        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;
    }

    // 局部更新UI：只更新当前点赞按钮
    const likeCountSpan = likeActionElement.querySelector('span:last-child');
    if (likeCountSpan) {
        likeCountSpan.textContent = post.likes;
    }

    if (post.liked) {
        likeActionElement.classList.add('liked');
    } else {
        likeActionElement.classList.remove('liked');
    }
}

// 切换点赞状态（帖子详情页）
async function togglePostLike() {
    if (!currentPost) return;

    const posts = AppState.communityPosts.length > 0 ? AppState.communityPosts : MOCK_POSTS;
    const post = posts.find(p => p.id === currentPost.id);

    if (!post) return;

    // 调用Firebase更新点赞状态
    const result = await CommunityManager.toggleLike(currentPost.id);

    if (result.success) {
        // Firebase更新成功,更新本地状态
        post.liked = result.liked;
        post.likes += result.liked ? 1 : -1;
    } else {
        // Firebase失败,仅更新本地
        console.warn('⚠️ Firebase点赞失败,仅本地更新');
        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;
    }

    // 更新UI
    document.getElementById('postDetailLikes').textContent = post.likes;
    const likeBtn = document.getElementById('postDetailLikeBtn');

    if (post.liked) {
        likeBtn.classList.add('liked');
    } else {
        likeBtn.classList.remove('liked');
    }

    // 更新列表中的点赞数
    renderPosts();
}

// 发送评论
async function sendComment() {
    if (!currentPost) return;

    const commentInput = document.getElementById('commentInput');
    const content = commentInput.value.trim();
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    if (!content) {
        alert(t.alert_commentEmpty);
        return;
    }

    // 创建新评论
    const newComment = {
        id: Date.now(),
        username: AppState.user?.name || '骑行爱好者',
        avatar: AppState.user?.avatar || '👤',
        time: '刚刚',
        content: content
    };

    // 保存到Firebase
    const result = await CommunityManager.saveComment(currentPost.id, newComment);

    if (result.success) {
        // 评论保存成功，由实时监听自动更新UI
        console.log('✅ 评论发送成功');

        // 清空输入框
        commentInput.value = '';
    } else if (!AppState.isLoggedIn) {
        // 未登录，提示用户
        alert('请先登录后再评论');
    } else {
        // 保存失败
        console.error('❌ 评论保存失败');
        alert('评论发送失败，请稍后重试');
    }
}

// 初始化帖子详情功能
function initPostDetail() {
    // 关闭按钮
    const closeBtn = document.getElementById('closePostDetailBtn');
    if (closeBtn) {
        closeBtn.addEventListener('click', closePostDetail);
    }

    // 点赞按钮
    const likeBtn = document.getElementById('postDetailLikeBtn');
    if (likeBtn) {
        likeBtn.addEventListener('click', togglePostLike);
    }

    // 发送评论按钮
    const sendBtn = document.getElementById('sendCommentBtn');
    if (sendBtn) {
        sendBtn.addEventListener('click', sendComment);
    }

    // 评论输入框回车发送
    const commentInput = document.getElementById('commentInput');
    if (commentInput) {
        commentInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendComment();
            }
        });
    }
}

// ========== 骑行总结功能 ==========

// 显示骑行总结页面
function showRidingSummary(data) {
    const modal = document.getElementById('ridingSummaryModal');
    if (!modal) return;

    // 填充数据
    document.getElementById('summaryDistance').textContent = data.distance.toFixed(2);
    document.getElementById('summaryDuration').textContent = formatTime(data.duration);
    document.getElementById('summaryAvgSpeed').textContent = data.avgSpeed.toFixed(1);
    document.getElementById('summaryMaxSpeed').textContent = data.maxSpeed.toFixed(1);
    document.getElementById('summaryCalories').textContent = data.calories;
    document.getElementById('summaryAssistMode').textContent = data.assistMode;

    // 检查是否有新成就
    const achievementsDiv = document.getElementById('summaryAchievements');
    achievementsDiv.innerHTML = '';

    // 如果获得了骑行币，显示成就提示
    if (data.coinsEarned > 0) {
        const achievementItem = document.createElement('div');
        achievementItem.className = 'summary-achievement-item';
        achievementItem.innerHTML = `
            <div class="achievement-badge">💎</div>
            <div class="achievement-text">
                <div class="achievement-name">骑行奖励</div>
                <div class="achievement-desc">获得 ${data.coinsEarned} 骑行币</div>
            </div>
        `;
        achievementsDiv.appendChild(achievementItem);
    }

    // 检查里程碑成就
    if (data.distance >= 10) {
        const achievementItem = document.createElement('div');
        achievementItem.className = 'summary-achievement-item';
        achievementItem.innerHTML = `
            <div class="achievement-badge">🏆</div>
            <div class="achievement-text">
                <div class="achievement-name">长途骑士</div>
                <div class="achievement-desc">单次骑行超过10公里</div>
            </div>
        `;
        achievementsDiv.appendChild(achievementItem);
    }

    // 显示模态窗口
    modal.classList.remove('hidden');
}

// 关闭骑行总结页面
function closeRidingSummary() {
    const modal = document.getElementById('ridingSummaryModal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

// 保存骑行记录
function saveRidingRecord() {
    // 获取当前显示的数据
    const distance = parseFloat(document.getElementById('summaryDistance').textContent);
    const duration = document.getElementById('summaryDuration').textContent;
    const avgSpeed = parseFloat(document.getElementById('summaryAvgSpeed').textContent);
    const calories = parseInt(document.getElementById('summaryCalories').textContent);

    // 创建骑行记录
    const record = {
        id: Date.now(),
        date: new Date().toISOString(),
        distance: distance,
        duration: duration,
        avgSpeed: avgSpeed,
        calories: calories,
        timestamp: Date.now()
    };

    // 保存到历史记录
    if (!AppState.ridingHistory) {
        AppState.ridingHistory = [];
    }
    AppState.ridingHistory.unshift(record);

    // 保存到localStorage
    saveGameData();

    // 显示成功提示
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    alert(t.alert_rideSaved);

    // 关闭总结页面
    closeRidingSummary();

    // 更新历史记录页面（如果有的话）
    updateHistoryDisplay();
}

// 分享骑行成果
function shareRidingResult() {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    const distance = document.getElementById('summaryDistance').textContent;
    const duration = document.getElementById('summaryDuration').textContent;
    const avgSpeed = document.getElementById('summaryAvgSpeed').textContent;

    const shareText = `${t.share_rideComplete}
${t.share_distance} ${distance} km
${t.share_duration} ${duration}
${t.share_avgSpeed} ${avgSpeed} km/h

${t.share_hashtags}`;

    // 尝试使用Web Share API
    if (navigator.share) {
        navigator.share({
            title: t.share_title,
            text: shareText
        }).then(() => {
            console.log('分享成功');
        }).catch((error) => {
            console.log('分享取消', error);
        });
    } else {
        // 降级方案：复制到剪贴板
        if (navigator.clipboard) {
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

// 初始化骑行总结功能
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

// ========== 设置功能 ==========

// 初始化设置功能
function initSettings() {
    const profileSettingsBtn = document.getElementById('profileSettingsBtn');
    const settingsBackBtn = document.getElementById('settingsBackBtn');
    const settingsThemeToggle = document.getElementById('settingsThemeToggle');
    const settingsThemeStatus = document.getElementById('settingsThemeStatus');
    const settingsLogoutBtn = document.getElementById('settingsLogoutBtn');

    // 点击齿轮图标，导航到设置页面
    if (profileSettingsBtn) {
        profileSettingsBtn.addEventListener('click', () => {
            navigateToPage('settings');
        });
    }

    // 返回按钮，从设置页面返回到"我的"页面
    if (settingsBackBtn) {
        settingsBackBtn.addEventListener('click', () => {
            navigateToPage('profile');
        });
    }

    // 主题切换
    if (settingsThemeToggle && settingsThemeStatus) {
        // 根据当前主题设置开关状态和文字
        settingsThemeToggle.checked = AppState.theme === 'dark';
        settingsThemeStatus.textContent = AppState.theme === 'dark' ? '已开启' : '已关闭';

        // 监听切换事件
        settingsThemeToggle.addEventListener('change', () => {
            toggleTheme();
            settingsThemeStatus.textContent = AppState.theme === 'dark' ? '已开启' : '已关闭';
        });
    }

    // 退出登录
    if (settingsLogoutBtn) {
        settingsLogoutBtn.addEventListener('click', () => {
            handleLogout();
        });
    }

    // 初始化通知设置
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

    // 初始化隐私设置
    const publicDataToggle = document.getElementById('publicDataToggle');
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

    // 初始化偏好设置
    const languageSelect = document.getElementById('languageSelect');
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
            // 这里可以添加单位转换逻辑
        });
    }

    // 初始化关于页面链接
    const userAgreementLink = document.getElementById('userAgreementLink');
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

// 导航到指定页面
function navigateToPage(pageName) {
    // 隐藏所有页面
    const pages = ['ridePage', 'historyPage', 'devicePage', 'communityPage', 'profilePage', 'settingsPage'];
    pages.forEach(page => {
        const pageElement = document.getElementById(page);
        if (pageElement) {
            pageElement.classList.add('hidden');
        }
    });

    // 显示目标页面
    const targetPage = document.getElementById(pageName + 'Page');
    if (targetPage) {
        targetPage.classList.remove('hidden');
    }

    // 如果导航到设置页面，隐藏底部导航栏
    const bottomNav = document.getElementById('bottomNav');
    if (bottomNav) {
        if (pageName === 'settings') {
            bottomNav.classList.add('hidden');
        } else {
            bottomNav.classList.remove('hidden');
        }
    }

    // 如果不是设置页面，更新底部导航栏的激活状态
    if (pageName !== 'settings') {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.dataset.page === pageName) {
                item.classList.add('active');
            }
        });
    }
}

// 初始化私聊功能
function initChatModal() {
    const chatModal = document.getElementById('chatModal');
    const closeBtn = document.getElementById('closeChatModal');
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendMessageBtn');
    const chatMessages = document.getElementById('chatMessages');

    // 关闭模态框
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            chatModal.classList.add('hidden');
        });
    }

    // 点击背景关闭
    chatModal.addEventListener('click', (e) => {
        if (e.target === chatModal) {
            chatModal.classList.add('hidden');
        }
    });

    // 发送消息
    const sendMessage = () => {
        const message = chatInput.value.trim();
        if (!message) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message sent';
        messageDiv.innerHTML = `
            <div class="chat-message-avatar">🚴</div>
            <div class="chat-message-content">${message}</div>
        `;

        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        chatInput.value = '';

        // 模拟对方回复
        setTimeout(() => {
            const replyDiv = document.createElement('div');
            replyDiv.className = 'chat-message';
            replyDiv.innerHTML = `
                <div class="chat-message-avatar">${AppState.currentChatUser?.avatar || '👤'}</div>
                <div class="chat-message-content">收到！我们可以约个时间一起骑行。</div>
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

// ========== 设备连接功能 ==========

// 渲染车型选择
function renderBikeModels(seriesFilter = 'all', categoryFilter = 'all', searchQuery = '') {
    const grid = document.getElementById('bikeModelsGrid');
    if (!grid) return;

    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    grid.innerHTML = '';

    // 筛选车型
    let filteredModels = BESV_MODELS.filter(model => {
        // 系列筛选
        if (seriesFilter !== 'all' && model.series !== seriesFilter) {
            return false;
        }

        // 类型筛选
        if (categoryFilter !== 'all' && model.category !== categoryFilter) {
            return false;
        }

        // 搜索关键词筛选
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const modelName = t[model.nameKey].toLowerCase();
            const modelType = t[model.typeKey].toLowerCase();
            const modelDesc = t[model.descKey].toLowerCase();
            if (!modelName.includes(query) && !modelType.includes(query) && !modelDesc.includes(query)) {
                return false;
            }
        }

        return true;
    });

    // 如果没有匹配的车型，显示提示
    if (filteredModels.length === 0) {
        grid.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">🔍</div>
                <div class="no-results-text">${t.device_noResults}</div>
            </div>
        `;
        return;
    }

    // 渲染车型卡片
    filteredModels.forEach(model => {
        const card = document.createElement('div');
        card.className = 'bike-model-card';
        card.innerHTML = `
            <img src="${model.image}" alt="${t[model.nameKey]}" class="bike-model-image" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">
            <div class="bike-model-icon" style="display:none;">${model.icon}</div>
            <div class="bike-model-name">${t[model.nameKey]}</div>
            <div class="bike-model-type">${t[model.typeKey]}</div>
            <div class="bike-model-specs">
                <span class="spec-item">${model.battery}Wh</span>
                <span class="spec-item">${model.weight}kg</span>
                <span class="spec-item">${model.range}km</span>
            </div>
        `;

        card.addEventListener('click', () => selectBikeModel(model));
        grid.appendChild(card);
    });
}

// 设置车型筛选器
function setupBikeFilters() {
    const seriesTabs = document.querySelectorAll('.series-tab');
    const searchInput = document.getElementById('bikeSearch');
    const categoryFilter = document.getElementById('categoryFilter');

    let currentSeries = 'all';
    let currentCategory = 'all';
    let currentSearch = '';

    // 防抖函数
    function debounce(func, delay) {
        let timeoutId;
        return function(...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(this, args), delay);
        };
    }

    // 更新筛选
    function updateFilter() {
        renderBikeModels(currentSeries, currentCategory, currentSearch);
    }

    // 系列标签切换
    seriesTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // 移除其他标签的active类
            seriesTabs.forEach(t => t.classList.remove('active'));
            // 添加当前标签的active类
            tab.classList.add('active');

            currentSeries = tab.getAttribute('data-series');
            updateFilter();
        });
    });

    // 搜索输入（使用防抖）
    if (searchInput) {
        const debouncedSearch = debounce(() => {
            currentSearch = searchInput.value.trim();
            updateFilter();
        }, 300);

        searchInput.addEventListener('input', debouncedSearch);
    }

    // 类型筛选下拉框
    if (categoryFilter) {
        categoryFilter.addEventListener('change', () => {
            currentCategory = categoryFilter.value;
            updateFilter();
        });
    }
}

// 选择车型
function selectBikeModel(model) {
    AppState.selectedModel = model;

    // 在设备页面内切换：隐藏车型选择，显示蓝牙扫描
    document.getElementById('bikeSelection').classList.add('hidden');
    document.getElementById('bluetoothScan').classList.remove('hidden');

    // 开始扫描
    startBluetoothScan(model);
}

// 返回车型选择
function backToModelSelection() {
    document.getElementById('bluetoothScan').classList.add('hidden');
    document.getElementById('bikeSelection').classList.remove('hidden');
    AppState.selectedModel = null;
}

// 开始蓝牙扫描
function startBluetoothScan(model) {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    const scanDevices = document.getElementById('scanDevices');
    scanDevices.innerHTML = '';

    // 模拟扫描过程，3秒后显示设备
    setTimeout(() => {
        // 生成模拟设备ID
        const deviceId = 'BESV-' + model.id.toUpperCase() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();

        const deviceItem = document.createElement('div');
        deviceItem.className = 'scan-device-item';
        deviceItem.innerHTML = `
            <div class="scan-device-info">
                <div class="scan-device-name">${t[model.nameKey]} ${model.icon}</div>
                <div class="scan-device-id">${deviceId}</div>
            </div>
            <button class="btn-pair">${t.device_pair}</button>
        `;

        const pairBtn = deviceItem.querySelector('.btn-pair');
        pairBtn.addEventListener('click', () => pairDevice(model, deviceId));

        scanDevices.appendChild(deviceItem);
    }, 3000);
}

// 配对设备
function pairDevice(model, deviceId) {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    // 隐藏扫描界面，显示配对进度
    document.getElementById('bluetoothScan').classList.add('hidden');
    document.getElementById('pairingProgress').classList.remove('hidden');

    // 模拟配对过程，2秒后完成
    setTimeout(() => {
        const device = {
            id: deviceId,
            name: t[model.nameKey],
            nameKey: model.nameKey,
            model: model,
            deviceId: deviceId,
            battery: 85,
            batteryCapacity: model.battery,
            range: model.range,
            serial: 'SN' + Date.now().toString().substr(-8),
            pairedAt: Date.now(),
            lastConnected: new Date().toLocaleString('zh-CN')
        };

        AppState.connectedDevice = device;

        // 保存到localStorage
        saveDeviceToStorage(device);

        // 添加到历史记录
        addToDeviceHistory(device);

        // 更新设备页面显示
        updateDevicePage();

        // 更新骑行页面
        updateRidePageWithDevice(device);

        console.log('设备配对成功:', device);
    }, 2000);
}

// 断开连接
function disconnectDevice() {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    if (confirm(t.alert_disconnectDevice)) {
        const device = AppState.connectedDevice;

        if (device) {
            // 添加到历史记录
            const existingIndex = AppState.deviceHistory.findIndex(d => d.deviceId === device.deviceId);
            if (existingIndex === -1) {
                AppState.deviceHistory.unshift({
                    ...device,
                    lastConnected: new Date().toLocaleString('zh-CN')
                });
                // 只保留最近3个
                if (AppState.deviceHistory.length > 3) {
                    AppState.deviceHistory.pop();
                }
            } else {
                AppState.deviceHistory[existingIndex].lastConnected = new Date().toLocaleString('zh-CN');
            }
        }

        AppState.connectedDevice = null;
        localStorage.removeItem('besvConnectedDevice');

        // 更新设备页面
        updateDevicePage();

        // 重置骑行页面
        updateRidePageWithDevice(null);

        alert(t.alert_deviceDisconnected);
    }
}

// 保存设备到localStorage
function saveDeviceToStorage(device) {
    localStorage.setItem('besvConnectedDevice', JSON.stringify(device));
}

// 加载已保存的设备
function loadSavedDevice() {
    const savedDevice = localStorage.getItem('besvConnectedDevice');
    if (savedDevice) {
        try {
            const device = JSON.parse(savedDevice);
            AppState.connectedDevice = device;
            updateDevicePage();
            updateRidePageWithDevice(device);
        } catch (e) {
            console.error('加载设备失败:', e);
        }
    }
}

// 添加到历史记录
function addToDeviceHistory(device) {
    const history = AppState.deviceHistory;

    // 检查是否已存在
    const existingIndex = history.findIndex(d => d.deviceId === device.deviceId);
    if (existingIndex > -1) {
        history.splice(existingIndex, 1);
    }

    // 添加到开头
    history.unshift(device);

    // 只保留最近3个
    if (history.length > 3) {
        history.pop();
    }
}

// 更新骑行页面的设备状态
function updateRidePageWithDevice(device) {
    const batteryLevel = document.getElementById('batteryLevel');
    const batteryStatus = document.querySelector('.battery-status');
    const batteryBarFill = document.getElementById('batteryBarFill');

    if (device) {
        // 显示设备信息
        batteryLevel.textContent = device.battery + '%';
        batteryStatus.textContent = `${device.name} · 预计续航 ${device.range}km`;
        batteryBarFill.style.width = device.battery + '%';

        // 更新AppState
        AppState.batteryLevel = device.battery;
    } else {
        // 显示未连接状态
        batteryLevel.textContent = '--';
        batteryStatus.textContent = '未连接设备';
        batteryBarFill.style.width = '0%';
    }
}

// ========== 设备页面管理 ==========
let bikeFiltersInitialized = false;

function updateDevicePage() {
    const connectedSection = document.getElementById('deviceConnectedSection');
    const emptySection = document.getElementById('deviceEmptySection');
    const connectedDeviceName = document.getElementById('connectedDeviceName');
    const bikeSelection = document.getElementById('bikeSelection');
    const bluetoothScan = document.getElementById('bluetoothScan');
    const pairingProgress = document.getElementById('pairingProgress');

    if (AppState.connectedDevice) {
        // 显示已连接状态
        connectedSection.classList.remove('hidden');
        emptySection.classList.add('hidden');

        if (connectedDeviceName) {
            connectedDeviceName.textContent = AppState.connectedDevice.name;
        }

        // 更新设备详情信息
        const deviceModel = document.getElementById('deviceModel');
        const deviceBattery = document.getElementById('deviceBattery');

        if (deviceModel) {
            deviceModel.textContent = AppState.connectedDevice.name;
        }

        if (deviceBattery) {
            deviceBattery.textContent = AppState.connectedDevice.battery + '%';
        }
    } else {
        // 显示未连接状态 - 显示车型选择
        connectedSection.classList.add('hidden');
        emptySection.classList.remove('hidden');

        // 重置为车型选择界面
        if (bikeSelection) bikeSelection.classList.remove('hidden');
        if (bluetoothScan) bluetoothScan.classList.add('hidden');
        if (pairingProgress) pairingProgress.classList.add('hidden');

        // 渲染车型
        renderBikeModels();

        // 初始化筛选器（只初始化一次）
        if (!bikeFiltersInitialized) {
            setupBikeFilters();
            bikeFiltersInitialized = true;
        }
    }

    // 渲染连接历史
    renderDeviceHistory();
}

function renderDeviceHistory() {
    const historyList = document.getElementById('deviceHistoryList');
    if (!historyList) return;

    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    if (AppState.deviceHistory.length === 0) {
        historyList.innerHTML = '';
        return;
    }

    historyList.innerHTML = `
        <div class="device-history-section">
            <div class="history-header">
                <h3 class="history-title">${t.device_connectionHistory}</h3>
            </div>
            ${AppState.deviceHistory.map(device => `
                <div class="history-item">
                    <div class="history-item-info">
                        <div class="history-item-name">${device.name}</div>
                        <div class="history-item-time">${t.device_lastConnected}: ${device.lastConnected}</div>
                    </div>
                    <button class="btn-reconnect" onclick="reconnectDevice('${device.id}')">${t.device_reconnect}</button>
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

// ========== 个人中心功能 ==========

// ========== 排行榜功能 ==========

/**
 * 加载排行榜数据
 */
async function loadLeaderboard() {
    const loadingEl = document.getElementById('leaderboardLoading');

    try {
        // 显示加载状态
        if (loadingEl) {
            loadingEl.classList.remove('hidden');
        }

        // 并行获取本周和总榜数据
        const [weeklyRiders, totalRiders] = await Promise.all([
            window.firebaseAuthManager.getTopRidersByWeekly(20),
            window.firebaseAuthManager.getTopRidersByTotal(20)
        ]);

        // 获取当前用户
        const currentUser = window.firebaseAuthManager.getCurrentUser();
        let weeklyRank = null;
        let totalRank = null;

        if (currentUser) {
            // 并行获取用户排名
            const [weeklyRankData, totalRankData] = await Promise.all([
                window.firebaseAuthManager.getUserRank(currentUser.uid, 'weekly'),
                window.firebaseAuthManager.getUserRank(currentUser.uid, 'total')
            ]);
            weeklyRank = weeklyRankData;
            totalRank = totalRankData;
        }

        // 渲染排行榜
        renderLeaderboard(weeklyRiders, 'weeklyLeaderboardList', currentUser?.uid, 'weekly');
        renderLeaderboard(totalRiders, 'totalLeaderboardList', currentUser?.uid, 'total');

        // 渲染用户排名卡片（默认显示本周排名）
        renderUserRankCard(weeklyRank, 'weekly');

        // 缓存排行榜数据到AppState
        AppState.leaderboard = {
            weeklyRiders,
            totalRiders,
            weeklyRank,
            totalRank,
            currentTab: 'weekly'
        };

        console.log('✅ 排行榜加载成功');

    } catch (error) {
        console.error('❌ 加载排行榜失败:', error);
        // 显示错误提示
        showLeaderboardError();
    } finally {
        // 隐藏加载状态
        if (loadingEl) {
            loadingEl.classList.add('hidden');
        }
    }
}

/**
 * 渲染排行榜
 */
function renderLeaderboard(riders, containerId, currentUserId, rankType) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!riders || riders.length === 0) {
        container.innerHTML = `
            <div class="leaderboard-empty">
                <div style="font-size: 48px; margin-bottom: 12px;">🏆</div>
                <div style="color: var(--text-light);">暂无排行数据</div>
            </div>
        `;
        return;
    }

    const distanceField = rankType === 'weekly' ? 'weeklyDistance' : 'totalDistance';

    container.innerHTML = riders.map((rider, index) => {
        const rank = index + 1;
        const distance = rider[distanceField] || 0;
        const isCurrentUser = rider.uid === currentUserId;

        // 确定徽章类型
        let badgeClass = 'normal';
        if (rank === 1) badgeClass = 'gold';
        else if (rank === 2) badgeClass = 'silver';
        else if (rank === 3) badgeClass = 'bronze';

        return `
            <div class="leaderboard-item ${isCurrentUser ? 'current-user' : ''}">
                <div class="rank-badge ${badgeClass}">${rank}</div>
                <div class="rider-avatar">${rider.avatar || '👤'}</div>
                <div class="rider-info">
                    <div class="rider-name">${rider.displayName || '骑行者'}${isCurrentUser ? ' (我)' : ''}</div>
                    <div class="rider-distance">${distance.toFixed(1)} km</div>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * 渲染用户排名卡片
 */
function renderUserRankCard(rankData, rankType) {
    const container = document.getElementById('userRankCard');
    if (!container) return;

    if (!rankData || rankData.rank === null) {
        container.innerHTML = `
            <div class="user-rank-empty">
                <span>开始骑行，冲击排行榜！</span>
            </div>
        `;
        return;
    }

    const rankTypeText = rankType === 'weekly' ? '本周排名' : '总榜排名';
    const distance = rankData.distance || 0;

    container.innerHTML = `
        <div class="user-rank-content">
            <div class="user-rank-label">${rankTypeText}</div>
            <div class="user-rank-value">
                <span class="rank-number">第 ${rankData.rank} 名</span>
                <span class="rank-distance">${distance.toFixed(1)} km</span>
            </div>
        </div>
    `;
}

/**
 * 显示排行榜错误
 */
function showLeaderboardError() {
    const weeklyContainer = document.getElementById('weeklyLeaderboardList');
    const totalContainer = document.getElementById('totalLeaderboardList');

    const errorHtml = `
        <div class="leaderboard-error">
            <div style="font-size: 48px; margin-bottom: 12px;">⚠️</div>
            <div style="color: var(--text-light);">加载失败，请稍后重试</div>
        </div>
    `;

    if (weeklyContainer) weeklyContainer.innerHTML = errorHtml;
    if (totalContainer) totalContainer.innerHTML = errorHtml;
}

/**
 * 初始化排行榜标签切换
 */
function initLeaderboardTabs() {
    const tabs = document.querySelectorAll('.leaderboard-tab');
    const weeklyContainer = document.getElementById('weeklyLeaderboardContainer');
    const totalContainer = document.getElementById('totalLeaderboardContainer');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabType = tab.dataset.tab;

            // 更新标签激活状态
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // 切换容器显示
            if (tabType === 'weekly') {
                weeklyContainer?.classList.remove('hidden');
                totalContainer?.classList.add('hidden');

                // 更新用户排名卡片
                if (AppState.leaderboard?.weeklyRank) {
                    renderUserRankCard(AppState.leaderboard.weeklyRank, 'weekly');
                }
            } else {
                weeklyContainer?.classList.add('hidden');
                totalContainer?.classList.remove('hidden');

                // 更新用户排名卡片
                if (AppState.leaderboard?.totalRank) {
                    renderUserRankCard(AppState.leaderboard.totalRank, 'total');
                }
            }

            // 更新当前标签状态
            if (AppState.leaderboard) {
                AppState.leaderboard.currentTab = tabType;
            }
        });
    });
}

// ========== 个人中心更新 ==========

function updateProfilePage() {
    // 更新用户名
    const profileName = document.getElementById('profileName');
    if (profileName && AppState.user) {
        profileName.textContent = AppState.user.name || '骑行爱好者';
    }

    // 更新头像
    const profileAvatar = document.getElementById('profileAvatarText');
    if (profileAvatar && AppState.user?.avatar) {
        profileAvatar.textContent = AppState.user.avatar;
    }

    // 更新统计数据
    const profileTotalRides = document.getElementById('profileTotalRides');
    const profileTotalDistance = document.getElementById('profileTotalDistance');

    if (profileTotalRides) {
        profileTotalRides.textContent = AppState.totalRides;
    }

    if (profileTotalDistance) {
        profileTotalDistance.textContent = AppState.totalDistance.toFixed(1);
    }

    // 更新货币余额
    const userCoins = document.getElementById('userCoins');
    if (userCoins) {
        userCoins.textContent = AppState.coins || 0;
    }

    // 加载排行榜（如果用户已登录）
    if (window.firebaseAuthManager?.isLoggedIn()) {
        loadLeaderboard().catch(err => {
            console.error('❌ 加载排行榜失败:', err);
        });
    }
}

// 编辑用户名
function editUserName() {
    const currentName = AppState.user?.name || '骑行爱好者';
    const newName = prompt('请输入新的昵称：', currentName);

    if (newName && newName.trim()) {
        if (AppState.user) {
            AppState.user.name = newName.trim();
        } else {
            AppState.user = { name: newName.trim() };
        }

        // 保存到localStorage
        const savedUser = localStorage.getItem('besvUser');
        if (savedUser) {
            try {
                const user = JSON.parse(savedUser);
                user.name = newName.trim();

                // 确保uid被保留（从AppState同步）
                if (AppState.user?.uid && !user.uid) {
                    user.uid = AppState.user.uid;
                }

                localStorage.setItem('besvUser', JSON.stringify(user));

                // 同时更新AppState（保持一致）
                AppState.user = user;
                console.log('💾 用户名已更新，uid保留:', user.uid);
            } catch (e) {
                console.error('保存用户名失败:', e);
            }
        }

        // 更新显示
        document.getElementById('profileName').textContent = newName.trim();
    }
}

// 编辑头像
function editUserAvatar() {
    const avatars = ['👤', '🚴', '🚴‍♂️', '🚴‍♀️', '🏃', '🏃‍♂️', '🏃‍♀️', '⚡', '🌟', '💎', '🔥', '🎯', '🏆', '👑', '🦸', '🦸‍♂️', '🦸‍♀️'];

    const currentAvatar = AppState.user?.avatar || '👤';
    const avatarList = avatars.map((emoji, index) =>
        `${index + 1}. ${emoji} ${emoji === currentAvatar ? '(当前)' : ''}`
    ).join('\n');

    const choice = prompt(
        `选择头像（输入数字1-${avatars.length}）：\n\n${avatarList}`,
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

        // 保存到localStorage
        const savedUser = localStorage.getItem('besvUser');
        if (savedUser) {
            try {
                const user = JSON.parse(savedUser);
                user.avatar = newAvatar;

                // 确保uid被保留（从AppState同步）
                if (AppState.user?.uid && !user.uid) {
                    user.uid = AppState.user.uid;
                }

                localStorage.setItem('besvUser', JSON.stringify(user));

                // 同时更新AppState（保持一致）
                AppState.user = user;
                console.log('💾 用户头像已更新，uid保留:', user.uid);
            } catch (e) {
                console.error('保存头像失败:', e);
            }
        }

        // 更新显示
        document.getElementById('profileAvatarText').textContent = newAvatar;
    }
}

// ========== 商城系统 ==========

let currentShopCategory = 'avatar';
let selectedPurchaseItem = null;

// 打开商城
function openShop() {
    const shopModal = document.getElementById('shopModal');
    const shopCoinsDisplay = document.getElementById('shopCoinsDisplay');

    if (shopModal && shopCoinsDisplay) {
        shopCoinsDisplay.textContent = AppState.coins || 0;
        shopModal.classList.remove('hidden');
        renderShopItems(currentShopCategory);
    }
}

// 关闭商城
function closeShop() {
    const shopModal = document.getElementById('shopModal');
    if (shopModal) {
        shopModal.classList.add('hidden');
    }
}

// 切换商城分类
function switchShopCategory(category) {
    currentShopCategory = category;

    // 更新标签样式
    document.querySelectorAll('.shop-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.category === category) {
            tab.classList.add('active');
        }
    });

    // 渲染商品
    renderShopItems(category);
}

// 渲染商品列表
function renderShopItems(category) {
    const grid = document.getElementById('shopItemsGrid');
    if (!grid) return;

    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    let items = [];
    if (category === 'avatar') {
        // 虚拟装扮 (头像框、称号、主题)
        items = SHOP_ITEMS.filter(item =>
            item.type === 'avatar' || item.type === 'title' || item.type === 'theme'
        );
    } else if (category === 'product') {
        // BESV周边
        items = SHOP_ITEMS.filter(item => item.type === 'product');
    } else if (category === 'unlock') {
        // 功能解锁
        items = SHOP_ITEMS.filter(item => item.type === 'unlock');
    }

    grid.innerHTML = items.map(item => {
        const isOwned = AppState.ownedItems?.includes(item.id);
        const stockInfo = item.stock !== undefined
            ? `<div class="item-stock ${item.stock < 5 ? 'low-stock' : ''}">${t.shop_stock} ${item.stock}</div>`
            : '';

        return `
            <div class="shop-item ${isOwned ? 'owned' : ''}" data-item-id="${item.id}">
                <span class="item-icon">${item.icon}</span>
                <div class="item-name">${t[item.nameKey]}</div>
                <div class="item-desc">${t[item.descKey]}</div>
                <div class="item-price">
                    <span class="coins-icon-small">💎</span>
                    <span>${item.price}</span>
                </div>
                ${stockInfo}
            </div>
        `;
    }).join('');

    // 绑定点击事件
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

// 显示购买确认
function showPurchaseConfirm(item) {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    const isOwned = AppState.ownedItems?.includes(item.id);
    if (isOwned) {
        alert(t.shop_already_owned);
        return;
    }

    const purchaseModal = document.getElementById('purchaseModal');
    if (!purchaseModal) return;

    selectedPurchaseItem = item;

    // 更新内容
    document.getElementById('purchaseItemIcon').textContent = item.icon;
    document.getElementById('purchaseItemName').textContent = t[item.nameKey];
    document.getElementById('purchaseItemDesc').textContent = t[item.descKey];
    document.getElementById('purchaseItemPrice').textContent = item.price;
    document.getElementById('purchaseUserBalance').textContent = AppState.coins || 0;

    // 检查是否有足够的货币
    const confirmBtn = document.getElementById('confirmPurchaseBtn');
    if (confirmBtn) {
        confirmBtn.disabled = (AppState.coins || 0) < item.price;
    }

    purchaseModal.classList.remove('hidden');
}

// 关闭购买确认
function closePurchaseConfirm() {
    const purchaseModal = document.getElementById('purchaseModal');
    if (purchaseModal) {
        purchaseModal.classList.add('hidden');
        selectedPurchaseItem = null;
    }
}

// 确认购买
function confirmPurchase() {
    if (!selectedPurchaseItem) return;

    const item = selectedPurchaseItem;
    const currentCoins = AppState.coins || 0;
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;

    // 检查余额
    if (currentCoins < item.price) {
        alert(t.alert_insufficientCoins);
        return;
    }

    // 检查库存
    if (item.stock !== undefined && item.stock <= 0) {
        alert(t.alert_outOfStock);
        return;
    }

    // 扣除货币
    AppState.coins -= item.price;

    // 添加到拥有列表
    if (!AppState.ownedItems) {
        AppState.ownedItems = [];
    }
    AppState.ownedItems.push(item.id);

    // 减少库存
    if (item.stock !== undefined) {
        item.stock--;
    }

    // 添加兑换记录
    if (!AppState.exchangeHistory) {
        AppState.exchangeHistory = [];
    }
    AppState.exchangeHistory.push({
        itemId: item.id,
        itemName: item.name,
        price: item.price,
        timestamp: Date.now()
    });

    // 保存数据
    saveAppState();

    // 更新显示
    updateProfilePage();
    document.getElementById('shopCoinsDisplay').textContent = AppState.coins;

    // 关闭确认框
    closePurchaseConfirm();

    // 重新渲染商品列表
    renderShopItems(currentShopCategory);

    // 显示购买成功
    const itemName = t[item.nameKey] || item.name;
    const message = t.alert_purchaseSuccess
        .replace('{icon}', item.icon)
        .replace('{name}', itemName)
        .replace('{coins}', AppState.coins);
    alert(message);
}

// ========== 每日签到系统 ==========

// 打开签到窗口
function openSignIn() {
    const signInModal = document.getElementById('signInModal');
    if (!signInModal) return;

    // 更新连续签到天数
    const streakDays = document.getElementById('streakDays');
    if (streakDays) {
        streakDays.textContent = AppState.dailySignIn?.consecutiveDays || 0;
    }

    // 更新日历显示
    updateSignInCalendar();

    // 检查今天是否已签到
    const today = new Date().toDateString();
    const lastSignDate = AppState.dailySignIn?.lastSignDate;
    const hasSignedToday = lastSignDate === today;

    const signInBtn = document.getElementById('doSignInBtn');
    if (signInBtn) {
        signInBtn.disabled = hasSignedToday;
        signInBtn.textContent = hasSignedToday ? '今日已签到' : '立即签到';
    }

    signInModal.classList.remove('hidden');
}

// 关闭签到窗口
function closeSignIn() {
    const signInModal = document.getElementById('signInModal');
    if (signInModal) {
        signInModal.classList.add('hidden');
    }
}

// 更新签到日历
function updateSignInCalendar() {
    const consecutiveDays = AppState.dailySignIn?.consecutiveDays || 0;
    const calendarDays = document.querySelectorAll('.calendar-day');

    calendarDays.forEach((dayEl, index) => {
        const dayNum = index + 1;

        // 移除所有状态类
        dayEl.classList.remove('signed', 'today');

        // 标记已签到的天数
        if (dayNum <= consecutiveDays) {
            dayEl.classList.add('signed');
        }

        // 标记今天
        if (dayNum === consecutiveDays + 1) {
            dayEl.classList.add('today');
        }
    });
}

// 执行签到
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

    // 检查是否已签到
    if (lastSignDate === today) {
        alert(t.alert_alreadySignedIn);
        return;
    }

    // 计算连续天数
    if (lastSignDate === yesterday) {
        // 连续签到
        AppState.dailySignIn.consecutiveDays++;
    } else {
        // 中断,重新开始
        AppState.dailySignIn.consecutiveDays = 1;
    }

    // 更新最后签到日期
    AppState.dailySignIn.lastSignDate = today;

    // 计算奖励
    let reward = 10;
    if (AppState.dailySignIn.consecutiveDays === 7) {
        reward = 50; // 第7天奖励
        AppState.dailySignIn.consecutiveDays = 0; // 重置周期
    }

    // 发放奖励
    AppState.coins = (AppState.coins || 0) + reward;

    // 保存数据
    saveAppState();

    // 更新显示
    updateProfilePage();
    updateSignInCalendar();

    const streakDays = document.getElementById('streakDays');
    if (streakDays) {
        streakDays.textContent = AppState.dailySignIn.consecutiveDays;
    }

    // 禁用签到按钮
    const signInBtn = document.getElementById('doSignInBtn');
    if (signInBtn) {
        signInBtn.disabled = true;
        signInBtn.textContent = t.alert_alreadySignedIn;
    }

    // 显示奖励提示
    const message = t.alert_signInSuccess
        .replace('{reward}', reward)
        .replace('{days}', AppState.dailySignIn.consecutiveDays);
    alert(message);
}

// 赚取货币提示
function showEarnCoinsInfo() {
    const t = i18n[AppState.settings.preferences.language] || i18n.zh;
    alert(t.alert_earningInfo);
}

// 初始化个人中心功能
function initProfilePage() {
    const editNameBtn = document.getElementById('editNameBtn');
    const editAvatarBtn = document.getElementById('editAvatarBtn');

    if (editNameBtn) {
        editNameBtn.addEventListener('click', editUserName);
    }

    if (editAvatarBtn) {
        editAvatarBtn.addEventListener('click', editUserAvatar);
    }
}

// 初始化商城功能
function initShop() {
    // 打开商城按钮
    const openShopBtn = document.getElementById('openShopBtn');
    if (openShopBtn) {
        openShopBtn.addEventListener('click', openShop);
    }

    // 关闭商城按钮
    const closeShopBtn = document.getElementById('closeShopModal');
    if (closeShopBtn) {
        closeShopBtn.addEventListener('click', closeShop);
    }

    // 分类切换
    document.querySelectorAll('.shop-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            switchShopCategory(tab.dataset.category);
        });
    });

    // 关闭购买确认
    const closePurchaseBtn = document.getElementById('closePurchaseModal');
    if (closePurchaseBtn) {
        closePurchaseBtn.addEventListener('click', closePurchaseConfirm);
    }

    const cancelPurchaseBtn = document.getElementById('cancelPurchaseBtn');
    if (cancelPurchaseBtn) {
        cancelPurchaseBtn.addEventListener('click', closePurchaseConfirm);
    }

    // 确认购买
    const confirmPurchaseBtn = document.getElementById('confirmPurchaseBtn');
    if (confirmPurchaseBtn) {
        confirmPurchaseBtn.addEventListener('click', confirmPurchase);
    }

    // 赚取货币提示
    const earnCoinsBtn = document.getElementById('earnCoinsBtn');
    if (earnCoinsBtn) {
        earnCoinsBtn.addEventListener('click', showEarnCoinsInfo);
    }
}

// 初始化签到功能
function initSignIn() {
    // 打开签到窗口
    const signInBtn = document.getElementById('signInBtn');
    if (signInBtn) {
        signInBtn.addEventListener('click', openSignIn);
    }

    // 关闭签到窗口
    const closeSignInBtn = document.getElementById('closeSignInModal');
    if (closeSignInBtn) {
        closeSignInBtn.addEventListener('click', closeSignIn);
    }

    // 执行签到
    const doSignInBtn = document.getElementById('doSignInBtn');
    if (doSignInBtn) {
        doSignInBtn.addEventListener('click', doSignIn);
    }
}

// 启动应用
document.addEventListener('DOMContentLoaded', () => {
    // 应用保存的主题
    applyTheme();

    // 应用保存的语言
    switchLanguage(AppState.settings.preferences.language);

    // iOS PWA模式输入框修复
    // 检测是否在standalone模式（保存到桌面后打开）
    const isIOSStandalone = (window.navigator.standalone === true) ||
                           (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);

    if (isIOSStandalone || /iPhone|iPad|iPod/.test(navigator.userAgent)) {
        console.log('📱 检测到iOS设备或PWA模式，应用输入框修复');

        // 为所有输入框添加点击事件处理
        const fixInputFocus = () => {
            const inputs = document.querySelectorAll('input[type="tel"], input[type="password"], input[type="text"], input[type="email"]');
            inputs.forEach(input => {
                // 移除现有的事件监听器（如果有）
                input.removeEventListener('touchstart', handleInputTouch);
                input.removeEventListener('click', handleInputClick);

                // 添加触摸事件
                input.addEventListener('touchstart', handleInputTouch, { passive: true });
                input.addEventListener('click', handleInputClick);
            });
        };

        // 触摸事件处理
        function handleInputTouch(e) {
            const input = e.target;

            // 简化处理，直接聚焦
            setTimeout(() => {
                input.focus();
                input.click();
            }, 50);
        }

        // 点击事件处理
        function handleInputClick(e) {
            const input = e.target;
            if (document.activeElement !== input) {
                input.focus();
            }
        }

        // 初始化时应用修复
        fixInputFocus();

        // 监听DOM变化，为动态添加的输入框也应用修复
        const observer = new MutationObserver(() => {
            fixInputFocus();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // 监听iOS键盘弹出（visualViewport API）
        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', () => {
                const loginScreen = document.querySelector('.login-screen');
                if (loginScreen && !loginScreen.classList.contains('hidden')) {
                    // 键盘弹出时调整登录页面高度
                    loginScreen.style.height = `${window.visualViewport.height}px`;
                }
            });

            window.visualViewport.addEventListener('scroll', () => {
                const loginScreen = document.querySelector('.login-screen');
                if (loginScreen && !loginScreen.classList.contains('hidden')) {
                    // 保持登录页面在正确位置
                    loginScreen.style.transform = `translateY(${window.visualViewport.offsetTop}px)`;
                }
            });
        }

        console.log('✅ iOS输入框修复已应用');
    }

    // 显示启动页
    showSplashScreen();

    // 设置Firebase认证状态监听
    if (window.firebaseAuthManager) {
        window.firebaseAuthManager.setAuthCallback(async (isLoggedIn, user) => {
            if (isLoggedIn && user) {
                console.log('🔐 Firebase认证状态: 已登录');
                AppState.isLoggedIn = true;
                AppState.user = {
                    uid: user.uid,
                    phone: user.profile?.phone || '',
                    name: user.profile?.displayName || '骑行者',
                    avatar: user.profile?.avatar || '👤',
                    profile: user.profile
                };

                // 保存完整用户信息到localStorage（包含uid）
                localStorage.setItem('besvUser', JSON.stringify(AppState.user));
                console.log('💾 用户信息已保存到localStorage，uid:', AppState.user.uid);

                // 如果启动页还在显示,则显示主应用
                const splashScreen = document.getElementById('splashScreen');
                const loginScreen = document.getElementById('loginScreen');
                if (!splashScreen.classList.contains('hidden') ||
                    !loginScreen.classList.contains('hidden')) {
                    showMainApp();
                    await loadUserData();
                }
            } else {
                console.log('🔐 Firebase认证状态: 未登录');
                // 确保底部导航栏隐藏
                const bottomNav = document.getElementById('bottomNav');
                if (bottomNav) {
                    bottomNav.classList.add('hidden');
                    bottomNav.style.display = 'none';
                }
            }
        });

        // 开始监听认证状态
        window.firebaseAuthManager.observeAuthState();
    }

    // 绑定登录表单
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // 绑定注册按钮
    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) {
        registerBtn.addEventListener('click', handleRegister);
    }

    // 初始化主应用
    init();

    // 初始化社区功能
    initCommunityTabs();
    initPostModal();
    initChatModal();

    // 初始化个人中心
    initProfilePage();

    // 初始化排行榜标签切换
    initLeaderboardTabs();

    // 初始化商城和签到
    initShop();
    initSignIn();

    // 初始化骑行中页面
    initRidingScreen();

    // 初始化帖子详情功能
    initPostDetail();

    // 初始化设置功能
    initSettings();

    // 初始化骑行总结功能
    initRidingSummary();

    // 加载已保存的设备
    setTimeout(() => {
        loadSavedDevice();
    }, 500);
});

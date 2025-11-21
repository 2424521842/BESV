// ========== BESV Landing Page - Interactive Features ==========

// ========== 双语系统 ==========
let currentLanguage = 'zh'; // 默认中文

// 翻译字典
const translations = {
    zh: {
        // 导航栏
        nav_features: '功能',
        nav_community: '社区',
        nav_bikes: '车型',
        nav_cta: '立即开始',

        // Hero区块
        hero_title: '用BESV骑闯天下',
        hero_subtitle: '记录每一次骑行 连接志同道合的骑友',
        hero_description: '专为BESV电动自行车打造的智能骑行伴侣<br>实时GPS追踪 · 数据分析 · 社区互动 · 成就系统',
        hero_cta_primary: '免费开始骑行',
        hero_cta_secondary: '了解更多',
        hero_stat_users: '活跃用户',
        hero_stat_distance: '骑行公里',
        hero_stat_rating: '用户评分',

        // UGC区块
        ugc_title: '骑友的真实故事',
        ugc_subtitle: '10,000+ 骑友选择BESV骑闯天下，开启智能骑行新生活',
        ugc_stat_km: '公里',
        ugc_stat_rides: '次骑行',
        ugc_stat_days: '天使用',

        // Features区块
        features_title: '强大功能，尽在掌握',
        features_subtitle: '为BESV电动自行车量身打造的智能骑行体验',
        feature_gps_title: '实时GPS追踪',
        feature_gps_desc: '高精度GPS定位，实时记录骑行轨迹，永不迷路',
        feature_data_title: '数据分析',
        feature_data_desc: '速度、距离、卡路里全方位分析，科学管理骑行',
        feature_battery_title: '电量监控',
        feature_battery_desc: '实时监测电池电量，智能预测续航里程',
        feature_community_title: '骑友社区',
        feature_community_desc: '分享骑行动态，结识志同道合的骑友',
        feature_achievement_title: '成就系统',
        feature_achievement_desc: '挑战任务，解锁徽章，让骑行更有乐趣',
        feature_route_title: '路线推荐',
        feature_route_desc: '发现热门骑行路线，探索城市每个角落',

        // Screenshots区块
        screenshots_title: '简洁优雅的界面设计',
        screenshots_subtitle: '暗黑科技风格，专注骑行体验',
        screenshot_ride_label: '骑行主界面',
        screenshot_ride_caption: '实时数据一目了然',
        screenshot_map_label: 'GPS地图追踪',
        screenshot_map_caption: '精准记录骑行轨迹',
        screenshot_data_label: '数据统计',
        screenshot_data_caption: '全面的骑行分析',
        screenshot_community_label: '骑友社区',
        screenshot_community_caption: '分享交流新体验',

        // Community区块
        community_title: '活跃的骑行社区',
        community_subtitle: '实时动态，骑友互动',

        // Bikes区块
        bikes_title: '支持全系BESV车型',
        bikes_subtitle: '无缝连接你的BESV电动自行车',
        bike_jf1_badge: '城市通勤',
        bike_jf1_name: 'JF1 Series',
        bike_jf1_specs: '36V 10.5Ah · 250W · 续航60km',
        bike_jf1_desc: '轻巧灵活，都市通勤首选',
        bike_jr1_badge: '运动骑行',
        bike_jr1_name: 'JR1 Series',
        bike_jr1_specs: '36V 14Ah · 250W · 续航80km',
        bike_jr1_desc: '动力强劲，长途骑行无忧',
        bike_trs_badge: '全地形',
        bike_trs_name: 'TRS Series',
        bike_trs_specs: '36V 17.5Ah · 250W · 续航100km',
        bike_trs_desc: '征服山地，探索极限',

        // Testimonials区块
        testimonials_title: '用户好评如潮',
        testimonials_subtitle: '真实用户，真实评价',
        testimonial_1_text: '界面设计太赞了！数据记录非常准确，每次骑行都能看到详细的分析报告。',
        testimonial_1_name: '张伟',
        testimonial_1_location: '上海',
        testimonial_2_text: '社区功能很棒！认识了好多骑友，周末一起组队骑行，生活更有趣了。',
        testimonial_2_name: '王芳',
        testimonial_2_location: '北京',
        testimonial_3_text: 'GPS追踪很精准，路线记录清晰完整。成就系统让我更有动力坚持骑行！',
        testimonial_3_name: '李明',
        testimonial_3_location: '杭州',

        // Footer区块
        footer_tagline: '用BESV骑闯天下',
        footer_product: '产品',
        footer_features: '功能介绍',
        footer_bikes: '支持车型',
        footer_start: '开始使用',
        footer_community_section: '社区',
        footer_stories: '用户故事',
        footer_feed: '骑友动态',
        footer_join: '加入社区',
        footer_about: '关于',
        footer_official: 'BESV官网',
        footer_privacy: '隐私政策',
        footer_terms: '用户协议',
        footer_copyright: '© 2025 BESV骑闯天下. All rights reserved.',

        // Final CTA
        cta_title: '准备好开启骑行之旅了吗？',
        cta_description: '加入10,000+骑友，体验智能骑行的乐趣<br>完全免费，立即开始',
        cta_button: '立即开始骑行',
        cta_note: '无需下载 · 网页直接使用 · 支持保存到桌面'
    },
    en: {
        // Navigation
        nav_features: 'Features',
        nav_community: 'Community',
        nav_bikes: 'Bikes',
        nav_cta: 'Get Started',

        // Hero Section
        hero_title: 'Ride the World with BESV',
        hero_subtitle: 'Track Every Ride, Connect with Fellow Cyclists',
        hero_description: 'Smart Riding Companion for BESV E-Bikes<br>Real-time GPS Tracking · Data Analysis · Community · Achievements',
        hero_cta_primary: 'Start Riding Free',
        hero_cta_secondary: 'Learn More',
        hero_stat_users: 'Active Users',
        hero_stat_distance: 'Kilometers Ridden',
        hero_stat_rating: 'User Rating',

        // UGC Section
        ugc_title: 'Real Stories from Riders',
        ugc_subtitle: '10,000+ riders chose BESV RideVerse to start their smart riding journey',
        ugc_stat_km: 'km',
        ugc_stat_rides: 'rides',
        ugc_stat_days: 'days',

        // Features Section
        features_title: 'Powerful Features at Your Fingertips',
        features_subtitle: 'Tailored smart riding experience for BESV E-Bikes',
        feature_gps_title: 'Real-time GPS Tracking',
        feature_gps_desc: 'High-precision GPS positioning, real-time route recording, never get lost',
        feature_data_title: 'Data Analysis',
        feature_data_desc: 'Comprehensive analysis of speed, distance, calories for scientific ride management',
        feature_battery_title: 'Battery Monitoring',
        feature_battery_desc: 'Real-time battery monitoring with intelligent range prediction',
        feature_community_title: 'Rider Community',
        feature_community_desc: 'Share riding moments and connect with like-minded cyclists',
        feature_achievement_title: 'Achievement System',
        feature_achievement_desc: 'Complete challenges, unlock badges, make riding more fun',
        feature_route_title: 'Route Recommendations',
        feature_route_desc: 'Discover popular cycling routes and explore every corner of the city',

        // Screenshots Section
        screenshots_title: 'Clean and Elegant Interface Design',
        screenshots_subtitle: 'Dark tech style, focused on riding experience',
        screenshot_ride_label: 'Main Riding Interface',
        screenshot_ride_caption: 'Real-time data at a glance',
        screenshot_map_label: 'GPS Map Tracking',
        screenshot_map_caption: 'Accurate route recording',
        screenshot_data_label: 'Data Statistics',
        screenshot_data_caption: 'Comprehensive riding analysis',
        screenshot_community_label: 'Rider Community',
        screenshot_community_caption: 'New sharing experience',

        // Community Section
        community_title: 'Active Cycling Community',
        community_subtitle: 'Real-time updates, rider interaction',

        // Bikes Section
        bikes_title: 'Support All BESV Models',
        bikes_subtitle: 'Seamlessly connect your BESV electric bike',
        bike_jf1_badge: 'City Commute',
        bike_jf1_name: 'JF1 Series',
        bike_jf1_specs: '36V 10.5Ah · 250W · Range 60km',
        bike_jf1_desc: 'Light and flexible, perfect for urban commuting',
        bike_jr1_badge: 'Sport Riding',
        bike_jr1_name: 'JR1 Series',
        bike_jr1_specs: '36V 14Ah · 250W · Range 80km',
        bike_jr1_desc: 'Powerful performance for long-distance rides',
        bike_trs_badge: 'All-Terrain',
        bike_trs_name: 'TRS Series',
        bike_trs_specs: '36V 17.5Ah · 250W · Range 100km',
        bike_trs_desc: 'Conquer mountains, explore limits',

        // Testimonials Section
        testimonials_title: 'Highly Rated by Users',
        testimonials_subtitle: 'Real users, real reviews',
        testimonial_1_text: 'Amazing interface design! Data recording is very accurate, I can see detailed analysis reports after each ride.',
        testimonial_1_name: 'Zhang Wei',
        testimonial_1_location: 'Shanghai',
        testimonial_2_text: 'Great community features! Met many cycling friends, weekend group rides make life more interesting.',
        testimonial_2_name: 'Wang Fang',
        testimonial_2_location: 'Beijing',
        testimonial_3_text: 'GPS tracking is very accurate, route recording is clear and complete. The achievement system motivates me to keep riding!',
        testimonial_3_name: 'Li Ming',
        testimonial_3_location: 'Hangzhou',

        // Footer Section
        footer_tagline: 'Ride the World with BESV',
        footer_product: 'Product',
        footer_features: 'Features',
        footer_bikes: 'Bike Models',
        footer_start: 'Get Started',
        footer_community_section: 'Community',
        footer_stories: 'User Stories',
        footer_feed: 'Rider Feed',
        footer_join: 'Join Community',
        footer_about: 'About',
        footer_official: 'BESV Official',
        footer_privacy: 'Privacy Policy',
        footer_terms: 'Terms of Service',
        footer_copyright: '© 2025 BESV RideVerse. All rights reserved.',

        // Final CTA
        cta_title: 'Ready to Start Your Riding Journey?',
        cta_description: 'Join 10,000+ riders and experience the joy of smart cycling<br>Completely free, start now',
        cta_button: 'Start Riding Now',
        cta_note: 'No Download · Use Directly in Browser · Save to Home Screen'
    }
};

// Mock UGC Stories Data (双语)
const LANDING_UGC_STORIES = [
    {
        id: 1,
        avatar: '🚴',
        username: '李明',
        location: { zh: '杭州', en: 'Hangzhou' },
        quote: {
            zh: '用BESV三个月,已经骑行了500公里！续航稳定，骑行体验太棒了',
            en: 'After 3 months with BESV, I\'ve ridden 500 km! Stable battery life, amazing riding experience'
        },
        stats: {
            distance: 523,
            rides: 42,
            days: 90
        },
        badge: { zh: '骑行达人', en: 'Riding Expert' }
    },
    {
        id: 2,
        avatar: '👨',
        username: '张伟',
        location: { zh: '上海', en: 'Shanghai' },
        quote: {
            zh: 'GPS追踪非常准确，每次骑行路线都记录得清清楚楚。成就系统让我更有动力！',
            en: 'GPS tracking is very accurate, every route is recorded perfectly. The achievement system motivates me!'
        },
        stats: {
            distance: 378,
            rides: 31,
            days: 60
        },
        badge: { zh: '路线探索者', en: 'Route Explorer' }
    },
    {
        id: 3,
        avatar: '👩',
        username: '王芳',
        location: { zh: '北京', en: 'Beijing' },
        quote: {
            zh: '社区功能很赞！认识了很多骑友，周末一起组队骑行，生活更精彩了',
            en: 'Great community features! Met many cycling friends, weekend group rides make life more exciting'
        },
        stats: {
            distance: 412,
            rides: 28,
            days: 75
        },
        badge: { zh: '社区之星', en: 'Community Star' }
    },
    {
        id: 4,
        avatar: '🧑',
        username: '刘强',
        location: { zh: '深圳', en: 'Shenzhen' },
        quote: {
            zh: '数据分析功能太强大了！可以看到每次骑行的详细数据，帮我科学管理运动',
            en: 'Data analysis is so powerful! Detailed stats for every ride help me manage my exercise scientifically'
        },
        stats: {
            distance: 689,
            rides: 56,
            days: 120
        },
        badge: { zh: '数据分析师', en: 'Data Analyst' }
    },
    {
        id: 5,
        avatar: '👨',
        username: '陈浩',
        location: { zh: '成都', en: 'Chengdu' },
        quote: {
            zh: '界面设计太棒了！暗黑风格很有科技感，操作也很流畅',
            en: 'UI design is awesome! Dark theme looks very tech-savvy, smooth operation'
        },
        stats: {
            distance: 234,
            rides: 19,
            days: 45
        },
        badge: { zh: '新手骑友', en: 'New Rider' }
    },
    {
        id: 6,
        avatar: '👩',
        username: '赵敏',
        location: { zh: '广州', en: 'Guangzhou' },
        quote: {
            zh: '电量监控很实用，再也不用担心半路没电了。推荐给所有BESV车主！',
            en: 'Battery monitoring is very practical, no more worries about running out. Recommend to all BESV owners!'
        },
        stats: {
            distance: 567,
            rides: 48,
            days: 90
        },
        badge: { zh: '长途骑手', en: 'Long Distance Rider' }
    }
];

// Mock Community Feed Data
const COMMUNITY_ACTIVITIES = [
    {
        id: 1,
        avatar: '🚴',
        username: '李明',
        action: '完成了一次 15.2 km 的骑行',
        time: '2分钟前'
    },
    {
        id: 2,
        avatar: '👨',
        username: '张伟',
        action: '解锁了成就「百公里骑士」',
        time: '8分钟前'
    },
    {
        id: 3,
        avatar: '👩',
        username: '王芳',
        action: '分享了一条新路线「西湖环线」',
        time: '15分钟前'
    },
    {
        id: 4,
        avatar: '🧑',
        username: '刘强',
        action: '加入了队伍「周末骑行团」',
        time: '23分钟前'
    },
    {
        id: 5,
        avatar: '👨',
        username: '陈浩',
        action: '完成了每日签到，连续 7 天',
        time: '35分钟前'
    }
];

// ========== Initialize Landing Page ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎉 BESV Landing Page 加载完成');

    // Initialize language from localStorage or default
    const savedLang = localStorage.getItem('besv_landing_lang') || 'zh';
    currentLanguage = savedLang;
    updateLanguageButton();

    // Apply language
    applyLanguage(currentLanguage);

    // Render UGC cards
    renderUGCCards();

    // Initialize scroll animations
    initScrollAnimations();

    // Initialize community feed
    initCommunityFeed();

    // Add smooth scroll behavior
    initSmoothScroll();
});

// ========== Language Toggle Function ==========
function toggleLanguage() {
    currentLanguage = currentLanguage === 'zh' ? 'en' : 'zh';
    localStorage.setItem('besv_landing_lang', currentLanguage);

    console.log(`🌐 切换语言: ${currentLanguage}`);

    // Update language button
    updateLanguageButton();

    // Apply language to all elements
    applyLanguage(currentLanguage);

    // Re-render UGC cards with new language
    renderUGCCards();
}

// Update language button text
function updateLanguageButton() {
    const langToggle = document.getElementById('langToggle');
    const langText = langToggle.querySelector('.lang-text');

    if (currentLanguage === 'zh') {
        langText.textContent = 'EN';
        document.documentElement.lang = 'zh-CN';
    } else {
        langText.textContent = '中文';
        document.documentElement.lang = 'en';
    }
}

// Apply language to all elements with data-i18n attributes
function applyLanguage(lang) {
    const t = translations[lang];

    // Update elements with data-i18n attribute (textContent)
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (t[key]) {
            element.textContent = t[key];
        }
    });

    // Update elements with data-i18n-html attribute (innerHTML for elements with <br> tags)
    document.querySelectorAll('[data-i18n-html]').forEach(element => {
        const key = element.getAttribute('data-i18n-html');
        if (t[key]) {
            element.innerHTML = t[key];
        }
    });

    console.log(`✅ 语言已切换至: ${lang === 'zh' ? '中文' : 'English'}`);
}

// ========== Render UGC Stories Cards ==========
function renderUGCCards() {
    const ugcGrid = document.getElementById('ugcGrid');
    if (!ugcGrid) return;

    ugcGrid.innerHTML = '';

    const lang = currentLanguage;
    const t = translations[lang];

    LANDING_UGC_STORIES.forEach((story, index) => {
        const card = document.createElement('div');
        card.className = 'ugc-card animate-on-scroll visible';
        card.style.transitionDelay = `${index * 0.1}s`;

        // Get localized values
        const location = typeof story.location === 'object' ? story.location[lang] : story.location;
        const quote = typeof story.quote === 'object' ? story.quote[lang] : story.quote;
        const badge = typeof story.badge === 'object' ? story.badge[lang] : story.badge;

        card.innerHTML = `
            <div class="ugc-header">
                <div class="ugc-avatar">${story.avatar}</div>
                <div class="ugc-user-info">
                    <div class="ugc-username">${story.username}</div>
                    <div class="ugc-location">📍 ${location}</div>
                </div>
                <div class="ugc-badge">${badge}</div>
            </div>
            <p class="ugc-quote">"${quote}"</p>
            <div class="ugc-stats">
                <div class="ugc-stat">
                    <span class="ugc-stat-value">${story.stats.distance}</span>
                    <span class="ugc-stat-label">${t.ugc_stat_km}</span>
                </div>
                <div class="ugc-stat">
                    <span class="ugc-stat-value">${story.stats.rides}</span>
                    <span class="ugc-stat-label">${t.ugc_stat_rides}</span>
                </div>
                <div class="ugc-stat">
                    <span class="ugc-stat-value">${story.stats.days}</span>
                    <span class="ugc-stat-label">${t.ugc_stat_days}</span>
                </div>
            </div>
        `;

        ugcGrid.appendChild(card);
    });

    console.log(`✅ 已渲染 ${LANDING_UGC_STORIES.length} 个用户故事卡片 (${lang})`);
}

// ========== Scroll Animations with Intersection Observer ==========
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    // Observe all animated elements
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    animatedElements.forEach(el => observer.observe(el));

    console.log(`🎬 已初始化 ${animatedElements.length} 个滚动动画`);
}

// ========== Community Feed Auto-Scroll ==========
let communityFeedInterval;
let currentActivityIndex = 0;

function initCommunityFeed() {
    const feedContainer = document.getElementById('communityFeed');
    if (!feedContainer) return;

    // Render initial activities
    renderCommunityActivities();

    // Auto-scroll every 3 seconds
    communityFeedInterval = setInterval(() => {
        currentActivityIndex = (currentActivityIndex + 1) % COMMUNITY_ACTIVITIES.length;
        renderCommunityActivities();
    }, 3000);

    console.log('🔄 社区动态自动滚动已启动');
}

function renderCommunityActivities() {
    const feedContainer = document.getElementById('communityFeed');
    if (!feedContainer) return;

    feedContainer.innerHTML = '';

    // Show 5 activities starting from current index
    for (let i = 0; i < 5; i++) {
        const activityIndex = (currentActivityIndex + i) % COMMUNITY_ACTIVITIES.length;
        const activity = COMMUNITY_ACTIVITIES[activityIndex];

        const item = document.createElement('div');
        item.className = 'community-item';

        item.innerHTML = `
            <div class="community-avatar">${activity.avatar}</div>
            <div class="community-content">
                <div class="community-user">${activity.username}</div>
                <div class="community-action">${activity.action}</div>
                <div class="community-time">${activity.time}</div>
            </div>
        `;

        feedContainer.appendChild(item);
    }
}

// ========== Smooth Scroll for Navigation Links ==========
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#' || href === '') return;

            e.preventDefault();
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);

            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ========== CTA Functions ==========
function goToApp() {
    console.log('🚀 跳转到主应用');

    // Track click event (can integrate analytics here)
    if (typeof gtag !== 'undefined') {
        gtag('event', 'cta_click', {
            'event_category': 'engagement',
            'event_label': 'landing_page_cta'
        });
    }

    // Redirect to main app with query parameter for tracking
    window.location.href = 'index.html?source=landing';
}

function scrollToCTA() {
    const ctaSection = document.getElementById('cta');
    if (ctaSection) {
        ctaSection.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    }
}

// ========== Cleanup on Page Unload ==========
window.addEventListener('beforeunload', function() {
    if (communityFeedInterval) {
        clearInterval(communityFeedInterval);
    }
});

// ========== Export for debugging ==========
window.LandingPageDebug = {
    stories: LANDING_UGC_STORIES,
    activities: COMMUNITY_ACTIVITIES,
    renderUGC: renderUGCCards,
    renderCommunity: renderCommunityActivities,
    currentActivityIndex: () => currentActivityIndex
};

console.log('✅ Landing Page JavaScript 加载完成');
console.log('📊 调试工具: window.LandingPageDebug');

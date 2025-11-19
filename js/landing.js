// ========== BESV Landing Page - Interactive Features ==========

// Mock UGC Stories Data
const LANDING_UGC_STORIES = [
    {
        id: 1,
        avatar: '🚴',
        username: '李明',
        location: '杭州',
        quote: '用BESV三个月,已经骑行了500公里！续航稳定，骑行体验太棒了',
        stats: {
            distance: 523,
            rides: 42,
            days: 90
        },
        badge: '骑行达人'
    },
    {
        id: 2,
        avatar: '👨',
        username: '张伟',
        location: '上海',
        quote: 'GPS追踪非常准确，每次骑行路线都记录得清清楚楚。成就系统让我更有动力！',
        stats: {
            distance: 378,
            rides: 31,
            days: 60
        },
        badge: '路线探索者'
    },
    {
        id: 3,
        avatar: '👩',
        username: '王芳',
        location: '北京',
        quote: '社区功能很赞！认识了很多骑友，周末一起组队骑行，生活更精彩了',
        stats: {
            distance: 412,
            rides: 28,
            days: 75
        },
        badge: '社区之星'
    },
    {
        id: 4,
        avatar: '🧑',
        username: '刘强',
        location: '深圳',
        quote: '数据分析功能太强大了！可以看到每次骑行的详细数据，帮我科学管理运动',
        stats: {
            distance: 689,
            rides: 56,
            days: 120
        },
        badge: '数据分析师'
    },
    {
        id: 5,
        avatar: '👨',
        username: '陈浩',
        location: '成都',
        quote: '界面设计太棒了！暗黑风格很有科技感，操作也很流畅',
        stats: {
            distance: 234,
            rides: 19,
            days: 45
        },
        badge: '新手骑友'
    },
    {
        id: 6,
        avatar: '👩',
        username: '赵敏',
        location: '广州',
        quote: '电量监控很实用，再也不用担心半路没电了。推荐给所有BESV车主！',
        stats: {
            distance: 567,
            rides: 48,
            days: 90
        },
        badge: '长途骑手'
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

    // Render UGC cards
    renderUGCCards();

    // Initialize scroll animations
    initScrollAnimations();

    // Initialize community feed
    initCommunityFeed();

    // Add smooth scroll behavior
    initSmoothScroll();
});

// ========== Render UGC Stories Cards ==========
function renderUGCCards() {
    const ugcGrid = document.getElementById('ugcGrid');
    if (!ugcGrid) return;

    ugcGrid.innerHTML = '';

    LANDING_UGC_STORIES.forEach((story, index) => {
        const card = document.createElement('div');
        card.className = 'ugc-card animate-on-scroll';
        card.style.transitionDelay = `${index * 0.1}s`;

        card.innerHTML = `
            <div class="ugc-header">
                <div class="ugc-avatar">${story.avatar}</div>
                <div class="ugc-user-info">
                    <div class="ugc-username">${story.username}</div>
                    <div class="ugc-location">📍 ${story.location}</div>
                </div>
                <div class="ugc-badge">${story.badge}</div>
            </div>
            <p class="ugc-quote">"${story.quote}"</p>
            <div class="ugc-stats">
                <div class="ugc-stat">
                    <span class="ugc-stat-value">${story.stats.distance}</span>
                    <span class="ugc-stat-label">公里</span>
                </div>
                <div class="ugc-stat">
                    <span class="ugc-stat-value">${story.stats.rides}</span>
                    <span class="ugc-stat-label">次骑行</span>
                </div>
                <div class="ugc-stat">
                    <span class="ugc-stat-value">${story.stats.days}</span>
                    <span class="ugc-stat-label">天使用</span>
                </div>
            </div>
        `;

        ugcGrid.appendChild(card);
    });

    console.log(`✅ 已渲染 ${LANDING_UGC_STORIES.length} 个用户故事卡片`);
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

// Service Worker for BESV Riding Assistant PWA
const CACHE_VERSION = 'v1.0.0';
const CACHE_NAME = `besv-cache-${CACHE_VERSION}`;

// 需要缓存的静态资源
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/css/style.css',
  '/js/app.js',
  '/images/besv-logo.png',
  '/images/icon-72.png',
  '/images/icon-192.png',
  '/images/icon-512.png',
  '/manifest.json'
];

// 安装事件 - 缓存静态资源
self.addEventListener('install', (event) => {
  console.log('[Service Worker] 正在安装...');

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] 缓存静态资源');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('[Service Worker] 安装完成');
        return self.skipWaiting(); // 立即激活新的 Service Worker
      })
      .catch((error) => {
        console.error('[Service Worker] 安装失败:', error);
      })
  );
});

// 激活事件 - 清理旧缓存
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] 正在激活...');

  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log('[Service Worker] 删除旧缓存:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('[Service Worker] 激活完成');
        return self.clients.claim(); // 立即控制所有页面
      })
  );
});

// 请求拦截 - 缓存优先策略
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // 只处理 GET 请求
  if (request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          // 从缓存返回
          return cachedResponse;
        }

        // 缓存未命中,从网络获取
        return fetch(request)
          .then((networkResponse) => {
            // 检查响应是否有效
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type === 'error') {
              return networkResponse;
            }

            // 克隆响应(响应流只能使用一次)
            const responseToCache = networkResponse.clone();

            // 缓存新资源
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(request, responseToCache);
              });

            return networkResponse;
          })
          .catch((error) => {
            console.error('[Service Worker] 请求失败:', error);

            // 如果是导航请求(页面),返回离线页面
            if (request.mode === 'navigate') {
              return caches.match('/index.html');
            }

            throw error;
          });
      })
  );
});

// 后台同步事件(可选 - 用于离线数据同步)
self.addEventListener('sync', (event) => {
  console.log('[Service Worker] 后台同步:', event.tag);

  if (event.tag === 'sync-ride-data') {
    event.waitUntil(
      // 这里可以实现离线骑行数据的同步逻辑
      syncRideData()
    );
  }
});

// 推送通知事件(可选)
self.addEventListener('push', (event) => {
  console.log('[Service Worker] 收到推送:', event);

  const options = {
    body: event.data ? event.data.text() : '新消息',
    icon: '/images/icon-192.png',
    badge: '/images/icon-72.png',
    vibrate: [200, 100, 200]
  };

  event.waitUntil(
    self.registration.showNotification('BESV骑行助手', options)
  );
});

// 同步骑行数据函数(示例)
async function syncRideData() {
  try {
    console.log('[Service Worker] 开始同步骑行数据...');
    // 这里可以添加实际的数据同步逻辑
    // 比如从 IndexedDB 读取离线数据并上传到服务器
    return Promise.resolve();
  } catch (error) {
    console.error('[Service Worker] 数据同步失败:', error);
    throw error;
  }
}

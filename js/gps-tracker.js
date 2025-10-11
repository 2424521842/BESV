/**
 * 真实GPS追踪器
 * 使用浏览器 Geolocation API 进行真实位置追踪
 */
class RealGPSTracker {
    constructor() {
        this.isTracking = false;
        this.watchId = null;
        this.currentPosition = null;
        this.lastPosition = null;
        this.totalDistance = 0; // 总距离(km)
        this.routePoints = []; // GPS轨迹点数组
        this.startTime = null;
        this.callbacks = {
            onPositionUpdate: null,
            onDistanceUpdate: null,
            onError: null
        };
    }

    /**
     * 检查GPS是否可用
     */
    isGPSAvailable() {
        return 'geolocation' in navigator;
    }

    /**
     * 请求GPS权限并开始追踪
     */
    async startTracking(callbacks = {}) {
        if (!this.isGPSAvailable()) {
            const error = new Error('当前设备不支持GPS定位');
            if (callbacks.onError) callbacks.onError(error);
            throw error;
        }

        if (this.isTracking) {
            console.warn('GPS追踪已经在运行中');
            return;
        }

        // 设置回调函数
        this.callbacks = { ...this.callbacks, ...callbacks };

        // GPS配置选项
        const options = {
            enableHighAccuracy: true, // 高精度模式
            timeout: 10000,           // 10秒超时
            maximumAge: 0             // 不使用缓存位置
        };

        try {
            // 先获取一次当前位置(用于请求权限)
            await this.getCurrentPosition(options);

            // 开始持续追踪
            this.watchId = navigator.geolocation.watchPosition(
                (position) => this.handlePositionUpdate(position),
                (error) => this.handlePositionError(error),
                options
            );

            this.isTracking = true;
            this.startTime = Date.now();
            console.log('[GPS] 开始追踪位置');

        } catch (error) {
            console.error('[GPS] 启动失败:', error);
            if (this.callbacks.onError) {
                this.callbacks.onError(error);
            }
            throw error;
        }
    }

    /**
     * 停止GPS追踪
     */
    stopTracking() {
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }

        this.isTracking = false;
        console.log('[GPS] 停止追踪');

        return {
            distance: this.totalDistance,
            duration: this.startTime ? Date.now() - this.startTime : 0,
            routePoints: this.routePoints,
            pointsCount: this.routePoints.length
        };
    }

    /**
     * 获取当前位置(Promise版本)
     */
    getCurrentPosition(options) {
        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, options);
        });
    }

    /**
     * 处理位置更新
     */
    handlePositionUpdate(position) {
        const { latitude, longitude, accuracy, speed, heading } = position.coords;
        const timestamp = position.timestamp;

        // 更新当前位置
        this.currentPosition = {
            lat: latitude,
            lng: longitude,
            accuracy: accuracy,
            speed: speed || 0, // 速度(m/s),可能为null
            heading: heading,   // 方向,可能为null
            timestamp: timestamp
        };

        // 添加到轨迹点数组
        this.routePoints.push({
            lat: latitude,
            lng: longitude,
            timestamp: timestamp,
            accuracy: accuracy
        });

        // 计算距离(需要有上一个位置)
        if (this.lastPosition) {
            const distance = this.calculateDistance(
                this.lastPosition.lat,
                this.lastPosition.lng,
                latitude,
                longitude
            );

            // 过滤掉精度太差的点(>50米)和异常距离(>0.5km)
            if (accuracy < 50 && distance < 0.5) {
                this.totalDistance += distance;

                // 触发距离更新回调
                if (this.callbacks.onDistanceUpdate) {
                    this.callbacks.onDistanceUpdate({
                        distance: this.totalDistance,
                        speed: this.calculateSpeed(speed),
                        position: this.currentPosition
                    });
                }
            }
        }

        // 更新上一个位置
        this.lastPosition = {
            lat: latitude,
            lng: longitude,
            timestamp: timestamp
        };

        // 触发位置更新回调
        if (this.callbacks.onPositionUpdate) {
            this.callbacks.onPositionUpdate(this.currentPosition);
        }

        console.log(`[GPS] 位置更新 - 纬度:${latitude.toFixed(6)}, 经度:${longitude.toFixed(6)}, 精度:${accuracy.toFixed(1)}m`);
    }

    /**
     * 处理定位错误
     */
    handlePositionError(error) {
        let errorMessage = '';

        switch (error.code) {
            case error.PERMISSION_DENIED:
                errorMessage = 'GPS定位权限被拒绝,请在设置中允许位置访问';
                break;
            case error.POSITION_UNAVAILABLE:
                errorMessage = 'GPS位置信息不可用,请确保在室外或靠近窗户';
                break;
            case error.TIMEOUT:
                errorMessage = 'GPS定位超时,请稍后重试';
                break;
            default:
                errorMessage = 'GPS定位失败: ' + error.message;
        }

        console.error('[GPS] 错误:', errorMessage);

        if (this.callbacks.onError) {
            this.callbacks.onError(new Error(errorMessage));
        }
    }

    /**
     * 使用 Haversine 公式计算两点之间的距离
     * @param {number} lat1 - 起点纬度
     * @param {number} lon1 - 起点经度
     * @param {number} lat2 - 终点纬度
     * @param {number} lon2 - 终点经度
     * @returns {number} 距离(km)
     */
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // 地球半径(km)

        const dLat = this.toRadians(lat2 - lat1);
        const dLon = this.toRadians(lon2 - lon1);

        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;

        return distance;
    }

    /**
     * 角度转弧度
     */
    toRadians(degrees) {
        return degrees * (Math.PI / 180);
    }

    /**
     * 计算速度(转换为 km/h)
     * @param {number} speedInMetersPerSecond - 速度(m/s)
     * @returns {number} 速度(km/h)
     */
    calculateSpeed(speedInMetersPerSecond) {
        if (speedInMetersPerSecond === null || speedInMetersPerSecond === undefined) {
            // 如果GPS没有提供速度,根据距离和时间计算
            if (this.lastPosition && this.currentPosition) {
                const timeDiff = (this.currentPosition.timestamp - this.lastPosition.timestamp) / 1000; // 秒
                const distance = this.calculateDistance(
                    this.lastPosition.lat,
                    this.lastPosition.lng,
                    this.currentPosition.lat,
                    this.currentPosition.lng
                );
                const speedKmH = (distance / timeDiff) * 3600; // km/h
                return Math.max(0, speedKmH); // 不能为负数
            }
            return 0;
        }

        // m/s 转 km/h
        return speedInMetersPerSecond * 3.6;
    }

    /**
     * 获取当前总距离
     */
    getTotalDistance() {
        return this.totalDistance;
    }

    /**
     * 获取当前速度
     */
    getCurrentSpeed() {
        if (this.currentPosition && this.currentPosition.speed !== null) {
            return this.calculateSpeed(this.currentPosition.speed);
        }
        return 0;
    }

    /**
     * 获取GPS轨迹点
     */
    getRoutePoints() {
        return this.routePoints;
    }

    /**
     * 重置追踪器
     */
    reset() {
        this.stopTracking();
        this.currentPosition = null;
        this.lastPosition = null;
        this.totalDistance = 0;
        this.routePoints = [];
        this.startTime = null;
        console.log('[GPS] 追踪器已重置');
    }

    /**
     * 获取追踪状态信息
     */
    getStatus() {
        return {
            isTracking: this.isTracking,
            totalDistance: this.totalDistance,
            currentSpeed: this.getCurrentSpeed(),
            pointsCount: this.routePoints.length,
            currentPosition: this.currentPosition,
            accuracy: this.currentPosition ? this.currentPosition.accuracy : null
        };
    }
}

/**
 * 高德地图管理器
 * 负责地图显示、标记和轨迹绘制
 */

class MapManager {
    constructor() {
        this.map = null;
        this.marker = null;
        this.polyline = null;
        this.routePoints = [];
        this.isInitialized = false;
    }

    /**
     * 初始化地图
     * @param {string} containerId - 地图容器ID
     * @param {Object} options - 地图配置选项
     */
    initMap(containerId, options = {}) {
        try {
            const defaultOptions = {
                zoom: 16,
                center: [120.153576, 30.287459], // 杭州市中心（默认）
                viewMode: '2D',
                pitch: 0,
                rotation: 0,
                mapStyle: 'amap://styles/dark', // 暗色主题
                showIndoorMap: false,
                features: ['bg', 'road', 'building']
            };

            const mapOptions = { ...defaultOptions, ...options };

            // 创建地图实例
            this.map = new AMap.Map(containerId, mapOptions);

            // 高德地图2.0版本需要异步加载插件
            // 移除控件添加，因为在2.0版本中Scale和ToolBar需要先加载插件
            // 简化版本不添加这些控件，只保留基础地图功能

            this.isInitialized = true;
            console.log('✅ 地图初始化成功');

            return this.map;
        } catch (error) {
            console.error('❌ 地图初始化失败:', error);
            return null;
        }
    }

    /**
     * 设置地图中心点
     * @param {number} lng - 经度
     * @param {number} lat - 纬度
     */
    setCenter(lng, lat) {
        if (!this.map) {
            console.warn('⚠️ 地图未初始化');
            return;
        }

        this.map.setCenter([lng, lat]);
    }

    /**
     * 创建或更新位置标记
     * @param {number} lng - 经度
     * @param {number} lat - 纬度
     */
    updateMarker(lng, lat) {
        if (!this.map) {
            console.warn('⚠️ 地图未初始化');
            return;
        }

        const position = [lng, lat];

        if (!this.marker) {
            // 创建自定义标记
            this.marker = new AMap.Marker({
                position: position,
                icon: new AMap.Icon({
                    size: new AMap.Size(40, 40),
                    image: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxOCIgZmlsbD0iI0ZGNEQwMCIgb3BhY2l0eT0iMC4zIi8+CiAgPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMTAiIGZpbGw9IiNGRjREMDAiLz4KICA8cGF0aCBkPSJNMjAgMTBMMjQgMTZIMTZMMjAgMTBaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4=',
                    imageSize: new AMap.Size(40, 40)
                }),
                offset: new AMap.Pixel(-20, -20),
                map: this.map
            });

            console.log('✅ 创建位置标记');
        } else {
            // 更新标记位置
            this.marker.setPosition(position);
        }

        // 地图跟随
        this.map.setCenter(position);
    }

    /**
     * 添加轨迹点
     * @param {number} lng - 经度
     * @param {number} lat - 纬度
     */
    addRoutePoint(lng, lat) {
        this.routePoints.push([lng, lat]);
        this.updatePolyline();
    }

    /**
     * 更新轨迹线
     */
    updatePolyline() {
        if (!this.map) {
            console.warn('⚠️ 地图未初始化');
            return;
        }

        if (this.routePoints.length < 2) {
            return; // 至少需要2个点才能绘制线
        }

        if (!this.polyline) {
            // 创建轨迹线
            this.polyline = new AMap.Polyline({
                path: this.routePoints,
                strokeColor: '#FF4D00', // BESV橙色
                strokeWeight: 6,
                strokeOpacity: 0.9,
                lineJoin: 'round',
                lineCap: 'round',
                map: this.map
            });

            console.log('✅ 创建轨迹线');
        } else {
            // 更新轨迹线路径
            this.polyline.setPath(this.routePoints);
        }
    }

    /**
     * 清除轨迹
     */
    clearRoute() {
        this.routePoints = [];

        if (this.polyline) {
            this.map.remove(this.polyline);
            this.polyline = null;
        }

        console.log('✅ 清除轨迹');
    }

    /**
     * 移除标记
     */
    removeMarker() {
        if (this.marker) {
            this.map.remove(this.marker);
            this.marker = null;
        }
    }

    /**
     * 获取当前地图中心
     */
    getCenter() {
        if (!this.map) return null;
        const center = this.map.getCenter();
        return {
            lng: center.getLng(),
            lat: center.getLat()
        };
    }

    /**
     * 获取当前缩放级别
     */
    getZoom() {
        if (!this.map) return null;
        return this.map.getZoom();
    }

    /**
     * 设置缩放级别
     */
    setZoom(zoom) {
        if (!this.map) return;
        this.map.setZoom(zoom);
    }

    /**
     * 适应轨迹范围
     */
    fitRoute() {
        if (!this.map || this.routePoints.length === 0) return;

        this.map.setFitView();
    }

    /**
     * 销毁地图
     */
    destroy() {
        if (this.map) {
            this.map.destroy();
            this.map = null;
            this.marker = null;
            this.polyline = null;
            this.routePoints = [];
            this.isInitialized = false;
            console.log('✅ 地图已销毁');
        }
    }

    /**
     * 重新定位到当前位置
     * @param {number} lng - 经度
     * @param {number} lat - 纬度
     */
    relocate(lng, lat) {
        if (!this.map) return;

        this.setCenter(lng, lat);
        this.setZoom(16);

        // 添加动画效果
        this.map.setPitch(0, true, 300);
        this.map.setRotation(0, true, 300);
    }

    /**
     * 切换地图样式
     * @param {string} style - 样式名称 ('dark', 'light', 'normal')
     */
    setMapStyle(style) {
        if (!this.map) return;

        const styleMap = {
            'dark': 'amap://styles/dark',
            'light': 'amap://styles/light',
            'normal': 'amap://styles/normal',
            'whitesmoke': 'amap://styles/whitesmoke',
            'fresh': 'amap://styles/fresh',
            'grey': 'amap://styles/grey',
            'graffiti': 'amap://styles/graffiti',
            'macaron': 'amap://styles/macaron',
            'blue': 'amap://styles/blue',
            'darkblue': 'amap://styles/darkblue',
            'wine': 'amap://styles/wine'
        };

        const mapStyle = styleMap[style] || styleMap['dark'];
        this.map.setMapStyle(mapStyle);

        console.log(`✅ 地图样式切换为: ${style}`);
    }

    /**
     * 获取轨迹总长度（米）
     */
    getRouteDistance() {
        if (this.routePoints.length < 2) return 0;

        let distance = 0;
        for (let i = 1; i < this.routePoints.length; i++) {
            const prev = this.routePoints[i - 1];
            const curr = this.routePoints[i];
            distance += AMap.GeometryUtil.distance(prev, curr);
        }

        return distance; // 返回米
    }

    /**
     * 检查地图是否已初始化
     */
    isReady() {
        return this.isInitialized && this.map !== null;
    }
}

// 创建全局地图管理器实例
window.mapManager = new MapManager();
console.log('✅ MapManager 模块加载完成');

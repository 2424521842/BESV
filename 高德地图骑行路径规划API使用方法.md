# 高德地图骑行路径规划API使用方法

## 概述
高德地图提供了完善的骑行路径规划功能，支持Web API、JavaScript API、Android SDK和iOS SDK多个平台。

## 一、JavaScript API 骑行路径规划

### 1. 引入高德地图API
```html
<script src="https://webapi.amap.com/maps?v=2.0&key=您的KEY"></script>
```

### 2. 骑行路径规划类 AMap.Riding

#### 构造函数
```javascript
new AMap.Riding(opts)
```

#### 配置参数 (RidingOptions)
- `map`: AMap.Map - 地图实例
- `panel`: String|HTMLElement - 结果面板容器
- `hideMarkers`: Boolean - 是否隐藏起终点标记
- `isOutline`: Boolean - 是否显示路线轮廓线
- `outlineColor`: String - 轮廓线颜色
- `autoFitView`: Boolean - 是否自动调整视野

#### 主要方法

**search() - 路径搜索**
```javascript
// 方法1: 使用坐标
riding.search(
  origin: [lng, lat],      // 起点坐标
  destination: [lng, lat], // 终点坐标
  callback: function(status, result) {
    if (status === 'complete') {
      // 规划成功
    } else {
      // 规划失败
    }
  }
);

// 方法2: 使用地点名称
riding.search([
  {keyword: '起点名称', city: '城市'},
  {keyword: '终点名称', city: '城市'}
], callback);
```

**clear() - 清除结果**
```javascript
riding.clear();
```

### 3. 返回结果 (RidingResult)
```javascript
{
  info: "OK",                    // 状态描述
  origin: LngLat,                // 起点坐标
  destination: LngLat,           // 终点坐标
  start: Poi,                    // 起点POI信息
  end: Poi,                      // 终点POI信息
  routes: [RideRoute]            // 骑行路线数组
}
```

### 4. 路线详情 (RideRoute)
```javascript
{
  distance: Number,              // 总距离（米）
  time: Number,                  // 预计骑行时间（秒）
  rides: [RideStep]              // 骑行分段数组
}
```

### 5. 骑行分段 (RideStep)
```javascript
{
  instruction: String,           // 行驶指示
  road: String,                  // 道路名称
  distance: Number,              // 此段距离（米）
  time: Number,                  // 此段时间（秒）
  path: [LngLat]                // 此段路径坐标点数组
}
```

## 二、Android SDK 骑行路径规划

### 1. 初始化RouteSearch对象
```java
RouteSearch routeSearch = new RouteSearch(context);
routeSearch.setRouteSearchListener(this);
```

### 2. 构建骑行路径查询参数
```java
// 创建起点
LatLonPoint startPoint = new LatLonPoint(lat, lng);
// 创建终点
LatLonPoint endPoint = new LatLonPoint(lat, lng);

// 创建查询对象
RideRouteQuery query = new RideRouteQuery(
  new FromAndTo(startPoint, endPoint)
);
```

### 3. 发送路径规划请求
```java
routeSearch.calculateRideRouteAsyn(query);
```

### 4. 处理返回结果
```java
@Override
public void onRideRouteSearched(RideRouteResult result, int errorCode) {
  if (errorCode == AMapException.CODE_AMAP_SUCCESS) {
    if (result != null && result.getPaths() != null) {
      if (result.getPaths().size() > 0) {
        // 获取路径规划结果
        RidePath ridePath = result.getPaths().get(0);
        // 处理路径数据
      }
    }
  }
}
```

## 三、iOS SDK 骑行路径规划

### 1. 使用坐标规划
```objective-c
// 只指定终点（起点为当前位置）
[[AMapNaviRideManager sharedInstance]
  calculateRideRouteWithEndPoints:endPoint];

// 指定起点和终点
[[AMapNaviRideManager sharedInstance]
  calculateRideRouteWithStartPoints:startPoint
                          endPoints:endPoint];
```

### 2. 使用POI信息规划（推荐）
```objective-c
// Objective-C
[[AMapNaviRideManager sharedInstance]
  calculateRideRouteWithStartPOIInfo:startPOIInfo
                          endPOIInfo:endPOIInfo];

// Swift
AMapNaviRideManager.sharedInstance()
  .calculateRideRoute(withStart: startPOIInfo,
                             end: endPOIInfo)
```

### 3. 实现回调
```objective-c
// 实现 AMapNaviRideManagerDelegate 协议

// 路径规划成功
- (void)rideManagerOnCalculateRouteSuccess:(AMapNaviRideManager *)rideManager {
  // 获取规划的路径
}

// 路径规划失败
- (void)rideManager:(AMapNaviRideManager *)rideManager
onCalculateRouteFailure:(NSError *)error {
  // 处理错误
}
```

## 四、Web Service API

### API地址
```
https://restapi.amap.com/v4/direction/bicycling
```

### 请求参数
- `key`: String - 高德地图API Key（必填）
- `origin`: String - 起点坐标 "lng,lat"（必填）
- `destination`: String - 终点坐标 "lng,lat"（必填）

### 请求示例
```
GET https://restapi.amap.com/v4/direction/bicycling?key=YOUR_KEY&origin=116.481028,39.989643&destination=116.465302,40.004717
```

### 返回数据格式
```json
{
  "status": "1",
  "info": "OK",
  "count": "1",
  "route": {
    "origin": "116.481028,39.989643",
    "destination": "116.465302,40.004717",
    "paths": [
      {
        "distance": "1800",
        "duration": "420",
        "steps": [
          {
            "instruction": "骑行指示",
            "road": "道路名称",
            "distance": "100",
            "duration": "20",
            "polyline": "116.481028,39.989643;..."
          }
        ]
      }
    ]
  }
}
```

## 五、使用场景示例

### 场景1: 根据地点名称规划骑行路线
```javascript
var riding = new AMap.Riding({
  map: map,
  panel: 'panel'
});

riding.search([
  {keyword: '北京站', city: '北京'},
  {keyword: '故宫', city: '北京'}
], function(status, result) {
  if (status === 'complete') {
    console.log('骑行距离：' + result.routes[0].distance + '米');
    console.log('预计用时：' + result.routes[0].time + '秒');
  }
});
```

### 场景2: 根据坐标规划骑行路线
```javascript
var riding = new AMap.Riding({
  map: map
});

riding.search(
  new AMap.LngLat(116.379028, 39.865042),  // 起点
  new AMap.LngLat(116.427281, 39.903719),  // 终点
  function(status, result) {
    if (status === 'complete') {
      // 获取路线详情
      var route = result.routes[0];
      route.rides.forEach(function(step) {
        console.log(step.instruction);
        console.log('距离：' + step.distance + '米');
      });
    }
  }
);
```

## 六、注意事项

1. **API Key配置**: 使用前需要在高德开放平台申请API Key
2. **平台限制**: 不同平台的API略有差异，需根据实际平台选择
3. **坐标系统**: 高德地图使用GCJ-02坐标系（火星坐标）
4. **路径优化**: 骑行路线会自动选择适合骑行的道路
5. **网络要求**: 路径规划需要网络连接

## 七、相关链接

- **JavaScript API参考**: https://lbs.amap.com/api/javascript-api-v2/guide/services/riding
- **Android SDK**: https://lbs.amap.com/api/android-sdk/guide/route-plan/ride
- **iOS SDK**: https://lbs.amap.com/api/ios-navi-sdk/guide/route-plan/ride-route-plan
- **Web Service API**: https://lbs.amap.com/api/webservice/guide/api/direction

## 八、其他相关服务

- **定位服务**: 获取用户当前位置
- **地理编码**: 地址与坐标转换
- **地图显示**: 在地图上展示路线
- **导航服务**: 实时骑行导航指引

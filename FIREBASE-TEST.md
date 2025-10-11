# Firebase功能测试指南 🧪

## 快速开始

### 1. 启动本地服务器
```bash
http-server -p 8080
```

然后访问: `http://localhost:8080`

---

## 测试项目

### ✅ 测试1: 用户注册和登录

1. **打开应用**
   - 等待启动页加载
   - 应该看到登录界面

2. **注册新用户**
   - 手机号: `13800138000` (任意11位)
   - 密码: `123456` (至少6位)
   - 点击"登录"
   - 第一次会自动注册

3. **查看控制台**
   应该看到:
   ```
   ✅ Firebase initialized successfully
   ✅ FirebaseAuthManager initialized
   📝 创建新用户: 13800138000@besv.app
   ✅ 用户创建成功: xxxxx
   ✅ 用户资料创建成功
   ✅ Firebase登录成功: xxxxx
   ```

4. **验证登录成功**
   - 应该进入主应用界面
   - 右下角"我的"显示用户名: `骑行者8000`
   - 显示骑行币: `100`

---

### ✅ 测试2: 骑行数据云端保存

1. **开始骑行**
   - 点击主页"开始骑行"按钮
   - 等待10秒 (模拟骑行)

2. **结束骑行**
   - 点击"结束"按钮
   - 查看骑行总结页面

3. **查看控制台**
   应该看到:
   ```
   ✅ 骑行记录已保存到云端: ride_1728xxxxx
   ✅ 用户统计更新成功
   ```

4. **验证Firebase控制台**
   - 访问: https://console.firebase.google.com/
   - 选择项目: BESV RIDEVERSE
   - Firestore Database → users → [你的用户ID] → rides
   - 应该看到骑行记录

---

### ✅ 测试3: 数据持久化

1. **刷新页面**
   - F5 刷新浏览器

2. **验证自动登录**
   - 应该直接进入主应用
   - 不需要重新登录

3. **查看控制台**
   应该看到:
   ```
   🔐 Firebase认证状态: 已登录
   ✅ 用户数据加载成功
   ✅ 加载了 X 条骑行记录
   ```

4. **验证数据正确**
   - 个人中心显示正确的骑行次数
   - 显示正确的总里程

---

### ✅ 测试4: 退出登录

1. **进入设置**
   - 点击"我的" → 设置图标

2. **退出登录**
   - 滚动到底部
   - 点击"退出登录"
   - 确认退出

3. **验证**
   - 应该返回登录界面
   - 控制台显示: `✅ 已退出登录`

4. **重新登录**
   - 使用相同手机号和密码
   - 应该直接登录 (不会创建新用户)
   - 数据应该保留

---

## 故障排查

### 问题1: Firebase未初始化

**现象**: 控制台报错 `firebaseAuth is undefined`

**解决**:
- 确保使用 `http://localhost:8080` 而非 `file://`
- 检查网络连接
- 检查浏览器控制台错误

---

### 问题2: 登录失败

**现象**: 提示"登录失败"

**可能原因**:
1. Firebase Authentication未启用
2. 密码太短 (需要至少6位)
3. 网络连接问题

**解决**:
- Firebase控制台 → Authentication → Sign-in method
- 确保"Email/Password"已启用

---

### 问题3: 数据未保存

**现象**: 控制台显示"云端保存失败"

**可能原因**:
1. Firestore规则配置错误
2. 网络连接问题
3. 用户未登录

**解决**:
- 检查Firestore规则 (见下方)
- 查看浏览器控制台详细错误

---

## Firestore安全规则

确保在Firebase控制台配置以下规则:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /rides/{rideId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

**配置步骤**:
1. Firebase控制台 → Firestore Database
2. 点击"规则" (Rules) 标签
3. 复制粘贴上述规则
4. 点击"发布"

---

## 验证数据结构

在Firestore中,数据结构应该如下:

```
users (collection)
  ├─ {userId}
  │   ├─ phone: "13800138000"
  │   ├─ displayName: "骑行者8000"
  │   ├─ avatar: "👤"
  │   ├─ coins: 110
  │   ├─ totalDistance: 0.52
  │   ├─ totalRides: 1
  │   ├─ totalDuration: 10
  │   └─ rides (subcollection)
  │       └─ ride_1728xxxxx
  │           ├─ distance: 0.52
  │           ├─ duration: 10
  │           ├─ avgSpeed: 18.5
  │           ├─ maxSpeed: 25.3
  │           ├─ calories: 5
  │           ├─ assistMode: "NORMAL"
  │           ├─ coinsEarned: 5
  │           ├─ gpsRoute: []
  │           ├─ usingRealGPS: false
  │           └─ timestamp: 1728xxxxx
```

---

## 常用Firebase控制台链接

- **项目概览**: https://console.firebase.google.com/project/besv-rideverse/overview
- **Authentication**: https://console.firebase.google.com/project/besv-rideverse/authentication/users
- **Firestore**: https://console.firebase.google.com/project/besv-rideverse/firestore/data

---

## 成功标志 ✅

如果一切正常,你应该能:

1. ✅ 成功注册/登录
2. ✅ 看到控制台的成功消息
3. ✅ 在Firebase控制台看到用户数据
4. ✅ 骑行数据保存到云端
5. ✅ 刷新页面后自动登录
6. ✅ 数据持久化保存

---

## 下一步

测试通过后,可以进行:
- 阶段三: 高德地图集成
- 阶段四: Firebase Hosting部署

**问题反馈**: 如遇到问题,请查看浏览器控制台的详细错误信息。

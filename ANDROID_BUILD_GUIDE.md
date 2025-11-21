# BESV 骑行伙伴 - Android APK 构建指南

## 当前进度

✅ **已完成的配置：**
1. ✅ Capacitor 核心包和插件已安装
2. ✅ Android 平台已添加
3. ✅ GPS 追踪器已集成 Capacitor 原生 API
4. ✅ app.js 已添加 Capacitor 初始化代码
5. ✅ AndroidManifest.xml 已配置权限和高德地图 API
6. ✅ 代码已同步到 Android 平台

## 下一步操作

### 1. 配置 Firebase Android 支持（可选但推荐）

Firebase 认证和数据库功能在 Android 上也能工作，但需要额外配置：

#### 步骤 1.1：在 Firebase 控制台添加 Android 应用

1. 访问 [Firebase 控制台](https://console.firebase.google.com/)
2. 选择您的项目（besv-rideverse）
3. 点击 "添加应用" → 选择 Android 图标
4. 输入 Android 包名：**`com.besv.rideverse`**
5. 输入应用昵称（可选）：BESV骑行伙伴
6. 点击 "注册应用"

#### 步骤 1.2：下载 google-services.json

1. 在注册流程中，下载 `google-services.json` 文件
2. 将文件放到项目的 `android/app/` 目录下

   ```
   D:\BESV\android\app\google-services.json
   ```

#### 步骤 1.3：更新 Gradle 配置

编辑 `android/build.gradle`（项目级别），在 `dependencies` 中添加：

```gradle
buildscript {
    dependencies {
        classpath 'com.android.tools.build:gradle:8.0.0'
        classpath 'com.google.gms:google-services:4.4.0'  // 添加这一行
    }
}
```

编辑 `android/app/build.gradle`（应用级别），在文件末尾添加：

```gradle
apply plugin: 'com.google.gms.google-services'  // 添加这一行
```

#### 步骤 1.4：再次同步

```bash
npx cap sync android
```

---

### 2. 配置应用图标和启动屏幕（可选）

#### 方法 A：使用在线工具生成（推荐）

1. 访问 [Icon Kitchen](https://icon.kitchen/) 或 [App Icon Generator](https://appicon.co/)
2. 上传您的 BESV logo（建议 512x512 PNG，透明背景）
3. 选择 Android 平台
4. 下载生成的资源包
5. 解压并替换 `android/app/src/main/res/` 目录中的图标文件

#### 方法 B：手动生成各尺寸图标

需要生成以下尺寸的图标：

- `mipmap-mdpi/ic_launcher.png` - 48x48
- `mipmap-hdpi/ic_launcher.png` - 72x72
- `mipmap-xhdpi/ic_launcher.png` - 96x96
- `mipmap-xxhdpi/ic_launcher.png` - 144x144
- `mipmap-xxxhdpi/ic_launcher.png` - 192x192

#### 配置启动屏幕

1. 准备启动屏幕图片（建议 512x512 PNG）
2. 放到 `android/app/src/main/res/drawable/splash.png`
3. 启动屏幕已在 `capacitor.config.json` 中配置：
   - 背景色：#FF4D00（BESV 橙色）
   - 显示时长：2 秒

---

### 3. 构建 APK

#### 方法 A：使用 Android Studio（推荐）

```bash
# 1. 在 Android Studio 中打开项目
npx cap open android

# 2. 在 Android Studio 中：
#    - 等待 Gradle 同步完成
#    - 点击 Build → Build Bundle(s) / APK(s) → Build APK(s)
#    - 构建完成后，点击 "locate" 查看 APK 位置
```

#### 方法 B：使用命令行

```bash
# 进入 Android 目录
cd android

# Windows 构建调试版本
gradlew.bat assembleDebug

# 生成的 APK 位置：
# android\app\build\outputs\apk\debug\app-debug.apk
```

#### 方法 C：使用 PowerShell（当前目录）

```powershell
cd android
./gradlew assembleDebug
```

---

### 4. 安装到设备测试

#### 通过 USB 连接

1. 在 Android 设备上启用"开发者选项"和"USB 调试"
2. 连接设备到电脑
3. 运行：

```bash
cd android
./gradlew installDebug
```

#### 手动安装 APK

1. 将 `app-debug.apk` 文件传输到 Android 设备
2. 在设备上打开文件管理器，找到 APK
3. 点击安装（可能需要允许"未知来源"）

---

### 5. 生成发布版本 APK

#### 步骤 5.1：生成签名密钥

```bash
# 在项目根目录运行
keytool -genkey -v -keystore besv-release-key.keystore -alias besv-key -keyalg RSA -keysize 2048 -validity 10000
```

**重要：请记住您设置的密码！**

#### 步骤 5.2：配置签名

编辑 `android/app/build.gradle`，在 `android {}` 块中添加：

```gradle
android {
    ...

    signingConfigs {
        release {
            storeFile file('../../besv-release-key.keystore')
            storePassword 'YOUR_KEYSTORE_PASSWORD'
            keyAlias 'besv-key'
            keyPassword 'YOUR_KEY_PASSWORD'
        }
    }

    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

#### 步骤 5.3：构建发布版本

```bash
cd android
./gradlew assembleRelease

# 生成的 APK 位置：
# android/app/build/outputs/apk/release/app-release.apk
```

---

## 常见问题排查

### 问题 1：Gradle 同步失败

**解决方案：**
- 确保网络连接正常
- 检查 Java JDK 版本（建议 JDK 17）
- 删除 `android/.gradle` 目录后重试

### 问题 2：高德地图不显示

**解决方案：**
- 检查 AndroidManifest.xml 中的 API Key 是否正确
- 确保网络权限已添加
- 查看 Logcat 日志中的错误信息

### 问题 3：GPS 定位不工作

**解决方案：**
- 确保在设备设置中授予了位置权限
- 在户外测试（室内 GPS 信号弱）
- 检查设备是否开启高精度定位模式

### 问题 4：Firebase 认证失败

**解决方案：**
- 确保 `google-services.json` 文件在正确位置
- 检查包名是否匹配（com.besv.rideverse）
- 在 Firebase 控制台中添加 SHA-1 指纹（用于调试）

获取 SHA-1 指纹：
```bash
cd android
./gradlew signingReport
```

---

## 下一步优化建议

### 1. 启用代码混淆（减小 APK 体积）

编辑 `android/app/build.gradle`：

```gradle
buildTypes {
    release {
        minifyEnabled true  // 改为 true
        shrinkResources true  // 添加这一行
    }
}
```

### 2. 生成 App Bundle（推荐用于 Google Play）

```bash
cd android
./gradlew bundleRelease

# 输出：android/app/build/outputs/bundle/release/app-release.aab
```

### 3. 添加应用签名

如果要发布到 Google Play，需要配置应用签名。参见 [Android 开发者文档](https://developer.android.com/studio/publish/app-signing)。

---

## 快速构建脚本

创建一个 `build-android.bat` 文件以快速构建：

```batch
@echo off
echo 正在同步代码到 Android...
call npx cap sync android

echo.
echo 正在构建调试版本 APK...
cd android
call gradlew assembleDebug

echo.
echo ✅ 构建完成！
echo APK 位置: android\app\build\outputs\apk\debug\app-debug.apk
pause
```

运行 `build-android.bat` 即可一键构建。

---

## 技术支持

- Capacitor 文档：https://capacitorjs.com/docs
- Android 开发文档：https://developer.android.com
- 高德地图 Android SDK：https://lbs.amap.com/api/android-sdk/summary
- Firebase Android 指南：https://firebase.google.com/docs/android/setup

---

## 版本信息

- Capacitor: 7.x
- Android Min SDK: 22 (Android 5.1)
- Android Target SDK: 34 (Android 14)
- Gradle: 8.x
- Java: JDK 17

---

**祝您构建顺利！🚀**

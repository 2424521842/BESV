@echo off
echo ========================================
echo BESV 骑行伙伴 - Android APK 构建脚本
echo ========================================
echo.

echo [1/3] 正在同步代码到 Android 平台...
call npx cap sync android
if %errorlevel% neq 0 (
    echo 错误：代码同步失败！
    pause
    exit /b 1
)

echo.
echo [2/3] 正在构建调试版本 APK...
echo （首次构建需要下载依赖，可能需要 5-10 分钟）
cd android
call gradlew assembleDebug
if %errorlevel% neq 0 (
    echo 错误：APK 构建失败！
    pause
    exit /b 1
)

echo.
echo [3/3] 构建完成！
echo.
echo ========================================
echo ✅ APK 构建成功！
echo ========================================
echo.
echo 📦 APK 文件位置：
echo    android\app\build\outputs\apk\debug\app-debug.apk
echo.
echo 📱 安装方法：
echo    1. 将 APK 文件传输到 Android 设备
echo    2. 在设备上打开文件管理器，找到 APK
echo    3. 点击安装（可能需要允许"未知来源"）
echo.
echo    或通过 USB 连接设备后运行：
echo    cd android
echo    gradlew installDebug
echo.
pause

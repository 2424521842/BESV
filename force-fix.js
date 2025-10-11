const fs = require('fs');

// 读取文件
let content = fs.readFileSync('js/app.js.backup', 'utf8');

// 强制修复第1行（注释和代码在同一行的问题）
const lines = content.split('\n');

// 修复第1行
if (lines[0] && lines[0].includes('let gpsTracker')) {
    // 提取 let gpsTracker = null; 部分
    const match = lines[0].match(/(let\s+gpsTracker\s*=\s*null;?)/);
    if (match) {
        lines[0] = '// GPS Tracker instance';
        lines.splice(1, 0, match[1]);
    }
}

// 修复第3行（或新的第4行，因为我们插入了一行）
for (let i = 0; i < Math.min(10, lines.length); i++) {
    if (lines[i] && lines[i].includes('const AppState')) {
        // 确保这行只包含 const AppState = {
        // 移除行首的任何注释或乱码
        const match = lines[i].match(/(const\s+AppState\s*=\s*\{)/);
        if (match) {
            // 检查前一行是否是注释
            if (i > 0 && !lines[i-1].trim()) {
                // 插入注释
                lines.splice(i, 0, '// Application State Management');
                i++; // 调整索引
            }
            // 清理当前行
            lines[i] = match[1];
        }
        break;
    }
}

// 重新组合
content = lines.join('\n');

// 写回
fs.writeFileSync('js/app.js', content, 'utf8');
console.log('✅ 文件已修复');

// 验证
const { execSync } = require('child_process');
try {
    execSync('node -c js/app.js', { encoding: 'utf8', stdio: 'inherit' });
    console.log('✅ 语法检查通过！');
} catch (e) {
    console.error('❌ 仍有问题');
    console.log('\n修复后的前10行:');
    lines.slice(0, 10).forEach((line, i) => {
        console.log(`${(i+1).toString().padStart(3)}: ${line}`);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    // ==================== 核心功能 ====================
    
    // 1. 获取所有DOM元素
    const codeEditor = document.getElementById('code-editor');
    const inputData = document.getElementById('input-data');
    const outputDiv = document.getElementById('output');
    const statusMsg = document.getElementById('status-message');
    const filenameInput = document.getElementById('filename');
    const themeToggle = document.getElementById('theme-toggle');
    const sizeButtons = document.querySelectorAll('.size-btn');
    
    // 2. 按钮元素
    const runBtn = document.getElementById('run-btn');
    const saveBtn = document.getElementById('save-btn');
    const clearBtn = document.getElementById('clear-btn');
    const loadTemplateBtn = document.getElementById('load-template');
    const insertFrameworkBtn = document.getElementById('insert-framework');
    const formatCodeBtn = document.getElementById('format-code');
    const clearInputBtn = document.getElementById('clear-input');
    const loadInputExampleBtn = document.getElementById('load-input-example');
    const clearOutputBtn = document.getElementById('clear-output');
    const copyOutputBtn = document.getElementById('copy-output');
    const helpBtn = document.getElementById('help-btn');
    
    // 缩进设置
    const INDENT_SIZE = 4;
    const INDENT_CHAR = ' '.repeat(INDENT_SIZE);
    
    // ==================== 默认内容 ====================
    
    const defaultTemplate = `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    cout << "Hello, C++ Code Runner!" << endl;
    
    vector<int> numbers = {5, 2, 8, 1, 9, 3, 7, 4, 6};
    
    cout << "原始数组: ";
    for (int num : numbers) {
        cout << num << " ";
    }
    
    sort(numbers.begin(), numbers.end());
    
    cout << "\\n排序后: ";
    for (int num : numbers) {
        cout << num << " ";
    }
    
    return 0;
}`;
    
    const frameworkCode = `#include <iostream>
using namespace std;

int main()
{
    // 在这里编写你的代码
    
    return 0;
}`;
    
    const inputExample = `42
3.14
张三
10 20
5
1 2 3 4 5`;
    
    // ==================== 帮助内容 ====================
    
    function showHelpModal() {
        // 创建遮罩层
        const overlay = document.createElement('div');
        overlay.className = 'help-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: fadeIn 0.2s ease;
        `;
        
        // 创建帮助窗口
        const modal = document.createElement('div');
        modal.className = 'help-modal';
        modal.style.cssText = `
            background: var(--light-bg, #ffffff);
            border-radius: 12px;
            width: 500px;
            max-width: 90%;
            max-height: 80%;
            overflow: auto;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            animation: slideIn 0.3s ease;
        `;
        
        // 根据主题设置背景
        if (document.body.classList.contains('dark')) {
            modal.style.background = '#1e1e1e';
            modal.style.color = '#e0e0e0';
        }
        
        modal.innerHTML = `
            <div style="padding: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #667eea; padding-bottom: 10px;">
                    <h2 style="margin: 0; color: #667eea;">📚 帮助文档</h2>
                    <button id="close-help-btn" style="background: none; border: none; font-size: 24px; cursor: pointer; color: inherit;">&times;</button>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <h3 style="color: #667eea; margin-bottom: 10px;">⌨️ 快捷键</h3>
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px; font-weight: bold;">Ctrl+Enter</td>
                            <td style="padding: 8px;">运行代码</td>
                        </tr>
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px; font-weight: bold;">Ctrl+S</td>
                            <td style="padding: 8px;">保存代码文件</td>
                        </tr>
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px; font-weight: bold;">Tab</td>
                            <td style="padding: 8px;">增加缩进（4空格）</td>
                        </tr>
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px; font-weight: bold;">Shift+Tab</td>
                            <td style="padding: 8px;">减少缩进</td>
                        </tr>
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px; font-weight: bold;">Enter</td>
                            <td style="padding: 8px;">自动缩进（支持 {} 配对）</td>
                        </tr>
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px; font-weight: bold;">Ctrl+Shift+Tab</td>
                            <td style="padding: 8px;">插入代码框架</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; font-weight: bold;">() [] {} "" ''</td>
                            <td style="padding: 8px;">自动括号配对</td>
                        </tr>
                    </table>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <h3 style="color: #667eea; margin-bottom: 10px;">🛠️ 功能按钮</h3>
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px;">▶ 运行代码</td>
                            <td style="padding: 8px;">编译并运行C++代码，支持标准输入</td>
                        </tr>
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px;">💾 保存文件</td>
                            <td style="padding: 8px;">将代码保存为.cpp文件</td>
                        </tr>
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px;">🗑️ 清空代码</td>
                            <td style="padding: 8px;">清空编辑器内容</td>
                        </tr>
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px;">📋 模板</td>
                            <td style="padding: 8px;">加载示例代码模板</td>
                        </tr>
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px;">🏗️ 框架</td>
                            <td style="padding: 8px;">插入基础main函数框架</td>
                        </tr>
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 8px;">✨ 美化</td>
                            <td style="padding: 8px;">格式化代码（空格和空行）</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px;">🌙/☀️ 主题</td>
                            <td style="padding: 8px;">切换亮色/暗色主题</td>
                        </tr>
                    </table>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <h3 style="color: #667eea; margin-bottom: 10px;">🔧 编译器信息</h3>
                    <p style="margin: 5px 0;">• 使用 Wandbox API (gcc-head, C++17)</p>
                    <p style="margin: 5px 0;">• 支持 -O2 优化和 -Wall 警告</p>
                    <p style="margin: 5px 0;">• 30秒超时保护</p>
                </div>
                
                <div>
                    <h3 style="color: #667eea; margin-bottom: 10px;">💡 使用提示</h3>
                    <p style="margin: 5px 0;">• 代码会自动保存到浏览器存储</p>
                    <p style="margin: 5px 0;">• 支持多行选择批量缩进</p>
                    <p style="margin: 5px 0;">• 点击"小/中/大"调整窗口大小，会自动记住</p>
                    <p style="margin: 5px 0;">• 输出区域支持复制和清空</p>
                </div>
                
                <div style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #ddd; text-align: center; font-size: 12px; color: #888;">
                    C++ Code Runner Pro | 在线编译运行C++代码
                </div>
            </div>
        `;
        
        overlay.appendChild(modal);
        document.body.appendChild(overlay);
        
        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes slideIn {
                from { transform: translateY(-30px); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        
        // 关闭按钮事件
        const closeBtn = document.getElementById('close-help-btn');
        closeBtn.addEventListener('click', function() {
            overlay.remove();
            style.remove();
        });
        
        // 点击遮罩关闭
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay) {
                overlay.remove();
                style.remove();
            }
        });
        
        // ESC 键关闭
        const escHandler = function(e) {
            if (e.key === 'Escape') {
                overlay.remove();
                style.remove();
                document.removeEventListener('keydown', escHandler);
            }
        };
        document.addEventListener('keydown', escHandler);
    }
    
    // ==================== 初始化 ====================
    
    function init() {
        loadSavedData();
        loadSavedSize();  // 加载保存的窗口大小
        codeEditor.focus();
        showStatus('准备就绪');
    }
    
    // ==================== 主题切换 ====================
    
    themeToggle.addEventListener('click', function() {
        const isDark = document.body.classList.toggle('dark');
        document.body.classList.toggle('light', !isDark);
        this.textContent = isDark ? '☀️ 亮色' : '🌙 暗色';
        saveTheme(isDark);
        showStatus(isDark ? '切换到暗色模式' : '切换到亮色模式');
    });
    
    function saveTheme(isDark) {
        chrome.storage.local.set({ theme: isDark ? 'dark' : 'light' });
    }
    
    // ==================== 窗口大小调整（带记忆）====================
    
    // 保存窗口大小
    function saveWindowSize(width, height) {
        chrome.storage.local.set({ windowWidth: width, windowHeight: height });
    }
    
    // 加载保存的窗口大小
    function loadSavedSize() {
        chrome.storage.local.get(['windowWidth', 'windowHeight'], function(result) {
            if (result.windowWidth && result.windowHeight) {
                resizeWindow(result.windowWidth, result.windowHeight);
                showStatus(`加载保存的窗口大小: ${result.windowWidth}x${result.windowHeight}`);
            } else {
                resizeWindow(1000, 800);  // 默认大小
            }
        });
    }
    
    sizeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const [width, height] = this.dataset.size.split(',').map(Number);
            resizeWindow(width, height);
            saveWindowSize(width, height);  // 保存大小
            showStatus(`窗口大小: ${width}x${height} (已保存)`);
        });
    });
    
    function resizeWindow(width, height) {
        document.body.style.width = width + 'px';
        document.body.style.height = height + 'px';
        
        sizeButtons.forEach(btn => {
            const [btnWidth, btnHeight] = btn.dataset.size.split(',').map(Number);
            btn.style.fontWeight = (width === btnWidth && height === btnHeight) ? 'bold' : 'normal';
            btn.style.background = (width === btnWidth && height === btnHeight) ? '#e3f2fd' : '';
        });
    }
    
    // ==================== 代码编辑器功能 ====================
    
    loadTemplateBtn.addEventListener('click', function() {
        codeEditor.value = defaultTemplate;
        showStatus('已加载默认模板');
        codeEditor.focus();
    });
    
    insertFrameworkBtn.addEventListener('click', function() {
        insertCodeAtCursor(frameworkCode);
        showStatus('已插入基础框架');
    });
    
    formatCodeBtn.addEventListener('click', function() {
        let code = codeEditor.value;
        code = code
            .replace(/\t/g, INDENT_CHAR)
            .replace(/\s+$/gm, '')
            .replace(/\n\s*\n\s*\n/g, '\n\n');
        codeEditor.value = code;
        showStatus('代码已格式化');
    });
    
    // ==================== 缩进功能 ====================
    
    function increaseIndent() {
        const start = codeEditor.selectionStart;
        const end = codeEditor.selectionEnd;
        const text = codeEditor.value;
        
        const lines = text.substring(0, end).split('\n');
        const startLine = text.substring(0, start).split('\n').length - 1;
        const endLine = lines.length - 1;
        
        const allLines = text.split('\n');
        let newText = '';
        let newCursorPos = start;
        
        for (let i = 0; i < allLines.length; i++) {
            let line = allLines[i];
            
            if (i >= startLine && i <= endLine) {
                if (line.trim() !== '') {
                    line = INDENT_CHAR + line;
                    if (i === startLine && start > 0) {
                        newCursorPos += INDENT_SIZE;
                    }
                } else {
                    line = INDENT_CHAR + line;
                    if (i === startLine && start > 0) {
                        newCursorPos += INDENT_SIZE;
                    }
                }
            }
            
            newText += (i > 0 ? '\n' : '') + line;
        }
        
        codeEditor.value = newText;
        codeEditor.selectionStart = newCursorPos;
        codeEditor.selectionEnd = newCursorPos + (end - start);
        saveToStorage();
    }
    
    function decreaseIndent() {
        const start = codeEditor.selectionStart;
        const end = codeEditor.selectionEnd;
        const text = codeEditor.value;
        
        const startLine = text.substring(0, start).split('\n').length - 1;
        const endLine = text.substring(0, end).split('\n').length - 1;
        
        const allLines = text.split('\n');
        let newText = '';
        let removedCount = 0;
        
        for (let i = 0; i < allLines.length; i++) {
            let line = allLines[i];
            
            if (i >= startLine && i <= endLine) {
                const indentMatch = line.match(/^ {1,4}/);
                if (indentMatch) {
                    const removeLen = Math.min(INDENT_SIZE, indentMatch[0].length);
                    line = line.substring(removeLen);
                    if (i === startLine && start > 0) {
                        removedCount += removeLen;
                    }
                }
            }
            
            newText += (i > 0 ? '\n' : '') + line;
        }
        
        codeEditor.value = newText;
        codeEditor.selectionStart = Math.max(0, start - removedCount);
        codeEditor.selectionEnd = Math.max(0, end - removedCount);
        saveToStorage();
    }
    
    function handleEnterKey() {
        const cursorPos = codeEditor.selectionStart;
        const text = codeEditor.value;
        
        const beforeCursor = text.substring(0, cursorPos);
        const currentLineStart = beforeCursor.lastIndexOf('\n') + 1;
        const currentLine = beforeCursor.substring(currentLineStart);
        
        const indentMatch = currentLine.match(/^\s*/);
        const currentIndent = indentMatch ? indentMatch[0] : '';
        
        let extraIndent = '';
        const trimmedLine = currentLine.trim();
        if (trimmedLine.endsWith('{') || trimmedLine.endsWith(':') || 
            trimmedLine === 'do' || trimmedLine === 'else' ||
            trimmedLine.endsWith('{') && !trimmedLine.startsWith('}')) {
            extraIndent = INDENT_CHAR;
        }
        
        let adjustedIndent = currentIndent;
        const lineAfterCursor = text.substring(cursorPos);
        const nextLineEnd = lineAfterCursor.indexOf('\n');
        const nextLine = nextLineEnd !== -1 ? lineAfterCursor.substring(0, nextLineEnd) : lineAfterCursor;
        if (nextLine.trim() === '}') {
            adjustedIndent = currentIndent.substring(0, Math.max(0, currentIndent.length - INDENT_SIZE));
        }
        
        const newText = text.substring(0, cursorPos) + '\n' + adjustedIndent + extraIndent + text.substring(cursorPos);
        codeEditor.value = newText;
        
        const newCursorPos = cursorPos + 1 + adjustedIndent.length + extraIndent.length;
        codeEditor.selectionStart = newCursorPos;
        codeEditor.selectionEnd = newCursorPos;
        
        saveToStorage();
        return false;
    }
    
    // ==================== 运行代码（使用 Wandbox API）====================
    
    runBtn.addEventListener('click', runCode);
    
    async function runCode() {
        const code = codeEditor.value;
        const input = inputData.value;
        
        if (!code.trim()) {
            showStatus('错误: 代码不能为空', 'error');
            outputDiv.textContent = '错误: 请输入C++代码';
            return;
        }
        
        showStatus('正在编译运行...', 'loading');
        outputDiv.textContent = '正在编译运行代码...\n使用 Wandbox API (melpon.org)';
        runBtn.disabled = true;
        
        try {
            const result = await compileWithWandbox(code, input);
            showResult(result);
            showStatus('代码执行完成', 'success');
        } catch (error) {
            console.error('执行错误:', error);
            outputDiv.textContent = `错误: ${error.message}\n\n请检查网络连接或稍后重试。`;
            showStatus('执行失败: ' + error.message, 'error');
        } finally {
            runBtn.disabled = false;
        }
    }
    
    async function compileWithWandbox(code, input) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);
        
        try {
            const compiler = 'gcc-head';
            
            const response = await fetch('https://wandbox.org/api/compile.json', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    compiler: compiler,
                    code: code,
                    stdin: input || '',
                    options: 'warning,gnu++17',
                    compiler_option_raw: '-O2 -Wall'
                }),
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    throw new Error('Wandbox API 访问被拒绝');
                }
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            
            let output = data.program_output || '';
            let error = data.program_error || '';
            let compilerOutput = data.compiler_output || '';
            
            if (compilerOutput && compilerOutput.trim()) {
                if (!error) error = compilerOutput;
            }
            
            return {
                output: output || '(无输出)',
                error: error || '',
                compileOutput: compilerOutput || ''
            };
        } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === 'AbortError') {
                throw new Error('请求超时（30秒），请稍后重试');
            }
            throw new Error(`编译错误: ${error.message}`);
        }
    }
    
    function showResult(result) {
        let output = '';
        
        if (result.compileOutput && result.compileOutput.trim()) {
            output += `📋 编译输出:\n${result.compileOutput}\n\n`;
        }
        if (result.error && result.error.trim()) {
            output += `❌ 错误:\n${result.error}\n\n`;
        }
        output += `✅ 输出:\n${result.output}`;
        
        outputDiv.textContent = output;
    }
    
    // ==================== 保存文件 ====================
    
    saveBtn.addEventListener('click', function() {
        const code = codeEditor.value;
        if (!code.trim()) {
            showStatus('错误: 代码不能为空', 'error');
            return;
        }
        
        let filename = filenameInput.value.trim() || 'program.cpp';
        if (!filename.endsWith('.cpp')) filename += '.cpp';
        filenameInput.value = filename;
        
        const blob = new Blob([code], { type: 'text/x-c++src' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        setTimeout(() => URL.revokeObjectURL(url), 100);
        showStatus(`已保存: ${filename}`, 'success');
    });
    
    // ==================== 清理功能 ====================
    
    clearBtn.addEventListener('click', function() {
        if (confirm('清空所有代码？')) {
            codeEditor.value = '';
            showStatus('已清空代码');
            codeEditor.focus();
            saveToStorage();
        }
    });
    
    clearInputBtn.addEventListener('click', function() {
        inputData.value = '';
        showStatus('已清空输入');
        saveToStorage();
    });
    
    clearOutputBtn.addEventListener('click', function() {
        outputDiv.textContent = '程序输出将显示在这里...';
        showStatus('已清空输出');
    });
    
    copyOutputBtn.addEventListener('click', function() {
        navigator.clipboard.writeText(outputDiv.textContent)
            .then(() => showStatus('输出已复制', 'success'))
            .catch(() => showStatus('复制失败', 'error'));
    });
    
    loadInputExampleBtn.addEventListener('click', function() {
        inputData.value = inputExample;
        showStatus('已加载输入示例');
        saveToStorage();
    });
    
    // 帮助按钮
    if (helpBtn) {
        helpBtn.addEventListener('click', function() {
            showHelpModal();
        });
    }
    
    // ==================== 快捷键 ====================
    
    document.addEventListener('keydown', function(e) {
        const target = e.target;
        const isEditor = target === codeEditor;
        
        if (e.key === 'Tab' && !e.ctrlKey && !e.altKey && !e.metaKey && isEditor) {
            e.preventDefault();
            if (e.shiftKey) {
                decreaseIndent();
                showStatus('减少缩进', 'info');
            } else {
                increaseIndent();
                showStatus('增加缩进', 'info');
            }
            return;
        }
        
        if (e.key === 'Enter' && !e.ctrlKey && !e.altKey && !e.metaKey && isEditor) {
            e.preventDefault();
            handleEnterKey();
            return;
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            runCode();
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            saveBtn.click();
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === 'Tab' && e.shiftKey) {
            e.preventDefault();
            insertFrameworkBtn.click();
        }
        
        if (!e.ctrlKey && !e.altKey && !e.metaKey && isEditor) {
            const pairs = { 
                '(': ')', 
                '[': ']', 
                '{': '}', 
                '"': '"', 
                "'": "'", 
                '`': '`' 
            };
            
            if (pairs[e.key]) {
                e.preventDefault();
                const left = e.key;
                const right = pairs[left];
                
                const start = codeEditor.selectionStart;
                const end = codeEditor.selectionEnd;
                const text = codeEditor.value;
                const selected = text.substring(start, end);
                
                if (selected) {
                    codeEditor.value = text.substring(0, start) + left + selected + right + text.substring(end);
                    codeEditor.selectionStart = start + 1;
                    codeEditor.selectionEnd = end + 1;
                } else {
                    codeEditor.value = text.substring(0, start) + left + right + text.substring(end);
                    codeEditor.selectionStart = start + 1;
                    codeEditor.selectionEnd = start + 1;
                }
                saveToStorage();
            }
        }
    });
    
    function insertCodeAtCursor(code) {
        const start = codeEditor.selectionStart;
        const end = codeEditor.selectionEnd;
        const text = codeEditor.value;
        
        codeEditor.value = text.substring(0, start) + code + text.substring(end);
        codeEditor.selectionStart = codeEditor.selectionEnd = start + code.length;
        saveToStorage();
    }
    
    // ==================== 自动保存 ====================
    
    let saveTimeout;
    
    function saveToStorage() {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
            chrome.storage.local.set({
                code: codeEditor.value,
                input: inputData.value,
                filename: filenameInput.value
            });
        }, 1000);
    }
    
    codeEditor.addEventListener('input', saveToStorage);
    inputData.addEventListener('input', saveToStorage);
    filenameInput.addEventListener('input', saveToStorage);
    
    function loadSavedData() {
        chrome.storage.local.get(['code', 'input', 'filename', 'theme'], function(result) {
            if (result.code) codeEditor.value = result.code;
            if (result.input) inputData.value = result.input;
            if (result.filename) filenameInput.value = result.filename;
            if (result.theme === 'dark') {
                document.body.classList.add('dark');
                document.body.classList.remove('light');
                themeToggle.textContent = '☀️ 亮色';
            }
        });
    }
    
    // ==================== 状态显示 ====================
    
    function showStatus(message, type = 'info') {
        statusMsg.textContent = message;
        
        const colors = {
            success: { color: '#4CAF50', border: '#4CAF50' },
            error: { color: '#f44336', border: '#f44336' },
            loading: { color: '#2196F3', border: '#2196F3' },
            info: { color: '#2196F3', border: '#2196F3' }
        };
        
        const style = colors[type] || colors.info;
        statusMsg.parentElement.style.borderLeftColor = style.border;
        statusMsg.style.color = style.color;
        
        if (type !== 'error' && type !== 'loading') {
            setTimeout(() => {
                if (statusMsg.textContent === message) {
                    statusMsg.style.color = '';
                    statusMsg.parentElement.style.borderLeftColor = '#2196F3';
                }
            }, 2000);
        }
    }
    
    // ==================== 启动 ====================
    
    init();
});
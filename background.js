// 后台脚本，可用于处理下载等操作
chrome.runtime.onInstalled.addListener(function() {
    console.log('C++ Code Runner 扩展已安装');
});

// 监听下载事件
chrome.downloads.onChanged.addListener(function(delta) {
    if (delta.state && delta.state.current === 'complete') {
        console.log('文件下载完成');
    }
});
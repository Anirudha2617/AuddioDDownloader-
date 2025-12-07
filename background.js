// Background service worker - handles audio downloads

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'downloadAudio') {
        downloadAudio(request.url)
            .then(() => sendResponse({ success: true }))
            .catch(error => {
                console.error('Download error:', error);
                sendResponse({ success: false, error: error.message });
            });
        return true; // Keep message channel open for async response
    }
});

async function downloadAudio(url) {
    try {
        // Generate filename with timestamp
        const timestamp = new Date().getTime();
        const urlParts = url.split('/');
        const originalFilename = urlParts[urlParts.length - 1] || 'preview.m4a';
        const filename = `envato-audio-${timestamp}-${originalFilename}`;
        
        // Download the file using Chrome Downloads API
        const downloadId = await chrome.downloads.download({
            url: url,
            filename: filename,
            saveAs: false // Auto-save to downloads folder
        });
        
        console.log('Download started:', downloadId);
        
        // Listen for download completion
        chrome.downloads.onChanged.addListener(function onDownloadChanged(delta) {
            if (delta.id === downloadId) {
                if (delta.state && delta.state.current === 'complete') {
                    console.log('Download completed:', downloadId);
                    chrome.downloads.onChanged.removeListener(onDownloadChanged);
                } else if (delta.state && delta.state.current === 'interrupted') {
                    console.error('Download interrupted:', downloadId);
                    chrome.downloads.onChanged.removeListener(onDownloadChanged);
                }
            }
        });
        
        return downloadId;
    } catch (error) {
        console.error('Error in downloadAudio:', error);
        throw error;
    }
}

// Log when service worker starts
console.log('Audio Downloader background service worker started');
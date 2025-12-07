// Content script - handles div selection and audio extraction

(function() {
    'use strict';
    
    let selectionMode = false;
    let currentHighlight = null;
    
    // Listen for messages from popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'enableSelection') {
            enableSelectionMode();
            sendResponse({ success: true });
        } else if (request.action === 'disableSelection') {
            disableSelectionMode();
            sendResponse({ success: true });
        }
        return true;
    });
    
    function enableSelectionMode() {
        selectionMode = true;
        document.body.style.cursor = 'crosshair';
        document.addEventListener('mouseover', handleMouseOver, true);
        document.addEventListener('mouseout', handleMouseOut, true);
        document.addEventListener('click', handleClick, true);
        
        showNotification('Selection mode enabled. Hover over audio player divs and click to download.', 'success');
    }
    
    function disableSelectionMode() {
        selectionMode = false;
        document.body.style.cursor = 'default';
        document.removeEventListener('mouseover', handleMouseOver, true);
        document.removeEventListener('mouseout', handleMouseOut, true);
        document.removeEventListener('click', handleClick, true);
        
        if (currentHighlight) {
            currentHighlight.style.outline = '';
            currentHighlight.style.boxShadow = '';
            currentHighlight = null;
        }
        
        showNotification('Selection mode disabled.', 'info');
    }
    
    function handleMouseOver(e) {
        if (!selectionMode) return;
        
        const target = e.target;
        
        // Remove previous highlight
        if (currentHighlight && currentHighlight !== target) {
            currentHighlight.style.outline = '';
            currentHighlight.style.boxShadow = '';
            currentHighlight.style.backgroundColor = '';
        }
        
        // Check if this element or its parents contain an audio player
        const isAudioRelated = target.querySelector('[aria-label*="Audio preview"]') || 
                              target.closest('[aria-label*="Audio preview"]') ||
                              target.getAttribute('aria-label')?.includes('Audio preview');
        
        // Add stronger highlight for audio-related elements
        if (isAudioRelated) {
            target.style.outline = '4px solid #4CAF50';
            target.style.boxShadow = '0 0 20px rgba(76, 175, 80, 0.8)';
            target.style.backgroundColor = 'rgba(76, 175, 80, 0.1)';
        } else {
            target.style.outline = '2px solid #FFC107';
            target.style.boxShadow = '0 0 5px rgba(255, 193, 7, 0.5)';
        }
        
        currentHighlight = target;
    }
    
    function handleMouseOut(e) {
        if (!selectionMode) return;
        
        // Don't remove highlight immediately - will be handled in mouseover
    }
    
    async function handleClick(e) {
        if (!selectionMode) return;
        
        e.preventDefault();
        e.stopPropagation();
        
        const selectedDiv = e.target;
        
        showNotification('Processing... Finding audio source...', 'info');
        
        try {
            // Find the play button associated with this div
            const playButton = findPlayButton(selectedDiv);
            
            if (!playButton) {
                showNotification('No play button found near this element. Please select an audio player div.', 'error');
                return;
            }
            
            // Click the play button to load audio
            playButton.click();
            
            // Wait for audio to load
            await sleep(800);
            
            // Find the currently playing audio element
            const audioUrl = await extractAudioUrl();
            
            if (audioUrl) {
                showNotification('Audio found! Starting download...', 'success');
                
                // Send download request to background script
                chrome.runtime.sendMessage({
                    action: 'downloadAudio',
                    url: audioUrl
                }, (response) => {
                    if (response && response.success) {
                        showNotification('Download started successfully!', 'success');
                    } else {
                        showNotification('Download failed. Please try again.', 'error');
                    }
                });
            } else {
                showNotification('Could not extract audio URL. Please try again.', 'error');
            }
            
        } catch (error) {
            console.error('Error downloading audio:', error);
            showNotification('Error: ' + error.message, 'error');
        }
    }
    
    function findPlayButton(element) {
        // Search upward in the DOM tree
        let current = element;
        let maxLevels = 10;
        let level = 0;
        
        while (current && level < maxLevels) {
            // Look for play button in current element
            const playBtn = current.querySelector('button[aria-label*="Play"]');
            if (playBtn) {
                return playBtn;
            }
            
            // Look in siblings
            if (current.parentElement) {
                const siblingPlayBtn = current.parentElement.querySelector('button[aria-label*="Play"]');
                if (siblingPlayBtn) {
                    return siblingPlayBtn;
                }
            }
            
            current = current.parentElement;
            level++;
        }
        
        return null;
    }
    
    async function extractAudioUrl() {
        // Get all audio elements
        const audioElements = document.querySelectorAll('audio');
        
        // Find the one that's currently playing
        for (const audio of audioElements) {
            if (!audio.paused && audio.currentSrc) {
                return audio.currentSrc;
            }
        }
        
        // If none are playing, check for any with currentSrc set recently
        for (const audio of audioElements) {
            if (audio.currentSrc && audio.currentSrc.includes('.m4a')) {
                return audio.currentSrc;
            }
        }
        
        return null;
    }
    
    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    function showNotification(message, type = 'info') {
        // Remove existing notification
        const existing = document.getElementById('audio-downloader-notification');
        if (existing) {
            existing.remove();
        }
        
        // Create notification
        const notification = document.createElement('div');
        notification.id = 'audio-downloader-notification';
        notification.textContent = message;
        
        // Style based on type
        const colors = {
            success: '#4CAF50',
            error: '#f44336',
            info: '#2196F3'
        };
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${colors[type] || colors.info};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 999999;
            font-family: 'Segoe UI', sans-serif;
            font-size: 14px;
            max-width: 300px;
            animation: slideIn 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }
    
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Check if mode was already enabled
    chrome.storage.local.get(['selectionMode'], (result) => {
        if (result.selectionMode) {
            enableSelectionMode();
        }
    });
})();
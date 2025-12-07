// Popup script - handles UI and communication with content script

let isActive = false;

const toggleBtn = document.getElementById('toggleBtn');
const statusDiv = document.getElementById('status');

// Load saved state
chrome.storage.local.get(['selectionMode'], (result) => {
    isActive = result.selectionMode || false;
    updateUI();
});

// Toggle button click handler
toggleBtn.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Check if on correct website
    if (!tab || !tab.url || !tab.url.includes('elements.envato.com')) {
        alert('⚠️ Please navigate to elements.envato.com to use this extension.');
        return;
    }
    
    isActive = !isActive;
    chrome.storage.local.set({ selectionMode: isActive });
    updateUI();
    
    // Try to send message to content script
    try {
        const response = await chrome.tabs.sendMessage(tab.id, {
            action: isActive ? 'enableSelection' : 'disableSelection'
        });
        console.log('Content script response:', response);
    } catch (error) {
        console.log('Content script not ready, needs page refresh');
        
        // Content script not loaded - ask user to refresh
        const shouldRefresh = confirm(
            '⚠️ Extension needs to reload the page.\n\n' +
            'The content script isn\'t loaded yet.\n' +
            'Click OK to refresh the page.\n\n' +
            '(This only happens the first time after installing)'
        );
        
        if (shouldRefresh) {
            // Reload the tab
            await chrome.tabs.reload(tab.id);
            // Wait a moment then try again
            setTimeout(async () => {
                try {
                    await chrome.tabs.sendMessage(tab.id, {
                        action: isActive ? 'enableSelection' : 'disableSelection'
                    });
                } catch (e) {
                    console.error('Still failed after reload:', e);
                }
            }, 1000);
        } else {
            // User cancelled, revert state
            isActive = false;
            chrome.storage.local.set({ selectionMode: false });
            updateUI();
        }
    }
});

function updateUI() {
    if (isActive) {
        toggleBtn.textContent = 'Disable Selection Mode';
        toggleBtn.classList.add('active');
        statusDiv.innerHTML = 'Status: <strong>Active</strong>';
        statusDiv.className = 'status active';
    } else {
        toggleBtn.textContent = 'Enable Selection Mode';
        toggleBtn.classList.remove('active');
        statusDiv.innerHTML = 'Status: <strong>Inactive</strong>';
        statusDiv.className = 'status inactive';
    }
}
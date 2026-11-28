(function() {
    'use strict';

    const selectorInput = document.getElementById('selectorInput');
    const exportBtn = document.getElementById('exportBtn');
    const errorDiv = document.getElementById('error');
    const logsOutput = document.getElementById('logsOutput');

    if (!selectorInput || !exportBtn || !errorDiv || !logsOutput) {
        console.error('[Popup] Missing required elements');
        return;
    }

    // Listen for messages from content script
    chrome.runtime.onMessage.addListener(function(message, sender, sendResponse) {
        if (message.type === 'LOG') {
            logToPopup(message.message);
        }
    });

    function isValidSelector(selector) {
        if (!selector || typeof selector !== 'string') return false;
        
        const trimmed = selector.trim();
        if (!trimmed) return false;

        // Basic validation - try to use querySelector to test validity
        try {
            document.querySelector(trimmed);
            return true;
        } catch (e) {
            console.error('[Popup] Invalid selector:', e.message);
            return false;
        }
    }

    exportBtn.addEventListener('click', async function(e) {
        e.preventDefault();
        
        const selector = selectorInput.value.trim();
        
        if (!isValidSelector(selector)) {
            showError('Please enter a valid CSS selector.');
            logToPopup('❌ Invalid CSS selector provided');
            return;
        }

        clearError();
        logsOutput.value = ''; // Clear previous logs
        logToPopup('📝 Selector: "' + selector + '"');
        logToPopup('🔘 Triggering export...');

        try {
            // Get active tab
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab || !tab.id) {
                showError('Could not find active tab');
                logToPopup('❌ Could not find active tab');
                return;
            }

            logToPopup('✅ Found active tab: ' + tab.title);

            // Send message to content script
            chrome.tabs.sendMessage(tab.id, {
                type: 'EXPORT_PDF',
                selector: selector
            }, function(response) {
                if (chrome.runtime.lastError) {
                    const error = chrome.runtime.lastError.message;
                    console.error('[Popup] Error sending message:', error);
                    showError('Could not communicate with page. Try reloading the page.');
                    logToPopup('❌ Error: ' + error);
                    return;
                }
                
                if (response && response.success) {
                    logToPopup('✅ Message sent to content script');
                } else if (response && response.error) {
                    logToPopup('❌ ' + response.error);
                }
            });
        } catch (error) {
            console.error('[Popup] Error:', error);
            showError('An error occurred: ' + error.message);
            logToPopup('❌ Error: ' + error.message);
        }
    });

    if (selectorInput) {
        selectorInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                exportBtn.click();
            }
        });
    }

    function logToPopup(message) {
        const timestamp = new Date().toLocaleTimeString();
        logsOutput.value += '[' + timestamp + '] ' + message + '\n';
        logsOutput.scrollTop = logsOutput.scrollHeight;
        console.log('[Popup] ' + message);
    }

    function showError(message) {
        errorDiv.textContent = '⚠️ ' + message;
        errorDiv.style.display = 'block';
    }

    function clearError() {
        errorDiv.style.display = 'none';
    }
})();

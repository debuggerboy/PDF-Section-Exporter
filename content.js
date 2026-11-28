// PDF Section Exporter - Content Script
(function() {
    'use strict';

    console.log('[PDF Export] Content script loaded');

    // Listen for messages from popup
    chrome.runtime.onMessage.addListener(function(message, sender, sendResponse) {
        if (message.type === 'EXPORT_PDF') {
            const selector = message.selector;
            
            console.log('[PDF Export] Received export request for selector:', selector);
            
            if (!selector || typeof selector !== 'string') {
                console.warn('[PDF Export] Invalid or missing selector');
                logToPopup('⚠️ Invalid or missing selector');
                sendResponse({ success: false, error: 'Invalid selector' });
                return true;
            }

            logToPopup(`📥 Received selector: "${selector}"`);
            
            // Execute PDF export asynchronously
            executePdfExport(selector)
                .then(() => {
                    sendResponse({ success: true });
                })
                .catch((error) => {
                    console.error('[PDF Export] Error:', error);
                    logToPopup(`❌ Error: ${error.message}`);
                    sendResponse({ success: false, error: error.message });
                });
            
            return true; // Keep message channel open for async response
        }
    });

    async function executePdfExport(selector) {
        try {
            // Validate selector by trying to query
            let elementsToKeep;
            try {
                elementsToKeep = document.querySelectorAll(selector);
                logToPopup(`🔍 Searching for elements matching: "${selector}"`);
            } catch (e) {
                throw new Error('Invalid CSS selector: ' + e.message);
            }

            console.log('[PDF Export] Matched', elementsToKeep.length, 'elements');

            if (elementsToKeep.length === 0) {
                console.warn('[PDF Export] No elements matched');
                logToPopup(`⚠️ No elements found matching selector: "${selector}"`);
                logToPopup('💡 Tip: Check selector in DevTools Console using: document.querySelectorAll("' + selector + '")');
                return;
            }

            logToPopup(`✅ Found ${elementsToKeep.length} element(s) to export`);

            // Calculate content size
            let totalContentSize = 0;
            elementsToKeep.forEach(el => {
                const rect = el.getBoundingClientRect();
                totalContentSize += rect.height;
            });
            
            if (totalContentSize > 0) {
                logToPopup(`📏 Content height: ~${Math.round(totalContentSize)}px`);
                logToPopup('✅ Content can be exported as PDF');
            }

            // Hide all elements that don't match the selector
            const allElements = document.body.querySelectorAll('*');
            
            let hiddenCount = 0;
            allElements.forEach(el => {
                // Check if element matches selector or is ancestor/descendant of matched element
                let shouldKeep = false;
                
                // Check if this element matches the selector
                if (el.matches(selector)) {
                    shouldKeep = true;
                } else {
                    // Check if this element contains any matched elements
                    elementsToKeep.forEach(keepEl => {
                        if (el.contains(keepEl) || keepEl.contains(el)) {
                            shouldKeep = true;
                        }
                    });
                }
                
                if (!shouldKeep) {
                    el.style.display = 'none';
                    hiddenCount++;
                }
            });

            logToPopup(`👁️ Hidden ${hiddenCount} element(s) from view`);
            logToPopup('🖨️ Opening print dialog...');

            // Trigger print dialog
            setTimeout(() => {
                try {
                    window.print();
                    logToPopup('✅ Print dialog opened');
                    logToPopup('💾 Save as PDF from print dialog');
                    logToPopup('📌 PDF will be saved to your Downloads folder');
                } catch (printError) {
                    console.error('[PDF Export] Error triggering print:', printError);
                    logToPopup(`❌ Error opening print dialog: ${printError.message}`);
                }
            }, 100);

            // Restore styles after print dialog
            setTimeout(() => {
                const allElements = document.body.querySelectorAll('*');
                
                allElements.forEach(el => {
                    el.style.removeProperty('display');
                });

                document.body.style.removeProperty('display');
                
                logToPopup('✨ Page styles restored');
                logToPopup('✅ Export complete!');
                
                console.log('[PDF Export] Cleanup complete');
            }, 2000);
            
        } catch (error) {
            console.error('[PDF Export] Error during export:', error);
            logToPopup(`❌ Error processing export: ${error.message}`);

            // Ensure cleanup happens even on error
            setTimeout(() => {
                const allElements = document.body.querySelectorAll('*');
                allElements.forEach(el => el.style.removeProperty('display'));
                console.log('[PDF Export] Emergency cleanup complete');
            }, 100);
            
            throw error;
        }
    }

    function logToPopup(message) {
        console.log(`[PDF Export] ${message}`);
        
        // Send log message to popup
        try {
            chrome.runtime.sendMessage({
                type: 'LOG',
                message: message
            });
        } catch (e) {
            // Popup might be closed, that's okay
        }
    }

    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        const allElements = document.body.querySelectorAll('*');
        allElements.forEach(el => el.style.removeProperty('display'));
    });
})();

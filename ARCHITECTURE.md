# Architecture - PDF Section Exporter

## Overview

This document explains the technical architecture, communication flow, and design patterns used in the PDF Section Exporter Chrome extension.

---

## High-Level Architecture

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                 PDF SECTION EXPORTER                      ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃                                                          ┃
┃   ┌────────────────────────────────────────┐   ┃
┃   │         POPUP (Extension UI)            │   ┃
┃   │                                        │   ┃
┃   │  - popup.html (UI)                   │   ┃
┃   │  - popup.js (Logic)                  │   ┃
┃   │  - User input validation             │   ┃
┃   │  - Log display                       │   ┃
┃   └────────────────────────────────────────┘   ┃
┃                    │                               ┃
┃                    │ chrome.tabs.sendMessage        ┃
┃                    │ chrome.runtime.onMessage       ┃
┃                    │                               ┃
┃   ┌────────────────────────────────────────┐   ┃
┃   │      CHROME RUNTIME (Bridge)         │   ┃
┃   │                                        │   ┃
┃   │  - Message routing                   │   ┃
┃   │  - Tab management                    │   ┃
┃   │  - Permission enforcement            │   ┃
┃   └────────────────────────────────────────┘   ┃
┃                    │                               ┃
┃                    │ Injected on page load          ┃
┃                    │ Listens for messages           ┃
┃                    │                               ┃
┃   ┌────────────────────────────────────────┐   ┃
┃   │     CONTENT SCRIPT (Page Logic)     │   ┃
┃   │                                        │   ┃
┃   │  - content.js (PDF export)           │   ┃
┃   │  - content.css (Styling)             │   ┃
┃   │  - Element selection                 │   ┃
┃   │  - Print triggering                  │   ┃
┃   │  - Style manipulation                │   ┃
┃   └────────────────────────────────────────┘   ┃
┃                    │                               ┃
┃                    │ Access to webpage DOM          ┃
┃                    │                               ┃
┃   ┌────────────────────────────────────────┐   ┃
┃   │         WEBPAGE (Target)            │   ┃
┃   │                                        │   ┃
┃   │  - User's webpage content            │   ┃
┃   │  - DOM elements                      │   ┃
┃   │  - Styles (temporarily modified)     │   ┃
┃   └────────────────────────────────────────┘   ┃
┃                                                          ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

---

## Component Details

### 1. Popup (Extension UI)

**Files:**
- `popup.html` - User interface structure
- `popup.js` - User interaction logic

**Responsibilities:**
- Display user interface
- Accept CSS selector input
- Validate selector syntax
- Send messages to content script
- Receive and display logs
- Show error messages

**Key Functions:**
```javascript
// popup.js
function isValidSelector(selector)   // Validates CSS selector
function logToPopup(message)         // Updates log textarea
function showError(message)          // Displays error message
function clearError()                // Hides error message
```

**DOM Elements:**
```html
#selectorInput  - Text input for CSS selector
#exportBtn      - Button to trigger export
#logsOutput     - Textarea for real-time logs
#error          - Error message container
```

---

### 2. Chrome Runtime (Message Bridge)

**APIs Used:**
- `chrome.tabs.query()` - Find active tab
- `chrome.tabs.sendMessage()` - Send message to content script
- `chrome.runtime.sendMessage()` - Send message to popup
- `chrome.runtime.onMessage.addListener()` - Receive messages
- `chrome.runtime.lastError` - Error handling

**Message Flow:**
```
Popup ──> chrome.tabs.sendMessage(tabId, message)
             │
             v
       Chrome Runtime
             │
             v
Content <── chrome.runtime.onMessage.addListener()

Content ─> chrome.runtime.sendMessage(message)
             │
             v
       Chrome Runtime
             │
             v
Popup   <── chrome.runtime.onMessage.addListener()
```

---

### 3. Content Script (PDF Export Logic)

**Files:**
- `content.js` - Main export logic
- `content.css` - Additional styling (if needed)

**Responsibilities:**
- Listen for export messages
- Validate CSS selectors
- Query DOM for elements
- Calculate content dimensions
- Hide non-matching elements
- Trigger print dialog
- Restore original styles
- Send logs back to popup

**Key Functions:**
```javascript
// content.js
async function executePdfExport(selector)  // Main export function
function logToPopup(message)               // Send log to popup
```

**Export Process:**
1. Receive selector from popup
2. Validate selector syntax
3. Query elements: `document.querySelectorAll(selector)`
4. Calculate content size
5. Hide non-matching elements
6. Trigger: `window.print()`
7. Wait for print dialog
8. Restore original styles
9. Send completion log

---

### 4. Manifest Configuration

**File:** `manifest.json`

**Key Settings:**
```json
{
  "manifest_version": 3,
  "permissions": ["activeTab"],
  "content_scripts": [{
    "matches": ["<all_urls>"],
    "js": ["content.js"],
    "css": ["content.css"]
  }],
  "action": {
    "default_popup": "popup.html"
  }
}
```

---

## Communication Flow

### Export Request Flow

```
1. USER CLICKS "EXPORT" BUTTON
   │
   v
2. popup.js: Validate selector
   │
   v
3. popup.js: chrome.tabs.query() ──> Get active tab
   │
   v
4. popup.js: chrome.tabs.sendMessage(tabId, {type: 'EXPORT_PDF', selector})
   │
   v
5. CHROME RUNTIME: Route message to content script
   │
   v
6. content.js: chrome.runtime.onMessage.addListener() receives message
   │
   v
7. content.js: executePdfExport(selector)
   │
   ├─> Log: "Received selector"
   ├─> Query DOM: document.querySelectorAll(selector)
   ├─> Log: "Found X elements"
   ├─> Calculate content size
   ├─> Log: "Content height: Xpx"
   ├─> Hide non-matching elements
   ├─> Log: "Hidden X elements"
   ├─> Trigger: window.print()
   ├─> Log: "Print dialog opened"
   ├─> Wait 2 seconds
   ├─> Restore styles
   └─> Log: "Export complete"
   │
   v
8. content.js: sendResponse({success: true})
   │
   v
9. popup.js: Receives response
   │
   v
10. EXPORT COMPLETE
```

### Logging Flow

```
1. content.js: logToPopup(message)
   │
   v
2. content.js: chrome.runtime.sendMessage({type: 'LOG', message})
   │
   v
3. CHROME RUNTIME: Route to popup
   │
   v
4. popup.js: chrome.runtime.onMessage.addListener() receives
   │
   v
5. popup.js: if (message.type === 'LOG')
   │
   v
6. popup.js: logsOutput.value += '[timestamp] ' + message.message
   │
   v
7. LOG APPEARS IN POPUP TEXTAREA
```

---

## Message Types

### EXPORT_PDF Message

**Direction:** Popup → Content Script

**Structure:**
```javascript
{
  type: 'EXPORT_PDF',
  selector: '.css-selector'
}
```

**Response:**
```javascript
{
  success: true  // or false
  error: 'Error message'  // if success is false
}
```

### LOG Message

**Direction:** Content Script → Popup

**Structure:**
```javascript
{
  type: 'LOG',
  message: 'Log message text'
}
```

**No response expected**

---

## Data Flow Diagram

```
┌──────────────┐
│     USER      │
└──────┬───────┘
       │
       │ (1) Enters selector: ".article"
       │ (2) Clicks "Export"
       v
┌──────────────┐
│  popup.html  │
│  popup.js    │
└──────┬───────┘
       │
       │ (3) Validate: isValidSelector(".article")
       │ (4) Query active tab
       │ (5) Send: {type: 'EXPORT_PDF', selector: '.article'}
       v
┌──────────────┐
│ Chrome API   │
│ (Messaging)  │
└──────┬───────┘
       │
       │ (6) Route to active tab's content script
       v
┌──────────────┐
│ content.js   │
└──────┬───────┘
       │
       │ (7) executePdfExport(".article")
       │ (8) querySelectorAll(".article") ─> Returns [<article>, ...]
       │ (9) Calculate height: 1200px
       │ (10) Hide non-matching elements
       v
┌──────────────┐
│  Webpage DOM │
└──────┬───────┘
       │
       │ (11) Elements hidden via display: none
       │ (12) window.print() triggered
       v
┌──────────────┐
│ Print Dialog │
└──────┬───────┘
       │
       │ (13) User saves as PDF
       v
┌──────────────┐
│  PDF File    │
│  (Saved)     │
└──────────────┘
       ^
       │
       │ (14) content.js: Restore styles after 2s
       │ (15) Page back to normal
```

---

## State Management

### Popup State

```javascript
{
  selectorInput: string,      // Current selector value
  logsOutput: string,         // Accumulated logs
  errorMessage: string,       // Current error (if any)
  isExporting: boolean        // Export in progress (future)
}
```

### Content Script State

```javascript
{
  isExporting: boolean,       // Export in progress
  originalStyles: Map,        // Saved styles (future)
  hiddenElements: NodeList    // Elements currently hidden
}
```

---

## Security Architecture

### Permission Model

```
┌───────────────────────────┐
│   Extension Permissions   │
└───────────┬───────────────┘
           │
           v
    ┌───────────────┐
    │   activeTab   │
    └───────┬────────┘
           │
           ├──> Access current tab only
           ├──> Only when popup is open
           ├──> No persistent access
           └──> No cross-tab access
```

### Content Security Policy

- No inline scripts
- No eval()
- No external resources
- All code from local files

### Input Validation

```
User Input (Selector)
    │
    v
┌──────────────────────────┐
│ Validation Layer         │
│ - Check if string         │
│ - Check if not empty      │
│ - Test with querySelector │
│ - Catch syntax errors     │
└──────────┬───────────────┘
           │
      Valid? │
           │
       YES ├──────> Send to content script
           │
        NO └──────> Show error, don't send
```

---

## Performance Characteristics

### Time Complexity

| Operation | Complexity | Notes |
|-----------|------------|-------|
| Selector validation | O(1) | querySelector test |
| Element query | O(n) | n = DOM nodes |
| Element matching | O(m) | m = matched elements |
| Style hiding | O(n) | n = all elements |
| Style restore | O(n) | n = all elements |

### Memory Usage

| Component | Memory |
|-----------|--------|
| Popup | ~1-2 MB |
| Content script | ~1-3 MB |
| Hidden elements NodeList | Varies (page size) |
| Log messages | ~10 KB |

### Optimization Techniques

1. **Native CSS Engine**: Uses `.matches()` for fast filtering
2. **Single DOM Query**: Cache `querySelectorAll()` results
3. **Batch Operations**: Hide all elements in one pass
4. **Lazy Logging**: Only send logs when popup is open
5. **Minimal Reflow**: Use `display: none` (single property)

---

## Error Handling Strategy

```
┌────────────────────────────┐
│   Error Handling Layers   │
└────────────┬───────────────┘
             │
    Layer 1: │ Input Validation
             ├─> Catch invalid selectors
             ├─> Show user-friendly errors
             │
    Layer 2: │ Message Sending
             ├─> Check chrome.runtime.lastError
             ├─> Handle tab not found
             │
    Layer 3: │ DOM Operations
             ├─> try-catch around querySelectorAll
             ├─> try-catch around window.print()
             │
    Layer 4: │ Cleanup Guarantee
             ├─> setTimeout ensures restore
             └─> Works even if error occurs
```

---

## Extension Lifecycle

### Installation

```
1. User loads extension
2. Chrome reads manifest.json
3. Chrome registers permissions
4. Chrome injects content.js into all matching pages
5. Extension ready
```

### Runtime

```
1. User clicks extension icon
2. popup.html loads
3. popup.js executes
4. User interacts with UI
5. Messages sent to content scripts
6. Content scripts execute on webpages
7. Results sent back to popup
```

### Update

```
1. Developer modifies files
2. User clicks reload on chrome://extensions/
3. Chrome re-reads manifest.json
4. Chrome re-injects content scripts
5. Popup reloaded on next open
```

---

## Design Patterns Used

### 1. Observer Pattern
- Content script observes messages from popup
- Popup observes messages from content script

### 2. Command Pattern
- Each message is a command: `{type: 'EXPORT_PDF', ...}`
- Content script executes commands

### 3. Strategy Pattern
- Different hiding strategies based on selector type
- Different cleanup strategies based on success/failure

### 4. Singleton Pattern
- Only one popup instance can exist
- Content script is singleton per page

---

## Future Architecture Improvements

### Planned Enhancements

1. **Background Service Worker**
   - Persistent state management
   - Export history tracking
   - Selector presets storage

2. **Options Page**
   - User preferences
   - Custom CSS for exports
   - Default selectors

3. **Multi-Selector Support**
   - Export multiple sections at once
   - Combine selectors
   - Exclude certain elements

4. **Style Preservation**
   - Save and restore exact styles
   - Support for complex CSS
   - Custom export styles

---

## Comparison: Old vs New Architecture

### Old (Broken)

```
Popup ──> dispatchEvent() ──> popup's document.body
                               (Wrong context!)
                               
Content <── addEventListener() on webpage's document.body
           (Never receives event)
```

### New (Working)

```
Popup ──> chrome.tabs.sendMessage() ──> Chrome Runtime
                                            │
                                            v
Content <─────────────────────────── onMessage.addListener()
           (Receives message correctly)
```

---

## Technical Stack

| Layer | Technology |
|-------|------------|
| UI | HTML5, CSS3 |
| Logic | JavaScript ES2020+ |
| Extension API | Chrome Extension Manifest V3 |
| Messaging | Chrome Runtime Messaging API |
| PDF Generation | Native `window.print()` |
| Selector Engine | Native `querySelector` / `querySelectorAll` |

---

## Conclusion

The architecture follows Chrome extension best practices:

✅ **Separation of Concerns** - Popup, content, and webpage are separate  
✅ **Proper Messaging** - Uses Chrome's messaging APIs  
✅ **Security** - Minimal permissions, input validation  
✅ **Performance** - Native APIs, efficient DOM operations  
✅ **Maintainability** - Clear structure, documented patterns  
✅ **User Experience** - Real-time feedback, error handling  

---

**Version:** 2.0  
**Last Updated:** 2026-11-28  
**Architecture Type:** Manifest V3 Chrome Extension  

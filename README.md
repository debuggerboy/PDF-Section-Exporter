# PDF Section Exporter - Chrome Extension

A Chrome extension that exports specific webpage sections to PDF by using CSS selectors. Select any section of a webpage and save it as a PDF file.

## Features

✅ **CSS Selector-Based Export** - Use any valid CSS selector to target specific page sections
✅ **Real-time Logging** - See detailed logs of the export process in the extension popup
✅ **Non-Invasive** - Temporarily hides elements, then restores the page to its original state
✅ **Native PDF Generation** - Uses Chrome's built-in print dialog for PDF creation
✅ **Element Validation** - Checks if selector matches elements before attempting export
✅ **Content Size Calculation** - Calculates exportable content dimensions

## Installation

### Method 1: Load Unpacked Extension (Development)

1. **Clone or download this repository**
   ```bash
   git clone <repository-url>
   cd pdf-section-export
   ```

2. **Open Chrome Extensions Page**
   - Open Chrome browser
   - Navigate to `chrome://extensions/`
   - Or click Menu (⋮) → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the Extension**
   - Click "Load unpacked"
   - Select the `pdf-section-export` folder
   - The extension icon should appear in your Chrome toolbar

### Method 2: Build and Package (Future)

Packaging scripts are defined in `package.json` but require additional setup.

## Usage

### Basic Usage

1. **Navigate to any webpage** you want to export

2. **Click the extension icon** in the Chrome toolbar
   - A popup will appear

3. **Enter a CSS selector** in the input field
   - Examples:
     - `article` - Selects all `<article>` elements
     - `.section` - Selects all elements with class "section"
     - `#main-content` - Selects element with id "main-content"
     - `.article h1, .article p` - Selects h1 and p elements within .article

4. **Click "Export Section as PDF"**
   - The extension will:
     - Validate the selector
     - Find matching elements
     - Calculate content size
     - Hide non-matching elements
     - Open Chrome's print dialog

5. **In the Print Dialog:**
   - Select "Save as PDF" as the destination
   - Adjust print settings if needed (margins, scale, etc.)
   - Click "Save"
   - Choose location and filename
   - The PDF will be saved to your Downloads folder (or chosen location)

6. **Monitor the Logs**
   - The "LOGS" textarea in the popup shows real-time progress:
     - 📝 Selector received
     - 🔍 Searching for elements
     - ✅ Elements found
     - 📏 Content dimensions
     - 👁️ Elements hidden
     - 🖨️ Print dialog status
     - ✨ Cleanup complete

### Example Selectors

| Selector | Description |
|----------|-------------|
| `article` | All article elements |
| `.content` | All elements with class "content" |
| `#main` | Element with id "main" |
| `main > div` | Direct div children of main |
| `.post:first-child` | First element with class "post" |
| `h1, h2, p` | All h1, h2, and p elements |
| `.section:nth-of-type(2)` | Second .section element |

## Testing

A test page is included for trying out the extension:

1. Open `test-page.html` in Chrome
2. Click the extension icon
3. Try these selectors:
   - `.section` - All sections
   - `.section:nth-of-type(1)` - Just the first section
   - `h1, h2` - All headings
   - `code` - All code snippets

## Logs Explained

The LOGS textarea shows detailed information about the export process:

1. **📝 Selector** - The CSS selector you provided
2. **🔘 Triggering export** - Initiating the export process
3. **✅ Found active tab** - Extension connected to the current webpage
4. **✅ Message sent to content script** - Communication successful
5. **📥 Received selector** - Content script received the selector
6. **🔍 Searching for elements** - Querying the page for matching elements
7. **✅ Found X element(s)** - Number of matching elements found
8. **📏 Content height** - Calculated height of content to export
9. **✅ Content can be exported** - Content validation passed
10. **👁️ Hidden X elements** - Number of elements hidden from view
11. **🖨️ Opening print dialog** - Triggering Chrome print
12. **✅ Print dialog opened** - Print dialog is now visible
13. **💾 Save as PDF** - Reminder to save as PDF
14. **📌 PDF location** - Where the PDF will be saved
15. **✨ Page styles restored** - Original page appearance restored
16. **✅ Export complete** - Process finished successfully

## Troubleshooting

### Extension popup shows no logs
- **Cause:** popup.js script not loaded
- **Fix:** Ensure `<script src="popup.js"></script>` is in popup.html
- **Fixed in:** This version ✅

### "Could not communicate with page" error
- **Cause:** Content script not injected or page hasn't loaded
- **Fix:** Reload the webpage and try again
- **Fix:** Check if page URL is restricted (chrome:// pages can't be accessed)

### "No elements found matching selector" warning
- **Cause:** The CSS selector doesn't match any elements on the page
- **Fix:** 
  - Open DevTools (F12)
  - In Console, test: `document.querySelectorAll("YOUR_SELECTOR")`
  - Verify the selector returns elements
  - Adjust your selector

### Print dialog shows entire page, not just selection
- **Cause:** Selector matches too many elements or parent containers
- **Fix:** Use a more specific selector
- **Example:** Instead of `body`, use `article` or `.main-content`

### PDF is blank or shows nothing
- **Cause:** Selected elements might be hidden or empty
- **Fix:** 
  - Check if selector matches visible content
  - Try inspecting element in DevTools to verify selector

### "Invalid CSS selector" error
- **Cause:** Syntax error in CSS selector
- **Fix:** Verify selector syntax is valid CSS
- **Example:** `.class` ✅, `class` ❌

## Architecture

### Components

1. **popup.html** - Extension popup UI
2. **popup.js** - Popup logic, sends messages to content script
3. **content.js** - Content script, runs on webpages, handles PDF export
4. **manifest.json** - Extension configuration

### Communication Flow

```
┌─────────────┐                  ┌──────────────┐                 ┌─────────────┐
│   Popup     │   sendMessage    │   Chrome     │   onMessage     │   Content   │
│  (popup.js) │ ───────────────> │   Runtime    │ ─────────────>  │ (content.js)│
│             │                  │              │                 │             │
│             │ <─────────────── │              │ <───────────────│             │
│   Updates   │   sendMessage    │   Chrome     │   Logs/Status   │   Executes  │
│    Logs     │                  │   Runtime    │                 │   Export    │
└─────────────┘                  └──────────────┘                 └─────────────┘
```

### Message Types

- **EXPORT_PDF** (Popup → Content): Triggers PDF export with selector
- **LOG** (Content → Popup): Sends log messages to display in popup

## Development

### File Structure

```
pdf-section-export/
├── manifest.json        # Extension configuration
├── popup.html          # Extension popup UI
├── popup.js            # Popup logic and messaging
├── content.js          # Content script for PDF export
├── content.css         # Content script styles (if needed)
├── icon16.png          # Extension icon (16x16)
├── icon48.png          # Extension icon (48x48)
├── icon128.png         # Extension icon (128x128)
├── test-page.html      # Test page for development
├── AGENTS.md           # Development guidelines
├── TESTING.md          # Testing documentation
└── README.md           # This file
```

### Key Principles (from AGENTS.md)

1. **Minimal DOM Manipulation** - Use native CSS selectors
2. **Non-Invasive Styling** - Always restore original styles
3. **Event-Driven Design** - Use Chrome messaging API
4. **Performance** - Optimize for large pages (10k+ elements)
5. **Security** - Validate selectors, handle errors gracefully

### Making Changes

1. Edit the files in the extension directory
2. Go to `chrome://extensions/`
3. Click the refresh icon (↻) on the extension card
4. Test your changes

## Permissions

The extension requests minimal permissions:

- **activeTab** - Access to the currently active tab only when popup is opened
- **No host_permissions** - No persistent access to any websites

## Browser Support

- ✅ Chrome (Manifest V3)
- ✅ Chromium-based browsers (Edge, Brave, etc.)
- ❌ Firefox (uses different manifest format)
- ❌ Safari (uses different extension system)

## Known Limitations

1. Cannot export from `chrome://` or `chrome-extension://` pages (Chrome restriction)
2. Cross-origin iframes cannot be accessed (security restriction)
3. PDF save location cannot be programmatically set (must use print dialog)
4. Some websites with complex CSS may not export perfectly

## Future Enhancements

- [ ] Preset selector templates for common site structures
- [ ] Selector validation with live preview
- [ ] Save/load frequently used selectors
- [ ] Multiple selector sets for complex exports
- [ ] Export statistics (pages exported, selectors used)
- [ ] Dark mode for popup

## License

MIT License - Feel free to use and modify

## Contributing

Contributions welcome! Please:

1. Follow the guidelines in AGENTS.md
2. Test thoroughly with test-page.html
3. Update documentation as needed
4. Keep permissions minimal

## Credits

Developed as a Chrome extension for exporting webpage sections to PDF using native browser capabilities.

---

**Version:** 2.0  
**Manifest:** V3  
**Last Updated:** 2026-11-28

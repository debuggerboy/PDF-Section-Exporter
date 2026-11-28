# Quick Start Guide - PDF Section Exporter

## Installation (2 minutes)

### Step 1: Open Chrome Extensions
1. Open Chrome browser
2. Type in address bar: `chrome://extensions/`
3. Press Enter

### Step 2: Enable Developer Mode
1. Look for "Developer mode" toggle in top-right corner
2. Click to enable it
3. New buttons will appear

### Step 3: Load Extension
1. Click "Load unpacked" button
2. Navigate to this folder: `pdf-section-export`
3. Click "Select Folder"
4. Extension icon should appear in toolbar

✅ **Installation Complete!**

---

## Testing (3 minutes)

### Test 1: Use Included Test Page

1. **Open test page:**
   - Find `test-page.html` in this folder
   - Double-click to open in Chrome
   - Or drag and drop into Chrome window

2. **Open extension popup:**
   - Click the extension icon in Chrome toolbar
   - Popup window will appear

3. **Try a selector:**
   - In "CSS Selector" field, type: `.section`
   - Click "Export Section as PDF"
   - Watch the LOGS textarea fill with messages

4. **Check the logs:**
   ```
   [TIME] 📝 Selector: ".section"
   [TIME] 🔘 Triggering export...
   [TIME] ✅ Found active tab: Test Page...
   [TIME] 📥 Received selector: ".section"
   [TIME] 🔍 Searching for elements...
   [TIME] ✅ Found 3 element(s) to export
   [TIME] 📏 Content height: ~XXXpx
   [TIME] ✅ Content can be exported as PDF
   [TIME] 👁️ Hidden XX element(s) from view
   [TIME] 🖨️ Opening print dialog...
   [TIME] ✅ Print dialog opened
   ```

5. **In Print Dialog:**
   - Change "Destination" to "Save as PDF"
   - Click "Save" button
   - Choose location and filename
   - Click "Save" again

6. **Verify:**
   - Open the saved PDF
   - Should show only the 3 sections from the test page
   - Other elements should be hidden

### Test 2: Try on Real Website

1. **Go to any article website** (e.g., Wikipedia, Medium, news site)

2. **Inspect the page structure:**
   - Press F12 to open DevTools
   - Click the "Select element" tool (top-left of DevTools)
   - Click on the main article/content area
   - Look at the HTML - note the class or tag name

3. **Use that selector:**
   - Click extension icon
   - Enter the selector (e.g., `article`, `.post-content`, `#main`)
   - Click "Export Section as PDF"
   - Watch the logs
   - Save the PDF

---

## Common Test Selectors

| Website Type | Try These Selectors |
|--------------|--------------------|
| **Wikipedia** | `#content`, `.mw-parser-output` |
| **Medium** | `article`, `.postArticle-content` |
| **GitHub** | `.markdown-body`, `article` |
| **News Sites** | `article`, `.article-content`, `main` |
| **Blogs** | `.post`, `.entry-content`, `article` |

---

## Understanding the Logs

The LOGS textarea shows real-time progress:

| Icon | Meaning |
|------|----------|
| 📝 | Selector received |
| 🔘 | Starting export process |
| 📥 | Content script received message |
| 🔍 | Searching page for elements |
| ✅ | Success / Found something |
| ⚠️ | Warning / Not found |
| ❌ | Error occurred |
| 📏 | Content dimensions calculated |
| 👁️ | Elements hidden |
| 🖨️ | Print dialog triggered |
| 💾 | Save as PDF reminder |
| 📌 | PDF location info |
| ✨ | Cleanup/restore complete |

---

## Troubleshooting

### ❌ Extension icon doesn't appear
- **Fix:** Check chrome://extensions/ - is extension enabled?
- **Fix:** Try clicking the puzzle icon in toolbar, then pin the extension

### ❌ Popup is blank
- **Fix:** Reload extension (click refresh icon on chrome://extensions/)
- **Fix:** Check browser console for errors (F12)

### ❌ Logs show "No elements found"
- **Fix:** Try a different selector
- **Fix:** Test selector in DevTools Console: `document.querySelectorAll("YOUR_SELECTOR")`
- **Fix:** Make sure you're on the right page

### ❌ Print dialog shows entire page
- **Fix:** Selector might be too broad (e.g., `body`)
- **Fix:** Use more specific selector (e.g., `article`, `.content`)

### ❌ PDF is blank
- **Fix:** Selected elements might be hidden on the page
- **Fix:** Check if selector matches visible content

---

## Next Steps

1. ✅ Read full [README.md](README.md) for detailed documentation
2. ✅ Review [AGENTS.md](AGENTS.md) for development guidelines
3. ✅ Check [TESTING.md](TESTING.md) for comprehensive testing procedures
4. ✅ Experiment with different selectors on various websites
5. ✅ Customize the extension to your needs

---

## Quick Reference Card

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃   PDF SECTION EXPORTER - QUICK REF   ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃ BASIC SELECTORS:                   ┃
┃ • article        (all articles)    ┃
┃ • .classname    (by class)         ┃
┃ • #idname       (by ID)            ┃
┃ • main          (main element)     ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃ PROCESS:                            ┃
┃ 1. Click extension icon             ┃
┃ 2. Enter CSS selector               ┃
┃ 3. Click "Export Section as PDF"    ┃
┃ 4. Watch logs for progress          ┃
┃ 5. In print dialog: Save as PDF     ┃
┃ 6. Choose location & save           ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

---

**Happy Exporting! 📝→💾**

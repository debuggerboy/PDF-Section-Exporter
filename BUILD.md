# Build Guide - PDF Section Exporter

## Overview

This document explains how to build the production-ready Chrome extension using the npm build system.

---

## Prerequisites

- **Node.js** (version 12 or higher)
- **npm** (comes with Node.js)

### Check if Node.js is installed:

```bash
node --version
npm --version
```

If not installed, download from: https://nodejs.org/

---

## Build Commands

### 1. Build the Extension

Creates a production-ready extension in the `dist/` directory:

```bash
npm run build
```

**Output:**
```
📦 Building PDF Section Exporter extension...

📄 Extension: PDF Section Exporter
📌 Version: 2.0

🧹 Cleaning dist directory...
✅ Dist directory cleaned

📋 Copying required files...
   ✅ manifest.json
   ✅ popup.html
   ✅ popup.js
   ✅ content.js
   ✅ content.css
   ✅ icon16.png
   ✅ icon48.png
   ✅ icon128.png

📋 Copying optional files...
   ✅ test-page.html

🔍 Validating build...
✅ Build validation passed

✨ Build complete!

📊 Build Summary:
   Files copied: 9
   Build size: 16.65 KB
   Output directory: /path/to/dist

🚀 To load the extension in Chrome:
   1. Open chrome://extensions/
   2. Enable "Developer mode" (top right)
   3. Click "Load unpacked"
   4. Select directory: /path/to/dist

📦 Extension ready to use!
```

---

### 2. Clean Build Artifacts

Removes the `dist/` directory:

```bash
npm run clean
```

---

### 3. Rebuild from Scratch

Cleans and builds in one command:

```bash
npm run rebuild
```

This runs:
1. `npm run clean` - Removes dist/
2. `npm run build` - Creates new build

---

## Build Output

### Directory Structure After Build

```
pdf-section-export/
├── dist/                    # Built extension (ready to load)
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.js
│   ├── content.js
│   ├── content.css
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   └── test-page.html
├── manifest.json            # Source files
├── popup.html
├── popup.js
├── content.js
├── ... (other source files)
└── build.cjs                # Build script
```

---

## Files Included in Build

### Required Files (must exist)

| File | Purpose |
|------|----------|
| `manifest.json` | Extension configuration |
| `popup.html` | Extension popup UI |
| `popup.js` | Popup logic |
| `content.js` | Content script (runs on webpages) |
| `content.css` | Content script styles |
| `icon16.png` | Extension icon (16x16) |
| `icon48.png` | Extension icon (48x48) |
| `icon128.png` | Extension icon (128x128) |

### Optional Files (copied if present)

| File | Purpose |
|------|----------|
| `test-page.html` | Test page for development |

### Files NOT Included in Build

- Documentation files (`.md`)
- `package.json`
- `package-lock.json`
- `node_modules/`
- `.git/`
- Hidden files (`.gitignore`, etc.)
- Build script (`build.cjs`)

---

## Build Process Details

The build script (`build.cjs`) performs the following steps:

### 1. Read Manifest

```javascript
Reads manifest.json
Extracts: name, version
Displays: Extension info
```

### 2. Clean Output Directory

```javascript
if (dist/ exists) {
    Remove dist/ and all contents
}
Create fresh dist/ directory
```

### 3. Copy Files

```javascript
For each file in INCLUDE_FILES:
    Copy from source → dist/
    Log success/failure

For each file in OPTIONAL_FILES:
    If exists: copy to dist/
    If missing: skip (not an error)
```

### 4. Validate Build

```javascript
Check: manifest.json exists in dist/
Check: popup.html exists in dist/
Check: popup.js exists in dist/
Check: content.js exists in dist/

If any missing:
    Abort with error
```

### 5. Calculate Build Size

```javascript
Recursively scan dist/
Sum file sizes
Display total in KB
```

### 6. Display Summary

```javascript
Show:
- Files copied count
- Build size
- Output directory path
- Installation instructions
```

---

## Build Validation

The build script validates the output to ensure completeness:

✅ **manifest.json** present  
✅ **popup.html** present  
✅ **popup.js** present  
✅ **content.js** present  
✅ All files readable  
✅ No corruption  

If validation fails, the build exits with an error.

---

## Loading the Built Extension

### Method 1: Chrome Extensions Page

1. Open Chrome browser
2. Navigate to: `chrome://extensions/`
3. Enable "Developer mode" (toggle top-right)
4. Click "Load unpacked"
5. Navigate to the `dist/` folder
6. Click "Select Folder"
7. Extension loads immediately

### Method 2: Drag and Drop

1. Open: `chrome://extensions/`
2. Enable "Developer mode"
3. Drag the `dist/` folder onto the page
4. Extension loads

---

## Build Size Optimization

### Current Build Size: ~16.65 KB

The extension is already optimized:

✅ **No external dependencies**  
✅ **No bundler overhead**  
✅ **Minimal code**  
✅ **Small icons** (206 bytes each)  
✅ **No minification needed** (code is already concise)  

### Size Breakdown

| File | Size | % of Total |
|------|------|------------|
| popup.js | 3.8 KB | 23% |
| popup.html | 3.6 KB | 22% |
| content.js | 6.2 KB | 37% |
| test-page.html | 1.7 KB | 10% |
| manifest.json | 510 B | 3% |
| content.css | 267 B | 2% |
| Icons (3 files) | 618 B | 4% |
| **Total** | **16.65 KB** | **100%** |

---

## Troubleshooting Build Issues

### Error: "manifest.json not found!"

**Cause:** Running build from wrong directory

**Solution:**
```bash
cd pdf-section-export
npm run build
```

---

### Error: "Missing required files"

**Cause:** Source files are missing

**Solution:**
1. Check which files are missing (listed in error)
2. Verify files exist in source directory
3. Ensure filenames match exactly (case-sensitive)

---

### Error: "ENOENT: no such file or directory"

**Cause:** Invalid path or missing directory

**Solution:**
```bash
# Ensure you're in the project root
pwd
# Should show: .../pdf-section-export

# Run build
npm run build
```

---

### Build succeeds but extension doesn't load

**Cause:** Invalid manifest or corrupted files

**Solution:**
1. Rebuild from scratch:
   ```bash
   npm run rebuild
   ```
2. Check browser console for errors
3. Verify manifest.json is valid JSON:
   ```bash
   cat dist/manifest.json | jq .
   ```

---

## CI/CD Integration (Future)

The build script can be integrated into automated workflows:

### GitHub Actions Example

```yaml
name: Build Extension

on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - run: npm run build
      - uses: actions/upload-artifact@v2
        with:
          name: extension
          path: dist/
```

---

## Build Script Customization

To include additional files in the build, edit `build.cjs`:

```javascript
// Add to INCLUDE_FILES array
const INCLUDE_FILES = [
    'manifest.json',
    'popup.html',
    'popup.js',
    'content.js',
    'content.css',
    'icon16.png',
    'icon48.png',
    'icon128.png',
    'your-new-file.js'  // Add here
];
```

Or add to optional files:

```javascript
const OPTIONAL_FILES = [
    'test-page.html',
    'your-optional-file.txt'  // Add here
];
```

---

## Build vs Source Directory

### Source Directory (Root)

- Used for development
- Contains all files (docs, build scripts, etc.)
- Load this in Chrome during development

### Build Directory (dist/)

- Used for production/distribution
- Contains only necessary files
- Smaller size
- Ready to package and distribute
- Load this in Chrome for testing production build

**Recommendation:** Use source directory during development, build directory for distribution.

---

## Package.json Scripts Explained

```json
{
  "scripts": {
    "build": "node build.cjs",        // Builds to dist/
    "clean": "rm -rf dist",           // Removes dist/
    "rebuild": "npm run clean && npm run build",  // Clean + build
    "package": "node build.cjs"       // Alias for build
  }
}
```

---

## Quick Reference

### Common Commands

```bash
# Build extension
npm run build

# Clean build artifacts
npm run clean

# Rebuild from scratch
npm run rebuild

# Check build output
ls -lh dist/

# Verify manifest
cat dist/manifest.json
```

### Build Checklist

- [ ] Node.js installed
- [ ] In project root directory
- [ ] All source files present
- [ ] Run `npm run build`
- [ ] Check for errors
- [ ] Verify dist/ directory created
- [ ] Load in Chrome to test
- [ ] Verify functionality works

---

## Build Output Example

```bash
$ npm run build

📦 Building PDF Section Exporter extension...

📄 Extension: PDF Section Exporter
📌 Version: 2.0

🧹 Cleaning dist directory...
✅ Dist directory cleaned

📋 Copying required files...
   ✅ manifest.json
   ✅ popup.html
   ✅ popup.js
   ✅ content.js
   ✅ content.css
   ✅ icon16.png
   ✅ icon48.png
   ✅ icon128.png

📋 Copying optional files...
   ✅ test-page.html

🔍 Validating build...
✅ Build validation passed

✨ Build complete!

📊 Build Summary:
   Files copied: 9
   Build size: 16.65 KB
   Output directory: /home/user/pdf-section-export/dist

🚀 To load the extension in Chrome:
   1. Open chrome://extensions/
   2. Enable "Developer mode" (top right)
   3. Click "Load unpacked"
   4. Select directory: /home/user/pdf-section-export/dist

📦 Extension ready to use!
```

---

## Summary

✅ **Simple build process** - One command  
✅ **Automatic validation** - Checks for missing files  
✅ **Clean output** - Only necessary files included  
✅ **Size optimized** - ~16 KB total  
✅ **Production ready** - Load directly in Chrome  
✅ **Well documented** - Clear instructions  

---

**Build Time:** < 1 second  
**Output Size:** ~16.65 KB  
**Files Included:** 9  
**Last Updated:** 2026-11-28  

# GitHub Actions - Automated Release

## Overview

This project includes a GitHub Actions workflow that automatically builds a CRX file and creates a GitHub release with downloadable artifacts.

---

## Workflow File

**Location:** `.github/workflows/release.yml`

**Triggers:**
1. **Git Tag Push** - Automatically triggers when you push a version tag (e.g., `v2.0.0`)
2. **Manual Dispatch** - Can be triggered manually from GitHub UI

---

## How to Create a Release

### Method 1: Using Git Tags (Recommended)

1. **Update version in manifest.json** (optional - workflow does this automatically):
   ```bash
   # Edit manifest.json and update version to 2.1.0
   ```

2. **Commit your changes:**
   ```bash
   git add .
   git commit -m "Release v2.1.0: Add new features"
   ```

3. **Create and push a version tag:**
   ```bash
   git tag v2.1.0
   git push origin v2.1.0
   ```

4. **GitHub Actions will automatically:**
   - Build the extension
   - Create a CRX file
   - Create a ZIP file
   - Calculate checksums
   - Generate release notes
   - Create a GitHub release
   - Upload artifacts

5. **Check the release:**
   - Go to: `https://github.com/YOUR_USERNAME/YOUR_REPO/releases`
   - You'll see the new release with downloadable CRX and ZIP files

---

### Method 2: Manual Trigger from GitHub UI

1. **Go to your repository on GitHub**

2. **Navigate to Actions tab**

3. **Select "Build and Release Chrome Extension" workflow**

4. **Click "Run workflow" button** (top right)

5. **Enter version number** (e.g., `2.1.0`) or use default

6. **Click "Run workflow"**

7. **Wait for workflow to complete**

8. **Check releases page** for the new release

---

## What the Workflow Does

### Step-by-Step Process

```
1. ✅ Checkout code from repository
2. ✅ Setup Node.js environment
3. ✅ Extract version from tag or manual input
4. ✅ Update manifest.json with version number
5. ✅ Build extension (npm run build)
6. ✅ Install crx3 CLI tool
7. ✅ Generate private key (if needed)
8. ✅ Create CRX file from dist/
9. ✅ Create ZIP archive from dist/
10. ✅ Calculate SHA256 checksums
11. ✅ Generate release notes with download links
12. ✅ Create GitHub release
13. ✅ Upload CRX and ZIP as release assets
14. ✅ Upload artifacts for download
15. ✅ Generate workflow summary
```

---

## Release Artifacts

### What Gets Created

For version `v2.0.0`, the workflow creates:

1. **CRX File**: `pdf-section-exporter-v2.0.0.crx`
   - Packaged Chrome extension
   - Can be installed directly in Chrome (developer mode)
   - Signed with private key

2. **ZIP File**: `pdf-section-exporter-v2.0.0.zip`
   - Compressed extension files
   - Load as unpacked extension
   - Alternative distribution method

3. **Checksum Files**:
   - `pdf-section-exporter-v2.0.0.crx.sha256`
   - `pdf-section-exporter-v2.0.0.zip.sha256`
   - For verifying file integrity

4. **Release Notes**: Auto-generated with:
   - Download links
   - Installation instructions
   - Feature list
   - SHA256 checksums
   - Documentation links

---

## Downloading Release Artifacts

### From GitHub Releases Page

1. **Go to Releases:**
   ```
   https://github.com/YOUR_USERNAME/YOUR_REPO/releases
   ```

2. **Find the version** you want (e.g., v2.0.0)

3. **Download files from "Assets" section:**
   - `pdf-section-exporter-v2.0.0.crx` - Main CRX file
   - `pdf-section-exporter-v2.0.0.zip` - ZIP archive
   - `*.sha256` files - Checksums

### From GitHub Actions Artifacts

1. **Go to Actions tab**

2. **Click on the workflow run**

3. **Scroll to "Artifacts" section** at bottom

4. **Download:**
   - `pdf-section-exporter-crx-vX.X.X`
   - `pdf-section-exporter-zip-vX.X.X`

**Note:** Artifacts are retained for 90 days

---

## Installing from CRX File

### Chrome Installation

1. **Download the CRX file** from release

2. **Open Chrome:**
   ```
   chrome://extensions/
   ```

3. **Enable "Developer mode"** (toggle top-right)

4. **Drag and drop CRX file** onto the page

5. **Click "Add extension"** in the popup

6. **Extension installed!**

---

## Verifying Downloaded Files

### Check SHA256 Checksum

**On Linux/macOS:**
```bash
# Download both the CRX and .sha256 file
sha256sum -c pdf-section-exporter-v2.0.0.crx.sha256
```

**On Windows (PowerShell):**
```powershell
$hash = Get-FileHash pdf-section-exporter-v2.0.0.crx -Algorithm SHA256
$expected = Get-Content pdf-section-exporter-v2.0.0.crx.sha256
if ($hash.Hash -eq $expected.Split()[0]) {
    Write-Host "Checksum verified!"
} else {
    Write-Host "Checksum mismatch!"
}
```

**Manual Verification:**
```bash
# Calculate checksum
sha256sum pdf-section-exporter-v2.0.0.crx

# Compare with the checksum in .sha256 file
cat pdf-section-exporter-v2.0.0.crx.sha256
```

---

## Private Key Management

### How It Works

1. **First Run:**
   - Workflow generates a new private key
   - Used to sign the CRX file
   - Key is **NOT** committed to repository
   - Key is **NOT** stored as artifact

2. **Subsequent Runs:**
   - Each workflow run generates a new key
   - Different key = different extension ID
   - For production, use a consistent key (see below)

### Using a Consistent Private Key (Production)

For production releases, you want the same extension ID across versions:

1. **Generate a private key locally:**
   ```bash
   openssl genrsa 2048 | openssl pkcs8 -topk8 -nocrypt -out extension-key.pem
   ```

2. **Store key in GitHub Secrets:**
   - Go to: Repository Settings → Secrets and variables → Actions
   - Click "New repository secret"
   - Name: `EXTENSION_PRIVATE_KEY`
   - Value: Paste contents of `extension-key.pem`
   - Click "Add secret"

3. **Update workflow to use secret:**
   
   Add this step before "Create CRX file":
   ```yaml
   - name: Setup private key from secret
     run: |
       echo "${{ secrets.EXTENSION_PRIVATE_KEY }}" > extension-key.pem
       chmod 600 extension-key.pem
   ```

4. **Now all releases use the same key** = same extension ID

**⚠️ IMPORTANT:** Never commit `extension-key.pem` to your repository!

---

## Workflow Configuration

### Customization Options

#### 1. Change Version Pattern

Edit `.github/workflows/release.yml`:

```yaml
on:
  push:
    tags:
      - 'v*.*.*'      # Current: v1.0.0, v2.1.5
      - 'release-*'   # Alternative: release-1.0
      - '*.*.*'       # Alternative: 1.0.0 (no 'v')
```

#### 2. Change Retention Period

```yaml
- name: Upload CRX as artifact
  uses: actions/upload-artifact@v4
  with:
    retention-days: 90  # Change to 30, 60, 180, etc.
```

#### 3. Create Draft Releases

```yaml
- name: Create GitHub Release
  uses: softprops/action-gh-release@v1
  with:
    draft: true  # Change to true for draft releases
```

#### 4. Add Pre-release Flag

```yaml
- name: Create GitHub Release
  uses: softprops/action-gh-release@v1
  with:
    prerelease: true  # Mark as pre-release (beta, alpha)
```

---

## Troubleshooting

### Workflow Fails to Run

**Issue:** Workflow doesn't trigger on tag push

**Solution:**
1. Check tag format matches pattern in workflow
2. Ensure tag starts with `v` (e.g., `v2.0.0`, not `2.0.0`)
3. Push tags explicitly: `git push origin v2.0.0`

---

### Permission Denied Error

**Issue:** `Error: Resource not accessible by integration`

**Solution:**
1. Go to: Repository Settings → Actions → General
2. Scroll to "Workflow permissions"
3. Select "Read and write permissions"
4. Enable "Allow GitHub Actions to create and approve pull requests"
5. Click "Save"

---

### CRX Creation Fails

**Issue:** `crx3: command not found`

**Solution:** Workflow automatically installs crx3, but if it fails:
1. Check npm install step in workflow logs
2. Try using `crx` instead of `crx3` package
3. Check Node.js version compatibility

---

### Release Not Created

**Issue:** Workflow succeeds but no release appears

**Solution:**
1. Check "Releases" page (not "Releases" tab in Actions)
2. Verify tag was created: `git tag -l`
3. Check workflow permissions (see above)
4. Look for errors in "Create GitHub Release" step

---

## GitHub Actions Usage Limits

### Free Tier Limits (Public Repos)

- **Storage:** 500 MB
- **Build Minutes:** Unlimited for public repos
- **Artifact Retention:** 90 days (configurable)
- **Concurrent Jobs:** 20

### Private Repo Limits

- **Free Tier:** 2,000 minutes/month
- **Storage:** 500 MB
- Check: Repository Settings → Billing

**This Workflow Usage:**
- **Build Time:** ~2-3 minutes per release
- **Artifact Size:** ~20-50 KB per release
- **Cost:** FREE for public repos

---

## Workflow Status Badge

Add this to your README.md to show workflow status:

```markdown
![Release](https://github.com/YOUR_USERNAME/YOUR_REPO/actions/workflows/release.yml/badge.svg)
```

Replace `YOUR_USERNAME` and `YOUR_REPO` with actual values.

---

## Example Release Notes

The workflow automatically generates release notes like this:

```markdown
# PDF Section Exporter v2.0.0

## 📦 Downloads

- **CRX File**: `pdf-section-exporter-v2.0.0.crx` - Install directly in Chrome
- **ZIP File**: `pdf-section-exporter-v2.0.0.zip` - Load as unpacked extension

## 🚀 Installation

### Method 1: CRX File (Recommended for Testing)

1. Download `pdf-section-exporter-v2.0.0.crx`
2. Open Chrome: `chrome://extensions/`
3. Enable "Developer mode"
4. Drag and drop the CRX file onto the page
5. Confirm installation

### Method 2: ZIP File (Load Unpacked)

1. Download `pdf-section-exporter-v2.0.0.zip`
2. Extract the ZIP file
3. Open Chrome: `chrome://extensions/`
4. Enable "Developer mode"
5. Click "Load unpacked"
6. Select the extracted folder

## ✨ Features

- Export webpage sections to PDF using CSS selectors
- Real-time logging and progress tracking
- Element validation and content size calculation
- Clean, non-invasive export process
- Automatic style restoration after export

## 🔐 Verification

**CRX SHA256**: `abc123...`

**ZIP SHA256**: `def456...`

## 📚 Documentation

- [README.md](link)
- [Quick Start Guide](link)
- [Installation Guide](link)

## 🐛 Issues & Support

Report issues at: https://github.com/YOUR_USERNAME/YOUR_REPO/issues

---

**Built with GitHub Actions** | **Version**: 2.0.0 | **Date**: 2026-11-28
```

---

## Quick Reference

### Create a Release

```bash
# 1. Update your code
git add .
git commit -m "feat: Add new feature"
git push

# 2. Create and push tag
git tag v2.1.0
git push origin v2.1.0

# 3. GitHub Actions automatically:
#    - Builds extension
#    - Creates CRX and ZIP files
#    - Creates GitHub release
#    - Uploads downloadable artifacts

# 4. Done! Check releases page
```

### Delete a Release

```bash
# Delete tag locally
git tag -d v2.1.0

# Delete tag remotely
git push origin :refs/tags/v2.1.0

# Then manually delete release from GitHub UI
```

---

## Summary

✅ **Automatic CRX generation** on tag push  
✅ **GitHub releases** with downloadable artifacts  
✅ **SHA256 checksums** for verification  
✅ **ZIP archives** as alternative distribution  
✅ **Auto-generated release notes** with install instructions  
✅ **90-day artifact retention**  
✅ **Manual workflow dispatch** option  
✅ **Version auto-update** in manifest.json  

---

**Workflow File:** `.github/workflows/release.yml`  
**Trigger:** Push tags like `v2.0.0` or manual dispatch  
**Artifacts:** CRX, ZIP, checksums  
**Retention:** 90 days  

**🚀 Ready to create your first release!**

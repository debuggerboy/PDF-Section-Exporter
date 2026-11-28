# Release Guide - PDF Section Exporter

## Quick Release Process

### 1. Prepare for Release

```bash
# Ensure you're on main branch
git checkout main
git pull origin main

# Make sure everything is committed
git status
```

### 2. Update Version (Optional)

The workflow automatically updates the version, but you can do it manually:

```bash
# Edit manifest.json
vim manifest.json

# Change version field:
# "version": "2.1.0"

# Commit if changed
git add manifest.json
git commit -m "chore: Bump version to 2.1.0"
git push
```

### 3. Create and Push Tag

```bash
# Create tag
git tag v2.1.0

# Or create annotated tag with message
git tag -a v2.1.0 -m "Release version 2.1.0 - New features and bug fixes"

# Push tag to GitHub
git push origin v2.1.0
```

### 4. Wait for GitHub Actions

1. Go to: `https://github.com/YOUR_USERNAME/YOUR_REPO/actions`
2. Watch the "Build and Release Chrome Extension" workflow run
3. Wait for it to complete (~2-3 minutes)

### 5. Verify Release

1. Go to: `https://github.com/YOUR_USERNAME/YOUR_REPO/releases`
2. You should see the new release
3. Check that these files are attached:
   - `pdf-section-exporter-v2.1.0.crx`
   - `pdf-section-exporter-v2.1.0.crx.sha256`
   - `pdf-section-exporter-v2.1.0.zip`
   - `pdf-section-exporter-v2.1.0.zip.sha256`

---

## Manual Release (From GitHub UI)

### Option 1: Actions Tab

1. Go to repository on GitHub
2. Click "Actions" tab
3. Select "Build and Release Chrome Extension"
4. Click "Run workflow" button (top right)
5. Enter version number (e.g., `2.1.0`)
6. Click "Run workflow"
7. Wait for completion
8. Check releases page

### Option 2: Create Tag in GitHub UI

1. Go to repository on GitHub
2. Click "Releases" (right sidebar)
3. Click "Create a new release"
4. Click "Choose a tag"
5. Type new tag: `v2.1.0`
6. Click "Create new tag: v2.1.0 on publish"
7. Add release title: "PDF Section Exporter v2.1.0"
8. Add release description (or let workflow auto-generate)
9. Click "Publish release"
10. Workflow will trigger and update the release

---

## Version Numbering

### Semantic Versioning (Recommended)

Format: `MAJOR.MINOR.PATCH`

- **MAJOR** (2.0.0): Breaking changes, major rewrites
- **MINOR** (2.1.0): New features, backward compatible
- **PATCH** (2.1.1): Bug fixes, minor updates

### Examples

| Change | Old | New | Tag |
|--------|-----|-----|-----|
| Bug fix | 2.0.0 | 2.0.1 | v2.0.1 |
| New feature | 2.0.1 | 2.1.0 | v2.1.0 |
| Breaking change | 2.1.0 | 3.0.0 | v3.0.0 |
| Small update | 2.1.0 | 2.1.1 | v2.1.1 |

---

## What Gets Released

### Automated Release Contents

1. **CRX File**
   - Packaged extension
   - Signed with private key
   - Ready to install in Chrome
   - Filename: `pdf-section-exporter-vX.X.X.crx`

2. **ZIP Archive**
   - All extension files in ZIP format
   - Load as unpacked extension
   - Filename: `pdf-section-exporter-vX.X.X.zip`

3. **Checksums**
   - SHA256 for CRX file
   - SHA256 for ZIP file
   - For integrity verification

4. **Release Notes**
   - Auto-generated from template
   - Installation instructions
   - Feature list
   - Verification checksums
   - Documentation links

---

## Pre-Release Testing

### Before Creating Tag

```bash
# 1. Build locally
npm run build

# 2. Test the extension
# - Load dist/ in Chrome
# - Test all features
# - Check for errors in console

# 3. Run any tests
# npm test  # if you have tests

# 4. Verify manifest version
cat manifest.json | grep version

# 5. Check git status
git status

# 6. If all good, create tag
git tag v2.1.0
git push origin v2.1.0
```

---

## Rollback a Release

### Delete Released Tag

```bash
# 1. Delete tag locally
git tag -d v2.1.0

# 2. Delete tag from GitHub
git push origin :refs/tags/v2.1.0

# 3. Delete release from GitHub UI
# - Go to Releases page
# - Click on the release
# - Click "Delete" button
# - Confirm deletion
```

### Create Hotfix Release

```bash
# 1. Fix the issue
git add .
git commit -m "fix: Critical bug fix"
git push

# 2. Create new patch version
git tag v2.1.1
git push origin v2.1.1

# 3. New release created automatically
```

---

## Release Checklist

### Pre-Release

- [ ] All changes committed and pushed
- [ ] Code builds successfully (`npm run build`)
- [ ] Extension tested locally
- [ ] No console errors
- [ ] Version number decided
- [ ] CHANGELOG updated (if you maintain one)
- [ ] Documentation updated (if needed)

### Release

- [ ] Created git tag with correct version
- [ ] Pushed tag to GitHub
- [ ] GitHub Actions workflow started
- [ ] Workflow completed successfully
- [ ] Release created on GitHub
- [ ] All 4 files attached to release
- [ ] Release notes look correct

### Post-Release

- [ ] Downloaded CRX and tested installation
- [ ] Verified checksum matches
- [ ] Announced release (if applicable)
- [ ] Updated documentation with new version
- [ ] Closed related issues/PRs

---

## Troubleshooting

### Tag Already Exists

```bash
# Error: tag 'v2.1.0' already exists

# Solution 1: Use different version
git tag v2.1.1

# Solution 2: Delete and recreate tag
git tag -d v2.1.0
git push origin :refs/tags/v2.1.0
git tag v2.1.0
git push origin v2.1.0
```

### Workflow Failed

1. **Go to Actions tab**
2. **Click on failed workflow run**
3. **Check which step failed**
4. **Read error message**
5. **Fix issue in code**
6. **Delete failed release (if created)**
7. **Delete tag and recreate**

### Release Missing Files

1. **Check workflow logs** - Did file creation fail?
2. **Check file paths** - Are files in expected location?
3. **Re-run workflow** - Click "Re-run all jobs" in Actions

---

## CI/CD Best Practices

### 1. Test Before Tagging

```bash
# Always build and test locally first
npm run build
# Test the extension
# Then create tag
```

### 2. Use Annotated Tags

```bash
# Better: Annotated tag with message
git tag -a v2.1.0 -m "Release v2.1.0: New PDF export features"

# Instead of: Lightweight tag
git tag v2.1.0
```

### 3. Keep Changelog

Create `CHANGELOG.md`:

```markdown
# Changelog

## [2.1.0] - 2026-11-28

### Added
- New feature X
- New feature Y

### Fixed
- Bug fix Z

## [2.0.0] - 2026-11-25

### Added
- Initial release
```

### 4. Semantic Commits

Use conventional commits:

```bash
git commit -m "feat: Add new PDF export option"
git commit -m "fix: Resolve selector validation issue"
git commit -m "docs: Update installation guide"
git commit -m "chore: Bump version to 2.1.0"
```

Types:
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `chore:` - Maintenance
- `refactor:` - Code refactoring
- `test:` - Tests
- `style:` - Code style

---

## Release Frequency

### Recommended Schedule

- **Major Releases** (3.0.0): Every 6-12 months
- **Minor Releases** (2.1.0): Every 1-2 months
- **Patch Releases** (2.0.1): As needed for bugs
- **Hotfixes**: Immediately for critical bugs

---

## GitHub Release Features

### Mark as Pre-release

For beta/alpha versions:

1. Create tag: `v2.1.0-beta.1`
2. Workflow creates release
3. Manually edit release on GitHub
4. Check "This is a pre-release"
5. Save

### Mark as Latest Release

- Newest release is automatically "Latest"
- Can manually change via GitHub UI
- Edit release → "Set as the latest release"

---

## Quick Commands Reference

```bash
# List all tags
git tag -l

# Show tag details
git show v2.1.0

# Create tag
git tag v2.1.0

# Create annotated tag
git tag -a v2.1.0 -m "Release message"

# Push tag
git push origin v2.1.0

# Push all tags
git push origin --tags

# Delete local tag
git tag -d v2.1.0

# Delete remote tag
git push origin :refs/tags/v2.1.0

# Fetch tags from remote
git fetch --tags

# Checkout specific tag
git checkout v2.1.0
```

---

## Summary

### Typical Release Flow

```
1. Develop features → commit → push
2. Test locally
3. Create tag: git tag v2.1.0
4. Push tag: git push origin v2.1.0
5. GitHub Actions builds CRX automatically
6. Release appears with downloadable files
7. Users download and install
```

### Time Required

- **Manual Steps**: 2-3 minutes
- **GitHub Actions**: 2-3 minutes
- **Total**: ~5 minutes from tag to release

---

**Next:** See [GITHUB_ACTIONS.md](GITHUB_ACTIONS.md) for detailed workflow documentation

**Ready to create your first release!** 🚀

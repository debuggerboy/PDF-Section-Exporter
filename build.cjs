#!/usr/bin/env node
/**
 * Build script for PDF Section Exporter extension
 * Creates a production-ready extension in the dist directory
 */

const fs = require('fs');
const path = require('path');

// Configuration
const EXTENSION_ROOT = process.cwd();
const OUTPUT_DIR = path.join(EXTENSION_ROOT, 'dist');

// Files to include in the build
const INCLUDE_FILES = [
    'manifest.json',
    'popup.html',
    'popup.js',
    'content.js',
    'content.css',
    'icon16.png',
    'icon48.png',
    'icon128.png'
];

// Optional files (copy if they exist)
const OPTIONAL_FILES = [
    'test-page.html'
];

/**
 * Clean the dist directory
 */
function cleanDist() {
    console.log('🧹 Cleaning dist directory...');
    
    if (fs.existsSync(OUTPUT_DIR)) {
        fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
    }
    
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log('✅ Dist directory cleaned');
}

/**
 * Copy a file to the dist directory
 */
function copyFile(filename) {
    const sourcePath = path.join(EXTENSION_ROOT, filename);
    const destPath = path.join(OUTPUT_DIR, filename);
    
    if (!fs.existsSync(sourcePath)) {
        return false;
    }
    
    // Create subdirectories if needed
    const destDir = path.dirname(destPath);
    if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
    }
    
    fs.copyFileSync(sourcePath, destPath);
    return true;
}

/**
 * Build the extension
 */
function buildExtension() {
    console.log('📦 Building PDF Section Exporter extension...');
    console.log('');
    
    // Read manifest
    const manifestPath = path.join(EXTENSION_ROOT, 'manifest.json');
    if (!fs.existsSync(manifestPath)) {
        console.error('❌ Error: manifest.json not found!');
        process.exit(1);
    }
    
    const manifestContent = fs.readFileSync(manifestPath, 'utf8');
    const manifest = JSON.parse(manifestContent);
    
    console.log('📄 Extension:', manifest.name);
    console.log('📌 Version:', manifest.version);
    console.log('');
    
    // Clean dist directory
    cleanDist();
    
    // Copy required files
    console.log('📋 Copying required files...');
    let copiedCount = 0;
    let missingFiles = [];
    
    for (const file of INCLUDE_FILES) {
        if (copyFile(file)) {
            console.log(`   ✅ ${file}`);
            copiedCount++;
        } else {
            console.log(`   ❌ ${file} (MISSING!)`);
            missingFiles.push(file);
        }
    }
    
    // Copy optional files
    console.log('');
    console.log('📋 Copying optional files...');
    for (const file of OPTIONAL_FILES) {
        if (copyFile(file)) {
            console.log(`   ✅ ${file}`);
            copiedCount++;
        } else {
            console.log(`   ⚠️  ${file} (not found, skipping)`);
        }
    }
    
    console.log('');
    
    // Check for missing required files
    if (missingFiles.length > 0) {
        console.error('❌ Build failed! Missing required files:');
        missingFiles.forEach(file => console.error(`   - ${file}`));
        process.exit(1);
    }
    
    // Validate the build
    console.log('🔍 Validating build...');
    
    // Check if manifest exists in dist
    const distManifestPath = path.join(OUTPUT_DIR, 'manifest.json');
    if (!fs.existsSync(distManifestPath)) {
        console.error('❌ Validation failed: manifest.json not in dist!');
        process.exit(1);
    }
    
    // Check if popup files exist
    const distPopupHtml = path.join(OUTPUT_DIR, 'popup.html');
    const distPopupJs = path.join(OUTPUT_DIR, 'popup.js');
    if (!fs.existsSync(distPopupHtml) || !fs.existsSync(distPopupJs)) {
        console.error('❌ Validation failed: popup files missing!');
        process.exit(1);
    }
    
    // Check if content script exists
    const distContentJs = path.join(OUTPUT_DIR, 'content.js');
    if (!fs.existsSync(distContentJs)) {
        console.error('❌ Validation failed: content.js missing!');
        process.exit(1);
    }
    
    console.log('✅ Build validation passed');
    console.log('');
    
    // Calculate build size
    let totalSize = 0;
    function calculateSize(dir) {
        const items = fs.readdirSync(dir);
        for (const item of items) {
            const fullPath = path.join(dir, item);
            const stat = fs.statSync(fullPath);
            if (stat.isDirectory()) {
                calculateSize(fullPath);
            } else {
                totalSize += stat.size;
            }
        }
    }
    
    calculateSize(OUTPUT_DIR);
    const sizeKB = (totalSize / 1024).toFixed(2);
    
    // Build complete
    console.log('✨ Build complete!');
    console.log('');
    console.log('📊 Build Summary:');
    console.log(`   Files copied: ${copiedCount}`);
    console.log(`   Build size: ${sizeKB} KB`);
    console.log(`   Output directory: ${OUTPUT_DIR}`);
    console.log('');
    console.log('🚀 To load the extension in Chrome:');
    console.log('   1. Open chrome://extensions/');
    console.log('   2. Enable "Developer mode" (top right)');
    console.log('   3. Click "Load unpacked"');
    console.log(`   4. Select directory: ${OUTPUT_DIR}`);
    console.log('');
    console.log('📦 Extension ready to use!');
}

// Run the build
try {
    buildExtension();
} catch (error) {
    console.error('');
    console.error('❌ Build failed with error:');
    console.error(`   ${error.message}`);
    console.error('');
    if (error.stack) {
        console.error('Stack trace:');
        console.error(error.stack);
    }
    process.exit(1);
}

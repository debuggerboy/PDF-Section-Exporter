# PDF Section Exporter - Agent Guidelines

## Overview

This Chrome extension exports specific webpage sections to PDF by leveraging the browser's native print dialog. Agents working on this codebase should follow these guidelines for architecture, performance, and maintainability.

---

## Core Architecture Principles

### 1. Minimal DOM Manipulation
- Use CSS selectors and native matching (`element.matches()`) instead of manual containment checks
- Leverage the browser's optimized CSS engine for filtering visible elements
- Batch DOM operations when possible to reduce reflow/repaint cycles

### 2. Non-Invasive Styling
- Always restore original styles after triggering print
- Prefer removing inline styles rather than reverting them (cleaner state)
- Document any side effects clearly so downstream code can undo them

### 3. Event-Driven Design
- Use well-defined custom events (`classadded`, `classremoved`) for extensibility
- Provide clear event details (selector strings, options) in `event.detail`
- Handle missing or invalid event payloads gracefully

---

## Performance Guidelines

| Operation | Recommended Approach | Why |
|-----------|---------------------|-----|
| **Filter elements** | `element.matches(selector)` | Native C++ implementation, highly optimized |
| **Lookup keys** | Use `Set` for selector strings if reused across iterations | O(1) vs O(n) for large lists |
| **DOM queries** | Cache results in local variables before iteration | Avoid repeated querySelectorAll calls |
| **Style restoration** | `style.removeProperty()` or `style = ''` | Single pass, no property enumeration overhead |

### Memory Management
- Convert DOM node collections to arrays only when necessary for batch operations
- Use `Symbol.iterator` or spread operators sparingly on large trees
- Avoid creating intermediate data structures unless they reduce overall complexity

---

## Browser Compatibility & Standards

### Do's:
- Use Chrome Manifest V3 syntax (`manifest_version: 3`)
- Stick to standard DOM APIs (EventTarget, CustomEvent, NodeList)
- Validate selectors before execution (`.matches()` on a test element first)

### Don'ts:
- Don't assume consistent print dialog styling across Chrome versions; rely on native `window.print()`
- Never modify cross-origin iframes (content scripts can't access them anyway)
- Avoid unnecessary polyfills—Chrome ships with modern ES2020+ support

---

## Security & Permissions

### Manifest Best Practices:
```json
{
  "permissions": ["activeTab"],          // Only request when needed
  "host_permissions": []                  // Remove unless direct URL manipulation required
}
```

**Rationale:** Content scripts already have access to the page DOM. Host permissions are only necessary if you need to fetch network resources directly from background scripts.

### Runtime Safety:
- Sanitize user-provided selectors against CSS injection patterns
- Never execute arbitrary code based on selector input without validation
- Handle cross-origin restrictions gracefully (they're enforced by Chrome)

---

## Error Handling & Edge Cases

| Scenario | Recommended Handling |
|----------|---------------------|
| Empty/invalid selector | Log warning, skip operation, don't crash |
| No elements match selector | Proceed normally (nothing to hide) |
| Cross-origin iframe content | Skip or log; Chrome prevents access anyway |
| Print dialog cancelled | Ensure cleanup still runs; no state left behind |
| Page navigation during export | Use `beforeunload` listener for graceful exit |

---

## Testing Checklist

Before committing changes, verify:

- [ ] Extension loads without console errors in Chrome DevTools
- [ ] Popup appears and injects the content script correctly
- [ ] Selected elements are hidden immediately after event fires
- [ ] Styles are fully restored after print dialog closes (or cancels)
- [ ] No duplicate listeners accumulate on `document.body`
- [ ] Works across major Chrome versions (LTS support)
- [ ] No performance regression on pages with 10k+ elements

---

## Troubleshooting Guide

### Issue: CSS Styles Leaking into Webpages
**Symptoms:** Page styles are affected, DevTools shows popup CSS rules affecting page elements.

**Root Cause:** Popup styles not properly scoped; selectors targeting global elements like `body`, `button`, or unqualified classes.

**Solution:**
1. Wrap all popup content in a root container (e.g., `#popup-root`)
2. Prefix ALL selectors with the root container ID
3. Verify styles only apply within the popup context

**Verification:** Open any webpage → Inspect element → Should NOT see `.input-group`, `button:hover`, etc. affecting page layout.

### Issue: "Unrecognized manifest key 'id'" Warning
**Symptoms:** Chrome shows warning about deprecated `id` field in manifest.json.

**Root Cause:** The `id` field was used for extension identification but is now deprecated. Chrome auto-generates IDs when loading unpacked extensions.

**Solution:** Remove the `"id": "..."` line from manifest.json entirely. Chrome will auto-generate one on load.

### Issue: Selector Not Working / No Elements Found
**Symptoms:** Extension runs but hides nothing; console shows "No elements found matching selector".

**Root Cause:** The CSS selector doesn't match any elements on the page, or content script isn't injecting properly.

**Solution:**
1. Verify selector syntax in Chrome DevTools → Elements tab
2. Check browser console for `[PDF Export]` debug messages
3. Ensure extension is loaded from `dist/` folder (not parent directory)
4. Reload extension after code changes

### Issue: "Export Section as PDF" Button Does Nothing
**Symptoms:** Clicking button shows no response, no print dialog appears.

**Root Cause:** Event dispatch not reaching content script, or selector validation failing silently.

**Solution:**
1. Open browser console (F12) while on a webpage
2. Enter a simple selector like `.article` or `#content`
3. Click export button
4. Verify `[Popup] Dispatching classadded event` and `[PDF Export] Event received` appear in console
5. If missing, check if content script is properly injected (look for `[PDF Export] Content script loaded`)

### Issue: Print Dialog Opens But Nothing Prints
**Symptoms:** Browser print dialog appears but PDF contains everything or nothing.

**Root Cause:** Cleanup running too early, or selector matching incorrectly.

**Solution:**
1. Check console for `[PDF Export] Found X elements to keep` - should be > 0
2. Verify selector actually matches visible page content
3. Use wildcard `*` in selectors if you want "everything inside X" behavior

---

## Quick Reference: Common Pitfalls

```javascript
// ❌ BAD: Converts NodeList to array unnecessarily
const kept = Array.from(document.querySelectorAll('.keep'));
kept.forEach(el => el.style.display = 'block'); // Memory overhead

// ✅ GOOD: Direct iteration over NodeList
document.querySelectorAll('.keep').forEach(el => {
    el.style.display = 'block';
});

// ❌ BAD: Non-standard property reset
document.body.style.all = 'revert'; // May not work in all browsers

// ✅ GOOD: Standard style restoration
document.body.style.removeProperty('display');
allElements.forEach(el => el.style.removeProperty('display'));

// ❌ BAD: No cleanup on error path
try { window.print(); } catch (e) { /* styles still applied */ }

// ✅ GOOD: Cleanup is idempotent and runs regardless of outcome
setTimeout(() => {
    // ... restoration logic ...
}, 1000);
```

---

## Version History

- **v1.0** (Initial): Single content script, manual containment checks, non-standard cleanup
- **v2.0+** (Target): `matches()` selector API, standard style restoration, minimal permissions, scoped popup CSS

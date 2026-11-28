# Testing Instructions

## Load Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the `dist` folder (NOT the parent directory)
5. The extension should appear with ID: `njjkbgjkphlgfkmepjgfhbmkpnpdjnhm`

## Usage

1. Navigate to any webpage (e.g., news article, blog post, documentation)
2. Click the PDF Section Exporter icon in your toolbar
3. Enter a CSS selector in the popup:
   - Simple: `.article`, `#content`, `main`
   - Multiple: `article h1, p`, `div.post-content *+`
4. Click **Export Section as PDF**
5. The browser's native print dialog will open
6. Choose "Save as PDF" and save your file

## Examples

| Selector | What It Exports |
|----------|-----------------|
| `.article` | All elements with class `article` |
| `article h1, p` | Headings and paragraphs inside article tags |
| `#main-content *+` | Everything in main content area (wildcard) |
| `div.post-body > *` | Direct children of post-body div |

## Troubleshooting

- **Extension not showing?** Make sure Developer mode is enabled
- **Popup doesn't appear?** Check browser console for errors (F12 → Console)
- **Elements not hiding?** Verify your CSS selector matches the page structure
- **Print dialog not opening?** Ensure the content script injected successfully

## Reload Extension

After any code changes:
1. Go to `chrome://extensions/`
2. Click the **reload** (circular arrow) button next to PDF Section Exporter
3. The extension will be reloaded without losing your settings

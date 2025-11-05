# Quick Installation Guide

## Prerequisites
- WordPress 5.0+
- PHP 7.4+
- Google Gemini API Key

## Installation Steps

### 1. Build the Application
```bash
npm run build:wordpress
```

### 2. Upload to WordPress
Upload the entire `wordpress-plugin` folder to:
```
wp-content/plugins/content-forge-ai/
```

### 3. Activate Plugin
- WordPress Admin → Plugins
- Find "Content Forge AI"
- Click "Activate"

### 4. Configure Settings
- WordPress Admin → Content Forge AI → Settings
- Enter your Gemini API Key
- Save Settings

### 5. Use the App
Add this shortcode to any page:
```
[content_forge_ai]
```

## File Structure After Installation

```
wp-content/plugins/content-forge-ai/
├── content-forge-ai.php          ✅ Main plugin file
├── includes/
│   └── class-gemini-handler.php  ✅ API handler
├── assets/
│   └── build/
│       ├── index.html            ✅ Built HTML
│       └── js/
│           └── index.*.js         ✅ Built JavaScript
├── admin/                        ✅ Admin folder
└── README.md                     ✅ Documentation
```

## Verification

After installation, check:
1. ✅ Plugin appears in Plugins list
2. ✅ Can activate without errors
3. ✅ Settings page accessible
4. ✅ Shortcode works on a page
5. ✅ App loads and displays
6. ✅ No JavaScript errors in browser console

## Troubleshooting

### Build files missing?
Run: `npm run build:wordpress`

### Plugin not appearing?
Check file permissions (644/755)

### API errors?
Verify API key in Settings

### Assets not loading?
Clear all caches

## Support

See `DEPLOYMENT_GUIDE.md` for detailed instructions and troubleshooting.



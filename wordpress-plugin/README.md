# Content Forge AI WordPress Plugin

This plugin integrates the Content Forge AI application into WordPress, making all features available through a WordPress shortcode or custom page template.

## Features

- ✅ Full React application integration
- ✅ Ideation workflow (Generate → Curation → Expansion)
- ✅ Image generation
- ✅ AI Brain with data sources and training
- ✅ Content Library
- ✅ Settings panel
- ✅ Secure API key management
- ✅ WordPress REST API integration
- ✅ LiteSpeed server compatibility

## Installation

### Step 1: Build the React Application

1. Navigate to the plugin root directory:
   ```bash
   cd wordpress-plugin
   cd .. # Go to project root
   ```

2. Install npm dependencies (if not already done):
   ```bash
   npm install
   ```

3. Build the WordPress version:
   ```bash
   npm run build:wordpress
   ```

   This will create the production build in `wordpress-plugin/assets/build/`

### Step 2: Install on WordPress

1. **Upload via cPanel/File Manager:**
   - Navigate to your WordPress installation
   - Go to `wp-content/plugins/` directory
   - Upload the entire `wordpress-plugin` folder
   - Rename it to `content-forge-ai` (if needed)

2. **Upload via WordPress Admin:**
   - Zip the `wordpress-plugin` folder
   - Go to WordPress Admin → Plugins → Add New → Upload Plugin
   - Upload the zip file
   - Activate the plugin

3. **Via FTP:**
   - Upload the `wordpress-plugin` folder to `/wp-content/plugins/`
   - The folder should be accessible at `/wp-content/plugins/content-forge-ai/`

### Step 3: Activate and Configure

1. Go to WordPress Admin → Plugins
2. Find "Content Forge AI" and click "Activate"
3. Navigate to **Content Forge AI → Settings** in the admin menu
4. Enter your Google Gemini API Key
   - Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
5. Click "Save Settings"

## Usage

### Method 1: Using Shortcode

Add the shortcode to any page or post:

```
[content_forge_ai]
```

### Method 2: Using Page Template (Recommended)

1. Create a new page in WordPress
2. Add the shortcode `[content_forge_ai]` to the page content
3. Or use a full-width page template if available

### Method 3: Direct PHP Usage

If you want to add it to a theme template:

```php
<?php echo do_shortcode('[content_forge_ai]'); ?>
```

## File Structure

```
wordpress-plugin/
├── content-forge-ai.php          # Main plugin file
├── includes/
│   └── class-gemini-handler.php  # Gemini API handler
├── assets/
│   └── build/                    # Built React app (after build)
│       ├── js/
│       │   └── index.*.js        # Main JavaScript bundle
│       └── css/                  # CSS files (if any)
├── admin/                        # Admin assets (if needed)
└── README.md                     # This file
```

## Requirements

- **WordPress:** 5.0 or higher
- **PHP:** 7.4 or higher
- **Server:** LiteSpeed or compatible (Apache/Nginx)
- **Google Gemini API Key:** Required for all AI features

## REST API Endpoints

All API calls are made securely through WordPress REST API:

- `POST /wp-json/content-forge-ai/v1/generate-ideas`
- `POST /wp-json/content-forge-ai/v1/expand-content`
- `POST /wp-json/content-forge-ai/v1/rewrite-persona`
- `POST /wp-json/content-forge-ai/v1/format-twitter-thread`
- `POST /wp-json/content-forge-ai/v1/format-single-tweet`
- `POST /wp-json/content-forge-ai/v1/generate-image`
- `POST /wp-json/content-forge-ai/v1/rephrase-content`
- `POST /wp-json/content-forge-ai/v1/shorten-content`
- `POST /wp-json/content-forge-ai/v1/expand-edited-content`

## Troubleshooting

### Plugin doesn't appear after activation

1. Check that the build files exist in `assets/build/js/`
2. Rebuild the application: `npm run build:wordpress`
3. Check file permissions (should be 644 for files, 755 for directories)

### API errors

1. Verify your Gemini API key is correctly set in Settings
2. Check that your API key has proper permissions
3. Check server error logs for detailed error messages
4. Ensure your server can make outbound HTTPS requests

### Assets not loading

1. Clear WordPress cache (if using caching plugin)
2. Clear browser cache
3. Check browser console for 404 errors
4. Verify file paths in plugin settings

### LiteSpeed Cache Issues

If using LiteSpeed Cache plugin:

1. Exclude the plugin assets from caching
2. Purge all cache after installation
3. Ensure JavaScript minification doesn't break the app

## Security Notes

- API keys are stored securely in WordPress options table
- All API calls are made server-side (never exposed to client)
- REST API endpoints use WordPress nonce for authentication
- Follow WordPress security best practices

## Support

For issues or questions:
1. Check the browser console for JavaScript errors
2. Check WordPress debug log (if WP_DEBUG is enabled)
3. Verify all files were uploaded correctly
4. Ensure PHP version meets requirements

## Development

To rebuild after making changes:

```bash
npm run build:wordpress
```

The build output will be in `wordpress-plugin/assets/build/`

## License

GPL v2 or later



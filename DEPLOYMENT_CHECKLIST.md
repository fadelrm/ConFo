# ✅ Deployment Checklist - Content Forge AI

Checklist lengkap untuk deployment ke WordPress dengan LiteSpeed server via SSH.

## 📦 Pre-Deployment

### Local Machine

- [ ] Node.js installed (v16+)
- [ ] Dependencies installed (`npm install`)
- [ ] Application built (`npm run build:wordpress`)
- [ ] Build files verified (`ls -la wordpress-plugin/assets/build/js/`)
- [ ] Google Gemini API key ready

### Server Requirements

- [ ] WordPress installed (5.0+)
- [ ] PHP 7.4+ installed
- [ ] LiteSpeed server running
- [ ] SSH access available
- [ ] MySQL/MariaDB database (WordPress default)
- [ ] wp-config.php configured correctly

## 🚀 Deployment Steps

### Step 1: Build Application

```bash
cd /path/to/content-forge-ai-v2
npm install
npm run build:wordpress
```

**Verify:**
```bash
ls -la wordpress-plugin/assets/build/js/
# Should show: index.*.js and platformPrompts.*.js
```

### Step 2: Upload via SSH

**Option A: Using deploy.sh script**
```bash
chmod +x deploy.sh
./deploy.sh
```

**Option B: Manual SCP**
```bash
scp -r wordpress-plugin username@server-ip:/path/to/wp-content/plugins/content-forge-ai
```

**Option C: Manual rsync**
```bash
rsync -avz --progress wordpress-plugin/ username@server-ip:/path/to/wp-content/plugins/content-forge-ai/
```

### Step 3: Set Permissions via SSH

```bash
ssh username@server-ip
cd /path/to/wp-content/plugins/content-forge-ai
find . -type f -exec chmod 644 {} \;
find . -type d -exec chmod 755 {} \;
```

**Verify:**
```bash
ls -la content-forge-ai.php
# Should show: -rw-r--r-- (644)
```

### Step 4: Database Configuration

**No custom database needed!** Plugin menggunakan WordPress default database.

**Verify WordPress database:**
```bash
cd /path/to/wordpress-root
cat wp-config.php | grep DB_
# Should show: DB_NAME, DB_USER, DB_PASSWORD, DB_HOST
```

### Step 5: Activate Plugin

**Via SSH (WP-CLI):**
```bash
cd /path/to/wordpress-root
wp plugin activate content-forge-ai
```

**Via WordPress Admin:**
- Login: `https://your-domain.com/wp-admin`
- Go to: Plugins → Installed Plugins
- Find: "Content Forge AI"
- Click: "Activate"

### Step 6: Configure Plugin

**Via SSH (WP-CLI):**
```bash
wp option update cfai_gemini_api_key 'your-gemini-api-key'
```

**Via WordPress Admin:**
- Go to: Content Forge AI → Settings
- Enter: Google Gemini API Key
- Save: Settings

**Get API Key:** https://aistudio.google.com/apikey

### Step 7: Configure LiteSpeed Cache

**Via WordPress Admin:**
- Go to: LiteSpeed Cache → Settings → Exclude
- Add: `wp-content/plugins/content-forge-ai/assets/`
- Save settings
- Purge all cache

### Step 8: Add Shortcode to Page

**Via SSH (WP-CLI):**
```bash
wp post create --post_type=page --post_title="Content Forge AI" --post_content="[content_forge_ai]" --post_status=publish
```

**Via WordPress Admin:**
- Go to: Pages → Add New
- Title: "Content Forge AI"
- Content: `[content_forge_ai]`
- Publish

## ✅ Post-Deployment Verification

### 1. File Structure Check

```bash
# Via SSH
cd /path/to/wp-content/plugins/content-forge-ai
tree -L 3
# atau
find . -type f | head -20
```

**Expected structure:**
```
content-forge-ai/
├── content-forge-ai.php ✅
├── includes/
│   └── class-gemini-handler.php ✅
├── assets/
│   └── build/
│       ├── index.html ✅
│       └── js/
│           ├── index.*.js ✅
│           └── platformPrompts.*.js ✅
└── README.md ✅
```

### 2. Permissions Check

```bash
# Files should be 644
find . -type f -exec ls -la {} \; | head -10

# Directories should be 755
find . -type d -exec ls -ld {} \; | head -10
```

### 3. Plugin Status Check

```bash
# Via SSH (WP-CLI)
wp plugin list | grep content-forge-ai
# Should show: active

# Or check via WordPress Admin → Plugins
```

### 4. API Key Check

```bash
# Via SSH (WP-CLI)
wp option get cfai_gemini_api_key
# Should show: your-api-key (not empty)
```

### 5. REST API Check

```bash
# Via SSH
curl -X GET https://your-domain.com/wp-json/content-forge-ai/v1/ \
  -H "Content-Type: application/json"

# Should return: JSON response (not 404)
```

### 6. Browser Check

1. **Visit page:** `https://your-domain.com/content-forge-ai`
2. **Open browser console** (F12 → Console)
3. **Check for errors:**
   - ✅ No JavaScript errors
   - ✅ Assets loaded (JS, CSS)
   - ✅ REST API connected

4. **Test features:**
   - ✅ Ideation tab → Generate ideas
   - ✅ Curation tab → Select ideas
   - ✅ Expansion tab → Expand content
   - ✅ Image tab → Generate image
   - ✅ Library tab → View content
   - ✅ Settings tab → Configure

## 🔧 Troubleshooting Checklist

### Problem: Plugin tidak muncul

- [ ] Files uploaded ke correct location
- [ ] File permissions correct (644/755)
- [ ] Plugin file readable
- [ ] WordPress can access plugin directory

**Fix:**
```bash
chmod 644 content-forge-ai.php
chmod -R 755 includes/ assets/
```

### Problem: Assets tidak load (404)

- [ ] Build files ada di `assets/build/js/`
- [ ] File permissions correct (644)
- [ ] LiteSpeed cache cleared
- [ ] Browser cache cleared

**Fix:**
```bash
# Fix permissions
find assets -type f -exec chmod 644 {} \;

# Clear cache
wp cache flush
```

### Problem: API errors

- [ ] API key configured
- [ ] API key valid
- [ ] Server can make outbound HTTPS requests
- [ ] PHP version 7.4+

**Fix:**
```bash
# Update API key
wp option update cfai_gemini_api_key 'new-key'

# Test API connection
curl -X POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent \
  -H "Content-Type: application/json" \
  -H "X-goog-api-key: YOUR_KEY" \
  -d '{"contents":[{"parts":[{"text":"Test"}]}]}'
```

### Problem: REST API errors

- [ ] Permalinks enabled
- [ ] mod_rewrite enabled
- [ ] .htaccess rules correct
- [ ] REST API accessible

**Fix:**
```bash
# Flush rewrite rules
wp rewrite flush

# Test REST API
wp rest info
```

## 📊 Quick Commands Reference

```bash
# Activate plugin
wp plugin activate content-forge-ai

# Deactivate plugin
wp plugin deactivate content-forge-ai

# Get plugin status
wp plugin list | grep content-forge-ai

# Update API key
wp option update cfai_gemini_api_key 'your-key'

# Get API key
wp option get cfai_gemini_api_key

# Clear cache
wp cache flush

# Flush rewrite rules
wp rewrite flush

# Test REST API
curl -X GET https://your-domain.com/wp-json/content-forge-ai/v1/
```

## 🎯 Success Indicators

Jika deployment berhasil, Anda akan melihat:

- ✅ Plugin aktif di WordPress Admin → Plugins
- ✅ Settings page accessible (Content Forge AI → Settings)
- ✅ Page dengan shortcode `[content_forge_ai]` menampilkan aplikasi
- ✅ Semua tab visible: Ideation, Curation, Expansion, Image, Library, Settings, AI Brain
- ✅ No JavaScript errors di browser console
- ✅ REST API endpoints responding
- ✅ Features working: generate ideas, expand content, generate images

## 🆘 Still Having Issues?

1. Check `DEPLOYMENT_GUIDE.md` untuk troubleshooting detail
2. Check browser console (F12) untuk JavaScript errors
3. Check WordPress debug log: `wp-content/debug.log`
4. Check PHP error log: `/var/log/php-fpm/error.log`
5. Check LiteSpeed logs: `/usr/local/lsws/logs/error.log`

---

**Last Updated**: 2025-01-15  
**Version**: 1.0.0


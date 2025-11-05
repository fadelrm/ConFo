# Content Forge AI - WordPress Deployment Guide (LiteSpeed Server)

Panduan lengkap untuk deploy Content Forge AI ke WordPress dengan LiteSpeed server menggunakan SSH.

## 📋 Prerequisites

- WordPress installation (5.0 atau lebih tinggi)
- PHP 7.4 atau lebih tinggi (disarankan PHP 8.0+)
- LiteSpeed server dengan mod_rewrite enabled
- SSH access ke server
- Google Gemini API key ([Dapatkan di sini](https://aistudio.google.com/apikey))
- Node.js di local machine (untuk build)
- MySQL/MariaDB database (sudah ada di WordPress)

## 🚀 Step-by-Step Deployment via SSH

### Step 1: Build Application di Local Machine

1. **Buka Terminal/Command Prompt** di local machine Anda

2. **Masuk ke project directory:**
   ```bash
   cd /path/to/content-forge-ai-v2
   ```

3. **Install dependencies (jika belum):**
   ```bash
   npm install
   ```

4. **Build untuk WordPress:**
   ```bash
   npm run build:wordpress
   ```

   Ini akan membuat production files di `wordpress-plugin/assets/build/`

5. **Verifikasi build berhasil:**
   ```bash
   ls -la wordpress-plugin/assets/build/js/
   # Seharusnya ada file index.*.js
   ```

### Step 2: Prepare Plugin untuk Upload

1. **Buat zip file (optional, untuk upload via WordPress Admin):**
   ```bash
   cd wordpress-plugin
   zip -r content-forge-ai.zip .
   cd ..
   ```

   Atau **upload langsung via SSH** (direkomendasikan, lebih cepat)

### Step 3: Upload via SSH

#### Option A: Upload dengan SCP (Recommended)

1. **Upload plugin folder ke server:**
   ```bash
   # Dari local machine, upload ke server
   scp -r wordpress-plugin username@your-server-ip:/path/to/wp-content/plugins/content-forge-ai
   ```

   Contoh:
   ```bash
   scp -r wordpress-plugin root@192.168.1.100:/home/username/public_html/wp-content/plugins/content-forge-ai
   ```

2. **Atau gunakan rsync (lebih efisien, resume support):**
   ```bash
   rsync -avz --progress wordpress-plugin/ username@your-server-ip:/path/to/wp-content/plugins/content-forge-ai/
   ```

#### Option B: Upload via SSH (Manual)

1. **SSH ke server:**
   ```bash
   ssh username@your-server-ip
   # atau
   ssh username@your-domain.com
   ```

2. **Navigate ke WordPress plugins directory:**
   ```bash
   cd /home/username/public_html/wp-content/plugins/
   # atau
   cd /var/www/html/wp-content/plugins/
   # tergantung struktur server Anda
   ```

3. **Buat directory untuk plugin:**
   ```bash
   mkdir -p content-forge-ai
   cd content-forge-ai
   ```

4. **Upload files dari local (di terminal local):**
   ```bash
   # Gunakan SCP dari terminal local
   scp -r wordpress-plugin/* username@your-server-ip:/path/to/wp-content/plugins/content-forge-ai/
   ```

   Atau **upload via FTP client** seperti FileZilla yang support SFTP:
   - Protocol: SFTP
   - Host: your-server-ip atau domain
   - Username: SSH username
   - Password: SSH password (atau gunakan SSH key)
   - Port: 22

### Step 4: Set File Permissions via SSH

Setelah upload, SSH ke server dan set permissions yang benar:

```bash
# SSH ke server
ssh username@your-server-ip

# Navigate ke plugin directory
cd /path/to/wp-content/plugins/content-forge-ai

# Set permissions untuk files (644)
find . -type f -exec chmod 644 {} \;

# Set permissions untuk directories (755)
find . -type d -exec chmod 755 {} \;

# Set permissions khusus untuk main plugin file (mungkin perlu executable)
chmod 644 content-forge-ai.php
chmod 755 includes/
chmod 755 assets/
chmod 755 assets/build/
chmod 755 assets/build/js/

# Verifikasi permissions
ls -la
ls -la assets/build/js/
```

**Permissions yang benar:**
- Files: `644` (rw-r--r--)
- Directories: `755` (rwxr-xr-x)
- **JANGAN gunakan 777** (security risk!)

### Step 5: Verify File Structure

Pastikan struktur file sudah benar:

```bash
# Di server, cek struktur
cd /path/to/wp-content/plugins/content-forge-ai
tree -L 3
# atau
find . -type f | head -20
```

**Struktur yang benar:**
```
wp-content/plugins/content-forge-ai/
├── content-forge-ai.php          ✅ Main plugin file
├── includes/
│   └── class-gemini-handler.php  ✅ API handler
├── assets/
│   └── build/
│       ├── index.html            ✅ Built HTML
│       └── js/
│           └── index.*.js        ✅ Built JavaScript
├── admin/                        ✅ Admin folder
└── README.md                      ✅ Documentation
```

### Step 6: Set WordPress Database Configuration

Plugin ini menggunakan WordPress default database (tidak perlu database baru). Pastikan WordPress database sudah dikonfigurasi dengan benar di `wp-config.php`:

1. **Cek wp-config.php (via SSH):**
   ```bash
   cd /path/to/wordpress-root
   cat wp-config.php | grep DB_
   ```

   Harus ada:
   ```php
   define('DB_NAME', 'database_name');
   define('DB_USER', 'database_user');
   define('DB_PASSWORD', 'database_password');
   define('DB_HOST', 'localhost');
   ```

2. **Jika database belum ada, buat via SSH:**
   ```bash
   # Login ke MySQL
   mysql -u root -p
   
   # Create database (jika baru)
   CREATE DATABASE wordpress_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   
   # Create user (jika baru)
   CREATE USER 'wp_user'@'localhost' IDENTIFIED BY 'strong_password';
   
   # Grant privileges
   GRANT ALL PRIVILEGES ON wordpress_db.* TO 'wp_user'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

3. **WordPress akan menggunakan tabel default:**
   - `wp_options` - untuk menyimpan API key plugin
   - Tidak perlu tabel custom untuk plugin ini

### Step 7: Configure LiteSpeed Server Settings

1. **SSH ke server dan cek PHP version:**
   ```bash
   php -v
   # Harus PHP 7.4 atau lebih tinggi
   ```

2. **Cek PHP memory limit:**
   ```bash
   php -i | grep memory_limit
   # Atau edit php.ini
   nano /etc/php/8.0/fpm/php.ini
   # atau
   nano /usr/local/lsws/lsphp80/etc/php/8.0/litespeed/php.ini
   ```

   Set minimum:
   ```ini
   memory_limit = 256M
   max_execution_time = 120
   max_input_time = 120
   ```

3. **Cek LiteSpeed configuration:**
   ```bash
   # Cek LiteSpeed admin panel
   # Biasanya: https://your-server-ip:7080
   ```

4. **Ensure mod_rewrite enabled** (biasanya sudah enabled di LiteSpeed)

### Step 8: Activate Plugin di WordPress

#### Via SSH (WP-CLI):

1. **Install WP-CLI (jika belum ada):**
   ```bash
   curl -O https://raw.githubusercontent.com/wp-cli/builds/gh-pages/phar/wp-cli.phar
   chmod +x wp-cli.phar
   sudo mv wp-cli.phar /usr/local/bin/wp
   ```

2. **Aktifkan plugin via WP-CLI:**
   ```bash
   cd /path/to/wordpress-root
   wp plugin activate content-forge-ai
   ```

#### Via WordPress Admin (Alternative):

1. Login ke WordPress Admin: `https://your-domain.com/wp-admin`
2. Go to **Plugins → Installed Plugins**
3. Find **"Content Forge AI"**
4. Click **"Activate"**

### Step 9: Configure Plugin Settings

#### Via SSH (WP-CLI):

```bash
# Set API key via WP-CLI
cd /path/to/wordpress-root
wp option update cfai_gemini_api_key 'your-gemini-api-key-here'
```

#### Via WordPress Admin:

1. Go to WordPress Admin → **Content Forge AI → Settings**
2. Enter your **Google Gemini API Key**
   - Dapatkan dari: [Google AI Studio](https://aistudio.google.com/apikey)
3. Click **"Save Settings"**

### Step 10: Configure LiteSpeed Cache

1. **SSH ke server dan exclude plugin dari cache:**
   ```bash
   # Edit LiteSpeed Cache config (jika ada)
   # atau via WordPress Admin → LiteSpeed Cache → Settings
   ```

2. **Via WordPress Admin:**
   - Go to **LiteSpeed Cache → Settings → Exclude**
   - Add: `wp-content/plugins/content-forge-ai/assets/`
   - Save settings

3. **Purge all cache:**
   ```bash
   # Via WP-CLI
   wp cache flush
   ```

   Atau via WordPress Admin: **LiteSpeed Cache → Toolbox → Purge → Purge All**

### Step 11: Add Shortcode to Page

#### Via SSH (WP-CLI):

```bash
# Create new page dengan shortcode
cd /path/to/wordpress-root
wp post create --post_type=page --post_title="Content Forge AI" --post_content="[content_forge_ai]" --post_status=publish
```

#### Via WordPress Admin:

1. Go to **Pages → Add New**
2. Title: "Content Forge AI"
3. Add shortcode: `[content_forge_ai]`
4. Click **"Publish"**

## ✅ Verification & Testing

### Test via SSH:

```bash
# Cek plugin active
wp plugin list | grep content-forge-ai

# Cek file permissions
ls -la wp-content/plugins/content-forge-ai/assets/build/js/

# Test REST API endpoint
curl -X GET https://your-domain.com/wp-json/content-forge-ai/v1/ \
  -H "Content-Type: application/json"
```

### Test via Browser:

1. Visit page dengan shortcode: `https://your-domain.com/content-forge-ai`
2. **Check browser console** (F12 → Console):
   - Tidak ada JavaScript errors
   - Assets loaded (JS, CSS)
   - REST API connected

3. **Test features:**
   - Ideation tab → Generate ideas
   - Curation tab → Select ideas
   - Expansion tab → Expand content
   - Image tab → Generate image
   - Library tab → View saved content
   - Settings tab → Configure

## 🔧 Troubleshooting via SSH

### Problem: Plugin tidak muncul di WordPress

**Check via SSH:**
```bash
# Cek file permissions
ls -la wp-content/plugins/content-forge-ai/content-forge-ai.php
# Harus: -rw-r--r--

# Cek plugin file readable
cat wp-content/plugins/content-forge-ai/content-forge-ai.php | head -20

# Cek WordPress error log
tail -50 wp-content/debug.log
```

**Fix:**
```bash
chmod 644 wp-content/plugins/content-forge-ai/content-forge-ai.php
chmod -R 755 wp-content/plugins/content-forge-ai/
```

### Problem: Assets tidak load (404 errors)

**Check via SSH:**
```bash
# Cek build files ada
ls -la wp-content/plugins/content-forge-ai/assets/build/js/

# Cek file readable via web
curl -I https://your-domain.com/wp-content/plugins/content-forge-ai/assets/build/js/index.*.js

# Cek permissions
find wp-content/plugins/content-forge-ai/assets -type f -exec ls -la {} \;
```

**Fix:**
```bash
# Fix permissions
find wp-content/plugins/content-forge-ai/assets -type f -exec chmod 644 {} \;
find wp-content/plugins/content-forge-ai/assets -type d -exec chmod 755 {} \;

# Clear LiteSpeed cache
wp cache flush
# atau
rm -rf wp-content/cache/*
```

### Problem: API errors

**Check via SSH:**
```bash
# Cek API key di database
wp option get cfai_gemini_api_key

# Test API connection
curl -X POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent \
  -H "Content-Type: application/json" \
  -H "X-goog-api-key: YOUR_API_KEY" \
  -d '{"contents":[{"parts":[{"text":"Test"}]}]}'

# Cek PHP error log
tail -50 /var/log/php-fpm/error.log
# atau
tail -50 /usr/local/lsws/logs/error.log
```

**Fix:**
- Update API key: `wp option update cfai_gemini_api_key 'new-key'`
- Cek PHP memory limit dan max_execution_time
- Enable WordPress debug mode (temporary):
  ```php
  // wp-config.php
  define('WP_DEBUG', true);
  define('WP_DEBUG_LOG', true);
  ```

### Problem: LiteSpeed Cache Issues

**Check via SSH:**
```bash
# Cek LiteSpeed status
systemctl status lsws
# atau
/usr/local/lsws/bin/lswsctrl status

# Purge cache
rm -rf wp-content/cache/*
rm -rf wp-content/litespeed/*
```

**Fix:**
1. Exclude plugin assets dari cache (via WordPress Admin)
2. Disable JS/CSS minification temporarily untuk test
3. Clear all caches setelah deployment

### Problem: CORS atau REST API errors

**Check via SSH:**
```bash
# Test REST API endpoint
curl -X GET https://your-domain.com/wp-json/content-forge-ai/v1/ \
  -H "Content-Type: application/json"

# Cek .htaccess rules
cat .htaccess | grep -i rewrite
```

**Fix:**
- Ensure permalinks enabled: `wp rewrite flush`
- Check `.htaccess` has mod_rewrite rules
- Verify REST API working: `wp rest info`

## 🔒 Security Hardening

### 1. File Permissions

```bash
# Set secure permissions
find wp-content/plugins/content-forge-ai -type f -exec chmod 644 {} \;
find wp-content/plugins/content-forge-ai -type d -exec chmod 755 {} \;

# Owner should be web server user
chown -R www-data:www-data wp-content/plugins/content-forge-ai
# atau
chown -R apache:apache wp-content/plugins/content-forge-ai
```

### 2. Protect Sensitive Files

```bash
# Block access to .env files (jika ada)
echo "Deny from all" > wp-content/plugins/content-forge-ai/.htaccess
```

### 3. Database Security

- Use strong passwords untuk database user
- Limit database user privileges (hanya WordPress database)
- Regular backups

## 📊 Maintenance Commands (SSH)

### Update Plugin:

```bash
# 1. Backup current version
cp -r wp-content/plugins/content-forge-ai wp-content/plugins/content-forge-ai.backup

# 2. Upload new version (dari local)
scp -r wordpress-plugin/* username@server:/path/to/wp-content/plugins/content-forge-ai/

# 3. Fix permissions
find wp-content/plugins/content-forge-ai -type f -exec chmod 644 {} \;
find wp-content/plugins/content-forge-ai -type d -exec chmod 755 {} \;

# 4. Clear cache
wp cache flush
```

### Backup Plugin:

```bash
# Backup plugin folder
tar -czf content-forge-ai-backup-$(date +%Y%m%d).tar.gz wp-content/plugins/content-forge-ai/

# Backup WordPress database (termasuk plugin settings)
wp db export backup-$(date +%Y%m%d).sql
```

### Monitor Logs:

```bash
# WordPress debug log
tail -f wp-content/debug.log

# PHP error log
tail -f /var/log/php-fpm/error.log

# LiteSpeed error log
tail -f /usr/local/lsws/logs/error.log

# Access log
tail -f /usr/local/lsws/logs/access.log
```

## 🚀 Performance Optimization for LiteSpeed

### 1. PHP Settings (php.ini):

```ini
memory_limit = 256M
max_execution_time = 120
max_input_time = 120
post_max_size = 64M
upload_max_filesize = 64M
```

### 2. LiteSpeed Cache Settings:

- Enable Object Cache
- Enable Browser Cache
- Exclude: `wp-content/plugins/content-forge-ai/assets/`
- Enable Gzip compression

### 3. WordPress Settings (wp-config.php):

```php
define('WP_MEMORY_LIMIT', '256M');
define('WP_MAX_MEMORY_LIMIT', '512M');
```

## 📝 Success Checklist

- [ ] Application built successfully (`npm run build:wordpress`)
- [ ] Files uploaded to server via SSH/SCP
- [ ] File permissions set correctly (644/755)
- [ ] Plugin activated via WP-CLI or WordPress Admin
- [ ] API key configured (via WP-CLI or WordPress Admin)
- [ ] Shortcode added to page
- [ ] LiteSpeed cache configured (exclude plugin assets)
- [ ] All caches cleared
- [ ] App loads without errors
- [ ] All features tested and working
- [ ] No console errors in browser
- [ ] REST API endpoints responding
- [ ] Database configured correctly

## 🔗 Quick Reference Commands

```bash
# Activate plugin
wp plugin activate content-forge-ai

# Deactivate plugin
wp plugin deactivate content-forge-ai

# Get plugin status
wp plugin list | grep content-forge-ai

# Update API key
wp option update cfai_gemini_api_key 'your-api-key'

# Get API key
wp option get cfai_gemini_api_key

# Clear cache
wp cache flush

# Flush rewrite rules
wp rewrite flush

# Check REST API
wp rest info

# Test REST endpoint
curl -X GET https://your-domain.com/wp-json/content-forge-ai/v1/
```

## 🆘 Support & Troubleshooting

Jika masih ada masalah:

1. **Check browser console** (F12) untuk JavaScript errors
2. **Check WordPress debug log**: `wp-content/debug.log`
3. **Check PHP error log**: `/var/log/php-fpm/error.log`
4. **Check LiteSpeed logs**: `/usr/local/lsws/logs/error.log`
5. **Test REST API**: `wp rest info` atau `curl`
6. **Verify file structure** dan permissions
7. **Test dengan WordPress default theme** untuk rule out theme conflicts

## 🎉 Congratulations!

Setelah semua step selesai, Content Forge AI Anda seharusnya sudah berjalan di WordPress dengan LiteSpeed server! 

Untuk menggunakan aplikasi:
1. Visit page dengan shortcode `[content_forge_ai]`
2. Atau buat page baru dan tambahkan shortcode tersebut
3. Semua fitur akan tersedia: Ideation, Curation, Expansion, Image Generation, AI Brain, Library, dan Settings

---

**Last Updated**: 2025-01-15
**Version**: 1.0.0

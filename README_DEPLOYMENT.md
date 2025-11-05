# 🚀 Content Forge AI - Quick Deployment Guide

Panduan cepat untuk deploy Content Forge AI ke WordPress dengan LiteSpeed server via SSH.

## ⚡ Quick Deploy (Script)

Gunakan deployment script untuk upload otomatis:

```bash
chmod +x deploy.sh
./deploy.sh
```

Script akan meminta:
- Server username
- Server IP/domain
- WordPress plugins path

## 📋 Manual Deploy via SSH

### 1. Build Application

```bash
cd /path/to/content-forge-ai-v2
npm install
npm run build:wordpress
```

### 2. Upload via SCP

```bash
# Upload plugin folder
scp -r wordpress-plugin username@server-ip:/path/to/wp-content/plugins/content-forge-ai
```

### 3. Set Permissions via SSH

```bash
ssh username@server-ip
cd /path/to/wp-content/plugins/content-forge-ai
find . -type f -exec chmod 644 {} \;
find . -type d -exec chmod 755 {} \;
```

### 4. Activate Plugin

```bash
# Via WP-CLI
wp plugin activate content-forge-ai

# Or via WordPress Admin → Plugins
```

### 5. Configure API Key

```bash
# Via WP-CLI
wp option update cfai_gemini_api_key 'your-api-key'

# Or via WordPress Admin → Content Forge AI → Settings
```

### 6. Add Shortcode

Buat page baru dan tambahkan shortcode: `[content_forge_ai]`

## 🔍 Verification

```bash
# Check plugin active
wp plugin list | grep content-forge-ai

# Check files
ls -la wp-content/plugins/content-forge-ai/assets/build/js/

# Test REST API
curl -X GET https://your-domain.com/wp-json/content-forge-ai/v1/
```

## 📚 Full Documentation

Lihat `DEPLOYMENT_GUIDE.md` untuk panduan lengkap termasuk:
- Troubleshooting
- Security hardening
- Performance optimization
- Maintenance commands


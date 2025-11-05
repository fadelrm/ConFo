# 🔧 Fix: Web Server Serving Wrong Files

**Date**: November 4, 2025  
**Issue**: Website masih menampilkan default ServerAvatar page  
**Root Cause**: Web server configuration pointing ke directory yang salah atau cache

---

## 🔍 Diagnosis

### Files Status ✅
- ✅ Files di `/var/www/content-forge-ai/frontend/` - **CORRECT** (Nov 4 11:06)
- ✅ Files di `/home/jixGPXKTrdtOezX0/ContentForge/public_html/` - **UPDATED** (Nov 4 11:13)
- ✅ MD5 checksum match antara local dan server
- ✅ `index.html` reference ke `js/index.amEXwZ0u.js` - **CORRECT**

### Web Server Status ❌
- ❌ `curl http://localhost/` masih return default ServerAvatar page
- ❌ Content menunjukkan "Proudly Managed By ServerAvatar"
- ⚠️ Virtual host configuration mungkin belum benar

---

## 🔧 Solution: Fix Virtual Host Configuration

### Option 1: Via OpenLiteSpeed Admin Console (Recommended)

1. **Access Admin Console**
   - URL: `https://96.9.212.72:7080`
   - Login dengan kredensial ServerAvatar atau OpenLiteSpeed admin

2. **Check/Edit Virtual Host**
   - Go to **Virtual Hosts** → **Example** (atau virtual host yang digunakan)
   - Check **Document Root**: Harus `/home/jixGPXKTrdtOezX0/ContentForge/public_html`
   - Check **Index Files**: Harus `index.html, index.htm`
   - Click **Save**

3. **Check Listener Configuration**
   - Go to **Listeners** → Edit listener yang digunakan
   - Check **Virtual Host Mappings**
   - Verify domain `ct.saavatar.click` mapped ke virtual host yang benar
   - Click **Save**

4. **Clear Cache & Restart**
   - Go to **Actions** → **Graceful Restart**
   - Atau run: `sudo /usr/local/lsws/bin/lswsctrl restart`

### Option 2: Via SSH (Manual Config Edit)

```bash
# Connect via SSH
ssh jixGPXKTrdtOezX0@96.9.212.72

# Edit virtual host config
sudo nano /usr/local/lsws/conf/vhosts/Example/httpd_config.conf

# Find and update:
# docRoot                   /home/jixGPXKTrdtOezX0/ContentForge/public_html
# indexFiles                index.html, index.htm

# Restart web server
sudo /usr/local/lsws/bin/lswsctrl restart
```

### Option 3: Verify Domain Mapping

Domain `ct.saavatar.click` mungkin belum properly mapped ke virtual host yang benar.

1. Check DNS records untuk `ct.saavatar.click`
2. Verify domain pointing ke `96.9.212.72`
3. Check OpenLiteSpeed listener configuration untuk domain mapping

---

## 🧪 Verification Steps

Setelah fix, verify:

### 1. Check Localhost Response
```bash
ssh jixGPXKTrdtOezX0@96.9.212.72
curl -s http://localhost/ | head -10
```

**Expected**: Should show Content Forge AI HTML (not ServerAvatar default page)

### 2. Check Domain Response
```bash
curl -s https://ct.saavatar.click/ | head -10
```

**Expected**: Should show Content Forge AI HTML

### 3. Check Browser
1. Open https://ct.saavatar.click/
2. Hard refresh (Ctrl+Shift+R)
3. Open Developer Tools (F12)
4. Check **Network** tab
5. Verify JS files loaded:
   - `js/index.amEXwZ0u.js` (600 KB)
   - `js/platformPrompts.DKwbW_Tv.js` (26 KB)

---

## 📝 Current Status

✅ **Files Ready**:
- `/home/jixGPXKTrdtOezX0/ContentForge/public_html/index.html` - Updated (Nov 4 11:13)
- `/home/jixGPXKTrdtOezX0/ContentForge/public_html/js/index.amEXwZ0u.js` - Updated (600 KB)

❌ **Web Server Config**:
- Virtual host configuration needs verification
- Domain mapping needs check
- Cache may need clearing

---

## 🚀 Next Steps

1. **Access OpenLiteSpeed Admin Console** (https://96.9.212.72:7080)
2. **Verify Virtual Host Configuration**
3. **Restart Web Server**
4. **Test Website** (https://ct.saavatar.click/)
5. **Hard Refresh Browser**

---

**Status**: ⚠️ Files ready, web server config needs verification


# 🚨 URGENT: Fix OpenLiteSpeed Configuration

**Status**: Frontend masih showing default ServerAvatar page  
**Issue**: OpenLiteSpeed belum properly configured  
**Solution**: Manual configuration via OpenLiteSpeed WebConsole

---

## ⚠️ CRITICAL ISSUES FOUND

1. ❌ **Frontend showing default page** - OpenLiteSpeed not serving React app
2. ❌ **API proxy not working** - `/api/health` returns 404
3. ✅ **Backend running** - Port 5000 responding
4. ✅ **Files uploaded** - `/var/www/content-forge-ai/frontend/` exists
5. ✅ **CORS configured** - Backend accepting domain requests

---

## 🔧 IMMEDIATE FIX REQUIRED

### Step 1: Access OpenLiteSpeed Admin Console
**URL**: https://96.9.212.72:7080

### Step 2: Create/Edit Virtual Host

1. Go to **Virtual Hosts** → **Add** (or edit existing)
2. **Name**: `content-forge-ai`
3. **Document Root**: `/var/www/content-forge-ai/frontend`
4. **Save**

### Step 3: Configure Listener

1. Go to **Listeners** → Edit **Default** (or create new)
2. **IP Address**: `*` (or `0.0.0.0`)
3. **Port**: `80` (HTTP) and `443` (HTTPS)
4. **Virtual Host Mappings**:
   - Click **Add**
   - **Virtual Host**: Select `content-forge-ai`
   - **Domain**: `ct.saavatar.click` (and/or `96.9.212.72`)
   - Click **Save**

### Step 4: Configure Rewrite Rules

1. Go to **Virtual Hosts** → `content-forge-ai` → **Rewrite**
2. **Enable Rewrite**: Yes
3. **Rewrite Rules**:
```apache
RewriteEngine On
RewriteBase /
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{REQUEST_FILENAME} !-l
RewriteRule . /index.html [L]
```
4. Click **Save**

### Step 5: Configure API Proxy (CRITICAL)

#### Option A: External App + Context (Recommended)

1. **External App**:
   - Go to **Virtual Hosts** → `content-forge-ai` → **External App**
   - Click **Add**:
     - **Name**: `backend-api`
     - **Type**: `Proxy`
     - **Address**: `http://localhost:5000`
     - **Max Connections**: `100`
     - Click **Save**

2. **Context**:
   - Go to **Virtual Hosts** → `content-forge-ai` → **Context**
   - Click **Add**:
     - **URI**: `/api`
     - **Type**: `Proxy`
     - **Handler**: Select `backend-api`
     - Click **Save**

#### Option B: Rewrite Rule (Alternative)

Add to existing rewrite rules:
```apache
# Proxy API requests
RewriteCond %{REQUEST_URI} ^/api/(.*)$
RewriteRule ^api/(.*)$ http://localhost:5000/api/$1 [P,L]
```

### Step 6: Graceful Restart

1. Go to **Actions** → **Graceful Restart**
2. Wait 10-30 seconds

---

## ✅ VERIFICATION AFTER FIX

### Test 1: Frontend
```bash
curl -I https://ct.saavatar.click/
# Should return: Content-Type: text/html (not default ServerAvatar page)
```

### Test 2: Backend API
```bash
curl https://ct.saavatar.click/api/health
# Expected: {"status":"ok","message":"Backend proxy server is running"}
```

### Test 3: Browser
1. Open https://ct.saavatar.click/ in browser
2. Should see Content Forge AI interface (not ServerAvatar default page)
3. Open DevTools (F12) → Console tab
4. Should see no major errors
5. Test API: Open Network tab → Check `/api/health` request

---

## 🐛 DEBUGGING IF STILL NOT WORKING

### Check Document Root
```bash
ssh jixGPXKTrdtOezX0@96.9.212.72
ls -la /var/www/content-forge-ai/frontend/
# Should show: index.html, js/, css/ (if any)
```

### Check Backend Running
```bash
ssh jixGPXKTrdtOezX0@96.9.212.72
export PATH=~/node-v18.18.0-linux-x64/bin:$PATH
curl http://localhost:5000/api/health
# Should return: {"status":"ok",...}
```

### Check OpenLiteSpeed Logs
```bash
ssh jixGPXKTrdtOezX0@96.9.212.72
sudo tail -f /usr/local/lsws/logs/error.log
sudo tail -f /usr/local/lsws/logs/access.log
```

### Test Proxy Locally
```bash
ssh jixGPXKTrdtOezX0@96.9.212.72
curl http://localhost/api/health
# Should proxy to backend and return JSON
```

---

## 📊 CURRENT STATUS

| Component | Status | Issue |
|-----------|--------|------|
| Backend | ✅ Running | Port 5000 OK |
| Frontend Files | ✅ Uploaded | `/var/www/content-forge-ai/frontend/` |
| API Endpoints | ✅ Defined | `/api/health`, `/api/generate-image` |
| OpenLiteSpeed | ⚠️ Running | Configuration incorrect |
| Document Root | ❌ Wrong | Serving default page |
| API Proxy | ❌ Not configured | 404 on /api/* |
| Rewrite Rules | ❌ Not set | React Router won't work |

---

## 🎯 AFTER FIX - TEST CHECKLIST

Once OpenLiteSpeed is configured:

- [ ] Frontend loads: https://ct.saavatar.click/
- [ ] Shows Content Forge AI UI (not default page)
- [ ] API health check: https://ct.saavatar.click/api/health
- [ ] Ideation tab works
- [ ] Expansion tab works  
- [ ] Image Generation works
- [ ] Library tab works
- [ ] No console errors (F12)
- [ ] API calls succeed (Network tab)

---

**URGENT**: Configure OpenLiteSpeed via WebConsole NOW to complete deployment!


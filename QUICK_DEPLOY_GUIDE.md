# 🚀 Quick Deploy Guide - Content Forge AI
## Panduan Cepat untuk Pemula (Mac → OpenLiteSpeed Server)

Panduan visual dan ringkas untuk deploy aplikasi dari Mac ke server via SSH.

---

## 📍 Lokasi File di Mac

```
~/Downloads/content-forge-ai-v2/
├── package.json
├── server.js
├── dist/              (akan dibuat setelah build)
└── ...
```

---

## 🎯 Quick Steps (Ringkasan)

### Di Mac (Local):
1. ✅ Install dependencies: `npm install`
2. ✅ Build aplikasi: `npm run build`
3. ✅ Siapkan backend files
4. ✅ Upload ke server via SSH

### Di Server (Remote):
5. ✅ Setup directories
6. ✅ Install dependencies backend
7. ✅ Configure .env dengan API key
8. ✅ Start backend dengan PM2
9. ✅ Configure OpenLiteSpeed

---

## 📝 Step-by-Step (Sederhana)

### Step 1: Build di Mac

```bash
# Buka Terminal di Mac
cd ~/Downloads/content-forge-ai-v2

# Install dependencies (pertama kali)
npm install

# Build aplikasi
npm run build

# Cek hasil build
ls dist/
# Harus ada: index.html dan js/
```

### Step 2: Prepare Backend Files

```bash
# Masih di folder project
mkdir -p backend

# Copy files
cp server.js backend/
cp package.json backend/
```

### Step 3: Upload ke Server

```bash
# Ganti: username@server-ip dengan info server Anda
# Contoh: root@192.168.1.100

# Upload frontend
rsync -avz --progress dist/ username@server-ip:/var/www/content-forge-ai/frontend/

# Upload backend
rsync -avz --progress backend/ username@server-ip:/var/www/content-forge-ai/backend/

# Upload config
scp .htaccess username@server-ip:/var/www/content-forge-ai/
```

### Step 4: Setup di Server

```bash
# SSH ke server
ssh username@server-ip

# Create directories
sudo mkdir -p /var/www/content-forge-ai/{frontend,backend,logs}
sudo chown -R $USER:$USER /var/www/content-forge-ai

# Install backend dependencies
cd /var/www/content-forge-ai/backend
npm install --production

# Edit .env dengan API key Anda
nano .env
# Paste API key Anda, save: Ctrl+X, Y, Enter

# Set permissions
chmod 600 .env
```

### Step 5: Start Backend

```bash
# Install PM2 (pertama kali)
sudo npm install -g pm2

# Start backend
cd /var/www/content-forge-ai
pm2 start ecosystem.config.js

# Save PM2 config
pm2 save
pm2 startup  # Follow instructions

# Test backend
curl http://localhost:5000/api/health
```

### Step 6: Configure OpenLiteSpeed

1. **Access Admin Panel:**
   - Buka: `https://your-server-ip:7080`
   - Login

2. **Create Virtual Host:**
   - Go: Virtual Hosts → Add
   - Name: `content-forge-ai`
   - Document Root: `/var/www/content-forge-ai/frontend`
   - Save

3. **Configure Rewrite:**
   - Go: Virtual Hosts → content-forge-ai → Rewrite
   - Enable: Yes
   - Rules:
   ```apache
   RewriteEngine On
   RewriteBase /
   RewriteRule ^index\.html$ - [L]
   RewriteCond %{REQUEST_FILENAME} !-f
   RewriteCond %{REQUEST_FILENAME} !-d
   RewriteCond %{REQUEST_FILENAME} !-l
   RewriteRule . /index.html [L]
   ```

4. **Configure Proxy (Backend API):**
   - Go: Virtual Hosts → content-forge-ai → External App
   - Add:
     - Name: `content-forge-ai-api`
     - Type: `Proxy`
     - Address: `http://localhost:5000`
   - Save

   - Go: Context → Add
     - URI: `/api`
     - Type: `Proxy`
     - Handler: `content-forge-ai-api`
   - Save

5. **Graceful Restart:**
   - Actions → Graceful Restart

### Step 7: Test

```bash
# Test backend
curl http://localhost:5000/api/health

# Test frontend
# Buka browser: http://your-server-ip
```

---

## ⚠️ Troubleshooting Cepat

| Problem | Solution |
|---------|----------|
| `npm: command not found` | Install Node.js di Mac: https://nodejs.org/ |
| `ssh: connect to host` | Cek IP server, username, dan password benar |
| `Permission denied` | Gunakan `sudo` atau fix ownership: `sudo chown -R $USER:$USER /var/www/content-forge-ai` |
| Backend tidak start | Cek `.env` file ada dan API key benar |
| Frontend 404 | Cek rewrite rules di OpenLiteSpeed enabled |
| Image generation fail | Cek backend running: `pm2 status` dan API key valid |

---

## 📞 Butuh Bantuan?

1. **Cek logs backend:**
   ```bash
   pm2 logs content-forge-ai-api
   ```

2. **Cek logs OpenLiteSpeed:**
   ```bash
   tail -f /usr/local/lsws/logs/error.log
   ```

3. **Cek browser console:**
   - Buka browser → F12 → Console
   - Lihat error messages

4. **Baca panduan lengkap:**
   - `DEPLOYMENT_STANDALONE.md` untuk detail lengkap

---

## ✅ Checklist Singkat

- [ ] Build berhasil (`npm run build`)
- [ ] Files uploaded ke server
- [ ] Backend dependencies installed (`npm install --production`)
- [ ] `.env` file configured dengan API key
- [ ] Backend running (`pm2 status`)
- [ ] OpenLiteSpeed virtual host configured
- [ ] Rewrite rules enabled
- [ ] Proxy configured untuk `/api`
- [ ] Frontend accessible via browser
- [ ] All features working

---

**Last Updated**: 2025-01-15  
**Version**: 1.0.0  
**For**: Mac Users deploying to OpenLiteSpeed


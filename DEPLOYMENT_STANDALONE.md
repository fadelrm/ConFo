# Content Forge AI - Standalone Deployment Guide (OpenLiteSpeed)
## 🎓 Panduan Lengkap untuk Pemula - Install via SSH dari Mac

Panduan step-by-step untuk deploy Content Forge AI sebagai standalone application di OpenLiteSpeed server menggunakan Mac sebagai local machine.

---

## 📋 Prerequisites (Persiapan)

### Di Mac (Local Machine):
- ✅ Mac dengan Terminal atau iTerm2
- ✅ Node.js 16+ terinstall (cek: `node --version`)
- ✅ npm terinstall (cek: `npm --version`)
- ✅ SSH client tersedia (default ada di Mac)
- ✅ Akses internet stabil

### Di Server (Remote):
- ✅ OpenLiteSpeed server sudah terinstall dan running
- ✅ Node.js 16+ terinstall di server (cek via SSH)
- ✅ SSH access ke server (username, password, atau SSH key)
- ✅ Domain/subdomain sudah pointing ke server IP (opsional, bisa pakai IP untuk testing)
- ✅ Google Gemini API key ([Dapatkan di sini](https://aistudio.google.com/apikey))

---

## 🔍 Step 0: Persiapan Awal (Di Mac)

### 0.1. Verify Node.js Installed

Buka Terminal di Mac dan jalankan:

```bash
node --version
# Should show: v16.x.x or higher

npm --version
# Should show: 8.x.x or higher
```

**Jika belum terinstall:**
- Download dari: https://nodejs.org/
- Install Node.js (npm akan otomatis terinstall)
- Restart Terminal setelah install

### 0.2. Navigate ke Project Folder

```bash
# Buka Terminal
cd ~/Downloads/content-forge-ai-v2

# Verify folder exists
ls -la
# Should show: package.json, server.js, src/, components/, etc.
```

### 0.3. Install Dependencies (Jika Belum)

```bash
# Install all dependencies
npm install

# Wait until finished (may take 1-2 minutes)
# You should see: "added X packages"
```

---

## 🏗️ Step 1: Build Application (Di Mac - Local)

### 1.1. Build untuk Production

```bash
# Pastikan Anda ada di folder project
cd ~/Downloads/content-forge-ai-v2

# Build aplikasi
npm run build

# Wait for build to complete
# Should see: "built in X.XXs"
```

### 1.2. Verify Build Success

```bash
# Check if dist/ folder created
ls -la dist/

# Should show:
# - index.html
# - js/ folder
# - assets/ folder (if any)

# Check JS files
ls -la dist/js/
# Should show: index.*.js and platformPrompts.*.js
```

**✅ Jika berhasil**, Anda akan melihat:
```
dist/
├── index.html
├── js/
│   ├── index.XXXXX.js
│   └── platformPrompts.XXXXX.js
└── assets/ (if any)
```

**❌ Jika gagal**, cek:
- Apakah `npm install` sudah selesai?
- Apakah ada error di Terminal?
- Cek `package.json` ada dan benar?

---

## 📦 Step 2: Prepare Backend Files (Di Mac - Local)

### 2.1. Create Backend Directory

```bash
# Masih di folder project
cd ~/Downloads/content-forge-ai-v2

# Buat folder backend
mkdir -p backend

# Copy backend files
cp server.js backend/
cp package.json backend/
```

### 2.2. Create Minimal Backend package.json

```bash
# Edit atau create backend/package.json
cat > backend/package.json << 'EOF'
{
  "name": "content-forge-ai-api",
  "version": "1.0.0",
  "type": "module",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "node server.js"
  },
  "dependencies": {
    "express": "^5.1.0",
    "cors": "^2.8.5",
    "dotenv": "^17.2.3"
  }
}
EOF
```

### 2.3. Create .env.example for Backend

```bash
# Create .env.example template
cat > backend/.env.example << 'EOF'
# Gemini API Key (Get from: https://aistudio.google.com/apikey)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_API_KEY_IMAGE=your_gemini_api_key_here

# Backend Configuration
BACKEND_PORT=5000
NODE_ENV=production

# CORS Configuration (Optional)
FRONTEND_URL=https://your-domain.com
ALLOWED_ORIGINS=https://your-domain.com
EOF

# Copy to .env (you'll edit this on server)
cp backend/.env.example backend/.env
```

**⚠️ Catatan**: Anda akan edit `.env` file di server nanti dengan API key yang sebenarnya.

---

## 🔐 Step 3: Setup SSH Connection (Di Mac)

### 3.1. Test SSH Connection ke Server

```bash
# Test koneksi SSH (ganti dengan info server Anda)
ssh username@server-ip

# Contoh:
# ssh root@192.168.1.100
# atau
# ssh ubuntu@your-domain.com
```

**Jika berhasil**, Anda akan masuk ke server dan melihat prompt seperti:
```
username@server-name:~$
```

**❌ Jika gagal:**
- Cek IP/domain server benar
- Cek username benar
- Cek firewall server mengizinkan SSH (port 22)
- Jika pakai SSH key, pastikan sudah di-setup

### 3.2. Setup SSH Key (Opsional, Tapi Recommended)

Jika belum punya SSH key:

```bash
# Generate SSH key (di Mac)
ssh-keygen -t rsa -b 4096 -C "your-email@example.com"

# Press Enter untuk accept default location (~/.ssh/id_rsa)
# Enter passphrase (opsional, tekan Enter untuk skip)

# Copy public key ke server
ssh-copy-id username@server-ip

# Test connection (should login without password)
ssh username@server-ip
```

### 3.3. Save SSH Config (Opsional, untuk Kemudahan)

```bash
# Edit SSH config
nano ~/.ssh/config
```

Tambahkan:

```
Host content-forge-server
    HostName your-server-ip-or-domain
    User your-username
    Port 22
    IdentityFile ~/.ssh/id_rsa
```

Sekarang Anda bisa connect dengan:
```bash
ssh content-forge-server
```

---

## 📤 Step 4: Upload Files ke Server (Dari Mac ke Server)

### 4.1. Create Directory Structure di Server

**SSH ke server terlebih dahulu:**

```bash
# SSH ke server
ssh username@server-ip

# Setelah masuk ke server, create directories
sudo mkdir -p /var/www/content-forge-ai/{frontend,backend,logs}

# Set ownership (ganti username dengan user server Anda)
sudo chown -R $USER:$USER /var/www/content-forge-ai

# Verify
ls -la /var/www/content-forge-ai/
# Should show: frontend/, backend/, logs/

# Exit dari server (untuk kembali ke Mac)
exit
```

### 4.2. Upload Frontend Files (dist/)

**Kembali di Terminal Mac:**

```bash
# Pastikan Anda di folder project
cd ~/Downloads/content-forge-ai-v2

# Upload frontend files menggunakan rsync (recommended)
rsync -avz --progress dist/ username@server-ip:/var/www/content-forge-ai/frontend/

# Atau menggunakan SCP (alternative)
# scp -r dist/* username@server-ip:/var/www/content-forge-ai/frontend/
```

**Proses akan menampilkan progress:**
```
sending incremental file list
dist/index.html
        3,500 bytes 100%    0.00kB/s    0:00:00
dist/js/index.XXXXX.js
      590,000 bytes 100%   ...
...
```

### 4.3. Upload Backend Files

```bash
# Upload backend files
rsync -avz --progress backend/ username@server-ip:/var/www/content-forge-ai/backend/

# Upload config files
scp .htaccess username@server-ip:/var/www/content-forge-ai/
scp ecosystem.config.js username@server-ip:/var/www/content-forge-ai/
```

### 4.4. Verify Files Uploaded

**SSH ke server dan cek:**

```bash
# SSH ke server
ssh username@server-ip

# Check frontend files
ls -la /var/www/content-forge-ai/frontend/
# Should show: index.html, js/, assets/

# Check backend files
ls -la /var/www/content-forge-ai/backend/
# Should show: server.js, package.json, .env
```

---

## ⚙️ Step 5: Setup di Server (Via SSH)

### 5.1. Set File Permissions

**Masih di server (via SSH):**

```bash
# Set permissions untuk frontend
cd /var/www/content-forge-ai
find frontend -type f -exec chmod 644 {} \;
find frontend -type d -exec chmod 755 {} \;

# Set permissions untuk backend
find backend -type f -exec chmod 644 {} \;
find backend -type d -exec chmod 755 {} \;

# Verify
ls -la frontend/
# Files should show: -rw-r--r-- (644)
# Directories should show: drwxr-xr-x (755)
```

### 5.2. Install Node.js Dependencies (Backend)

```bash
# Navigate ke backend folder
cd /var/www/content-forge-ai/backend

# Install dependencies (production only)
npm install --production

# Wait until finished
# Should see: "added X packages"
```

**❌ Jika error "npm: command not found":**
- Install Node.js di server terlebih dahulu
- Atau gunakan Node Version Manager (nvm)

### 5.3. Configure .env File dengan API Key

```bash
# Edit .env file
nano /var/www/content-forge-ai/backend/.env
```

**Edit file ini dengan API key Anda:**

```env
# Gemini API Key (Ganti dengan API key Anda!)
GEMINI_API_KEY=AIzaSy...your_actual_api_key_here
GEMINI_API_KEY_IMAGE=AIzaSy...your_actual_api_key_here

# Backend Configuration
BACKEND_PORT=5000
NODE_ENV=production

# CORS Configuration (optional, bisa dikosongkan dulu)
FRONTEND_URL=
ALLOWED_ORIGINS=
```

**Save file:**
- Press `Ctrl + X`
- Press `Y` untuk save
- Press `Enter` untuk confirm

**Set secure permissions untuk .env:**
```bash
chmod 600 /var/www/content-forge-ai/backend/.env
```

### 5.4. Test Backend Server (Manual)

```bash
# Test run backend server
cd /var/www/content-forge-ai/backend
node server.js
```

**Jika berhasil**, Anda akan melihat:
```
✅ ============================================
🚀 Backend proxy server running at http://0.0.0.0:5000
📝 API Key Status: ✅ Found
🌐 Environment: production
✅ ============================================
```

**Stop server** dengan `Ctrl + C`

**❌ Jika error:**
- Cek API key benar di `.env`
- Cek Node.js dependencies terinstall
- Cek port 5000 tidak digunakan aplikasi lain

---

## 🔧 Step 6: Setup Backend sebagai Service (PM2 Recommended)

### 6.1. Install PM2

```bash
# Install PM2 globally
sudo npm install -g pm2

# Verify installation
pm2 --version
# Should show version number
```

### 6.2. Start Backend dengan PM2

```bash
# Navigate ke project root
cd /var/www/content-forge-ai

# Start backend dengan PM2
pm2 start ecosystem.config.js

# Check status
pm2 status
# Should show: content-forge-ai-api | online
```

### 6.3. Configure PM2 Auto-Start on Boot

```bash
# Generate startup script
pm2 startup

# Follow instructions yang muncul (akan berbeda per OS)
# Example output:
# [PM2] Init System found: systemd
# [PM2] To setup the Startup Script, copy/paste the following command:
# sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u username --hp /home/username

# Copy dan jalankan command yang diberikan
# Example:
# sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u username --hp /home/username

# Save PM2 process list
pm2 save
```

### 6.4. Verify Backend Running

```bash
# Check PM2 status
pm2 status

# Check logs
pm2 logs content-forge-ai-api

# Test API endpoint
curl http://localhost:5000/api/health
# Should return: {"status":"ok","message":"Backend proxy server is running"}
```

**✅ Jika berhasil**, backend API sudah running dan siap digunakan.

---

## 🌐 Step 7: Configure OpenLiteSpeed Virtual Host

### 7.1. Access OpenLiteSpeed Admin Panel

1. **Buka browser di Mac**
2. **Akses**: `https://your-server-ip:7080`
   - Ganti `your-server-ip` dengan IP server Anda
   - Port `7080` adalah default OpenLiteSpeed admin port
3. **Login** dengan username dan password OpenLiteSpeed admin

**⚠️ Jika tidak bisa akses:**
- Cek firewall mengizinkan port 7080
- Cek OpenLiteSpeed admin service running
- Cek username/password benar

### 7.2. Create Virtual Host

1. **Go to**: **Virtual Hosts** → Click **Add**
2. **Configure**:
   - **Name**: `content-forge-ai`
   - **Document Root**: `/var/www/content-forge-ai/frontend`
   - Click **Save**

### 7.3. Configure Listener

1. **Go to**: **Listeners** → Click **Add** (atau edit existing)
2. **Configure**:
   - **Name**: `Default` (atau custom name)
   - **IP Address**: `*` (listen on all IPs)
   - **Port**: `80` (HTTP) atau `443` (HTTPS)
   - **Virtual Host Mappings**: 
     - Click **Add**
     - Select: `content-forge-ai`
     - Domain: Your domain atau leave empty for IP access
   - Click **Save**

### 7.4. Configure Rewrite Rules

1. **Go to**: **Virtual Hosts** → Click **`content-forge-ai`** → **Rewrite**
2. **Enable Rewrite**: Select **Yes**
3. **Add Rewrite Rules**:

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

**Kenapa ini penting?**
- React Router membutuhkan ini agar routing client-side bekerja
- Tanpa ini, refresh page akan error 404

### 7.5. Configure Backend API Proxy

**Method 1: External App + Context (Recommended)**

1. **Go to**: **Virtual Hosts** → **`content-forge-ai`** → **External App**
2. **Click Add**:
   - **Name**: `content-forge-ai-api`
   - **Type**: `Proxy`
   - **Address**: `http://localhost:5000`
   - **Max Connections**: `100`
   - Click **Save**

3. **Go to**: **Virtual Hosts** → **`content-forge-ai`** → **Context**
4. **Click Add**:
   - **URI**: `/api`
   - **Type**: `Proxy`
   - **Handler**: Select `content-forge-ai-api`
   - Click **Save**

**Method 2: Rewrite Rule (Alternative)**

1. **Go to**: **Virtual Hosts** → **`content-forge-ai`** → **Rewrite**
2. **Add to existing rewrite rules**:

```apache
RewriteEngine On
RewriteBase /

# Proxy API requests to backend
RewriteCond %{REQUEST_URI} ^/api/(.*)$
RewriteRule ^api/(.*)$ http://localhost:5000/api/$1 [P,L]

# React Router
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{REQUEST_FILENAME} !-l
RewriteRule . /index.html [L]
```

### 7.6. Graceful Restart

1. **Go to**: **Actions** → **Graceful Restart**
2. **Wait** until restart complete (usually 10-30 seconds)

**⚠️ Penting**: Always use Graceful Restart, bukan Force Restart (untuk avoid downtime).

---

## ✅ Step 8: Test Deployment

### 8.1. Test Backend API (dari Server)

**SSH ke server:**

```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Expected response:
# {"status":"ok","message":"Backend proxy server is running"}
```

### 8.2. Test Frontend Access

**Dari browser di Mac:**

1. **Buka**: `http://your-server-ip` atau `https://your-domain.com`
2. **Check**:
   - Page loads tanpa error
   - Open Browser Console (F12 atau Cmd+Option+I)
   - Check for errors (should be none atau minimal warnings)

### 8.3. Test Features

**Test setiap fitur:**

1. **Ideation Tab**:
   - Generate ideas
   - Should work without errors

2. **Expansion Tab**:
   - Expand an idea
   - Should generate content

3. **Image Generation Tab**:
   - Generate image
   - Should work (requires valid API key)

4. **Library Tab**:
   - View saved content
   - Should load without errors

### 8.4. Test API via Domain (if proxy configured)

```bash
# Test dari Mac Terminal
curl http://your-domain.com/api/health
# atau
curl https://your-domain.com/api/health

# Should return same as localhost test
```

**✅ Jika semua test berhasil**, deployment sukses! 🎉

---

## 🔒 Step 9: Security Configuration (Important!)

### 9.1. File Permissions

```bash
# SSH ke server
ssh username@server-ip

# Set secure permissions
chmod 600 /var/www/content-forge-ai/backend/.env
chmod 644 /var/www/content-forge-ai/frontend/index.html
chmod -R 755 /var/www/content-forge-ai/frontend/
```

### 9.2. Firewall Configuration

```bash
# Allow HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow OpenLiteSpeed Admin (restrict to your IP only!)
sudo ufw allow from YOUR_MAC_IP to any port 7080

# Block direct access to backend port (only allow via proxy)
# Port 5000 should NOT be accessible from outside
# (This is usually default, but verify)

# Enable firewall
sudo ufw enable
```

### 9.3. SSL/HTTPS Setup (Recommended)

**Generate SSL Certificate (Let's Encrypt):**

```bash
# Install certbot
sudo apt install certbot

# Generate certificate
sudo certbot certonly --standalone -d your-domain.com

# Follow prompts
```

**Configure in OpenLiteSpeed Admin:**
1. **Go to**: **SSL** → **Add**
2. **Upload certificate files**:
   - Certificate: `/etc/letsencrypt/live/your-domain.com/fullchain.pem`
   - Private Key: `/etc/letsencrypt/live/your-domain.com/privkey.pem`
3. **Assign to Listener** port `443`
4. **Enable HTTPS redirect** (redirect HTTP to HTTPS)
5. **Graceful Restart**

---

## 📊 Step 10: Monitoring & Maintenance

### 10.1. Check Backend Logs

```bash
# SSH ke server
ssh username@server-ip

# View PM2 logs
pm2 logs content-forge-ai-api

# View specific log file
tail -f /var/www/content-forge-ai/logs/api-out.log
```

### 10.2. Check OpenLiteSpeed Logs

```bash
# Access log
tail -f /usr/local/lsws/logs/access.log

# Error log
tail -f /usr/local/lsws/logs/error.log
```

### 10.3. Monitor PM2 Process

```bash
# Check status
pm2 status

# View detailed info
pm2 show content-forge-ai-api

# Restart if needed
pm2 restart content-forge-ai-api

# Stop
pm2 stop content-forge-ai-api
```

---

## 🔧 Troubleshooting untuk Pemula

### Problem: "npm: command not found" di server

**Solution:**
```bash
# Install Node.js di server
# Ubuntu/Debian:
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify
node --version
npm --version
```

### Problem: Cannot connect to server via SSH

**Solution:**
1. Cek IP/domain benar
2. Cek username benar
3. Cek port 22 terbuka di firewall
4. Test: `ping your-server-ip`
5. Cek SSH service running: `systemctl status ssh`

### Problem: Files tidak terupload

**Solution:**
1. Cek koneksi SSH berhasil
2. Cek directory permissions di server
3. Cek disk space: `df -h`
4. Coba upload satu file dulu untuk test: `scp package.json username@server:/tmp/`

### Problem: Backend tidak start

**Solution:**
```bash
# Check logs
pm2 logs content-forge-ai-api

# Check if port already in use
sudo netstat -tlnp | grep 5000

# Check .env file
cat /var/www/content-forge-ai/backend/.env

# Test manual run
cd /var/www/content-forge-ai/backend
node server.js
```

### Problem: Frontend 404 atau blank page

**Solution:**
1. Cek file permissions: `ls -la /var/www/content-forge-ai/frontend/`
2. Cek document root di OpenLiteSpeed benar
3. Cek rewrite rules enabled
4. Cek `.htaccess` file exists: `ls -la /var/www/content-forge-ai/.htaccess`
5. Check browser console (F12) untuk error messages

### Problem: Image generation fails

**Solution:**
1. Cek API key di `.env`: `cat /var/www/content-forge-ai/backend/.env | grep GEMINI`
2. Cek backend running: `pm2 status`
3. Cek backend logs: `pm2 logs content-forge-ai-api`
4. Test API directly: `curl http://localhost:5000/api/health`
5. Cek proxy configuration di OpenLiteSpeed

---

## ✅ Success Checklist

Gunakan checklist ini untuk verify deployment:

- [ ] **Local**: Node.js terinstall dan working
- [ ] **Local**: `npm install` berhasil
- [ ] **Local**: `npm run build` berhasil, dist/ folder created
- [ ] **Local**: Backend files prepared (server.js, package.json, .env.example)
- [ ] **SSH**: Dapat connect ke server via SSH
- [ ] **Server**: Directory structure created (/var/www/content-forge-ai)
- [ ] **Server**: Files uploaded (frontend dan backend)
- [ ] **Server**: File permissions set (644/755)
- [ ] **Server**: Backend dependencies installed (`npm install --production`)
- [ ] **Server**: `.env` file configured dengan API key
- [ ] **Server**: Backend test run berhasil
- [ ] **Server**: PM2 installed dan backend running
- [ ] **Server**: PM2 auto-start configured
- [ ] **OpenLiteSpeed**: Virtual host created
- [ ] **OpenLiteSpeed**: Document root configured
- [ ] **OpenLiteSpeed**: Rewrite rules enabled
- [ ] **OpenLiteSpeed**: Backend proxy configured
- [ ] **OpenLiteSpeed**: Graceful restart completed
- [ ] **Test**: Backend API accessible (`/api/health` returns OK)
- [ ] **Test**: Frontend loads di browser
- [ ] **Test**: No JavaScript errors di browser console
- [ ] **Test**: All features working (Ideation, Expansion, Image Generation)
- [ ] **Security**: File permissions correct
- [ ] **Security**: Firewall configured
- [ ] **Security**: SSL/HTTPS configured (optional but recommended)

---

## 🎉 Congratulations!

Jika semua checklist ✅, aplikasi Content Forge AI Anda sudah berjalan sebagai standalone application di OpenLiteSpeed server!

**Access your app:**
- Frontend: `http://your-server-ip` atau `https://your-domain.com`
- Backend API: `http://your-server-ip/api` atau `https://your-domain.com/api`

---

## 📚 Additional Resources

- **OpenLiteSpeed Documentation**: https://openlitespeed.org/kb/
- **PM2 Documentation**: https://pm2.keymetrics.io/
- **Node.js Documentation**: https://nodejs.org/docs/
- **SSH Guide**: https://www.ssh.com/academy/ssh

---

## 🔄 Update Application (Next Time)

Ketika ada update, follow steps:

```bash
# 1. Di Mac: Build new version
cd ~/Downloads/content-forge-ai-v2
npm run build

# 2. Upload new frontend
rsync -avz --progress dist/ username@server-ip:/var/www/content-forge-ai/frontend/

# 3. Di Server: Restart backend (if needed)
ssh username@server-ip
pm2 restart content-forge-ai-api

# 4. Clear cache (if needed)
# Via OpenLiteSpeed admin panel
```

---

**Last Updated**: 2025-01-15  
**Version**: 1.0.0  
**For Beginners**: ✅ Yes

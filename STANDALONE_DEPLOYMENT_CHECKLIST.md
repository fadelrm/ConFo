# ✅ Standalone Deployment Checklist - OpenLiteSpeed

Checklist lengkap untuk deploy Content Forge AI sebagai standalone application di OpenLiteSpeed server.

## 📦 Pre-Deployment (Local Machine)

- [ ] Node.js 16+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] Application built (`npm run build`)
- [ ] Build verified (`ls -la dist/`)
- [ ] Backend files prepared (`server.js`, `.env`)

## 🚀 Deployment Steps

### Step 1: Build Application

- [ ] Build command executed: `npm run build`
- [ ] Build successful (no errors)
- [ ] Files exist in `dist/` folder:
  - [ ] `index.html`
  - [ ] `js/index.*.js`
  - [ ] `js/platformPrompts.*.js`

### Step 2: Prepare Backend

- [ ] `backend/` directory created
- [ ] `server.js` copied to `backend/`
- [ ] `package.json` created/updated in `backend/`
- [ ] `.env` file created in `backend/`
- [ ] API key configured in `.env`

### Step 3: Upload to Server

- [ ] Frontend files uploaded to `/var/www/content-forge-ai/frontend/`
- [ ] Backend files uploaded to `/var/www/content-forge-ai/backend/`
- [ ] Config files uploaded (`.htaccess`, `ecosystem.config.js`)
- [ ] File permissions set (644/755)

### Step 4: Server Configuration (SSH)

- [ ] Directory structure created
- [ ] File permissions set correctly
- [ ] Node.js dependencies installed in backend (`npm install --production`)
- [ ] `.env` file configured with API keys
- [ ] Backend service started (PM2 or Systemd)

### Step 5: OpenLiteSpeed Configuration

- [ ] Virtual host created (`content-forge-ai`)
- [ ] Document root set: `/var/www/content-forge-ai/frontend`
- [ ] Index files configured: `index.html`
- [ ] Rewrite rules enabled
- [ ] React Router rewrite rules added
- [ ] Backend API proxy configured (External App + Context)
- [ ] SSL certificate configured (optional but recommended)
- [ ] Graceful restart executed

### Step 6: Backend Service Setup

**If using PM2:**
- [ ] PM2 installed globally
- [ ] PM2 process started: `pm2 start ecosystem.config.js`
- [ ] PM2 startup configured: `pm2 startup`
- [ ] PM2 process running: `pm2 status`

**If using Systemd:**
- [ ] Service file created: `/etc/systemd/system/content-forge-ai-api.service`
- [ ] Service file configured with correct paths
- [ ] Service enabled: `systemctl enable content-forge-ai-api`
- [ ] Service started: `systemctl start content-forge-ai-api`
- [ ] Service status checked: `systemctl status content-forge-ai-api`

## ✅ Verification

### Backend API

- [ ] Health check works: `curl http://localhost:5000/api/health`
- [ ] Returns: `{"status":"ok","message":"Backend proxy server is running"}`
- [ ] API accessible via domain: `curl https://your-domain.com/api/health`
- [ ] Backend logs accessible

### Frontend

- [ ] Frontend loads: Visit `https://your-domain.com`
- [ ] No JavaScript errors in browser console (F12)
- [ ] All tabs visible:
  - [ ] Ideation
  - [ ] Curation
  - [ ] Expansion
  - [ ] Image
  - [ ] Library
  - [ ] Settings
  - [ ] AI Brain

### Features Test

- [ ] **Ideation**: Generate ideas works
- [ ] **Curation**: Select and rate ideas works
- [ ] **Expansion**: Expand content works
- [ ] **Image Generation**: Generate image works
- [ ] **Library**: Save and view content works
- [ ] **Export**: CSV/TXT export works
- [ ] **Settings**: Configure API keys works

## 🔒 Security Checklist

- [ ] File permissions correct (644/755)
- [ ] `.env` file not publicly accessible (chmod 600)
- [ ] SSL/HTTPS configured
- [ ] Firewall rules configured
- [ ] Backend port (5000) not exposed externally
- [ ] CORS configured for production domain
- [ ] Security headers enabled
- [ ] Directory browsing disabled

## 📊 Monitoring Checklist

- [ ] Backend logs accessible (PM2 or Systemd)
- [ ] OpenLiteSpeed logs accessible
- [ ] Error monitoring configured
- [ ] Performance monitoring (optional)

## 🔄 Maintenance Checklist

- [ ] Backup strategy defined
- [ ] Update procedure documented
- [ ] Rollback procedure documented
- [ ] Monitoring alerts configured (optional)

## 🎯 Success Indicators

✅ **All green = Deployment successful!**

- [ ] Frontend accessible via domain
- [ ] Backend API responding
- [ ] All features working
- [ ] No console errors
- [ ] Image generation working
- [ ] Export functionality working
- [ ] SSL/HTTPS working (if configured)

---

**Last Updated**: 2025-01-15  
**Version**: 1.0.0


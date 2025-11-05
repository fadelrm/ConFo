# 🔄 Hard Restart Instructions - Content Forge AI

**Date**: November 4, 2025  
**Issue**: Website masih menampilkan versi lama setelah deployment

---

## ✅ Status Files di Server

Files sudah terupload dengan benar:
- ✅ `index.html` - Updated (Nov 4 11:09)
- ✅ `js/index.amEXwZ0u.js` - New build (600 KB)
- ✅ `js/platformPrompts.DKwbW_Tv.js` - Updated (26 KB)

---

## 🔄 Hard Restart Steps

### Option 1: Restart via ServerAvatar Dashboard (Recommended)

1. **Login ke ServerAvatar Dashboard**
   - URL: https://serveravatar.com/ (atau dashboard ServerAvatar Anda)
   - Login dengan kredensial Anda

2. **Restart OpenLiteSpeed Web Server**
   - Buka **Server Management** atau **Services**
   - Cari **OpenLiteSpeed** atau **LSWS**
   - Klik **Restart** atau **Reload**

3. **Clear Server Cache** (jika ada)
   - Buka **Cache Management**
   - Clear semua cache
   - Restart web server

### Option 2: Restart via SSH Terminal (Manual)

Jika Anda memiliki akses SSH dengan terminal interaktif:

```bash
# Connect via SSH
ssh jixGPXKTrdtOezX0@96.9.212.72

# Restart OpenLiteSpeed
sudo /usr/local/lsws/bin/lswsctrl restart

# Atau reload (lebih cepat)
sudo /usr/local/lsws/bin/lswsctrl reload

# Verify web server status
sudo /usr/local/lsws/bin/lswsctrl status
```

### Option 3: Clear Browser Cache (User Side)

**PENTING**: User juga perlu clear browser cache:

1. **Chrome/Edge**:
   - Tekan `Ctrl+Shift+Delete` (Windows) atau `Cmd+Shift+Delete` (Mac)
   - Pilih "Cached images and files"
   - Time range: "All time"
   - Klik "Clear data"

2. **Hard Refresh**:
   - Windows/Linux: `Ctrl+Shift+R` atau `Ctrl+F5`
   - Mac: `Cmd+Shift+R`

3. **Incognito/Private Mode**:
   - Buka https://ct.saavatar.click/ di Incognito/Private window
   - Ini akan bypass cache

---

## 🔍 Verification Steps

Setelah restart, verifikasi:

### 1. Check File Timestamps
```bash
ssh jixGPXKTrdtOezX0@96.9.212.72
ls -lah /var/www/content-forge-ai/frontend/
ls -lah /var/www/content-forge-ai/frontend/js/
```

**Expected**: Files harus bertimestamp **Nov 4 11:06** atau lebih baru

### 2. Check Web Server Status
```bash
sudo /usr/local/lsws/bin/lswsctrl status
```

**Expected**: Web server harus **RUNNING**

### 3. Test Website
1. Buka https://ct.saavatar.click/
2. Tekan `Ctrl+Shift+R` (hard refresh)
3. Buka Developer Tools (F12)
4. Check **Network** tab
5. Verify bahwa JS files yang di-load adalah:
   - `js/index.amEXwZ0u.js` (bukan `index.fTVWFdCl.js`)
   - `js/platformPrompts.DKwbW_Tv.js` (bukan `platformPrompts.n0f3abw2.js`)

### 4. Test New Features
1. Generate ideas
2. Pilih platform: **"X & Threads (Short/quote Post)"**
3. Expand content
4. **Expected**: Muncul 3 opsi variasi konten
5. **Expected**: Output tidak mengandung metadata

---

## 🐛 Troubleshooting

### Issue: Masih menampilkan versi lama
**Solutions**:
1. ✅ Clear browser cache (hard refresh)
2. ✅ Restart web server (OpenLiteSpeed)
3. ✅ Clear server-side cache (jika ada)
4. ✅ Test di Incognito mode

### Issue: JS files tidak terupdate
**Solutions**:
1. Verify file timestamps di server
2. Check bahwa `index.html` reference ke file JS yang benar
3. Hard refresh browser
4. Clear browser cache completely

### Issue: Web server tidak bisa di-restart
**Solutions**:
1. Login via ServerAvatar dashboard
2. Gunakan terminal interaktif (bukan script)
3. Contact ServerAvatar support untuk restart

---

## 📝 Quick Checklist

- [ ] Files terupload dengan benar (verified ✅)
- [ ] File timestamps updated (Nov 4 11:09 ✅)
- [ ] Restart web server (via ServerAvatar atau SSH)
- [ ] Clear browser cache (hard refresh)
- [ ] Test di Incognito mode
- [ ] Verify JS files yang di-load adalah yang baru
- [ ] Test fitur 3 variasi
- [ ] Test output tanpa metadata

---

## 🚀 Next Steps

1. **Restart Web Server** via ServerAvatar Dashboard
2. **Clear Browser Cache** (hard refresh)
3. **Test Features** di https://ct.saavatar.click/
4. **Verify** bahwa fitur baru bekerja

---

**Status**: ✅ Files ready, waiting for web server restart


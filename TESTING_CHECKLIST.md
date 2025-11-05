# 🧪 Content Forge AI - Testing & Debugging Checklist

**Status**: Backend ✅ RUNNING | Frontend ⏳ PENDING (waiting OpenLiteSpeed config)

---

## ✅ BACKEND TESTING (LIVE)

### API Health Check
```bash
# Test backend is running
curl -s http://96.9.212.72:5000/api/health
# Expected: {"status":"ok","message":"Backend proxy server is running"}
```

---

## 🎯 FEATURE TESTING CHECKLIST

### 1. Ideation Tab
- [ ] Load Ideation panel
- [ ] Generate ideas button visible
- [ ] Test idea generation (should call backend)
- **Debug**: Check browser console for errors, check backend logs

### 2. Expansion Tab  
- [ ] Load Expansion panel
- [ ] Expand button available
- [ ] Test expansion (should call backend API)
- **Debug**: Monitor network tab in DevTools, check API response

### 3. Image Generation Tab
- [ ] Load Image Generation panel
- [ ] Generate image button visible
- [ ] Test image generation
- **Debug**: Verify Gemini API key in .env, check backend logs for API errors

### 4. Content Library Tab
- [ ] Load library
- [ ] View saved content
- [ ] Search/filter functionality
- **Debug**: Check localStorage/database, verify data persistence

### 5. Curation Panel
- [ ] Load curation features
- [ ] Edit content
- [ ] Delete content
- **Debug**: Check state management, verify CRUD operations

### 6. Settings Panel
- [ ] Load settings
- [ ] Configure API keys (if applicable)
- [ ] Save settings
- **Debug**: Check localStorage persistence

---

## 🐛 DEBUGGING TOOLS

### Browser Console
```javascript
// Check if frontend loaded
console.log(window.__VITE_ENV__)

// Check API connectivity
fetch('http://96.9.212.72:5000/api/health')
  .then(r => r.json())
  .then(d => console.log(d))
```

### Backend Logs
```bash
# View real-time backend logs
ssh jixGPXKTrdtOezX0@96.9.212.72
export PATH=~/node-v18.18.0-linux-x64/bin:$PATH
cd /var/www/content-forge-ai/backend
node server.js  # runs with console output
```

### Network Tab (DevTools)
1. Open DevTools (F12)
2. Go to Network tab
3. Perform action
4. Check:
   - Request URL correct
   - Status code 200/success
   - Response has data
   - No CORS errors

---

## 🔍 COMMON ISSUES & SOLUTIONS

### Issue: "API not responding"
```
Solution:
1. Verify backend is running: curl http://localhost:5000/api/health
2. Check CORS headers in backend
3. Verify proxy routing in web server
4. Check firewall rules
```

### Issue: "Images not generating"
```
Solution:
1. Verify Gemini API key in .env
2. Check API key has image generation permissions
3. Review backend logs for API errors
4. Verify image format is supported
```

### Issue: "Frontend shows blank/errors"
```
Solution:
1. Check browser console for JavaScript errors
2. Verify build artifacts in dist/
3. Check web server is serving correct files
4. Verify rewrite rules are correct
5. Clear browser cache (Ctrl+Shift+Delete)
```

### Issue: "CORS errors in console"
```
Solution:
1. Verify CORS headers in backend server.js
2. Check frontend URL in CORS whitelist
3. Restart backend after CORS changes
4. Test with curl to isolate issue
```

---

## 📊 TEST EXECUTION LOG

| Feature | Status | Notes | Date |
|---------|--------|-------|------|
| Ideation | ⏳ Pending | Waiting frontend | 2025-11-01 |
| Expansion | ⏳ Pending | Waiting frontend | 2025-11-01 |
| Image Gen | ⏳ Pending | API key configured ✅ | 2025-11-01 |
| Library | ⏳ Pending | Backend ready | 2025-11-01 |
| Curation | ⏳ Pending | Backend ready | 2025-11-01 |
| Settings | ⏳ Pending | Backend ready | 2025-11-01 |

---

## 📋 PERFORMANCE METRICS

After deployment, measure:
- [ ] Page load time < 3 seconds
- [ ] API response time < 1 second
- [ ] Image generation time < 10 seconds
- [ ] Caching working (static files cached)
- [ ] No memory leaks in backend

---

## 🚀 MANUAL VERIFICATION STEPS

1. **SSH to server:**
   ```bash
   ssh jixGPXKTrdtOezX0@96.9.212.72
   ```

2. **Verify backend running:**
   ```bash
   export PATH=~/node-v18.18.0-linux-x64/bin:$PATH
   ps aux | grep "node server.js"
   curl http://localhost:5000/api/health
   ```

3. **Check file permissions:**
   ```bash
   ls -la /var/www/content-forge-ai/
   ls -la /var/www/content-forge-ai/frontend/ | head -10
   ls -la /var/www/content-forge-ai/backend/ | head -10
   ```

4. **Verify OpenLiteSpeed:**
   ```bash
   sudo systemctl status lsws
   curl -v http://localhost/
   ```

---

## 📞 SUPPORT CONTACTS

- **ServerAvatar**: https://serveravatar.com/support
- **OpenLiteSpeed**: https://openlitespeed.org/support
- **Node.js**: https://nodejs.org/docs

---

**Last Updated**: November 1, 2025  
**Next Step**: Complete OpenLiteSpeed configuration

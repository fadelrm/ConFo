# 🧪 Testing Image Generation Locally

## ✅ Fixes Applied

1. **Vite Proxy Configuration** - Added proxy in `vite.config.ts` to forward `/api/*` to `http://localhost:5000`
2. **Backend URL Detection** - Updated `geminiService.ts` to correctly detect backend URL in development
3. **Settings UI** - Updated to show OpenRouter (GPT-5 Image Mini) instead of Gemini BYOK

---

## 🚀 How to Test Locally

### **Step 1: Start Backend**

Open **Terminal 1** and run:

```bash
cd /Users/fadel/Downloads/content-forge-ai-v2
npm run server
```

You should see:
```
✅ ============================================
🚀 Backend proxy server running at http://0.0.0.0:5000
🖼️  Image Generation Engine: ⚠️  Gemini (fallback) or ✅ OpenRouter (GPT-5 Image Mini)
...
```

**Keep this terminal open!**

---

### **Step 2: Start Frontend**

Open **Terminal 2** (new terminal) and run:

```bash
cd /Users/fadel/Downloads/content-forge-ai-v2
npm run dev
```

You should see:
```
VITE v6.4.1  ready in XXX ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
```

---

### **Step 3: Configure OpenRouter API Key**

1. Open browser: http://localhost:3000
2. Go to **Settings** tab
3. Add your **OpenRouter API Key** (if not already added)
4. Verify **Image Generation Integration** shows:
   - ✅ OpenRouter API key configured - Image generation ready with GPT-5 Image Mini
   - Model: **openai/gpt-5-image-mini**

---

### **Step 4: Test Image Generation**

1. Go to **Image** tab
2. Enter a prompt: `"a beautiful sunset over ocean"`
3. Select aspect ratio: **Square (1:1)**
4. Click **Generate Image**
5. Wait for image to appear

**Expected behavior:**
- ✅ Image should generate successfully
- ✅ No errors in console
- ✅ Backend should show logs for API request

---

## 🔍 Troubleshooting

### **Problem: 404 Not Found on /api/generate-image**

**Solution:**
1. Make sure backend is running: `npm run server`
2. Check backend is on port 5000: `lsof -ti:5000`
3. Restart both frontend and backend

### **Problem: Backend shows "Gemini (fallback)" instead of "OpenRouter"**

**Solution:**
1. Add `OPENROUTER_API_KEY` to `.env` file in `backend/` directory:
   ```bash
   cd backend
   echo "OPENROUTER_API_KEY=your_key_here" >> .env
   ```
2. Restart backend: Stop (Ctrl+C) and run `npm run server` again

### **Problem: "OpenRouter API key not found" error**

**Solution:**
1. Add OpenRouter API key in Settings tab
2. Make sure it's saved (check localStorage)
3. Reload page if needed

### **Problem: Image generation still uses Gemini**

**Check:**
1. Backend `.env` file has `OPENROUTER_API_KEY`
2. Backend logs show: `✅ OpenRouter (GPT-5 Image Mini)`
3. Frontend Settings shows OpenRouter API key is configured

---

## 📋 Testing Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] OpenRouter API key added in Settings
- [ ] Image Generation Integration shows "OpenRouter - GPT-5 Image Mini"
- [ ] Image generation works without errors
- [ ] Image appears after generation
- [ ] No console errors

---

## ✅ After Local Testing Passes

Once everything works locally, we can deploy to production:

```bash
npm run build
# Then deploy dist/ folder to server
```

---

**🎉 Happy Testing!**


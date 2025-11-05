# 🖼️ OpenRouter Image Generation Setup

## ✅ Status: Backend Updated

Backend sudah di-update untuk mendukung OpenRouter API dengan model **GPT-5 Image Mini** (OpenAI) sebagai default engine untuk image generation.

---

## 📋 Yang Sudah Dilakukan

1. ✅ Backend di-update untuk support OpenRouter API
2. ✅ Fallback ke Gemini jika OpenRouter API key tidak tersedia
3. ✅ Kode sudah di-deploy ke production server
4. ✅ Backend restart dan running

---

## 🔑 Langkah Selanjutnya: Tambahkan OPENROUTER_API_KEY

### **Cara 1: Via SSH (Recommended)**

1. **Dapatkan OpenRouter API Key:**
   - Kunjungi: https://openrouter.ai/keys
   - Login atau sign up
   - Copy API key Anda

2. **Tambahkan ke .env file di server:**
   ```bash
   ssh jixGPXKTrdtOezX0@96.9.212.72
   # Password: gcsObp5HmFRJFzGJ
   
   cd /var/www/content-forge-ai/backend
   echo "OPENROUTER_API_KEY=your_openrouter_api_key_here" >> .env
   ```

3. **Restart backend:**
   ```bash
   pm2 restart content-forge-backend
   ```

4. **Verify:**
   ```bash
   pm2 logs content-forge-backend --lines 5
   ```
   Harus muncul: `🖼️ Image Generation Engine: ✅ OpenRouter (GPT-5 Image Mini)`

---

### **Cara 2: Via File Manager (ServerAvatar)**

1. Login ke ServerAvatar
2. Buka File Manager
3. Navigate ke: `/var/www/content-forge-ai/backend/`
4. Edit file `.env`
5. Tambahkan baris:
   ```
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   ```
6. Save file
7. Restart backend via SSH atau terminal:
   ```bash
   pm2 restart content-forge-backend
   ```

---

## 🧪 Testing

Setelah menambahkan `OPENROUTER_API_KEY`, test image generation:

### **Via cURL:**
```bash
curl -X POST https://ct.saavatar.click/api/generate-image \
  -H 'Content-Type: application/json' \
  -d '{
    "prompt": "a beautiful sunset over ocean",
    "aspectRatio": "1:1"
  }'
```

### **Via Frontend:**
1. Buka: https://ct.saavatar.click/
2. Masuk ke Image Generation panel
3. Masukkan prompt
4. Generate image
5. Pastikan berhasil generate dengan OpenRouter

---

## 🔧 Configuration Details

### **Priority API Key:**
1. **OPENROUTER_API_KEY** (primary - untuk GPT-5 Image Mini)
2. **GEMINI_API_KEY** (fallback - jika OpenRouter tidak tersedia)

### **Image Generation Engine:**
- **Primary:** OpenRouter → `openai/gpt-5-image-mini`
- **Fallback:** Gemini → `imagen-3.0-generate-002`

### **Response Format:**
Backend mengembalikan format yang kompatibel dengan frontend:
```json
{
  "generatedImages": [{
    "image": {
      "imageBytes": "base64_encoded_image_data"
    }
  }]
}
```

---

## 📝 Model Details

### **GPT-5 Image Mini (via OpenRouter):**
- **Model ID:** `openai/gpt-5-image-mini`
- **Provider:** OpenAI (via OpenRouter)
- **Supports:** Image generation with modalities
- **Response:** Image URL atau base64

### **Aspect Ratio Mapping:**
- `1:1` → `1024x1024` (square)
- `16:9` → `1792x1024` (landscape)
- `9:16` → `1024x1792` (portrait)
- `4:3` → `1024x1024` (default to square)
- `3:4` → `1024x1024` (default to square)

---

## ⚠️ Troubleshooting

### **Problem: Backend masih menggunakan Gemini**
**Solution:** 
1. Pastikan `OPENROUTER_API_KEY` ada di `.env`
2. Pastikan tidak kosong: `grep OPENROUTER_API_KEY .env`
3. Restart backend: `pm2 restart content-forge-backend`
4. Check logs: `pm2 logs content-forge-backend`

### **Problem: OpenRouter API error**
**Solution:**
1. Verify API key valid: https://openrouter.ai/keys
2. Check credits/balance di OpenRouter dashboard
3. Pastikan model `openai/gpt-5-image-mini` tersedia
4. Check backend logs untuk error details

### **Problem: Image tidak muncul di frontend**
**Solution:**
1. Check browser console untuk errors
2. Verify backend response format
3. Check network tab untuk API response
4. Verify CORS configuration

---

## ✅ Checklist

- [ ] Dapatkan OpenRouter API Key dari https://openrouter.ai/keys
- [ ] Tambahkan `OPENROUTER_API_KEY` ke `.env` file
- [ ] Restart backend: `pm2 restart content-forge-backend`
- [ ] Verify logs menunjukkan: `✅ OpenRouter (GPT-5 Image Mini)`
- [ ] Test image generation via frontend
- [ ] Pastikan gambar berhasil di-generate

---

## 📞 Support

Jika ada masalah:
1. Check PM2 logs: `pm2 logs content-forge-backend`
2. Check API health: `curl https://ct.saavatar.click/api/health`
3. Test endpoint: `curl -X POST https://ct.saavatar.click/api/generate-image ...`

---

**🎉 Setelah OPENROUTER_API_KEY ditambahkan, image generation akan otomatis menggunakan GPT-5 Image Mini sebagai default engine!**


# 🧪 Comprehensive Image Generation Testing Guide

**Date**: November 4, 2025  
**Model**: OpenRouter `openai/gpt-5-image-mini`  
**Status**: ✅ **READY FOR TESTING**

---

## 🔧 Configuration

### Backend (`server.js`)
- **Endpoint**: `https://openrouter.ai/api/v1/chat/completions`
- **Model**: `openai/gpt-5-image-mini`
- **Parameters**:
  - `modalities: ['image']` - Request image generation
  - `image_size: size` - Aspect ratio mapped to DALL-E format
  - `n: 1` - Number of images

### Response Format Handling
- **Format 1**: `choices[0].message.images[]` (standard OpenRouter)
- **Format 2**: `message.content` with image URL
- **Format 3**: `data[]` array (fallback)

---

## 🧪 Test Suite

### Test 1: Health Check ✅
```bash
curl http://localhost:5000/api/health
```
**Expected**: `{"status":"ok","message":"Backend proxy server is running"}`

### Test 2: Basic Image Generation
**Request**:
```bash
curl -X POST http://localhost:5000/api/generate-image \
  -H "Content-Type: application/json" \
  -H "X-OpenRouter-API-Key: YOUR_API_KEY" \
  -d '{
    "prompt": "A beautiful sunset over mountains",
    "aspectRatio": "1:1"
  }'
```

**Expected Response**:
```json
{
  "generatedImages": [{
    "image": {
      "imageBytes": "base64_string..."
    }
  }]
}
```

### Test 3: Different Aspect Ratios
Test semua aspect ratio:
- `1:1` (Square) → `1024x1024`
- `16:9` (Landscape) → `1792x1024`
- `9:16` (Portrait) → `1024x1792`
- `4:3` → `1024x1024` (mapped)
- `3:4` → `1024x1024` (mapped)

### Test 4: Error Handling
- **No API Key**: Should return 500 with clear error message
- **Invalid API Key**: Should return 401 with error
- **Empty Prompt**: Should return 400 validation error
- **Model Not Available**: Should return helpful error message

### Test 5: Frontend Integration
1. Open http://localhost:3000
2. Go to Image tab
3. Enter prompt
4. Select aspect ratio
5. Click "Generate Image"
6. **Expected**: Image displays successfully

---

## 📊 Test Results Checklist

- [ ] Health check passes
- [ ] Basic image generation works
- [ ] All aspect ratios work
- [ ] Error handling works correctly
- [ ] Frontend displays images correctly
- [ ] Backend logs show correct API calls
- [ ] No CORS errors
- [ ] No console errors

---

## 🔍 Debugging

### Check Backend Logs
```bash
tail -f /tmp/backend.log
```

**Look for**:
- `Calling OpenRouter API with model: openai/gpt-5-image-mini...`
- `OpenRouter API Response: {...}`
- `✅ Image generated successfully`

### Check Response Structure
Backend logs full response structure for debugging:
```json
{
  "choices": [{
    "message": {
      "images": [...]
    }
  }]
}
```

---

## ⚠️ Common Issues

### Issue: "No image data found"
**Solution**: Check backend logs for actual response structure. Model mungkin mengembalikan format berbeda.

### Issue: "Model not available"
**Solution**: 
- Verify API key has access to `openai/gpt-5-image-mini`
- Check OpenRouter dashboard for model availability

### Issue: "401 Unauthorized"
**Solution**:
- Verify API key is correct
- Check API key format: `sk-or-v1-...`
- Ensure key has credits/quota

---

## ✅ Success Criteria

1. **Health Check**: ✅ Passes
2. **Image Generation**: ✅ Generates images successfully
3. **All Aspect Ratios**: ✅ Work correctly
4. **Error Handling**: ✅ Shows helpful messages
5. **Frontend Integration**: ✅ Displays images correctly
6. **Backend Logs**: ✅ Show correct API calls and responses

---

**Ready for Testing**: ✅


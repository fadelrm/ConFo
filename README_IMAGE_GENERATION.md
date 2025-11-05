# Image Generation Setup Guide

Image generation menggunakan backend proxy server untuk menghindari CORS error dan menyembunyikan API key dari frontend.

## 🚀 Quick Start

### 1. Setup Environment Variables

Buat file `.env` di root project (copy dari `.env.example`):

```bash
cp .env.example .env
```

Edit `.env` dan tambahkan Gemini API key Anda:

```
GEMINI_API_KEY=your_gemini_api_key_here
```

**Dapatkan API key:** https://aistudio.google.com/apikey

### 2. Jalankan Backend Proxy Server

Buka terminal baru dan jalankan:

```bash
npm run server
```

Atau:

```bash
node server.js
```

Anda akan melihat:
```
🚀 Backend proxy server running at http://localhost:5000
📝 Make sure GEMINI_API_KEY is set in .env file
```

### 3. Jalankan Frontend (Terminal Lain)

Buka terminal baru dan jalankan:

```bash
npm run dev
```

### 4. Atau Jalankan Keduanya Bersamaan

Jalankan backend dan frontend bersamaan dengan satu command:

```bash
npm run dev:full
```

## 📋 Alur Kerja

**Sebelum (Error CORS):**
```
Frontend (React) ---X---> Google API (Diblokir CORS)
```

**Sesudah (Berhasil):**
```
Frontend (React) ---> Backend Proxy (localhost:5000) ---> Google API ✅
```

## ⚙️ Konfigurasi

### Environment Variables

- `GEMINI_API_KEY_IMAGE` - Prioritas tertinggi (untuk BYOK)
- `GEMINI_API_KEY` - Prioritas kedua
- `API_KEY` - Fallback
- `BACKEND_PORT` - Port backend server (default: 5000)
- `VITE_BACKEND_URL` - URL backend untuk frontend (default: http://localhost:5000)

### Backend Endpoints

- `POST /api/generate-image` - Generate image
- `GET /api/health` - Health check

## 🔒 Keamanan

- ✅ API key **tidak terekspos** di frontend
- ✅ API key hanya ada di `.env` file (backend)
- ✅ CORS diatur untuk hanya mengizinkan origin frontend
- ⚠️ Jangan commit file `.env` ke git (sudah ada di `.gitignore`)

## 🐛 Troubleshooting

### Error: "Cannot connect to backend server"

**Solusi:** Pastikan backend server sedang berjalan (`npm run server`)

### Error: "GEMINI_API_KEY tidak ditemukan"

**Solusi:** Pastikan file `.env` ada dan berisi `GEMINI_API_KEY=...`

### Error: "billing required"

**Solusi:** Image generation memerlukan billing enabled di Google Cloud. Aktifkan di: https://console.cloud.google.com/billing

### Error: CORS still blocked

**Solusi:** 
1. Pastikan backend server berjalan di port 5000
2. Pastikan frontend memanggil `http://localhost:5000` (bukan Google API langsung)
3. Check CORS settings di `server.js`

## 📝 Catatan

- Image generation **selalu** menggunakan Imagen API (`imagen-4.0-generate-001`)
- Model Gemini text (seperti `gemini-2.0-flash-exp`) **tidak bisa** generate image
- Free tier API key dari aistudio.google.com **bekerja untuk text**, tapi image generation tetap perlu billing


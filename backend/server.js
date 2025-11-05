// Backend proxy server untuk handle image generation
// Mengatasi CORS error dan menyembunyikan API key

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import https from 'https';
import dns from 'dns';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.BACKEND_PORT || 5000;

// 1. Izinkan CORS agar React bisa memanggil server ini
// Support development dan production origins
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
  // Production origins - akan di-set via environment variable
  process.env.FRONTEND_URL,
  process.env.ALLOWED_ORIGINS?.split(',')
].filter(Boolean).flat();

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    // Check if origin is in allowed list
    if (allowedOrigins.includes(origin) || allowedOrigins.some(allowed => origin.startsWith(allowed))) {
      callback(null, true);
    } else {
      // In production, allow any origin if FRONTEND_URL not set (for flexibility)
      if (process.env.NODE_ENV === 'production' && !process.env.FRONTEND_URL) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    }
  },
  credentials: true
}));

// 2. Izinkan server membaca JSON dari body request
app.use(express.json());

// 3. Setup path for static files
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.join(__dirname, '..', 'dist');

// Serve static files from dist folder (frontend build)
app.use(express.static(distPath));

// 4. Ambil API Key dengan aman dari .env atau environment variable
// Priority untuk image generation: OPENROUTER_API_KEY > GEMINI_API_KEY_IMAGE > GEMINI_API_KEY > API_KEY
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY_IMAGE || process.env.GEMINI_API_KEY || process.env.API_KEY;

// Check if API key is missing and provide helpful error message
if (!OPENROUTER_API_KEY && !GEMINI_API_KEY) {
  console.error('\n❌ ERROR: API key tidak ditemukan!');
  console.error('\n📝 Cara memperbaiki:');
  console.error('   Untuk OpenRouter (recommended untuk image generation):');
  console.error('   1. Buat file .env di root project');
  console.error('   2. Tambahkan baris: OPENROUTER_API_KEY=your_openrouter_api_key_here');
  console.error('   3. Dapatkan API key dari: https://openrouter.ai/keys');
  console.error('\n   Atau untuk Gemini (fallback):');
  console.error('   2. Tambahkan baris: GEMINI_API_KEY=your_api_key_here');
  console.error('   3. Dapatkan API key dari: https://aistudio.google.com/apikey\n');
  process.exit(1);
}

// Image generation engine: 'openrouter' or 'gemini' (default to openrouter if available)
const IMAGE_GENERATION_ENGINE = OPENROUTER_API_KEY ? 'openrouter' : 'gemini';

// 5. Buat endpoint untuk dipanggil oleh React
app.post('/api/generate-image', async (req, res) => {
  const { prompt, aspectRatio = '1:1' } = req.body; // Ambil prompt dan aspectRatio dari React

  if (!prompt) {
    return res.status(400).json({ error: { message: 'Prompt tidak boleh kosong' } });
  }

  // Check if OpenRouter API key is provided in request header (BYOK from frontend)
  const apiKeyFromHeader = req.headers['x-openrouter-api-key'] || req.headers['openrouter-api-key'];
  
  // Priority: OpenRouter API key from header > environment variable > Gemini fallback
  if (apiKeyFromHeader || OPENROUTER_API_KEY) {
    return generateImageWithOpenRouter(req, res, prompt, aspectRatio);
  } else if (GEMINI_API_KEY) {
    return generateImageWithGemini(req, res, prompt, aspectRatio);
  } else {
    return res.status(400).json({ 
      error: { 
        message: 'API key not valid. Please pass a valid API key. Add your OpenRouter API key in Settings → OpenRouter API Key, or configure OPENROUTER_API_KEY in backend .env file.' 
      } 
    });
  }
});

// Function untuk generate image dengan OpenRouter (GPT-5 Image Mini / DALL-E)
async function generateImageWithOpenRouter(req, res, prompt, aspectRatio) {
  // Priority: API key from request header > environment variable
  // Frontend can send OpenRouter API key in header for BYOK support
  const apiKeyFromHeader = req.headers['x-openrouter-api-key'] || req.headers['openrouter-api-key'];
  const openRouterApiKey = apiKeyFromHeader || OPENROUTER_API_KEY;
  
  if (!openRouterApiKey) {
    return res.status(500).json({ 
      error: { 
        message: 'OpenRouter API key tidak ditemukan. Pastikan OPENROUTER_API_KEY ada di .env file atau dikirim via header X-OpenRouter-API-Key.' 
      } 
    });
  }

  // Map aspect ratio ke format DALL-E (square, landscape, portrait)
  // DALL-E supports: "1024x1024", "1792x1024", "1024x1792"
  const sizeMap = {
    '1:1': '1024x1024',
    '16:9': '1792x1024',
    '9:16': '1024x1792',
    '4:3': '1024x1024', // Default to square for 4:3
    '3:4': '1024x1024'  // Default to square for 3:4
  };
  const imageSize = sizeMap[aspectRatio] || '1024x1024';

  const openRouterUrl = 'https://openrouter.ai/api/v1/chat/completions';
  
  // OpenRouter API payload untuk GPT-5 Image Mini
  const payload = {
    model: 'openai/gpt-5-image-mini', // Model untuk image generation
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ],
    modalities: ['image', 'text'], // Request image generation
    image_size: imageSize,
    n: 1 // Number of images
  };

  try {
    const apiResponse = await fetch(openRouterUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openRouterApiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.FRONTEND_URL || 'https://ct.saavatar.click',
        'X-Title': 'Content Forge AI'
      },
      body: JSON.stringify(payload)
    });

    const data = await apiResponse.json();

    if (!apiResponse.ok) {
      console.error('Error dari OpenRouter API:', data);
      return res.status(apiResponse.status).json({ 
        error: { 
          message: data.error?.message || `OpenRouter API error: ${apiResponse.statusText}` 
        } 
      });
    }

    // OpenRouter response format: choices[0].message.images[0].image_url.url
    if (data.choices && data.choices.length > 0) {
      const message = data.choices[0].message;
      if (message.images && message.images.length > 0) {
        const imageUrl = message.images[0].image_url?.url;
        if (imageUrl) {
          // Fetch image from URL and convert to base64
          try {
            const imageResponse = await fetch(imageUrl);
            const imageBuffer = await imageResponse.arrayBuffer();
            const base64Image = Buffer.from(imageBuffer).toString('base64');
            
            // Return in format compatible with frontend
            return res.json({
              generatedImages: [{
                image: {
                  imageBytes: base64Image
                }
              }]
            });
          } catch (fetchError) {
            console.error('Error fetching image from URL:', fetchError);
            // Return URL as fallback
            return res.json({
              generatedImages: [{
                imageUrl: imageUrl
              }]
            });
          }
        }
      }
    }

    return res.status(500).json({ 
      error: { 
        message: 'OpenRouter API tidak mengembalikan gambar. Response: ' + JSON.stringify(data).substring(0, 200)
      } 
    });

  } catch (error) {
    console.error('Error di server backend (OpenRouter):', error);
    return res.status(500).json({ 
      error: { 
        message: `Server internal error: ${error.message}` 
      } 
    });
  }
}

// Function untuk generate image dengan Gemini (fallback)
async function generateImageWithGemini(req, res, prompt, aspectRatio) {
  if (!GEMINI_API_KEY) {
    return res.status(500).json({ 
      error: { message: 'Gemini API key tidak ditemukan di environment variables' } 
    });
  }

  // Ini adalah PANGGILAN ke Imagen API, yang merupakan model TEPAT untuk image generation
  // Use correct Gemini API endpoint for image generation
  // Available models: imagen-3.0-generate-002 (confirmed available), imagen-4.0-generate-preview-06-06
  // IMPORTANT: Model is "Vertex served" and supports "predict" method, not "generateImages"
  // Note: imagen-4.0-generate-001 dan imagen-3.0-generate-001 return 404
  const apiBase = 'https://generativelanguage.googleapis.com';
  // Use imagen-3.0-generate-002 with "predict" method (Vertex AI model)
  let modelPath = '/v1beta/models/imagen-3.0-generate-002:predict';
  let urlWithKey = `${apiBase}${modelPath}?key=${GEMINI_API_KEY}`;
  
  // Vertex AI predict endpoint uses different payload format
  // Format: { "instances": [{ "prompt": "text here" }], "parameters": { ... } }
  const payload = {
    "instances": [
      {
        "prompt": prompt
      }
    ],
    "parameters": {
      "numberOfImages": 1,
      "aspectRatio": aspectRatio, // 1:1, 16:9, 9:16, 4:3, 3:4
      "outputMimeType": "image/jpeg"
    }
  };

  try {
    // Use https module instead of fetch (fetch has issues in Node 18)
    // Force IPv4 to avoid IPv6 connectivity issues
    const fetchWithHttps = (url, options) => {
      return new Promise((resolve, reject) => {
        const urlObj = new URL(url);
        const postData = JSON.stringify(payload);
        
        // Force IPv4 lookup
        dns.lookup(urlObj.hostname, { family: 4 }, (err, address) => {
          if (err) {
            reject(new Error('DNS lookup failed: ' + err.message));
            return;
          }
          
          const reqOptions = {
            hostname: address, // Use resolved IPv4 address
            port: urlObj.port || 443,
            path: urlObj.pathname + urlObj.search, // Includes API key in query string
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(postData),
              'Host': urlObj.hostname, // Keep original hostname for SNI
              'User-Agent': 'Content-Forge-AI-Backend/1.0'
            }
          };

          const req = https.request(reqOptions, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
              // Log response for debugging
              console.log('API Response Status:', res.statusCode);
              console.log('API Response Headers:', JSON.stringify(res.headers));
              
              // Handle empty response
              if (!data || data.trim() === '') {
                console.error('Empty response from API');
                reject(new Error(`Empty response from API (status ${res.statusCode})`));
                return;
              }
              
              // Log first 200 chars of response for debugging
              console.log('API Response Body (first 200 chars):', data.substring(0, 200));
              
              try {
                const jsonData = JSON.parse(data);
                resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, json: () => Promise.resolve(jsonData) });
              } catch (e) {
                console.error('Failed to parse JSON. Full response:', data.substring(0, 500));
                reject(new Error(`Failed to parse JSON: ${e.message}. Response: ${data.substring(0, 200)}`));
              }
            });
          });

          req.on('error', (error) => {
            reject(error);
          });

          req.write(postData);
          req.end();
        });
      });
    };

    const apiResponse = await fetchWithHttps(urlWithKey);

    const data = await apiResponse.json();

    if (!apiResponse.ok) {
      // Kirim error dari Google API kembali ke frontend
      console.error('Error dari Google API:', data.error);
      return res.status(apiResponse.status).json(data);
    }

    // Kirim data (gambar) kembali ke frontend
    res.json(data);

  } catch (error) {
    console.error('Error di server backend (Gemini):', error);
    return res.status(500).json({ 
      error: { 
        message: `Server internal error: ${error.message}` 
      } 
    });
  }
}

// Health check endpoint (must be before catch-all route)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend proxy server is running' });
});

// Serve index.html for all non-API routes (SPA routing) - must be last
app.use((req, res, next) => {
  // Skip API routes
  if (req.path.startsWith('/api')) {
    return next();
  }
  // Serve index.html for all other routes
  res.sendFile(path.join(distPath, 'index.html'));
});

const server = app.listen(port, '0.0.0.0', () => {
  console.log('\n✅ ============================================');
  console.log(`🚀 Backend proxy server running at http://0.0.0.0:${port}`);
  console.log(`🖼️  Image Generation Engine: ${IMAGE_GENERATION_ENGINE === 'openrouter' ? '✅ OpenRouter (GPT-5 Image Mini)' : '⚠️  Gemini (fallback)'}`);
  console.log(`📝 OpenRouter API Key: ${OPENROUTER_API_KEY ? '✅ Found' : '❌ Missing'}`);
  console.log(`📝 Gemini API Key: ${GEMINI_API_KEY ? '✅ Found' : '❌ Missing'}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Allowed Origins: ${allowedOrigins.length > 0 ? allowedOrigins.join(', ') : 'All (production mode)'}`);
  console.log('✅ ============================================\n');
  console.log('💡 Tips:');
  console.log('   - Keep this terminal open while using the app');
  console.log('   - Frontend should connect to: http://localhost:5000/api');
  console.log('   - In production, use PM2 or Systemd to run as service');
  console.log('   - Press Ctrl+C to stop the server\n');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ ERROR: Port ${port} is already in use!`);
    console.error('\n📝 Cara memperbaiki:');
    console.error(`   1. Ganti port di .env: BACKEND_PORT=${port + 1}`);
    console.error('   2. Atau stop aplikasi lain yang menggunakan port ini');
    console.error('   3. Atau ganti port secara manual di server.js\n');
  } else {
    console.error('\n❌ ERROR:', err.message);
  }
  process.exit(1);
});


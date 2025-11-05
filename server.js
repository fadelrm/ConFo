// Backend proxy server untuk handle image generation
// Mengatasi CORS error dan menyembunyikan API key

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
// Try port 5000 first, fallback to 5001 if in use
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

// 3. Ambil OpenRouter API Key dari .env (optional, can also be provided via header from frontend)
// Priority: OPENROUTER_API_KEY from .env, or from X-OpenRouter-API-Key header
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// Note: API key can also be provided via X-OpenRouter-API-Key header (BYOK support)
if (!OPENROUTER_API_KEY) {
  console.warn('\n⚠️  WARNING: OPENROUTER_API_KEY tidak ditemukan di .env');
  console.warn('   Backend will use API key from frontend (X-OpenRouter-API-Key header)');
  console.warn('   For server-side default, add OPENROUTER_API_KEY to .env file\n');
}

// 4. Buat endpoint untuk dipanggil oleh React (FORCED: menggunakan OpenRouter GPT-5 Image Mini)
app.post('/api/generate-image', async (req, res) => {
  const { prompt, aspectRatio = '1:1' } = req.body; // Ambil prompt dan aspectRatio dari React

  if (!prompt) {
    return res.status(400).json({ error: { message: 'Prompt tidak boleh kosong' } });
  }

  // Get API key from header (BYOK) or from environment variable
  const apiKey = req.headers['x-openrouter-api-key'] || OPENROUTER_API_KEY;

  if (!apiKey) {
    console.error('OpenRouter API key tidak ditemukan');
    return res.status(500).json({ 
      error: { 
        message: 'Server error: OpenRouter API key tidak dikonfigurasi. Pastikan OPENROUTER_API_KEY ada di .env file atau berikan API key via Settings.' 
      } 
    });
  }

  // Map aspect ratio to DALL-E 3 format
  const aspectRatioMap = {
    '1:1': '1024x1024',
    '16:9': '1792x1024',
    '9:16': '1024x1792',
    '4:3': '1024x1024', // DALL-E 3 doesn't support 4:3, use 1:1
    '3:4': '1024x1024'  // DALL-E 3 doesn't support 3:4, use 1:1
  };
  
  const size = aspectRatioMap[aspectRatio] || '1024x1024';

  // FORCE: Using OpenRouter Chat Completions with GPT-5 Image Mini
  // User requirement: Must use ChatGPT 5 Image Mini via OpenRouter, not OpenAI directly
  const url = 'https://openrouter.ai/api/v1/chat/completions';
  
  const payload = {
    model: 'openai/gpt-5-image-mini', // ChatGPT 5 Imagen Mini via OpenRouter
    messages: [
      {
        role: 'user',
        content: `Generate an image: ${prompt}. Create a high-quality image with size ${size}.`
      }
    ],
    modalities: ['image', 'text'], // Request both image and text
    image_size: size, // DALL-E size format: 1024x1024, 1792x1024, 1024x1792
    n: 1 // Number of images
  };
  
  console.log('🔵 FORCE: Using OpenRouter Chat Completions with GPT-5 Image Mini');
  console.log('Payload:', JSON.stringify(payload, null, 2));

  try {
    // Call OpenRouter API with GPT-5 Image Mini (FORCED via OpenRouter)
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': req.headers.origin || 'https://ct.saavatar.click',
      'X-Title': 'Content Forge AI'
    };
    
    console.log('🔵 Calling OpenRouter API with model: openai/gpt-5-image-mini...');
    console.log('🔵 API Key format check:', apiKey.substring(0, 10) + '...' + (apiKey.length > 20 ? apiKey.substring(apiKey.length - 5) : ''));
    console.log('🔵 Request URL:', url);
    console.log('🔵 Request Headers:', JSON.stringify(headers, null, 2).replace(/Bearer [^\s"]+/g, 'Bearer [REDACTED]'));
    console.log('🔵 Request Payload:', JSON.stringify(payload, null, 2));
    
    const apiResponse = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });
    
    console.log('🔵 OpenRouter API Response Status:', apiResponse.status);
    console.log('🔵 OpenRouter API Response Headers:', JSON.stringify(Object.fromEntries(apiResponse.headers.entries())));

    // Check response status and content type
    const contentType = apiResponse.headers.get('content-type');
    let data;
    
    if (contentType && contentType.includes('application/json')) {
      const text = await apiResponse.text();
      if (!text) {
        console.error('Empty response from OpenRouter API');
        return res.status(500).json({ 
          error: { 
            message: 'Empty response from OpenRouter API. Check API key and quota. Make sure you have access to openai/gpt-5-image-mini model via OpenRouter.' 
          } 
        });
      }
      
      try {
        data = JSON.parse(text);
      } catch (parseError) {
        console.error('Failed to parse OpenRouter API response:', parseError);
        console.error('Response text:', text.substring(0, 500));
        return res.status(500).json({ 
          error: { 
            message: `Failed to parse API response: ${parseError.message}` 
          } 
        });
      }
    } else {
      // Non-JSON response (shouldn't happen, but handle it)
      const text = await apiResponse.text();
      console.error('Non-JSON response from OpenRouter API:', text.substring(0, 500));
      return res.status(apiResponse.status).json({ 
        error: { 
          message: `Unexpected response format from OpenRouter API: ${text.substring(0, 200)}` 
        } 
      });
    }

    if (!apiResponse.ok) {
      // Handle API errors
      console.error('❌ ERROR dari OpenRouter API (Status:', apiResponse.status, ')');
      console.error('❌ Full Error Response:', JSON.stringify(data, null, 2));
      const errorMessage = data.error?.message || data.message || `API error: ${apiResponse.statusText}`;
      
      console.error('❌ Error Message:', errorMessage);
      console.error('❌ Error Type:', data.error?.type || 'unknown');
      console.error('❌ Error Code:', data.error?.code || 'unknown');
      
      // Check if API key issue
      if (apiResponse.status === 401) {
        return res.status(401).json({
          error: {
            message: `API key error: ${errorMessage}. Pastikan OpenRouter API key Anda valid (format: sk-or-v1-...) dan memiliki akses ke model openai/gpt-5-image-mini via OpenRouter. Jangan gunakan OpenAI API key langsung.`
          }
        });
      }
      
      // Check for billing/access errors
      if (errorMessage.includes('billed users') || errorMessage.includes('Imagen API') || errorMessage.includes('billing')) {
        console.error('⚠️  BILLING ERROR DETECTED - This is from OpenRouter API response');
        console.error('⚠️  Full error data:', JSON.stringify(data, null, 2));
        return res.status(400).json({
          error: {
            message: `Model access error: ${errorMessage}. Model 'openai/gpt-5-image-mini' via OpenRouter requires billing. Please check your OpenRouter account billing status or try a different image generation model.`
          }
        });
      }
      
      // Check if model not available
      if (errorMessage.includes('model') || errorMessage.includes('not found') || errorMessage.includes('not available')) {
        return res.status(apiResponse.status).json({
          error: {
            message: `Model error: ${errorMessage}. Model 'openai/gpt-5-image-mini' mungkin tidak tersedia di OpenRouter atau tidak support image generation via chat completions.`
          }
        });
      }
      
      return res.status(apiResponse.status).json({
        error: data.error || { message: errorMessage }
      });
    }

    // Log full response for debugging (limit to first 2000 chars to avoid huge logs)
    const responseStr = JSON.stringify(data, null, 2);
    console.log('🔵 OpenRouter API Response (first 2000 chars):', responseStr.substring(0, 2000));
    if (responseStr.length > 2000) {
      console.log('... (response truncated, full length:', responseStr.length, 'chars)');
    }

    // OpenRouter Chat Completions with GPT-5 Image Mini returns various formats
    // Try multiple possible response structures
    
    // Format 1: choices[0].message.images[] (standard OpenRouter format for image models)
    if (data.choices && data.choices.length > 0) {
      const message = data.choices[0].message;
      
      // Check for images array (primary format for image generation)
      if (message.images && Array.isArray(message.images) && message.images.length > 0) {
        const imageData = message.images[0];
        
        // Get image URL or base64
        const imageUrl = imageData.image_url?.url || imageData.url || imageData.image_url;
        const imageBase64 = imageData.b64_json || imageData.base64 || imageData.image_base64;
        
        if (imageBase64) {
          console.log('✅ Image generated successfully (base64 from OpenRouter)');
          return res.json({
            generatedImages: [{
              image: {
                imageBytes: imageBase64
              }
            }]
          });
        }
        
        if (imageUrl && typeof imageUrl === 'string') {
          try {
            console.log('Fetching image from OpenRouter URL and converting to base64...');
            const imageResponse = await fetch(imageUrl);
            if (!imageResponse.ok) {
              throw new Error(`Failed to fetch image: ${imageResponse.statusText}`);
            }
            
            const imageBuffer = await imageResponse.arrayBuffer();
            const base64Image = Buffer.from(imageBuffer).toString('base64');
            
            console.log('✅ Image fetched and converted successfully');
            return res.json({
              generatedImages: [{
                image: {
                  imageBytes: base64Image
                }
              }]
            });
          } catch (fetchError) {
            console.error('Error fetching image from URL:', fetchError);
            return res.json({
              generatedImages: [{
                imageUrl: imageUrl
              }]
            });
          }
        }
      }
      
      // Format 2: Check if message.content contains image data (for multimodal responses)
      if (message.content) {
        // Handle both string and array content formats
        let contentStr = '';
        if (typeof message.content === 'string') {
          contentStr = message.content;
        } else if (Array.isArray(message.content)) {
          // Look for image_url in content array
          for (const item of message.content) {
            if (item.type === 'image_url' && item.image_url) {
              const imgUrl = typeof item.image_url === 'string' ? item.image_url : item.image_url.url;
              if (imgUrl) {
                try {
                  const imageResponse = await fetch(imgUrl);
                  const imageBuffer = await imageResponse.arrayBuffer();
                  const base64Image = Buffer.from(imageBuffer).toString('base64');
                  
                  console.log('✅ Image extracted from content array');
                  return res.json({
                    generatedImages: [{
                      image: {
                        imageBytes: base64Image
                      }
                    }]
                  });
                } catch (fetchError) {
                  console.error('Error fetching image from content array:', fetchError);
                }
              }
            } else if (typeof item === 'string') {
              contentStr += item + ' ';
            }
          }
          contentStr = JSON.stringify(message.content);
        }
        
        // Try to extract image URL from content string
        const urlMatch = contentStr.match(/https?:\/\/[^\s"<>]+\.(jpg|jpeg|png|webp|gif|bmp)/i);
        if (urlMatch) {
          const imageUrl = urlMatch[0];
          try {
            const imageResponse = await fetch(imageUrl);
            const imageBuffer = await imageResponse.arrayBuffer();
            const base64Image = Buffer.from(imageBuffer).toString('base64');
            
            console.log('✅ Image extracted from content and converted');
            return res.json({
              generatedImages: [{
                image: {
                  imageBytes: base64Image
                }
              }]
            });
          } catch (fetchError) {
            console.error('Error fetching image from content URL:', fetchError);
          }
        }
      }
      
      // Check if response indicates text-only (model doesn't support image generation this way)
      if (message.content && typeof message.content === 'string' && !message.images) {
        console.warn('⚠️  Model returned text response instead of image. Model may not support image generation via chat completions.');
        console.warn('Response content:', message.content.substring(0, 200));
      }
    }
    
    // Format 3: Direct data array (fallback format for OpenRouter)
    if (data.data && Array.isArray(data.data) && data.data.length > 0) {
      const imageData = data.data[0];
      
      if (imageData.b64_json) {
        console.log('✅ Image generated successfully (base64 from OpenRouter data array)');
        return res.json({
          generatedImages: [{
            image: {
              imageBytes: imageData.b64_json
            }
          }]
        });
      }
      
      if (imageData.url) {
        try {
          const imageResponse = await fetch(imageData.url);
          const imageBuffer = await imageResponse.arrayBuffer();
          const base64Image = Buffer.from(imageBuffer).toString('base64');
          
          console.log('✅ Image fetched from OpenRouter data array URL');
          return res.json({
            generatedImages: [{
              image: {
                imageBytes: base64Image
              }
            }]
          });
        } catch (fetchError) {
          console.error('Error fetching image from data URL:', fetchError);
        }
      }
    }
    
    // Log and return error with full response
    const responsePreview = JSON.stringify(data).substring(0, 1000);
    console.error('OpenRouter response structure (no image found):', responsePreview);
    
    // Check if response indicates text-only (model doesn't support image generation)
    if (data.choices && data.choices[0]?.message?.content && !data.choices[0]?.message?.images) {
      const contentPreview = typeof data.choices[0].message.content === 'string' 
        ? data.choices[0].message.content.substring(0, 200)
        : JSON.stringify(data.choices[0].message.content).substring(0, 200);
      
      return res.status(500).json({
        error: {
          message: `Model 'openai/gpt-5-image-mini' via OpenRouter returned text response instead of image. Response content: "${contentPreview}". This model may not support image generation via chat completions. Please check OpenRouter documentation or try a different approach.`
        }
      });
    }
    
    return res.status(500).json({
      error: {
        message: `No image data found in OpenRouter response. Model: openai/gpt-5-image-mini. Response structure: ${responsePreview}`
      }
    });

  } catch (error) {
    console.error('Error di server backend:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      error: { 
        message: `Server internal error: ${error.message || 'Unknown error'}` 
      } 
    });
  }
});

// Endpoint to fetch image from URL and convert to base64 (for CORS handling)
app.post('/api/fetch-image', async (req, res) => {
  const { url } = req.body;
  
  if (!url) {
    return res.status(400).json({ error: { message: 'URL tidak boleh kosong' } });
  }
  
  try {
    const imageResponse = await fetch(url);
    if (!imageResponse.ok) {
      return res.status(imageResponse.status).json({ 
        error: { message: `Failed to fetch image: ${imageResponse.statusText}` } 
      });
    }
    
    const arrayBuffer = await imageResponse.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString('base64');
    
    res.json({ base64, image: base64 });
  } catch (error) {
    console.error('Error fetching image:', error);
    res.status(500).json({ 
      error: { 
        message: `Server error: ${error.message || 'Unknown error'}` 
      } 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend proxy server is running' });
});

const server = app.listen(port, '0.0.0.0', () => {
  console.log('\n✅ ============================================');
  console.log(`🚀 Backend proxy server running at http://0.0.0.0:${port}`);
  console.log(`📝 OpenRouter API Key Status: ${OPENROUTER_API_KEY ? '✅ Found (server-side)' : '⚠️  Using client-side key (BYOK)'}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Allowed Origins: ${allowedOrigins.length > 0 ? allowedOrigins.join(', ') : 'All (production mode)'}`);
  console.log('✅ ============================================\n');
  console.log('💡 Tips:');
  console.log('   - Image generation uses OpenRouter API with GPT-5 Image Mini (FORCED)');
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


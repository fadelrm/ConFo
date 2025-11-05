#!/usr/bin/env node

// Comprehensive test for OpenRouter GPT-5 Image Mini image generation
// Usage: OPENROUTER_API_KEY=your-key node test-image-api.js

import fetch from 'node-fetch';

const API_KEY = process.env.OPENROUTER_API_KEY;
const BACKEND_URL = 'http://localhost:5000';

if (!API_KEY || API_KEY === 'your-key') {
  console.error('❌ Please set OPENROUTER_API_KEY environment variable');
  console.error('   Example: OPENROUTER_API_KEY=sk-or-v1-... node test-image-api.js');
  process.exit(1);
}

async function testDirectOpenRouter() {
  console.log('\n🧪 Test 1: Direct OpenRouter API Call\n');
  
  const url = 'https://openrouter.ai/api/v1/chat/completions';
  const payload = {
    model: 'openai/gpt-5-image-mini',
    messages: [
      {
        role: 'user',
        content: 'Generate an image: A beautiful sunset over mountains'
      }
    ],
    modalities: ['image'],
    image_size: '1024x1024',
    n: 1
  };
  
  try {
    console.log('Calling OpenRouter API directly...');
    console.log('Payload:', JSON.stringify(payload, null, 2));
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
        'HTTP-Referer': 'https://test.com',
        'X-Title': 'Test'
      },
      body: JSON.stringify(payload)
    });
    
    const data = await response.json();
    
    console.log('\nResponse Status:', response.status);
    console.log('Response Structure:', JSON.stringify(data, null, 2));
    
    if (data.choices && data.choices[0]) {
      const message = data.choices[0].message;
      console.log('\nMessage Content:', typeof message.content === 'string' ? message.content.substring(0, 200) : message.content);
      
      if (message.images) {
        console.log('\n✅ Images found in response:', message.images);
      } else {
        console.log('\n⚠️  No images array in response');
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

async function testBackendAPI() {
  console.log('\n🧪 Test 2: Backend API Endpoint\n');
  
  try {
    const response = await fetch(`${BACKEND_URL}/api/generate-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-OpenRouter-API-Key': API_KEY
      },
      body: JSON.stringify({
        prompt: 'A beautiful sunset over mountains',
        aspectRatio: '1:1'
      })
    });
    
    const data = await response.json();
    
    console.log('Response Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (data.generatedImages && data.generatedImages.length > 0) {
      console.log('\n✅ Image generation successful!');
    } else if (data.error) {
      console.log('\n❌ Error:', data.error.message);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

async function testHealthCheck() {
  console.log('\n🧪 Test 0: Health Check\n');
  
  try {
    const response = await fetch(`${BACKEND_URL}/api/health`);
    const data = await response.json();
    console.log('✅ Health check:', data);
    return true;
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('═══════════════════════════════════════════════════════');
  console.log('🧪 Comprehensive Image Generation Test Suite');
  console.log('═══════════════════════════════════════════════════════');
  
  const healthOk = await testHealthCheck();
  if (!healthOk) {
    console.error('\n❌ Backend not running. Please start it first:');
    console.error('   npm run server');
    return;
  }
  
  await testDirectOpenRouter();
  await testBackendAPI();
  
  console.log('\n═══════════════════════════════════════════════════════');
  console.log('✅ All tests completed!');
  console.log('═══════════════════════════════════════════════════════\n');
}

runAllTests().catch(console.error);


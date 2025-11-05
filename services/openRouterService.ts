// OpenRouter Service
// This service provides the same interface as geminiService but uses OpenRouter API

import { ContentIdea, Persona, TwitterPost } from "../types";
import { isModelAvailable } from './openRouterModels';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Get API key from localStorage
const getApiKey = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('openrouter_api_key');
};

/**
 * Helper function to make requests to OpenRouter API
 */
const makeOpenRouterRequest = async (
  model: string,
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
  options?: {
    temperature?: number;
    max_tokens?: number;
    response_format?: { type: 'json_object' | 'text' };
  }
): Promise<string> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('OpenRouter API key not found. Please add your API key in Settings.');
  }

        // Validate model is available (check cache first to avoid API call)
        // Skip validation for Gemini models (they're not on OpenRouter)
        if (!model.includes('gemini') && !model.includes('google/gemini')) {
          try {
            const modelAvailable = await isModelAvailable(model);
            if (!modelAvailable) {
              throw new Error(`Model "${model}" is not available on OpenRouter. Please check your model selection in Settings or try a different model.`);
            }
          } catch (error: any) {
            // If model check fails and it's not a Gemini model, warn but continue
            if (!error.message.includes('not available')) {
              console.warn('Model availability check failed, proceeding with API call:', error.message);
            } else {
              throw error; // Re-throw if model is explicitly not available
            }
          }
        } else {
          // Gemini models are not on OpenRouter, this is an error
          throw new Error(`Model "${model}" is not available on OpenRouter. Gemini models should use the Gemini API directly. Please select a valid OpenRouter model in Settings.`);
        }

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Content Forge AI'
    },
    body: JSON.stringify({
      model,
      messages,
      ...options
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: { message: response.statusText } }));
    const errorMessage = errorData.error?.message || `OpenRouter API Error: ${response.statusText}`;
    
    // Better error messages for common issues
    if (errorMessage.includes('No endpoints found') || errorMessage.includes('not found')) {
      throw new Error(`Model "${model}" is not available on OpenRouter. Please select a different model in Settings or check if the model ID is correct.`);
    }
    
    throw new Error(errorMessage);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
};

/**
 * Helper function to safely parse JSON response
 */
const getJsonResponse = <T>(responseText: string | undefined): T => {
  if (!responseText) {
    throw new Error("API returned an empty response.");
  }
  try {
    // The response might be in a markdown JSON block, so we clean it.
    const cleanJson = responseText.replace(/^```json/, '').replace(/```$/, '').trim();
    return JSON.parse(cleanJson) as T;
  } catch (e) {
    console.error("Failed to parse JSON response:", responseText);
    throw new Error("Invalid JSON format received from the API.");
  }
};

/**
 * Generate content ideas
 */
export const generateContentIdeas = async (
  model: string,
  pillars: string,
  audience: string,
  count: number,
  context: string
): Promise<ContentIdea[]> => {
  const prompt = `
    You are an expert content strategist. Your task is to generate ${count} viral content ideas for social media.

    **Content Strategy Details:**
    - **Content Pillars:** ${pillars}
    - **Target Audience:** ${audience}
    ${context ? `- **Additional Context:** ${context}` : ""}

    **Instructions:**
    1.  Brainstorm ${count} unique and engaging content ideas that align with the provided strategy.
    2.  For each idea, provide a catchy 'title' and a brief 'description' explaining the concept.
    3.  Assign each idea to one of the specified content pillars.
    4.  Ensure the output is a valid JSON object containing a single key "ideas", which is an array of idea objects. Each object must have "title", "description", and "pillar" keys.
    5.  The ideas should be creative, relevant to the audience, and have a high potential for engagement.
    6.  Do not include any text or markdown formatting outside of the main JSON object.
    7.  IMPORTANT: All output content (title, description, pillar) MUST be in Bahasa Indonesia.
  `;

  try {
    const response = await makeOpenRouterRequest(
      model,
      [{ role: 'user', content: prompt }],
      {
        response_format: { type: 'json_object' }
      }
    );

    const jsonResponse = getJsonResponse<{ ideas: ContentIdea[] }>(response);
    return jsonResponse.ideas || [];
  } catch (error) {
    console.error("Error generating content ideas:", error);
    throw error;
  }
};

/**
 * Expand content - generates 3 variations for X_Threads_Short, single output for others
 */
export const expandContent = async (
  model: string,
  idea: ContentIdea,
  platform?: string,
  dataSources?: Array<{ tags: string[]; content: string; name: string; status?: string }>,
  generateVariations?: boolean
): Promise<string | string[]> => {
  // Get relevant data sources based on platform tag
  const platformTag = platform?.toLowerCase().replace('/', '-').replace(' ', '-') || 'generic';
  const platformTagAlt = platform?.toLowerCase() || 'generic';
  const relevantDataSources = (dataSources || []).filter(ds => {
    const status = ds.status || 'active';
    if (status !== 'active') return false;
    const tags = ds.tags.map(t => t.toLowerCase());
    return tags.includes(platformTag) || tags.includes(platformTagAlt) || tags.includes('generic') || (tags.includes('x/twitter') && platformTagAlt === 'twitter');
  });
  
  const dataSourcesContext = relevantDataSources.length > 0 
    ? `\n\n**Relevant Training Data (from ${relevantDataSources.length} source(s)):**\n${relevantDataSources.map((ds, i) => `${i + 1}. ${ds.name}:\n${ds.content.substring(0, 500)}${ds.content.length > 500 ? '...' : ''}`).join('\n\n')}`
    : '';

  // Import platform prompts dynamically to avoid circular dependency
  let prompt: string;
  
  if (platform && platform !== 'Generic') {
    try {
      const { getPlatformExpansionPrompt } = await import('./platformPrompts');
      prompt = getPlatformExpansionPrompt(idea, platform as any);
    } catch (error) {
      console.warn('Failed to load platform-specific prompt, using generic:', error);
      prompt = `
        You are a professional content creator. Your task is to expand the following content idea into a short, engaging article or script (around 150-200 words) optimized for ${platform}.

        **Content Idea:**
        - **Title:** ${idea.title}
        - **Description:** ${idea.description}
        - **Pillar:** ${idea.pillar}

        **Instructions:**
        1.  Write a compelling piece of content based on the idea, optimized for ${platform}.
        2.  The tone should be engaging and informative, appropriate for ${platform} audience.
        3.  Structure the content with a clear beginning, middle, and end, following ${platform} best practices.
        4.  Do not include a title or headings in your response. Just provide the body of the content.
        5.  Focus on providing value to the reader.
        6.  ${dataSourcesContext ? 'Use the training data provided above to inform your content style, tone, and examples. Reference relevant information from the training data when appropriate.' : ''}
        7.  IMPORTANT: The entire output article/script MUST be written in Bahasa Indonesia.
      `;
    }
  } else {
    prompt = `
      You are a professional content creator. Your task is to expand the following content idea into a short, engaging article or script (around 150-200 words).

      **Content Idea:**
      - **Title:** ${idea.title}
      - **Description:** ${idea.description}
      - **Pillar:** ${idea.pillar}

      **Instructions:**
      1.  Write a compelling piece of content based on the idea.
      2.  The tone should be engaging and informative.
      3.  Structure the content with a clear beginning, middle, and end.
      4.  Do not include a title or headings in your response. Just provide the body of the content.
      5.  Focus on providing value to the reader.
      6.  ${dataSourcesContext ? 'Use the training data provided above to inform your content style, tone, and examples. Reference relevant information from the training data when appropriate.' : ''}
      7.  IMPORTANT: The entire output article/script MUST be written in Bahasa Indonesia.
    `;
  }

  try {
    // Special handling for X_Threads_Short: generate 3 variations
    if (platform === 'X_Threads_Short' && generateVariations) {
      const variationsPrompt = prompt + `

================================================================================
IMPORTANT: Generate EXACTLY 3 DIFFERENT variations of the content above.
Each variation should:
- Be a complete, standalone single post (max 280 characters)
- Use different hooks, angles, or approaches
- All variations must be in Bahasa Indonesia
- NO metadata, NO analysis, NO explanations
- Output format: Number each variation (1., 2., 3.) followed by the post text only

Output format:
1. [First variation post text]
2. [Second variation post text]
3. [Third variation post text]

Generate the 3 variations now:
`;

      const response = await makeOpenRouterRequest(
        model,
        [{ role: 'user', content: variationsPrompt }]
      );
      
      // Parse the response to extract 3 variations
      const variations = parseVariations(response);
      return variations.length > 0 ? variations : [cleanOutput(response)];
    }
    
    // Regular single output for other platforms
    const response = await makeOpenRouterRequest(
      model,
      [{ role: 'user', content: prompt }]
    );
    
    // Clean response: remove any metadata or analysis
    const cleanedResponse = cleanOutput(response);
    return cleanedResponse;
  } catch (error) {
    console.error("Error expanding content:", error);
    throw error;
  }
};

/**
 * Parse variations from response (handles numbered format)
 */
function parseVariations(response: string): string[] {
  const variations: string[] = [];
  const lines = response.split('\n');
  let currentVariation = '';
  
  for (const line of lines) {
    const trimmed = line.trim();
    // Check if line starts with number (1., 2., 3., etc.)
    const numberedMatch = trimmed.match(/^(\d+)\.\s*(.+)$/);
    
    if (numberedMatch) {
      // Save previous variation if exists
      if (currentVariation) {
        variations.push(currentVariation.trim());
      }
      // Start new variation
      currentVariation = numberedMatch[2];
    } else if (trimmed && !trimmed.match(/^(METADATA|Character count|Hook:|Proof:|Suggested)/i)) {
      // Continue current variation (ignore metadata lines)
      if (currentVariation) {
        currentVariation += ' ' + trimmed;
      } else {
        currentVariation = trimmed;
      }
    }
  }
  
  // Add last variation
  if (currentVariation) {
    variations.push(currentVariation.trim());
  }
  
  // If parsing failed, try to split by double newlines or numbered patterns
  if (variations.length === 0) {
    const splitByNumbers = response.split(/(?=\d+\.)/);
    for (const part of splitByNumbers) {
      const cleaned = part.replace(/^\d+\.\s*/, '').trim();
      if (cleaned && !cleaned.match(/^(METADATA|Character count|Hook:|Proof:|Suggested)/i)) {
        variations.push(cleaned);
      }
    }
  }
  
  // If still no variations, return array with single cleaned response
  if (variations.length === 0) {
    return [cleanOutput(response)];
  }
  
  return variations.slice(0, 3); // Max 3 variations
}

/**
 * Clean output: remove metadata, analysis, and markdown formatting
 * Export for use in other services
 */
export function cleanOutput(text: string): string {
  if (!text) return '';
  
  let cleaned = text;
  
  // Remove metadata sections
  cleaned = cleaned.replace(/\*\*METADATA:\*\*\s*\n[\s\S]*?(?=\n\n|\n$|$)/gi, '');
  cleaned = cleaned.replace(/METADATA:[\s\S]*?(?=\n\n|\n$|$)/gi, '');
  
  // Remove character count
  cleaned = cleaned.replace(/\*\*Character count:\*\*\s*\d+\/\d+.*?\n/gi, '');
  cleaned = cleaned.replace(/Character count:\s*\d+\/\d+.*?\n/gi, '');
  
  // Remove analysis sections (Hook, Proof, etc.)
  cleaned = cleaned.replace(/\*\*Hook:\*\*\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/Hook:\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/\*\*Proof:\*\*\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/Proof:\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/\*\*Curiosity loop:\*\*\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/Curiosity loop:\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/\*\*Emotional resonance:\*\*\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/Emotional resonance:\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/\*\*Authority signal:\*\*\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/Authority signal:\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/\*\*Shareability:\*\*\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/Shareability:\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/\*\*CTA:\*\*\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/CTA:\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/\*\*Engagement driver:\*\*\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/Engagement driver:\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/\*\*Suggested add-on:\*\*\s*[^\n]+\n/gi, '');
  cleaned = cleaned.replace(/Suggested add-on:\s*[^\n]+\n/gi, '');
  
  // Remove markdown formatting
  cleaned = cleaned.replace(/\*\*/g, '');
  cleaned = cleaned.replace(/\*\s/g, '');
  
  // Remove leading/trailing whitespace
  cleaned = cleaned.trim();
  
  // Remove multiple consecutive newlines
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
  
  return cleaned;
}

/**
 * Rewrite content with persona
 */
export const rewriteWithPersona = async (
  model: string,
  content: string,
  persona: Persona
): Promise<string> => {
  const prompt = `
    You are a master of voice and tone. Your task is to rewrite the following text to embody the specified persona.

    **Persona:**
    - **Name:** ${persona.name}
    - **Description:** ${persona.description}

    **Original Content:**
    ---
    ${content}
    ---

    **Instructions:**
    1.  Thoroughly understand the persona's characteristics.
    2.  Rewrite the original content to perfectly match the persona's voice, tone, and style.
    3.  Maintain the core message and information of the original content.
    4.  Provide only the rewritten text in your response.
    5.  IMPORTANT: The rewritten text MUST be in Bahasa Indonesia.
  `;

  try {
    const response = await makeOpenRouterRequest(
      model,
      [{ role: 'user', content: prompt }]
    );
    return response;
  } catch (error) {
    console.error("Error rewriting content:", error);
    throw error;
  }
};


/**
 * Generate image using OpenRouter API with ChatGPT 5 Imagen Mini (DALL-E 3)
 * Uses backend proxy to avoid CORS and handle OpenRouter API correctly
 */
export const generateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('OpenRouter API key not found. Please add your API key in Settings.');
  }

  // Use backend proxy to call OpenRouter API (OpenRouter doesn't have direct /v1/images/generations endpoint)
  // Backend will handle the actual OpenRouter API call
  const getBackendUrl = () => {
    if (typeof window === 'undefined') return 'http://localhost:5000';
    
    // Priority 1: Use VITE_BACKEND_URL if set at build time
    if (import.meta.env.VITE_BACKEND_URL) {
      return import.meta.env.VITE_BACKEND_URL;
    }
    
    // Priority 2: If in production (not localhost), use same origin
    // Backend should be proxied via web server at /api
    const isProduction = window.location.hostname !== 'localhost' && 
                         window.location.hostname !== '127.0.0.1' &&
                         !window.location.hostname.includes('192.168.') &&
                         !window.location.hostname.includes('10.0.');
    
    if (isProduction) {
      // In production, backend is proxied via OpenLiteSpeed at /api
      return window.location.origin;
    }
    
    // Priority 3: Development - use localhost:5000 directly
    const backendPort = import.meta.env.VITE_BACKEND_PORT || '5000';
    return `http://localhost:${backendPort}`;
  };
  
  const backendUrl = getBackendUrl();
  const proxyEndpoint = `${backendUrl}/api/generate-image`;
  
  console.log('[Image Generation] Using backend proxy:', proxyEndpoint);
  
  try {
    // Send request to backend proxy with OpenRouter API key in header
    const response = await fetch(proxyEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-OpenRouter-API-Key': apiKey.trim(), // Send API key to backend
      },
      body: JSON.stringify({ 
        prompt,
        aspectRatio 
      }), 
    });

    // Check if response is OK before parsing JSON
    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      try {
        const text = await response.text();
        if (!text) {
          throw new Error('Empty response from backend');
        }
        data = JSON.parse(text);
      } catch (parseError) {
        console.error('[Image Generation] Failed to parse JSON response:', parseError);
        throw new Error(`Backend returned invalid JSON. Status: ${response.status}. Check backend logs.`);
      }
    } else {
      // If not JSON, try to get text error
      const text = await response.text();
      throw new Error(`Backend error (${response.status}): ${text || response.statusText}`);
    }

    if (!response.ok) {
      // Handle error from backend
      const errorMessage = data.error?.message || data.message || `Backend error: ${response.statusText}`;
      console.error("[Image Generation] Error dari backend:", errorMessage);
      
      if (errorMessage.includes('API key') || errorMessage.includes('invalid') || errorMessage.includes('not found')) {
        throw new Error(
          `OpenRouter API key error: ${errorMessage}. ` +
          'Please check your API key in Settings → OpenRouter API Key.'
        );
      }
      
      if (errorMessage.includes('model') || errorMessage.includes('not found') || errorMessage.includes('does not exist')) {
        throw new Error(
          `Image generation model not available: ${errorMessage}. ` +
          'Please check if DALL-E 3 is available via OpenRouter.'
        );
      }
      
      throw new Error(`Backend error: ${errorMessage}`);
    }

    // Handle response structure from backend
    // Backend returns: { generatedImages: [{ image: { imageBytes: "..." } }] }
    if (data.generatedImages && data.generatedImages.length > 0) {
      const image = data.generatedImages[0];
      
      // Check different possible response structures
      if (image.image?.imageBytes) {
        console.log('[Image Generation] Image found in response!');
        return image.image.imageBytes;
      } else if (image.imageBytes) {
        console.log('[Image Generation] Image found in response (alternate format)!');
        return image.imageBytes;
      } else if (image.image?.data) {
        return image.image.data;
      } else if (image.data) {
        return image.data;
      } else if (image.imageUrl) {
        // If URL is returned, use backend proxy to fetch
        try {
          const backendUrl = getBackendUrl();
          const proxyResponse = await fetch(`${backendUrl}/api/fetch-image`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ url: image.imageUrl })
          });
          
          if (proxyResponse.ok) {
            const proxyData = await proxyResponse.json();
            return proxyData.base64 || proxyData.image;
          }
        } catch (fetchError) {
          console.error('[Image Generation] Failed to fetch image from URL:', fetchError);
        }
      }
      
      console.error('[Image Generation] Unexpected response structure:', image);
      throw new Error("Backend returned unexpected image format.");
    }
    
    throw new Error("Backend did not return any images. Check backend logs for details.");
    
  } catch (error: any) {
    console.error("[Image Generation] Full error:", error);
    
    // Handle network errors (backend tidak berjalan)
    if (
      error.message?.includes('Failed to fetch') || 
      error.message?.includes('NetworkError') || 
      error.message?.includes('fetch') ||
      error.message?.includes('ERR_CONNECTION_REFUSED') ||
      error.message?.includes('connection refused')
    ) {
      const isProduction = typeof window !== 'undefined' && 
                          window.location.hostname !== 'localhost' && 
                          window.location.hostname !== '127.0.0.1' &&
                          !window.location.hostname.includes('192.168.') &&
                          !window.location.hostname.includes('10.0.');
      
      if (isProduction) {
        throw new Error(
          `❌ Cannot connect to backend server at ${backendUrl}\n\n` +
          `🔧 Backend server harus berjalan di production server.\n` +
          `   Pastikan:\n` +
          `   1. Backend server running via PM2 atau systemd\n` +
          `   2. Backend accessible via /api proxy di OpenLiteSpeed\n` +
          `   3. Check backend logs untuk error details\n` +
          `   4. Test: curl ${backendUrl}/api/health`
        );
      } else {
        throw new Error(
          `❌ Cannot connect to backend server at ${backendUrl}\n\n` +
          `🔧 Cara memperbaiki:\n` +
          `   1. Buka terminal baru\n` +
          `   2. Masuk ke folder project\n` +
          `   3. Jalankan: npm run server\n` +
          `   4. Pastikan terminal menunjukkan: "🚀 Backend proxy server running"\n` +
          `   5. Atau gunakan: npm run dev:full (untuk jalankan backend + frontend)\n\n` +
          `💡 Backend proxy WAJIB berjalan untuk image generation (menghindari CORS error)`
        );
      }
    }
    
    // Jika error sudah di-format dengan baik, throw langsung
    if (error.message && (
      error.message.includes('API key') ||
      error.message.includes('model') ||
      error.message.includes('Backend error') ||
      error.message.includes('Cannot connect') ||
      error.message.includes('rate limit') ||
      error.message.includes('quota')
    )) {
      throw error;
    }
    
    // Generic error fallback
    const errorMessage = error.message || 'Unknown error occurred';
    throw new Error(
      `Image generation failed: ${errorMessage}. ` +
      'Make sure: 1) Backend proxy is running (`npm run server`), ' +
      '2) OpenRouter API key is set in Settings, ' +
      '3) API key has access to DALL-E 3 via OpenRouter.'
    );
  }
};

/**
 * Rephrase content
 */
export const rephraseContent = async (
  model: string,
  content: string
): Promise<string> => {
  const prompt = `
    You are an expert copy editor. Your task is to rephrase the following text to be more engaging, clear, and impactful for a social media audience.

    **Original Content:**
    ---
    ${content}
    ---

    **Instructions:**
    1.  Improve the clarity, flow, and readability of the text.
    2.  Strengthen the language to make it more compelling.
    3.  Maintain the original core message and intent.
    4.  Provide only the rephrased text as your response.
    5.  IMPORTANT: The rephrased text MUST be in Bahasa Indonesia.
  `;

  try {
    const response = await makeOpenRouterRequest(
      model,
      [{ role: 'user', content: prompt }]
    );
    return response;
  } catch (error) {
    console.error("Error rephrasing content:", error);
    throw error;
  }
};

/**
 * Shorten content
 */
export const shortenContent = async (
  model: string,
  content: string
): Promise<string> => {
  const prompt = `
    You are an expert copy editor. Your task is to shorten the following text, making it more concise and to the point without losing its core meaning.

    **Original Content:**
    ---
    ${content}
    ---

    **Instructions:**
    1.  Reduce the word count significantly.
    2.  Remove filler words and redundant phrases.
    3.  Maintain the original core message and intent.
    4.  Provide only the shortened text as your response.
    5.  IMPORTANT: The shortened text MUST be in Bahasa Indonesia.
  `;

  try {
    const response = await makeOpenRouterRequest(
      model,
      [{ role: 'user', content: prompt }]
    );
    return response;
  } catch (error) {
    console.error("Error shortening content:", error);
    throw error;
  }
};

/**
 * Expand edited content
 */
export const expandEditedContent = async (
  model: string,
  content: string
): Promise<string> => {
  const prompt = `
    You are an expert content writer. Your task is to expand upon the following text, adding more detail, examples, or explanations to make it more comprehensive.

    **Original Content:**
    ---
    ${content}
    ---

    **Instructions:**
    1.  Elaborate on the existing points.
    2.  Add relevant details, examples, or context.
    3.  Maintain the original core message and intent, but with more depth.
    4.  Provide only the expanded text as your response.
    5.  IMPORTANT: The expanded text MUST be in Bahasa Indonesia.
  `;

  try {
    const response = await makeOpenRouterRequest(
      model,
      [{ role: 'user', content: prompt }]
    );
    return response;
  } catch (error) {
    console.error("Error expanding content:", error);
    throw error;
  }
};


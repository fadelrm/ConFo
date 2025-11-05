import { GoogleGenAI, Type } from "@google/genai";
// FIX: Correctly import types from the now-fixed types.ts file.
import { ContentIdea, Persona, TwitterPost } from "../types";

/**
 * Get Gemini API key for image generation (BYOK support)
 * Priority: localStorage (BYOK) > process.env (default)
 */
const getGeminiApiKeyForImage = (): string => {
  if (typeof window !== 'undefined') {
    // Check for BYOK Gemini API key in localStorage
    const byokKey = localStorage.getItem('gemini_api_key_image');
    if (byokKey && byokKey.trim()) {
      return byokKey.trim();
    }
  }
  // Fallback to environment variable
  return process.env.API_KEY || process.env.GEMINI_API_KEY || '';
};

/**
 * Test Gemini API key validity
 * Uses a simple, free-tier compatible model to validate the key
 */
export const testGeminiApiKey = async (apiKey: string): Promise<{ valid: boolean; message: string; model?: string }> => {
  if (!apiKey || !apiKey.trim()) {
    return { valid: false, message: 'API key is empty' };
  }

  try {
    // Use free tier model for testing (gemini-2.0-flash-exp or gemini-1.5-flash)
    const testClient = new GoogleGenAI({ apiKey: apiKey.trim() });
    const testModel = 'gemini-2.0-flash-exp'; // Free tier model
    
    // Simple test: generate a short response
    const response = await testClient.models.generateContent({
      model: testModel,
      contents: 'Say "OK" if you can read this.',
      config: {
        maxOutputTokens: 10,
      }
    });

    if (response.text && response.text.trim()) {
      return { 
        valid: true, 
        message: `API key is valid! Successfully tested with ${testModel} (free tier)`, 
        model: testModel 
      };
    } else {
      return { valid: false, message: 'API key returned empty response' };
    }
  } catch (error: any) {
    const errorMessage = error.message || 'Unknown error';
    const errorDetails = error.error || {};
    const apiError = errorDetails.error || {};
    
    // Handle specific error types
    if (errorMessage.includes('API_KEY') || errorMessage.includes('API key') || apiError.code === 401 || apiError.code === 403) {
      return { valid: false, message: 'Invalid API key. Please check your key and try again.' };
    }
    
    if (errorMessage.includes('billing') || apiError.message?.includes('billing')) {
      return { 
        valid: false, 
        message: 'API key requires billing. For image generation, use a key with billing enabled. For testing, free tier keys work fine.' 
      };
    }
    
    if (apiError.message) {
      return { valid: false, message: `API Error: ${apiError.message}` };
    }
    
    return { valid: false, message: `Connection failed: ${errorMessage}` };
  }
};

// Initialize the Gemini client, which automatically uses the API key from the environment.
// For image generation, we'll create a separate instance with BYOK key
const getImageGenerationClient = () => {
  const apiKey = getGeminiApiKeyForImage();
  if (!apiKey) {
    throw new Error('Gemini API key not found. Please configure your Gemini API key in Settings for image generation.');
  }
  return new GoogleGenAI({ apiKey });
};

// Regular client for other operations (uses env var)
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

/**
 * A helper function to safely parse a JSON string from the Gemini API.
 * It handles potential markdown code blocks around the JSON.
 * @param responseText The raw text response from the API.
 * @returns A parsed JSON object of type T.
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
    7.  IMPORTANT: All titles and descriptions MUST be in Bahasa Indonesia.
  `;

  try {
    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              ideas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                                pillar: { type: Type.STRING }
                  },
                            required: ["title", "description", "pillar"]
                        }
                    }
            },
            required: ["ideas"],
            }
        }
      });

    const jsonResponse = getJsonResponse<{ ideas: ContentIdea[] }>(response.text);
    return jsonResponse.ideas || [];
  } catch (error) {
    console.error("Error generating content ideas:", error);
    throw error;
  }
};

export const expandContent = async (
  model: string,
  idea: ContentIdea,
  platform?: string,
  dataSources?: Array<{ tags: string[]; content: string; name: string; status?: string }>
): Promise<string> => {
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
    const response = await ai.models.generateContent({ model, contents: prompt });
    // Clean output: remove metadata and analysis
    const { cleanOutput } = await import('./openRouterService');
    return cleanOutput(response.text);
  } catch (error) {
    console.error("Error expanding content:", error);
    throw error;
  }
};

export const expandContentIdea = async (
  idea: ContentIdea,
  model: string,
  pillar: string,
  audience: string,
  context: string
): Promise<string> => {
  const prompt = `
    You are a professional content creator. Your task is to expand the following content idea into a short, engaging article or script (around 150-200 words).

    **Content Idea:**
    - **Title:** ${idea.title}
    - **Description:** ${idea.description}
    - **Pillar:** ${pillar}

    **Target Audience:** ${audience}
    ${context ? `**Additional Context:** ${context}` : ""}

    **Instructions:**
    1.  Write a compelling piece of content based on the idea.
    2.  The tone should be engaging and informative.
    3.  Structure the content with a clear beginning, middle, and end.
    4.  Do not include a title or headings in your response. Just provide the body of the content.
    5.  Focus on providing value to the reader.
    6.  IMPORTANT: The entire output article/script MUST be written in Bahasa Indonesia.
  `;
  
  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error expanding content idea:", error);
    throw error;
  }
};

export const rewriteWithPersona = async (
  model: string,
  content: string,
  persona: Persona
): Promise<string> => {
  const prompt = `
    You are ${persona.name}. ${persona.description}

    Your task is to rewrite the following content in your unique voice and style while maintaining the core message.

    **Original Content:**
    ---
    ${content}
    ---

    **Instructions:**
    1.  Rewrite the content in ${persona.name}'s voice and style.
    2.  Maintain the core message and key information.
    3.  Adapt the tone, vocabulary, and structure to match ${persona.name}'s personality.
    4.  Do not include a title or headings. Just provide the rewritten content.
    5.  IMPORTANT: The rewritten content MUST be in Bahasa Indonesia.
  `;

  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error rewriting with persona:", error);
    throw error;
  }
};

export const generateTwitterPost = async (
  content: string,
  model: string,
  tone: string,
  hashtags: string[]
): Promise<TwitterPost> => {
  const prompt = `
    You are a Twitter/X copywriter. Your task is to convert the following content into an engaging tweet.

    **Original Content:**
    ---
    ${content}
    ---

    **Tone:** ${tone}
    **Hashtags to include:** ${hashtags.join(', ')}

    **Instructions:**
    1.  Create an engaging tweet based on the content.
    2.  Keep it under 280 characters.
    3.  Include the specified hashtags naturally.
    4.  Match the requested tone.
    5.  The final output MUST be a valid JSON object with a single key "tweet" containing the tweet text. Do not include markdown formatting.
    6.  IMPORTANT: The tweet text MUST be in Bahasa Indonesia.
  `;

  try {
    const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    tweet: { type: Type.STRING }
                },
                required: ["tweet"],
            }
        }
    });

    const jsonResponse = getJsonResponse<{ tweet: string }>(response.text);
    return {
        text: jsonResponse.tweet || "",
        hashtags: hashtags,
        timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("Error generating Twitter post:", error);
    throw error;
  }
};


export const generateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
  // Image generation now uses OpenRouter API instead of Gemini
  // Redirect to OpenRouter service
  const { generateImage: openRouterGenerateImage } = await import('./openRouterService');
  return openRouterGenerateImage(prompt, aspectRatio);
};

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
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error rephrasing content:", error);
    throw error;
  }
};

export const shortenContent = async (
  model: string,
  content: string
): Promise<string> => {
  const prompt = `
    You are a copy editor. Your task is to shorten the following text while keeping the most important information and maintaining its impact.

    **Original Content:**
    ---
    ${content}
    ---

    **Instructions:**
    1.  Condense the text to about 50% of its original length.
    2.  Keep the most important information and key points.
    3.  Maintain the core message and tone.
    4.  Ensure the shortened version is still coherent and impactful.
    5.  Provide only the shortened text as your response.
    6.  IMPORTANT: The shortened text MUST be in Bahasa Indonesia.
  `;

  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error shortening content:", error);
    throw error;
  }
};

export const expandEditedContent = async (
  model: string,
  content: string
): Promise<string> => {
  const prompt = `
    You are a content creator. Your task is to expand the following text to make it more detailed and comprehensive while maintaining its core message.

    **Original Content:**
    ---
    ${content}
    ---

    **Instructions:**
    1.  Expand the text to about 150% of its original length.
    2.  Add more detail, context, and depth.
    3.  Maintain the core message and tone.
    4.  Ensure the expanded version flows naturally.
    5.  Provide only the expanded text as your response.
    6.  IMPORTANT: The expanded text MUST be in Bahasa Indonesia.
  `;

  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error expanding content:", error);
    throw error;
  }
};

export const chatWithAI = async (
  messages: { role: string; parts: { text: string }[] }[],
  model: string
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model,
      contents: messages.map(msg => ({
        role: msg.role as 'user' | 'assistant' | 'system',
        parts: msg.parts
      }))
    });
    return response.text;
  } catch (error) {
    console.error("Error in chat with AI:", error);
    throw error;
  }
};

export const getAIBrainResponse = async (
  query: string,
  model: string,
  dataSources: string[]
): Promise<string> => {
  const dataSourcesText = dataSources.length > 0 
    ? `\n\n**Available Data Sources:**\n${dataSources.map((ds, i) => `${i + 1}. ${ds}`).join('\n')}`
    : '';

  const prompt = `
    You are an AI assistant with access to multiple data sources. Your task is to provide a comprehensive answer to the following query.

    **Query:**
    ${query}
    ${dataSourcesText}

    **Instructions:**
    1.  Provide a detailed and informative answer.
    2.  Reference relevant data sources if applicable.
    3.  Be clear, concise, and accurate.
    4.  IMPORTANT: The response MUST be in Bahasa Indonesia.
  `;

  try {
    const response = await ai.models.generateContent({ model, contents: prompt });
    return response.text;
  } catch (error) {
    console.error("Error getting AI brain response:", error);
    throw error;
  }
};

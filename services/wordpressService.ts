// WordPress REST API Service Wrapper
// This file replaces direct Gemini API calls with WordPress REST API calls for security

import { ContentIdea, Persona } from "../types";

const WORDPRESS_API_ROOT = (window as any).wpApiSettings?.root || '/wp-json';
const PLUGIN_NAMESPACE = 'content-forge-ai/v1';

/**
 * Helper function to make WordPress REST API calls
 */
const wpApiCall = async (endpoint: string, method: string = 'POST', body?: any): Promise<any> => {
  const url = `${WORDPRESS_API_ROOT}/${PLUGIN_NAMESPACE}/${endpoint}`;
  
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-WP-Nonce': (window as any).wpApiSettings?.nonce || '',
    },
    credentials: 'same-origin',
  };

  if (body && method !== 'GET') {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: response.statusText }));
      throw new Error(errorData.message || `API error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error: any) {
    console.error(`WordPress API Error (${endpoint}):`, error);
    throw error;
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
  const response = await wpApiCall('generate-ideas', 'POST', {
    model,
    pillars,
    audience,
    count,
    context,
  });
  return response.ideas || [];
};

/**
 * Expand content
 */
export const expandContent = async (
  model: string,
  idea: ContentIdea,
  platform?: string
): Promise<string> => {
  const response = await wpApiCall('expand-content', 'POST', {
    model,
    idea,
    platform,
  });
  return response.content || '';
};

/**
 * Rewrite content with persona
 */
export const rewriteWithPersona = async (
  model: string,
  content: string,
  persona: Persona
): Promise<string> => {
  const response = await wpApiCall('rewrite-persona', 'POST', {
    model,
    content,
    persona,
  });
  return response.content || '';
};


/**
 * Generate image
 */
export const generateImage = async (prompt: string, aspectRatio: string): Promise<string> => {
  const response = await wpApiCall('generate-image', 'POST', {
    prompt,
    aspectRatio,
  });
  return response.imageData || '';
};

/**
 * Rephrase content
 */
export const rephraseContent = async (
  model: string,
  content: string
): Promise<string> => {
  const response = await wpApiCall('rephrase-content', 'POST', {
    model,
    content,
  });
  return response.content || '';
};

/**
 * Shorten content
 */
export const shortenContent = async (
  model: string,
  content: string
): Promise<string> => {
  const response = await wpApiCall('shorten-content', 'POST', {
    model,
    content,
  });
  return response.content || '';
};

/**
 * Expand edited content
 */
export const expandEditedContent = async (
  model: string,
  content: string
): Promise<string> => {
  const response = await wpApiCall('expand-edited-content', 'POST', {
    model,
    content,
  });
  return response.content || '';
};



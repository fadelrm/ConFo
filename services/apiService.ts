// API Service Selector
// This module exports a function to get the appropriate API service based on environment

import * as geminiService from './geminiService';
import * as wordpressService from './wordpressService';
import * as openRouterService from './openRouterService';

/**
 * Get the appropriate API service based on environment and configuration
 * 
 * PRIORITY ORDER:
 * 1. WordPress (if window.wpApiSettings exists - server-side proxy)
 * 2. OpenRouter (if openrouter_api_key exists - DEFAULT for ALL text operations)
 * 3. Gemini (fallback only if no OpenRouter key)
 * 
 * IMPORTANT RULES:
 * - Image generation ALWAYS uses Gemini API directly via geminiService.generateImage()
 * - Image generation NEVER goes through this selector
 * - OpenRouter is DEFAULT for all text operations when API key exists
 * - Check localStorage.getItem('openrouter_api_key') to verify OpenRouter is active
 */
export const getApiService = () => {
  if (typeof window === 'undefined') return geminiService;
  
  // WordPress takes priority (for server-side proxy)
  const isWordPress = (window as any).wpApiSettings;
  if (isWordPress) {
    return wordpressService;
  }
  
  // OpenRouter is DEFAULT for all text generation operations when API key exists
  const openRouterKey = localStorage.getItem('openrouter_api_key');
  if (openRouterKey && openRouterKey.trim()) {
    return openRouterService;
  }
  
  // Only fallback to Gemini if no OpenRouter key
  return geminiService;
};

/**
 * Get image generation service (now uses OpenRouter instead of Gemini)
 * This bypasses the normal service selection to use OpenRouter for images
 */
export const getImageGenerationService = () => {
  // Check if OpenRouter key exists
  if (typeof window !== 'undefined') {
    const openRouterKey = localStorage.getItem('openrouter_api_key');
    if (openRouterKey && openRouterKey.trim()) {
      return openRouterService;
    }
  }
  // Fallback to OpenRouter service (will show error if no key)
  return openRouterService;
};

// Export default service instance for backward compatibility
export default getApiService();


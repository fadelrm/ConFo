// OpenRouter Models Service
// Handles fetching and managing available models from OpenRouter

export interface OpenRouterModel {
  id: string;
  name: string;
  description?: string;
  context_length: number;
  architecture?: {
    modality: string;
    tokenizer: string;
    instruct_type?: string;
  };
  top_provider?: {
    max_completion_tokens: number;
    is_moderated: boolean;
    name?: string;
  };
  per_request_limits?: {
    prompt_tokens: string;
    completion_tokens: string;
  };
  pricing?: {
    prompt: string; // Cost per million tokens for input
    completion: string; // Cost per million tokens for output
  };
}

export interface OpenRouterModelsResponse {
  data: OpenRouterModel[];
}

// Cache for models to avoid repeated API calls
let cachedModels: OpenRouterModel[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Get API key from localStorage
 */
const getApiKey = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('openrouter_api_key');
};

/**
 * Fetch available models from OpenRouter API
 */
export const fetchAvailableModels = async (): Promise<OpenRouterModel[]> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('OpenRouter API key not found. Please add your API key in Settings.');
  }

  // Check cache first
  const now = Date.now();
  if (cachedModels && (now - cacheTimestamp) < CACHE_DURATION) {
    return cachedModels;
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/models', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Content Forge AI'
      }
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: { message: response.statusText } }));
      throw new Error(errorData.error?.message || `Failed to fetch models: ${response.statusText}`);
    }

    const data: OpenRouterModelsResponse = await response.json();
    cachedModels = data.data || [];
    cacheTimestamp = now;
    return cachedModels;
  } catch (error) {
    console.error('Error fetching OpenRouter models:', error);
    // Return cached models if available, even if stale
    if (cachedModels) {
      return cachedModels;
    }
    throw error;
  }
};

/**
 * Get best/favorite models (most popular models)
 */
export const getBestModels = (models: OpenRouterModel[]): OpenRouterModel[] => {
  // Filter for popular/well-known models
  const bestModelIds = [
    'openai/gpt-4o',
    'openai/gpt-4-turbo',
    'anthropic/claude-3.5-sonnet',
    'anthropic/claude-3-opus',
    'meta-llama/llama-3.1-70b-instruct',
    'meta-llama/llama-3.1-405b-instruct',
    'google/gemini-pro-1.5',
    'google/gemini-2.0-flash-exp',
    'openai/o1-preview',
    'openai/o1-mini',
    'perplexity/llama-3.1-sonar-large-32k-online',
    'mistralai/mistral-large',
    'anthropic/claude-3-haiku',
    'google/gemini-1.5-pro-latest',
  ];

  const bestModels = models.filter(model => bestModelIds.includes(model.id));
  
  // Also add models with high context length or other notable features
  const sortedByContext = [...models]
    .filter(model => !bestModelIds.includes(model.id))
    .sort((a, b) => (b.context_length || 0) - (a.context_length || 0))
    .slice(0, 5); // Top 5 by context length

  return [...bestModels, ...sortedByContext];
};

/**
 * Find model by ID
 */
export const findModelById = (models: OpenRouterModel[], modelId: string): OpenRouterModel | undefined => {
  return models.find(model => model.id === modelId);
};

/**
 * Check if a model exists and is available
 */
export const isModelAvailable = async (modelId: string): Promise<boolean> => {
  try {
    const models = await fetchAvailableModels();
    return models.some(model => model.id === modelId);
  } catch (error) {
    console.error('Error checking model availability:', error);
    return false;
  }
};

/**
 * Get new models (models not in saved list)
 */
export const getNewModels = (allModels: OpenRouterModel[], savedModelIds: string[]): OpenRouterModel[] => {
  return allModels.filter(model => !savedModelIds.includes(model.id));
};

/**
 * Clear cache to force refresh
 */
export const clearModelCache = (): void => {
  cachedModels = null;
  cacheTimestamp = 0;
};

/**
 * Calculate estimated cost for a model based on tokens
 */
export const estimateCost = (
  model: OpenRouterModel,
  promptTokens: number = 1000,
  completionTokens: number = 1000
): { total: number; prompt: number; completion: number; currency: string } => {
  const promptCost = parseFloat(model.pricing?.prompt || '0');
  const completionCost = parseFloat(model.pricing?.completion || '0');
  
  // Convert from cost per million tokens to cost for the given tokens
  const promptCostForTokens = (promptCost / 1_000_000) * promptTokens;
  const completionCostForTokens = (completionCost / 1_000_000) * completionTokens;
  const totalCost = promptCostForTokens + completionCostForTokens;
  
  return {
    total: totalCost,
    prompt: promptCostForTokens,
    completion: completionCostForTokens,
    currency: 'USD' // OpenRouter typically uses USD
  };
};

/**
 * Format cost as readable string
 */
export const formatCost = (cost: number, currency: string = 'USD'): string => {
  if (cost === 0) return 'Free';
  if (cost < 0.0001) return '< $0.0001';
  if (cost < 0.01) return `$${cost.toFixed(4)}`;
  if (cost < 1) return `$${cost.toFixed(2)}`;
  return `$${cost.toFixed(2)}`;
};

/**
 * Format pricing per million tokens
 */
export const formatPricingPerMillion = (pricing: { prompt?: string; completion?: string }): string => {
  if (!pricing.prompt && !pricing.completion) return 'Price not available';
  
  const prompt = pricing.prompt ? parseFloat(pricing.prompt) : 0;
  const completion = pricing.completion ? parseFloat(pricing.completion) : 0;
  
  if (prompt === 0 && completion === 0) return 'Free';
  
  const parts: string[] = [];
  if (prompt > 0) parts.push(`Input: $${prompt}/M`);
  if (completion > 0) parts.push(`Output: $${completion}/M`);
  
  return parts.join(', ');
};

/**
 * Filter models by search query
 */
export const filterModelsBySearch = (models: OpenRouterModel[], query: string): OpenRouterModel[] => {
  if (!query.trim()) return models;
  
  const lowerQuery = query.toLowerCase();
  return models.filter(model => 
    model.id.toLowerCase().includes(lowerQuery) ||
    (model.name && model.name.toLowerCase().includes(lowerQuery)) ||
    (model.description && model.description.toLowerCase().includes(lowerQuery)) ||
    (model.top_provider?.name && model.top_provider.name.toLowerCase().includes(lowerQuery))
  );
};


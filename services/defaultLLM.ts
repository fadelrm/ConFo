/**
 * Helper function to get the default LLM from localStorage
 * This LLM will be used for all Content Forge operations (expansion, regenerate, rephrase, etc.)
 */
export const getDefaultLLM = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('openrouter_default_llm');
};

/**
 * Get the model to use for operations
 * Priority: 1. Provided model, 2. Default LLM, 3. Fallback model
 */
export const getModelForOperation = (providedModel?: string, fallbackModel: string = 'gemini-2.5-flash'): string => {
  // If model is explicitly provided, use it
  if (providedModel && providedModel.trim()) {
    return providedModel;
  }
  
  // Try to get default LLM from localStorage
  const defaultLLM = getDefaultLLM();
  if (defaultLLM && defaultLLM.trim()) {
    return defaultLLM;
  }
  
  // Fallback to provided fallback model
  return fallbackModel;
};


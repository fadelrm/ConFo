import React, { useState, useEffect } from 'react';
import { Persona, CustomAudience, CustomPillar } from '../types';
import { fetchAvailableModels, getBestModels, getNewModels, OpenRouterModel, clearModelCache, filterModelsBySearch, estimateCost, formatCost, formatPricingPerMillion } from '../services/openRouterModels';
import { testGeminiApiKey } from '../services/geminiService';

interface SettingsPanelProps {
  customPersonas: Persona[];
  onAddPersona: (persona: Omit<Persona, 'id'>) => void;
  onUpdatePersona: (id: string, persona: Omit<Persona, 'id'>) => void;
  onDeletePersona: (id: string) => void;

  customAudiences: CustomAudience[];
  onAddAudience: (audience: Omit<CustomAudience, 'id'>) => void;
  onUpdateAudience: (id: string, audience: Omit<CustomAudience, 'id'>) => void;
  onDeleteAudience: (id: string) => void;

  customPillars: CustomPillar[];
  onAddPillar: (pillar: Omit<CustomPillar, 'id'>) => void;
  onUpdatePillar: (id: string, pillar: Omit<CustomPillar, 'id'>) => void;
  onDeletePillar: (id: string) => void;

  onApiKeyChange?: () => void;
}

const SettingsCard: React.FC<{ title: string; description: string; children: React.ReactNode; }> = ({ title, description, children }) => (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">{title}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{description}</p>
        </div>
        <div className="p-6 space-y-4">
            {children}
        </div>
    </div>
);

const SettingsPanel: React.FC<SettingsPanelProps> = ({
  customPersonas, onAddPersona, onUpdatePersona, onDeletePersona,
  customAudiences, onAddAudience, onUpdateAudience, onDeleteAudience,
  customPillars, onAddPillar, onUpdatePillar, onDeletePillar,
  onApiKeyChange
}) => {

  const [newPersonaName, setNewPersonaName] = useState('');
  const [newPersonaDesc, setNewPersonaDesc] = useState('');
  const [newPersonaAvatar, setNewPersonaAvatar] = useState('');
  const [newAudienceName, setNewAudienceName] = useState('');
  const [newAudienceDesc, setNewAudienceDesc] = useState('');
  const [newPillarName, setNewPillarName] = useState('');
  const [newPillarDesc, setNewPillarDesc] = useState('');
  
  // Edit states
  const [editingPersonaId, setEditingPersonaId] = useState<string | null>(null);
  const [editingAudienceId, setEditingAudienceId] = useState<string | null>(null);
  const [editingPillarId, setEditingPillarId] = useState<string | null>(null);
  
  // Edit form states
  const [editPersonaName, setEditPersonaName] = useState('');
  const [editPersonaDesc, setEditPersonaDesc] = useState('');
  const [editPersonaAvatar, setEditPersonaAvatar] = useState('');
  const [editAudienceName, setEditAudienceName] = useState('');
  const [editAudienceDesc, setEditAudienceDesc] = useState('');
  const [editPillarName, setEditPillarName] = useState('');
  const [editPillarDesc, setEditPillarDesc] = useState('');
  const [openRouterApiKey, setOpenRouterApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyStatus, setApiKeyStatus] = useState<'none' | 'saved' | 'error'>('none');
  const [defaultLLM, setDefaultLLM] = useState<string>('');
  // Image generation now uses OpenRouter API (GPT-5 Image Mini) - same key as text generation
  // Removed geminiImageApiKey state as we use openRouterApiKey for both text and image generation
  
  // Model management state
  const [availableModels, setAvailableModels] = useState<OpenRouterModel[]>([]);
  const [selectedModelIds, setSelectedModelIds] = useState<string[]>([]);
  const [bestModels, setBestModels] = useState<OpenRouterModel[]>([]);
  const [newModels, setNewModels] = useState<OpenRouterModel[]>([]);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const [lastModelCheck, setLastModelCheck] = useState<Date | null>(null);
  
  // Search and pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredBestModels, setFilteredBestModels] = useState<OpenRouterModel[]>([]);
  const [filteredNewModels, setFilteredNewModels] = useState<OpenRouterModel[]>([]);
  const [displayedNewModelsCount, setDisplayedNewModelsCount] = useState(10);
  const [displayedBestModelsCount, setDisplayedBestModelsCount] = useState(20);
  
  const commonInputClass = "w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500";
  const commonButtonClass = "px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:bg-primary-300";

  // Load API key, selected models, and default LLM from localStorage on mount
  useEffect(() => {
    const savedKey = localStorage.getItem('openrouter_api_key');
    if (savedKey) {
      setOpenRouterApiKey(savedKey);
      setApiKeyStatus('saved');
    }
    
    // Load selected models
    const savedModelIds = localStorage.getItem('openrouter_selected_models');
    if (savedModelIds) {
      try {
        const parsed = JSON.parse(savedModelIds);
        setSelectedModelIds(Array.isArray(parsed) ? parsed : []);
      } catch (e) {
        console.error('Error parsing saved models:', e);
      }
    }
    
    // Load default LLM
    const savedDefaultLLM = localStorage.getItem('openrouter_default_llm');
    if (savedDefaultLLM) {
      setDefaultLLM(savedDefaultLLM);
    }
    
    // Image generation now uses OpenRouter API key (same as text generation)
    // No need to load separate Gemini API key
    
    // Load last check timestamp
    const lastCheck = localStorage.getItem('openrouter_last_model_check');
    if (lastCheck) {
      setLastModelCheck(new Date(parseInt(lastCheck)));
    }

    // Initialize filtered models if we have models loaded
    // This will be updated when models are fetched
    setFilteredBestModels([]);
    setFilteredNewModels([]);
  }, []);

  const handleSaveApiKey = () => {
    if (openRouterApiKey.trim()) {
      localStorage.setItem('openrouter_api_key', openRouterApiKey.trim());
      setApiKeyStatus('saved');
      // Dispatch custom event to notify other components
      window.dispatchEvent(new Event('openrouter-key-changed'));
      // Clear model cache to force refresh
      clearModelCache();
      // Auto-fetch models if key is saved
      handleCheckModels();
      if (onApiKeyChange) {
        onApiKeyChange();
      }
    }
  };

  const handleRemoveApiKey = () => {
    localStorage.removeItem('openrouter_api_key');
    setOpenRouterApiKey('');
    setApiKeyStatus('none');
    // Clear models and default LLM
    setAvailableModels([]);
    setBestModels([]);
    setNewModels([]);
    setSelectedModelIds([]);
    setDefaultLLM('');
    localStorage.removeItem('openrouter_selected_models');
    localStorage.removeItem('openrouter_default_llm');
    // Dispatch custom event to notify other components
    window.dispatchEvent(new Event('openrouter-key-changed'));
    if (onApiKeyChange) {
      onApiKeyChange();
    }
  };

  // Check and fetch available models from OpenRouter
  const handleCheckModels = async () => {
    // Use saved API key if available
    const currentApiKey = openRouterApiKey.trim() || localStorage.getItem('openrouter_api_key');
    if (!currentApiKey) {
      setModelError('Please save your API key first');
      return;
    }

    setIsLoadingModels(true);
    setModelError(null);

    try {
      const models = await fetchAvailableModels();
      setAvailableModels(models);
      
      // Get best models
      const best = getBestModels(models);
      setBestModels(best);
      
      // Get new models (models not in selected list)
      const newModelsList = getNewModels(models, selectedModelIds);
      setNewModels(newModelsList);
      
      // Set filtered models (apply search if active, otherwise use all models)
      if (searchQuery.trim()) {
        setFilteredBestModels(filterModelsBySearch(best, searchQuery));
        setFilteredNewModels(filterModelsBySearch(newModelsList, searchQuery));
      } else {
        setFilteredBestModels(best);
        setFilteredNewModels(newModelsList);
      }
      
      // Update last check timestamp
      const now = Date.now();
      setLastModelCheck(new Date(now));
      localStorage.setItem('openrouter_last_model_check', now.toString());
      
      // If no models are selected yet, auto-select best models
      if (selectedModelIds.length === 0 && best.length > 0) {
        const bestIds = best.slice(0, 10).map(m => m.id); // Select top 10 best models
        setSelectedModelIds(bestIds);
        localStorage.setItem('openrouter_selected_models', JSON.stringify(bestIds));
        window.dispatchEvent(new Event('openrouter-models-changed'));
      }
    } catch (error: any) {
      setModelError(error.message || 'Failed to fetch models from OpenRouter');
      console.error('Error fetching models:', error);
    } finally {
      setIsLoadingModels(false);
    }
  };

  // Toggle model selection
  const handleToggleModel = (modelId: string) => {
    const newSelected = selectedModelIds.includes(modelId)
      ? selectedModelIds.filter(id => id !== modelId)
      : [...selectedModelIds, modelId];
    
    setSelectedModelIds(newSelected);
    localStorage.setItem('openrouter_selected_models', JSON.stringify(newSelected));
    window.dispatchEvent(new Event('openrouter-models-changed'));
  };

  // Select all best models
  const handleSelectAllBest = () => {
    const bestIds = bestModels.map(m => m.id);
    setSelectedModelIds(bestIds);
    localStorage.setItem('openrouter_selected_models', JSON.stringify(bestIds));
    window.dispatchEvent(new Event('openrouter-models-changed'));
  };

  // Clear all selected models
  const handleClearSelection = () => {
    setSelectedModelIds([]);
    localStorage.removeItem('openrouter_selected_models');
    window.dispatchEvent(new Event('openrouter-models-changed'));
  };

  // Add new model to selected
  const handleAddNewModel = (modelId: string) => {
    if (!selectedModelIds.includes(modelId)) {
      const newSelected = [...selectedModelIds, modelId];
      setSelectedModelIds(newSelected);
      localStorage.setItem('openrouter_selected_models', JSON.stringify(newSelected));
      window.dispatchEvent(new Event('openrouter-models-changed'));
      
      // Remove from new models list
      setNewModels(newModels.filter(m => m.id !== modelId));
      setFilteredNewModels(filteredNewModels.filter(m => m.id !== modelId));
    }
  };

  // Handle search
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      setFilteredBestModels(filterModelsBySearch(bestModels, query));
      setFilteredNewModels(filterModelsBySearch(newModels, query));
    } else {
      setFilteredBestModels(bestModels);
      setFilteredNewModels(newModels);
    }
    // Reset pagination on search
    setDisplayedNewModelsCount(10);
    setDisplayedBestModelsCount(20);
  };

  // Load more new models
  const handleLoadMoreNew = () => {
    setDisplayedNewModelsCount(prev => Math.min(prev + 10, filteredNewModels.length));
  };

  // Load more best models
  const handleLoadMoreBest = () => {
    setDisplayedBestModelsCount(prev => Math.min(prev + 20, filteredBestModels.length));
  };

  const handleAddPersona = () => {
    if (newPersonaName.trim() && newPersonaDesc.trim()) {
        onAddPersona({ name: newPersonaName, description: newPersonaDesc, avatar: newPersonaAvatar || `https://i.pravatar.cc/150?u=${Date.now()}` });
        setNewPersonaName('');
        setNewPersonaDesc('');
        setNewPersonaAvatar('');
    }
  };

  const handleStartEditPersona = (persona: Persona) => {
    setEditingPersonaId(persona.id);
    setEditPersonaName(persona.name);
    setEditPersonaDesc(persona.description);
    setEditPersonaAvatar(persona.avatar);
  };

  const handleSaveEditPersona = () => {
    if (editingPersonaId && editPersonaName.trim() && editPersonaDesc.trim()) {
      onUpdatePersona(editingPersonaId, {
        name: editPersonaName,
        description: editPersonaDesc,
        avatar: editPersonaAvatar || `https://i.pravatar.cc/150?u=${Date.now()}`
      });
      setEditingPersonaId(null);
      setEditPersonaName('');
      setEditPersonaDesc('');
      setEditPersonaAvatar('');
    }
  };

  const handleCancelEditPersona = () => {
    setEditingPersonaId(null);
    setEditPersonaName('');
    setEditPersonaDesc('');
    setEditPersonaAvatar('');
  };

  const handleAddAudience = () => {
    if (newAudienceName.trim() && newAudienceDesc.trim()) {
        onAddAudience({ name: newAudienceName, description: newAudienceDesc });
        setNewAudienceName('');
        setNewAudienceDesc('');
    }
  };

  const handleStartEditAudience = (audience: CustomAudience) => {
    setEditingAudienceId(audience.id);
    setEditAudienceName(audience.name);
    setEditAudienceDesc(audience.description);
  };

  const handleSaveEditAudience = () => {
    if (editingAudienceId && editAudienceName.trim() && editAudienceDesc.trim()) {
      onUpdateAudience(editingAudienceId, {
        name: editAudienceName,
        description: editAudienceDesc
      });
      setEditingAudienceId(null);
      setEditAudienceName('');
      setEditAudienceDesc('');
    }
  };

  const handleCancelEditAudience = () => {
    setEditingAudienceId(null);
    setEditAudienceName('');
    setEditAudienceDesc('');
  };

  const handleAddPillar = () => {
    if (newPillarName.trim() && newPillarDesc.trim()) {
        onAddPillar({ name: newPillarName, description: newPillarDesc });
        setNewPillarName('');
        setNewPillarDesc('');
    }
  };

  const handleStartEditPillar = (pillar: CustomPillar) => {
    setEditingPillarId(pillar.id);
    setEditPillarName(pillar.name);
    setEditPillarDesc(pillar.description);
  };

  const handleSaveEditPillar = () => {
    if (editingPillarId && editPillarName.trim() && editPillarDesc.trim()) {
      onUpdatePillar(editingPillarId, {
        name: editPillarName,
        description: editPillarDesc
      });
      setEditingPillarId(null);
      setEditPillarName('');
      setEditPillarDesc('');
    }
  };

  const handleCancelEditPillar = () => {
    setEditingPillarId(null);
    setEditPillarName('');
    setEditPillarDesc('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up">
        <div className="text-center">
            <h1 className="text-3xl font-bold font-display mb-2">⚙️ Application Settings</h1>
            <p className="text-slate-500 dark:text-slate-400">Customize your content creation experience.</p>
        </div>

        {/* OpenRouter API Key Management */}
        <SettingsCard title="OpenRouter API Key (BYOK)" description="Bring Your Own Key (BYOK) - Use your OpenRouter API key to access various AI models. Your key is stored locally in your browser.">
            <div className="space-y-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <label htmlFor="openrouter-key" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        OpenRouter API Key
                    </label>
                    <div className="flex gap-2">
                        <input
                            id="openrouter-key"
                            type={showApiKey ? "text" : "password"}
                            value={openRouterApiKey}
                            onChange={(e) => {
                                setOpenRouterApiKey(e.target.value);
                                setApiKeyStatus('none');
                            }}
                            placeholder="sk-or-..."
                            className={commonInputClass}
                        />
                        <button
                            onClick={() => setShowApiKey(!showApiKey)}
                            className="px-3 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-lg"
                            title={showApiKey ? "Hide" : "Show"}
                        >
                            {showApiKey ? (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                </svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                            )}
                        </button>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                        Don't have a key? Get one from <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:underline">OpenRouter.ai</a>.
                    </p>
                    {apiKeyStatus === 'saved' && (
                        <div className="mt-2 flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span>API key saved successfully</span>
                        </div>
                    )}
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleSaveApiKey}
                        disabled={!openRouterApiKey.trim()}
                        className={commonButtonClass}
                    >
                        {apiKeyStatus === 'saved' ? 'Update Key' : 'Save Key'}
                    </button>
                    {apiKeyStatus === 'saved' && (
                        <button
                            onClick={handleRemoveApiKey}
                            className="px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30"
                        >
                            Remove Key
                        </button>
                    )}
                </div>
                
                {/* Default LLM Selection */}
                {apiKeyStatus === 'saved' && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <label htmlFor="default-llm" className="block text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
                            1. Default LLM for Content Forge
                        </label>
                        <p className="text-xs text-blue-600 dark:text-blue-400 mb-3">
                            Select a default LLM that will be used for all Content Forge processes (expansion, regenerate, rephrase, etc.)
                        </p>
                        <select
                            id="default-llm"
                            value={defaultLLM}
                            onChange={(e) => {
                                const selectedModel = e.target.value;
                                setDefaultLLM(selectedModel);
                                if (selectedModel) {
                                    localStorage.setItem('openrouter_default_llm', selectedModel);
                                    window.dispatchEvent(new Event('openrouter-default-llm-changed'));
                                } else {
                                    localStorage.removeItem('openrouter_default_llm');
                                }
                            }}
                            className={`${commonInputClass} mb-2`}
                        >
                            <option value="">Select Default LLM...</option>
                            {selectedModelIds.length > 0 ? (
                                selectedModelIds.map(modelId => {
                                    const model = availableModels.find(m => m.id === modelId) || bestModels.find(m => m.id === modelId);
                                    return (
                                        <option key={modelId} value={modelId}>
                                            {model?.name || modelId} {model?.pricing && `(${formatPricingPerMillion(model.pricing)})`}
                                        </option>
                                    );
                                })
                            ) : (
                                <option value="" disabled>No models selected. Please select models first.</option>
                            )}
                        </select>
                        {defaultLLM && (
                            <div className="mt-2 flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <span>Default LLM saved. This model will be used for all content operations.</span>
                            </div>
                        )}
                        {selectedModelIds.length === 0 && (
                            <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">
                                ⚠️ Please select models first in "OpenRouter Model Management" section below.
                            </p>
                        )}
                    </div>
                )}
                
                {/* OpenRouter API for Image Generation (GPT-5 Image Mini) */}
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-start gap-2 mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div className="flex-1">
                            <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-1">
                                2. Image Generation Integration (OpenRouter - GPT-5 Image Mini)
                            </h4>
                            <p className="text-xs text-blue-700 dark:text-blue-300 mb-2">
                                Image generation uses OpenRouter API with <strong>GPT-5 Image Mini</strong> model from OpenAI. Use the same OpenRouter API key as text generation (configured above). This key is used for both text and image generation.
                            </p>
                            <div className="mb-3 p-2 bg-blue-100 dark:bg-blue-900/30 border border-blue-300 dark:border-blue-700 rounded text-xs text-blue-800 dark:text-blue-200">
                                <strong>✅ Benefits:</strong> No billing setup required! GPT-5 Image Mini via OpenRouter works out of the box with your OpenRouter API key. 
                                Simply add your OpenRouter API key above and image generation will automatically use it.
                                <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-blue-900 dark:text-blue-100 hover:underline ml-1">
                                    Get OpenRouter API key
                                </a>.
                            </div>
                            
                            {/* Status Display */}
                            <div className="space-y-2">
                                {openRouterApiKey ? (
                                    <div className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span>✅ OpenRouter API key configured - Image generation ready with GPT-5 Image Mini</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                        </svg>
                                        <span>⚠️ Please add your OpenRouter API key above to enable image generation</span>
                                    </div>
                                )}
                                <p className="text-xs text-blue-600 dark:text-blue-400">
                                    Model: <strong>openai/gpt-5-image-mini</strong> | Powered by <a href="https://openrouter.ai" target="_blank" rel="noopener noreferrer" className="text-blue-700 dark:text-blue-300 hover:underline">OpenRouter</a>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <p className="text-xs text-blue-800 dark:text-blue-200">
                        <strong>Note:</strong> When an OpenRouter API key is provided, the app will use OpenRouter instead of the default Gemini API. This allows you to access various AI models available through OpenRouter.
                    </p>
                </div>
            </div>
        </SettingsCard>

        {/* OpenRouter Model Management */}
        {apiKeyStatus === 'saved' && (
            <SettingsCard 
                title="OpenRouter Model Management" 
                description="Select which AI models to use from OpenRouter. Check for new models and manage your selection."
            >
                <div className="space-y-4">
                    {/* Check for Models Button */}
                    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <div>
                            <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-1">Available Models</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {availableModels.length > 0 
                                    ? `${availableModels.length} models available`
                                    : 'Click "Check for Models" to fetch available models from OpenRouter'
                                }
                            </p>
                            {lastModelCheck && (
                                <p className="text-xs text-slate-400 mt-1">
                                    Last checked: {lastModelCheck.toLocaleString()}
                                </p>
                            )}
                        </div>
                        <button
                            onClick={handleCheckModels}
                            disabled={isLoadingModels}
                            className={`${commonButtonClass} whitespace-nowrap`}
                        >
                            {isLoadingModels ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Loading...
                                </span>
                            ) : (
                                'Check for Models'
                            )}
                        </button>
                    </div>

                    {modelError && (
                        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                            <p className="text-sm text-red-800 dark:text-red-200">{modelError}</p>
                        </div>
                    )}

                    {/* Search Bar */}
                    {availableModels.length > 0 && (
                        <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                            <label htmlFor="model-search" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                Search Models
                            </label>
                            <div className="relative">
                                <input
                                    id="model-search"
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    placeholder="Search by name, provider, or ID..."
                                    className={commonInputClass}
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => handleSearch('')}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        title="Clear search"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                            {searchQuery && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                    Found {filteredBestModels.length + filteredNewModels.length} model(s)
                                </p>
                            )}
                        </div>
                    )}

                    {/* Best Models Selection */}
                    {(searchQuery ? filteredBestModels : bestModels).length > 0 && (
                        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                            <div className="flex items-center justify-between mb-3">
                                <div>
                                    <h3 className="font-semibold text-green-800 dark:text-green-200">Best LLMs on OpenRouter</h3>
                                    <p className="text-xs text-green-600 dark:text-green-400">Select multiple models to use across the app</p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleSelectAllBest}
                                        className="px-3 py-1 text-xs font-medium text-green-700 bg-green-100 dark:bg-green-800 border border-green-300 dark:border-green-700 rounded-lg hover:bg-green-200 dark:hover:bg-green-700"
                                    >
                                        Select All
                                    </button>
                                    <button
                                        onClick={handleClearSelection}
                                        className="px-3 py-1 text-xs font-medium text-slate-700 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600"
                                    >
                                        Clear
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-2 max-h-96 overflow-y-auto">
                                {(searchQuery ? filteredBestModels : bestModels)
                                    .slice(0, displayedBestModelsCount)
                                    .map(model => {
                                        const costEstimate = estimateCost(model, 1000, 500); // Example: 1k prompt, 500 completion tokens
                                        return (
                                            <label
                                                key={model.id}
                                                className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/30 ${
                                                    selectedModelIds.includes(model.id) 
                                                        ? 'bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-700' 
                                                        : 'border border-transparent'
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedModelIds.includes(model.id)}
                                                    onChange={() => handleToggleModel(model.id)}
                                                    className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500 mt-1"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="font-medium text-sm text-slate-800 dark:text-slate-200">{model.name || model.id}</span>
                                                        {model.context_length && (
                                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                                ({Math.round(model.context_length / 1000)}k context)
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">{model.id}</span>
                                                    {model.pricing && (
                                                        <div className="mt-1 flex items-center gap-2 flex-wrap">
                                                            <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                                                                {formatPricingPerMillion(model.pricing)}
                                                            </span>
                                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                                Est: {formatCost(costEstimate.total)}/1k tokens
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </label>
                                        );
                                    })}
                            </div>
                            {(searchQuery ? filteredBestModels : bestModels).length > displayedBestModelsCount && (
                                <button
                                    onClick={handleLoadMoreBest}
                                    className="w-full mt-2 px-3 py-2 text-sm font-medium text-green-700 bg-green-100 dark:bg-green-800 border border-green-300 dark:border-green-700 rounded-lg hover:bg-green-200 dark:hover:bg-green-700"
                                >
                                    Load More ({displayedBestModelsCount} of {(searchQuery ? filteredBestModels : bestModels).length})
                                </button>
                            )}
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                                {selectedModelIds.length} of {bestModels.length} models selected
                            </p>
                        </div>
                    )}

                    {/* New Models */}
                    {(searchQuery ? filteredNewModels : newModels).length > 0 && (
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">New/Updated Models</h3>
                            <p className="text-xs text-blue-600 dark:text-blue-400 mb-3">
                                {(searchQuery ? filteredNewModels : newModels).length} new model(s) available from OpenRouter
                            </p>
                            <div className="space-y-2 max-h-96 overflow-y-auto">
                                {(searchQuery ? filteredNewModels : newModels)
                                    .slice(0, displayedNewModelsCount)
                                    .map(model => {
                                        const costEstimate = estimateCost(model, 1000, 500);
                                        return (
                                            <div
                                                key={model.id}
                                                className="flex items-start justify-between gap-3 p-3 bg-white dark:bg-slate-800 rounded-lg border border-blue-200 dark:border-blue-700"
                                            >
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="font-medium text-sm text-slate-800 dark:text-slate-200">{model.name || model.id}</span>
                                                        {model.context_length && (
                                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                                ({Math.round(model.context_length / 1000)}k context)
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="text-xs text-slate-500 dark:text-slate-400 block truncate">{model.id}</span>
                                                    {model.pricing && (
                                                        <div className="mt-1 flex items-center gap-2 flex-wrap">
                                                            <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                                                                {formatPricingPerMillion(model.pricing)}
                                                            </span>
                                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                                Est: {formatCost(costEstimate.total)}/1k tokens
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={() => handleAddNewModel(model.id)}
                                                    className="px-3 py-1 text-xs font-medium text-blue-700 bg-blue-100 dark:bg-blue-800 border border-blue-300 dark:border-blue-700 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-700 whitespace-nowrap"
                                                >
                                                    Add
                                                </button>
                                            </div>
                                        );
                                    })}
                            </div>
                            {(searchQuery ? filteredNewModels : newModels).length > displayedNewModelsCount && (
                                <button
                                    onClick={handleLoadMoreNew}
                                    className="w-full mt-2 px-3 py-2 text-sm font-medium text-blue-700 bg-blue-100 dark:bg-blue-800 border border-blue-300 dark:border-blue-700 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-700"
                                >
                                    Load More ({displayedNewModelsCount} of {(searchQuery ? filteredNewModels : newModels).length})
                                </button>
                            )}
                        </div>
                    )}

                    {/* Selected Models Summary */}
                    {selectedModelIds.length > 0 && (
                        <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                            <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">
                                Selected Models ({selectedModelIds.length})
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {selectedModelIds.map(id => {
                                    const model = availableModels.find(m => m.id === id) || bestModels.find(m => m.id === id);
                                    return (
                                        <span
                                            key={id}
                                            className="px-2 py-1 text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded"
                                        >
                                            {model?.name || id.split('/').pop() || id}
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </SettingsCard>
        )}

        {/* Manage Personas */}
        <SettingsCard title="Manage Personas" description="Create and save custom personas for rewriting content.">
            <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <input type="text" placeholder="Persona Name (e.g., Industry Leader)" value={newPersonaName} onChange={e => setNewPersonaName(e.target.value)} className={commonInputClass} />
                <textarea placeholder="Persona Description (e.g., Confident, insightful, and uses industry jargon.)" value={newPersonaDesc} onChange={e => setNewPersonaDesc(e.target.value)} rows={2} className={commonInputClass}></textarea>
                <input type="text" placeholder="Avatar Image URL (Optional)" value={newPersonaAvatar} onChange={e => setNewPersonaAvatar(e.target.value)} className={commonInputClass} />
                <button onClick={handleAddPersona} disabled={!newPersonaName.trim() || !newPersonaDesc.trim()} className={commonButtonClass}>Add Persona</button>
            </div>
            <div className="space-y-2">
                {customPersonas.map(p => (
                    <div key={p.id} className="p-3 bg-slate-100 dark:bg-slate-700 rounded-md">
                        {editingPersonaId === p.id ? (
                            <div className="space-y-3">
                                <input type="text" placeholder="Persona Name" value={editPersonaName} onChange={e => setEditPersonaName(e.target.value)} className={commonInputClass} />
                                <textarea placeholder="Persona Description" value={editPersonaDesc} onChange={e => setEditPersonaDesc(e.target.value)} rows={2} className={commonInputClass}></textarea>
                                <input type="text" placeholder="Avatar Image URL (Optional)" value={editPersonaAvatar} onChange={e => setEditPersonaAvatar(e.target.value)} className={commonInputClass} />
                                <div className="flex gap-2">
                                    <button onClick={handleSaveEditPersona} disabled={!editPersonaName.trim() || !editPersonaDesc.trim()} className={commonButtonClass}>Save</button>
                                    <button onClick={handleCancelEditPersona} className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-200 dark:bg-slate-600 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <img src={p.avatar} alt={p.name} className="w-8 h-8 rounded-full" />
                                    <div>
                                        <p className="font-semibold">{p.name}</p>
                                        <p className="text-xs text-slate-500">{p.description}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleStartEditPersona(p)} className="text-blue-500 hover:text-blue-700 p-1" title="Edit">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                    </button>
                                    <button onClick={() => onDeletePersona(p.id)} className="text-red-500 hover:text-red-700 p-1" title="Delete">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </SettingsCard>

        {/* Manage Audiences */}
        <SettingsCard title="Manage Target Audiences" description="Save common target audiences for faster idea generation.">
            <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <input type="text" placeholder="Audience Name (e.g., SaaS Founders)" value={newAudienceName} onChange={e => setNewAudienceName(e.target.value)} className={commonInputClass} />
                <textarea placeholder="Audience Description (e.g., Tech-savvy entrepreneurs running SaaS businesses, focused on growth and scaling.)" value={newAudienceDesc} onChange={e => setNewAudienceDesc(e.target.value)} rows={2} className={commonInputClass}></textarea>
                <button onClick={handleAddAudience} disabled={!newAudienceName.trim() || !newAudienceDesc.trim()} className={commonButtonClass}>Add Audience</button>
            </div>
            <div className="space-y-2">
                {customAudiences.map(a => (
                     <div key={a.id} className="p-3 bg-slate-100 dark:bg-slate-700 rounded-md">
                        {editingAudienceId === a.id ? (
                            <div className="space-y-3">
                                <input type="text" placeholder="Audience Name" value={editAudienceName} onChange={e => setEditAudienceName(e.target.value)} className={commonInputClass} />
                                <textarea placeholder="Audience Description" value={editAudienceDesc} onChange={e => setEditAudienceDesc(e.target.value)} rows={2} className={commonInputClass}></textarea>
                                <div className="flex gap-2">
                                    <button onClick={handleSaveEditAudience} disabled={!editAudienceName.trim() || !editAudienceDesc.trim()} className={commonButtonClass}>Save</button>
                                    <button onClick={handleCancelEditAudience} className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-200 dark:bg-slate-600 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <p className="font-semibold">{a.name}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{a.description}</p>
                                </div>
                                <div className="flex gap-2 ml-3">
                                    <button onClick={() => handleStartEditAudience(a)} className="text-blue-500 hover:text-blue-700 p-1" title="Edit">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                    </button>
                                    <button onClick={() => onDeleteAudience(a.id)} className="text-red-500 hover:text-red-700 p-1" title="Delete">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </SettingsCard>

        {/* Manage Pillars */}
        <SettingsCard title="Manage Content Pillars" description="Define your core content categories. Pillar descriptions help AI understand context when generating, converting, and rephrasing content. Default pillars are automatically initialized on first load.">
            <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <input type="text" placeholder="Pillar Name (e.g., Edukasi)" value={newPillarName} onChange={e => setNewPillarName(e.target.value)} className={commonInputClass} />
                <textarea placeholder="Pillar Description (e.g., Konten yang mengajarkan audience cara menggunakan produk, memahami industri retail, tips dan trik, tutorial. Fokus: memberikan value dan pengetahuan.)" value={newPillarDesc} onChange={e => setNewPillarDesc(e.target.value)} rows={3} className={commonInputClass}></textarea>
                <button onClick={handleAddPillar} disabled={!newPillarName.trim() || !newPillarDesc.trim()} className={commonButtonClass}>Add Pillar</button>
            </div>
            <div className="space-y-2">
                {customPillars.map(p => (
                    <div key={p.id} className="p-3 bg-slate-100 dark:bg-slate-700 rounded-md">
                        {editingPillarId === p.id ? (
                            <div className="space-y-3">
                                <input type="text" placeholder="Pillar Name" value={editPillarName} onChange={e => setEditPillarName(e.target.value)} className={commonInputClass} />
                                <textarea placeholder="Pillar Description" value={editPillarDesc} onChange={e => setEditPillarDesc(e.target.value)} rows={3} className={commonInputClass}></textarea>
                                <div className="flex gap-2">
                                    <button onClick={handleSaveEditPillar} disabled={!editPillarName.trim() || !editPillarDesc.trim()} className={commonButtonClass}>Save</button>
                                    <button onClick={handleCancelEditPillar} className="px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-200 dark:bg-slate-600 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <p className="font-semibold">{p.name}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{p.description}</p>
                                </div>
                                <div className="flex gap-2 ml-3">
                                    <button onClick={() => handleStartEditPillar(p)} className="text-blue-500 hover:text-blue-700 p-1" title="Edit">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                    </button>
                                    <button onClick={() => onDeletePillar(p.id)} className="text-red-500 hover:text-red-700 p-1" title="Delete">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </SettingsCard>
    </div>
  );
};

export default SettingsPanel;

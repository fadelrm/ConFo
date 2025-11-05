import React, { useState, useEffect } from 'react';
import Spinner from './common/Spinner';
import { CustomAudience, CustomPillar } from '../types';

interface IdeationSettings {
  model: string;
  pillars: string;
  audience: string;
  count: number;
  context: string;
}

interface IdeationSidebarProps {
  onGenerate: (settings: IdeationSettings) => void;
  isLoading: boolean;
  model: string;
  onModelChange: (model: string) => void;
  customAudiences: CustomAudience[];
  customPillars: CustomPillar[];
}

const FormRow: React.FC<{ label: string; htmlFor: string; children: React.ReactNode }> = ({ label, htmlFor, children }) => (
    <div>
        <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            {label}
        </label>
        {children}
    </div>
);

const IdeationSidebar: React.FC<IdeationSidebarProps> = ({
  onGenerate,
  isLoading,
  model,
  onModelChange,
  customAudiences,
  customPillars
}) => {
  const [pillars, setPillars] = useState('Entertainment, Mindset Booster, Interactive');
  const [audience, setAudience] = useState('Entrepreneurs and small business owners');
  const [context, setContext] = useState('');
  const [ideaCount, setIdeaCount] = useState(50);
  const [hasOpenRouterKey, setHasOpenRouterKey] = useState(false);
  const [selectedModels, setSelectedModels] = useState<Array<{ id: string; name: string }>>([]);

  // Check for OpenRouter API key on mount and listen for changes
  useEffect(() => {
    const checkKey = () => {
      const key = typeof window !== 'undefined' ? localStorage.getItem('openrouter_api_key') : null;
      setHasOpenRouterKey(!!key);
    };

    // Check on mount
    checkKey();

    // Listen for storage events (when localStorage changes in another tab/window)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'openrouter_api_key') {
        checkKey();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Also check periodically (fallback for same-tab changes)
    // Note: storage events don't fire in the same tab, so we use a custom event
    const handleCustomStorageChange = () => {
      checkKey();
      // Also update selected models
      const savedModels = localStorage.getItem('openrouter_selected_models');
      if (savedModels) {
        try {
          const modelIds = JSON.parse(savedModels);
          // Fetch model names from localStorage or use IDs
          const models = modelIds.map((id: string) => ({
            id,
            name: id.split('/').pop() || id
          }));
          setSelectedModels(models);
        } catch (e) {
          console.error('Error parsing saved models:', e);
        }
      } else {
        setSelectedModels([]);
      }
    };

    // Load selected models on mount
    const savedModels = localStorage.getItem('openrouter_selected_models');
    if (savedModels) {
      try {
        const modelIds = JSON.parse(savedModels);
        const models = modelIds.map((id: string) => ({
          id,
          name: id.split('/').pop() || id
        }));
        setSelectedModels(models);
      } catch (e) {
        console.error('Error parsing saved models:', e);
      }
    }

    window.addEventListener('openrouter-key-changed', handleCustomStorageChange);
    window.addEventListener('openrouter-models-changed', handleCustomStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('openrouter-key-changed', handleCustomStorageChange);
      window.removeEventListener('openrouter-models-changed', handleCustomStorageChange);
    };
  }, []);

  const handleGenerateClick = () => {
    if (pillars.trim() && audience.trim()) {
      // Check if OpenRouter key is present but no model is selected
      if (hasOpenRouterKey && (!model || model === '' || (!selectedModels.length && !model.includes('gemini')))) {
        alert("Please select a model in Settings first. Go to Settings → OpenRouter Model Management → Check for Models → Select models.");
        return;
      }
      onGenerate({ model, pillars, audience, count: ideaCount, context });
    } else {
      alert("Please define content pillars and a target audience.");
    }
  };

  return (
    <div className="p-8 space-y-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary-100 dark:bg-primary-900/50 rounded-lg text-primary-600 dark:text-primary-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 2.75L13.8341 8.16588L19.25 10L13.8341 11.8341L12 17.25L10.1659 11.8341L4.75 10L10.1659 8.16588L12 2.75Z" /></svg>
            </div>
            <div>
                <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">Generate Content Ideas</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Provide your content strategy and let AI generate creative ideas</p>
            </div>
        </div>

        <FormRow label="AI Model" htmlFor="ai-model">
            <select
                id="ai-model"
                value={model}
                onChange={e => onModelChange(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-primary-500 touch-manipulation min-h-[2.75rem]"
            >
                {/* Check if OpenRouter API key is available and models are selected */}
                {hasOpenRouterKey && selectedModels.length > 0 ? (
                    selectedModels.map(model => (
                        <option key={model.id} value={model.id}>
                            {model.name} (OpenRouter)
                        </option>
                    ))
                ) : hasOpenRouterKey ? (
                    <>
                        <option value="">⚠️ Select models in Settings first</option>
                    </>
                ) : (
                    <>
                        <option value="gemini-2.5-flash">Gemini 2.5 Flash (Recommended)</option>
                        <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                    </>
                )}
            </select>
            {hasOpenRouterKey && selectedModels.length > 0 && (
                <p className="text-xs text-slate-400 mt-1">
                    Using OpenRouter API with {selectedModels.length} selected model(s). Manage models in Settings.
                </p>
            )}
            {hasOpenRouterKey && selectedModels.length === 0 && (
                <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                    ⚠️ No models selected. Go to Settings to select models from OpenRouter.
                </p>
            )}
        </FormRow>

        <FormRow label="Content Pillar" htmlFor="content-pillar">
             <select
                id="content-pillar"
                value={pillars}
                onChange={e => setPillars(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-primary-500 touch-manipulation min-h-[2.75rem]"
            >
                <option value='Entertainment, Mindset Booster, Interactive'>Default Pillars</option>
                {customPillars.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
            </select>
             <p className="text-xs text-slate-400 mt-1">Manage your custom pillars in the Settings tab.</p>
        </FormRow>
        
        <FormRow label="Target Audience" htmlFor="target-audience">
             <select
                id="target-audience"
                value={audience}
                onChange={e => setAudience(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-primary-500 touch-manipulation min-h-[2.75rem]"
            >
                <option value='Entrepreneurs and small business owners'>Default Audience</option>
                {customAudiences.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
            </select>
            <p className="text-xs text-slate-400 mt-1">Manage your custom audiences in the Settings tab.</p>
        </FormRow>

        <FormRow label="Context (Optional)" htmlFor="context">
            <textarea
                id="context"
                value={context}
                onChange={e => setContext(e.target.value)}
                onKeyDown={(e) => {
                    const { handleTextFieldKeyDown } = require('../utils/textFieldUtils');
                    handleTextFieldKeyDown(e);
                }}
                placeholder="Add any specific context or details for better ideas..."
                rows={3}
                className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 sm:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none touch-manipulation min-h-[2.75rem]"
            />
        </FormRow>

        <FormRow label="Number of Ideas" htmlFor="idea-count">
            <div className="flex items-center space-x-4">
                <input
                    id="idea-count"
                    type="range"
                    min="1"
                    max="50"
                    value={ideaCount}
                    onChange={e => setIdeaCount(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
                />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300 w-12 text-right">{ideaCount} ideas</span>
            </div>
        </FormRow>

        <button
          onClick={handleGenerateClick}
          disabled={isLoading || !pillars.trim() || !audience.trim()}
          className="w-full flex items-center justify-center gap-2 bg-primary-500 text-white font-bold py-4 sm:py-3 px-4 text-base sm:text-sm rounded-lg hover:bg-primary-600 transition-colors disabled:bg-primary-300 disabled:cursor-not-allowed touch-manipulation min-h-[2.75rem] shadow-md active:scale-[0.98]"
        >
          {isLoading ? <Spinner className="w-5 h-5" /> : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 2.75L13.8341 8.16588L19.25 10L13.8341 11.8341L12 17.25L10.1659 11.8341L4.75 10L10.1659 8.16588L12 2.75Z" /></svg>}
          Generate Ideas
        </button>
    </div>
  );
};

export default IdeationSidebar;

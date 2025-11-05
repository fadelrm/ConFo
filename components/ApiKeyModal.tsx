import React, { useState } from 'react';

interface ApiKeyModalProps {
  onSave: (apiKey: string) => void;
  onClose: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onSave, onClose }) => {
  const [apiKey, setApiKey] = useState('');

  const handleSave = () => {
    if (apiKey.trim()) {
      onSave(apiKey.trim());
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fade-in-up"
    >
      <div 
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md p-8 transform transition-all"
        onClick={e => e.stopPropagation()}
      >
        <div className="text-center">
            <h2 className="text-2xl font-bold font-display text-slate-800 dark:text-white">Enter Your OpenRouter API Key</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
                This app uses OpenRouter to give you access to various AI models. Your key is stored only in your browser.
            </p>
        </div>

        <div className="mt-6">
            <label htmlFor="api-key" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                OpenRouter API Key
            </label>
            <input
                id="api-key"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-or-..."
                className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
             <p className="text-xs text-slate-400 mt-2">
                Don't have a key? Get one from <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:underline">OpenRouter.ai</a>.
            </p>
        </div>

        <div className="mt-8">
            <button
                onClick={handleSave}
                disabled={!apiKey.trim()}
                className="w-full flex items-center justify-center gap-2 bg-primary-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-primary-600 transition-colors disabled:bg-primary-300 disabled:cursor-not-allowed"
            >
                Save and Continue
            </button>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;

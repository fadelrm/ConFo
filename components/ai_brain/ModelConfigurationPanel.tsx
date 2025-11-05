import React, { useState } from 'react';
import { TrainingConfiguration } from '../../types';

interface ModelConfigurationPanelProps {
    config: TrainingConfiguration;
    setConfig: React.Dispatch<React.SetStateAction<TrainingConfiguration>>;
}

const allFocusAreas = ['Marketing', 'User Support', 'Technical Details', 'Brand Voice', 'Creative Writing', 'Data Analysis'];
const allExcludedContexts = ['Internal Memos', 'Pricing Details', 'Legal Disclaimers', 'Personal Opinions'];

const ModelConfigurationPanel: React.FC<ModelConfigurationPanelProps> = ({ config, setConfig }) => {
    
    const handleSliderChange = (field: 'learningRate' | 'trainingDataWeight', value: number) => {
        setConfig(prev => ({...prev, [field]: value}));
    };

    const handleChipToggle = (field: 'focusAreas' | 'excludedContexts', value: string) => {
        setConfig(prev => {
            const currentValues = prev[field];
            const newValues = currentValues.includes(value) 
                ? currentValues.filter(v => v !== value)
                : [...currentValues, value];
            return {...prev, [field]: newValues};
        });
    };

    const FormRow: React.FC<{label: string, children: React.ReactNode, helpText?: string}> = ({label, children, helpText}) => (
        <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{label}</label>
            {children}
            {helpText && <p className="text-xs text-slate-400 mt-1">{helpText}</p>}
        </div>
    );

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 animate-fade-in-up space-y-6">
            <div>
                <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">Model Configuration</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Fine-tune the parameters for the next training cycle.</p>
            </div>
            
            <FormRow label={`Learning Rate: ${config.learningRate}`} helpText="Controls how quickly the model adapts. Lower is slower but more precise.">
                 <input
                    type="range"
                    min="0.001"
                    max="0.1"
                    step="0.001"
                    value={config.learningRate}
                    onChange={e => handleSliderChange('learningRate', parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
                />
            </FormRow>

             <FormRow label={`Training Data Weight: ${Math.round(config.trainingDataWeight * 100)}%`} helpText="How much to prioritize your provided data versus its general knowledge.">
                 <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={config.trainingDataWeight}
                    onChange={e => handleSliderChange('trainingDataWeight', parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
                />
            </FormRow>
            
            <FormRow label="Focus Areas" helpText="Guide the AI to pay special attention to these topics during training.">
                <div className="flex flex-wrap gap-2">
                    {allFocusAreas.map(area => (
                        <button 
                            key={area}
                            onClick={() => handleChipToggle('focusAreas', area)}
                            className={`px-3 py-1 text-sm font-semibold rounded-full border-2 transition-colors ${config.focusAreas.includes(area) ? 'bg-primary-500 text-white border-primary-500' : 'bg-transparent border-slate-300 dark:border-slate-600 hover:border-primary-400 hover:text-primary-500'}`}
                        >
                           {area}
                        </button>
                    ))}
                </div>
            </FormRow>
            
            <FormRow label="Excluded Contexts" helpText="Prevent the AI from using these topics or styles in its responses.">
                 <div className="flex flex-wrap gap-2">
                    {allExcludedContexts.map(context => (
                        <button 
                            key={context}
                            onClick={() => handleChipToggle('excludedContexts', context)}
                            className={`px-3 py-1 text-sm font-semibold rounded-full border-2 transition-colors ${config.excludedContexts.includes(context) ? 'bg-pink-500 text-white border-pink-500' : 'bg-transparent border-slate-300 dark:border-slate-600 hover:border-pink-400 hover:text-pink-500'}`}
                        >
                            {context}
                        </button>
                    ))}
                </div>
            </FormRow>
        </div>
    );
};

export default ModelConfigurationPanel;

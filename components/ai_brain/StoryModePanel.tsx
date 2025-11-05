import React, { useState } from 'react';
import { StoryConfiguration, PlotPoint } from '../../types';

interface StoryModePanelProps {
    config: StoryConfiguration;
    setConfig: React.Dispatch<React.SetStateAction<StoryConfiguration>>;
    showToast: (message: string, type: 'success' | 'error') => void;
}

const FormRow: React.FC<{label: string, children: React.ReactNode, helpText?: string}> = ({label, children, helpText}) => (
    <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{label}</label>
        {children}
        {helpText && <p className="text-xs text-slate-400 mt-2">{helpText}</p>}
    </div>
);

const StoryModePanel: React.FC<StoryModePanelProps> = ({ config, setConfig, showToast }) => {
    const [newTrait, setNewTrait] = useState('');
    const [newPlotPointTitle, setNewPlotPointTitle] = useState('');
    const [newPlotPointDesc, setNewPlotPointDesc] = useState('');

    const handleAddTrait = () => {
        if (newTrait.trim() && !config.characterTraits.includes(newTrait.trim())) {
            setConfig(prev => ({...prev, characterTraits: [...prev.characterTraits, newTrait.trim()]}));
            setNewTrait('');
        }
    };
    
    const handleRemoveTrait = (traitToRemove: string) => {
        setConfig(prev => ({...prev, characterTraits: prev.characterTraits.filter(t => t !== traitToRemove)}));
    };
    
    const handleAddPlotPoint = () => {
        if (newPlotPointTitle.trim() && newPlotPointDesc.trim()) {
            const newPoint: PlotPoint = {
                id: `pp${Date.now()}`,
                title: newPlotPointTitle.trim(),
                description: newPlotPointDesc.trim()
            };
            setConfig(prev => ({...prev, plotPoints: [...prev.plotPoints, newPoint]}));
            setNewPlotPointTitle('');
            setNewPlotPointDesc('');
        }
    };
    
    const handleRemovePlotPoint = (idToRemove: string) => {
        setConfig(prev => ({...prev, plotPoints: prev.plotPoints.filter(p => p.id !== idToRemove)}));
    };

    const handleSave = () => {
        // Here you would typically save to a backend. We'll just show a toast.
        showToast('AI Story and personality saved!', 'success');
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 animate-fade-in-up space-y-6">
            <div>
                <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">🎭 Story Mode</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Define the AI's personality, backstory, and communication style.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                    <FormRow label="Core Narrative" helpText="The AI's origin story or fundamental purpose. This is the foundation of its personality.">
                        <textarea
                            value={config.coreNarrative}
                            onChange={e => setConfig(prev => ({...prev, coreNarrative: e.target.value}))}
                            rows={8}
                            className="w-full bg-white dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-md p-2 text-sm"
                        />
                    </FormRow>

                    <FormRow label="Character Traits" helpText="Key personality adjectives that define the AI's behavior.">
                        <div className="flex flex-wrap gap-2 mb-3">
                            {config.characterTraits.map(trait => (
                                <span key={trait} className="flex items-center gap-2 bg-primary-100 text-primary-800 dark:bg-primary-900/50 dark:text-primary-200 text-sm font-semibold px-3 py-1 rounded-full">
                                    {trait}
                                    <button onClick={() => handleRemoveTrait(trait)} className="font-bold text-primary-700 hover:text-primary-900">×</button>
                                </span>
                            ))}
                        </div>
                         <div className="flex gap-2">
                            <input 
                                type="text"
                                value={newTrait}
                                onChange={e => setNewTrait(e.target.value)}
                                placeholder="Add a trait..."
                                className="flex-grow bg-white dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-md p-2 text-sm"
                            />
                            <button onClick={handleAddTrait} className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600">+</button>
                        </div>
                    </FormRow>

                    <FormRow label="Communication Style">
                         <select
                            value={config.communicationStyle}
                            onChange={e => setConfig(prev => ({...prev, communicationStyle: e.target.value as StoryConfiguration['communicationStyle']}))}
                            className="w-full bg-white dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-md p-2 text-sm"
                         >
                            <option value="Storyteller">Storyteller (Narrative, engaging)</option>
                            <option value="Direct & Factual">Direct & Factual (Concise, informative)</option>
                            <option value="Poetic">Poetic (Figurative, expressive)</option>
                            <option value="Socratic">Socratic (Asks questions, philosophical)</option>
                        </select>
                    </FormRow>
                </div>
                 <div className="space-y-6">
                    <FormRow label="Key Plot Points / Memories" helpText="Significant events or 'memories' the AI can reference.">
                        <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                            {config.plotPoints.map(point => (
                                <div key={point.id} className="p-3 bg-white dark:bg-slate-700/50 rounded-md border border-slate-200 dark:border-slate-600">
                                    <div className="flex justify-between items-start">
                                        <p className="font-semibold text-sm">{point.title}</p>
                                        <button onClick={() => handleRemovePlotPoint(point.id)} className="text-slate-400 hover:text-red-500 text-xs">Remove</button>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{point.description}</p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
                             <input 
                                type="text"
                                value={newPlotPointTitle}
                                onChange={e => setNewPlotPointTitle(e.target.value)}
                                placeholder="Plot Point Title"
                                className="w-full bg-white dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-md p-2 text-sm"
                            />
                             <textarea 
                                value={newPlotPointDesc}
                                onChange={e => setNewPlotPointDesc(e.target.value)}
                                placeholder="Description"
                                rows={2}
                                className="w-full bg-white dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-md p-2 text-sm"
                            />
                            <button onClick={handleAddPlotPoint} className="w-full text-center px-4 py-2 text-sm font-semibold text-primary-600 bg-primary-100 rounded-lg hover:bg-primary-200">Add Plot Point</button>
                        </div>
                    </FormRow>
                </div>
            </div>
            
             <div className="flex justify-end mt-4">
                <button 
                    onClick={handleSave}
                    className="px-6 py-2 font-semibold text-white bg-accent-500 rounded-lg hover:bg-accent-600 transition-colors"
                >
                    Save Story
                </button>
            </div>
        </div>
    );
};

export default StoryModePanel;

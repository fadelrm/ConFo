import React, { useState } from 'react';
import { DataSource, ModelPerformanceMetrics, StoryConfiguration, TrainingConfiguration, TrainingVersion } from '../types';
import DataSourceManager from './ai_brain/DataSourceManager';
import TrainingVersionControl from './ai_brain/TrainingVersionControl';
import ModelConfigurationPanel from './ai_brain/ModelConfigurationPanel';
import ModelPerformanceMonitor from './ai_brain/ModelPerformanceMonitor';
import StoryModePanel from './ai_brain/StoryModePanel';
import Spinner from './common/Spinner';

type AIBrainSubTab = 'data' | 'versions' | 'config' | 'performance' | 'story';

interface AIBrainProps {
    dataSources: DataSource[];
    setDataSources: React.Dispatch<React.SetStateAction<DataSource[]>>;
    trainingVersions: TrainingVersion[];
    setTrainingVersions: React.Dispatch<React.SetStateAction<TrainingVersion[]>>;
    trainingConfig: TrainingConfiguration;
    setTrainingConfig: React.Dispatch<React.SetStateAction<TrainingConfiguration>>;
    performanceMetrics: ModelPerformanceMetrics;
    setPerformanceMetrics: React.Dispatch<React.SetStateAction<ModelPerformanceMetrics>>;
    storyConfig: StoryConfiguration;
    setStoryConfig: React.Dispatch<React.SetStateAction<StoryConfiguration>>;
    showToast: (message: string, type: 'success' | 'error') => void;
}

const AIBrain: React.FC<AIBrainProps> = (props) => {
    const [activeTab, setActiveTab] = useState<AIBrainSubTab>('data');
    const [isTraining, setIsTraining] = useState(false);

    const handleRetrain = () => {
        setIsTraining(true);
        props.showToast("Starting new training cycle...", 'success');
        
        // Simulate training process
        setTimeout(() => {
            const activeDataSources = props.dataSources.filter(ds => ds.status === 'active').map(ds => ds.id);
            const lastVersion = props.trainingVersions[props.trainingVersions.length-1];
            const newVersionNum = `v${(parseFloat(lastVersion.versionNumber.replace('v','')) + 0.1).toFixed(1)}`;

            const newVersion: TrainingVersion = {
                id: `tv${Date.now()}`,
                versionNumber: newVersionNum,
                dataSources: activeDataSources,
                trainingDate: new Date().toISOString(),
                notes: `Retrained with new configuration. Story Mode: ${props.storyConfig.communicationStyle}.`,
                performanceMetrics: {
                    accuracy: Math.min(99, props.performanceMetrics.accuracy + Math.floor(Math.random() * 3)),
                    diversity: Math.min(99, props.performanceMetrics.diversity + Math.floor(Math.random() * 3)),
                    novelty: Math.min(99, props.performanceMetrics.novelty + Math.floor(Math.random() * 3)),
                },
                isActive: true,
            };

            props.setTrainingVersions(prev => [...prev.map(v => ({...v, isActive: false})), newVersion]);

            const newPerfMetrics: ModelPerformanceMetrics = {
                ...newVersion.performanceMetrics,
                responseQuality: Math.min(99, props.performanceMetrics.responseQuality + Math.floor(Math.random() * 5)),
                trainingCoverage: Math.min(100, props.performanceMetrics.trainingCoverage + Math.floor(Math.random() * 2)),
                lastTrainedAt: new Date().toISOString(),
            };
            props.setPerformanceMetrics(newPerfMetrics);

            setIsTraining(false);
            props.showToast(`Training complete! Model updated to ${newVersionNum}.`, 'success');
        }, 3000);
    };

    const SubTabButton: React.FC<{ tabId: AIBrainSubTab, label: string }> = ({ tabId, label }) => (
        <button
            onClick={() => setActiveTab(tabId)}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${activeTab === tabId ? 'bg-primary-200/60 text-primary-800 dark:bg-primary-500/30 dark:text-primary-200' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
        >
            {label}
        </button>
    );

    const renderContent = () => {
        switch (activeTab) {
            case 'performance': return <ModelPerformanceMonitor metrics={props.performanceMetrics} />;
            case 'data': return <DataSourceManager dataSources={props.dataSources} setDataSources={props.setDataSources} />;
            case 'versions': return <TrainingVersionControl versions={props.trainingVersions} setVersions={props.setTrainingVersions} dataSources={props.dataSources} />;
            case 'config': return <ModelConfigurationPanel config={props.trainingConfig} setConfig={props.setTrainingConfig} />;
            case 'story': return <StoryModePanel config={props.storyConfig} setConfig={props.setStoryConfig} showToast={props.showToast}/>;
            default: return null;
        }
    }

    return (
        <div className="max-w-7xl mx-auto space-y-6 animate-fade-in-up">
            <div className="md:flex justify-between items-center p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                <div>
                    <h1 className="text-3xl font-bold font-display mb-2 flex items-center gap-3"><span className="text-4xl">🧠</span> AI Brain</h1>
                    <p className="text-slate-500 dark:text-slate-400">Manage your AI's knowledge base, training, and performance.</p>
                </div>
                <div className="mt-4 md:mt-0">
                    <button
                        onClick={handleRetrain}
                        disabled={isTraining}
                        className="w-full md:w-auto flex items-center justify-center gap-2 bg-violet-200/80 text-violet-800 font-bold py-3 px-6 rounded-lg hover:bg-violet-200 transition-colors shadow-sm border border-violet-300/50 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-violet-500/20 dark:text-violet-200 dark:border-violet-500/30"
                    >
                        {isTraining ? <Spinner /> : '🚀'}
                        {isTraining ? 'Training in Progress...' : 'Re-Train Model'}
                    </button>
                </div>
            </div>

            <div className="p-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-2">
                <SubTabButton tabId="performance" label="Performance" />
                <SubTabButton tabId="story" label="Story Mode" />
                <SubTabButton tabId="data" label="Data Sources" />
                <SubTabButton tabId="versions" label="Training & Versions" />
                <SubTabButton tabId="config" label="Configuration" />
            </div>

            <div className="mt-6">
                {renderContent()}
            </div>
        </div>
    );
};

export default AIBrain;
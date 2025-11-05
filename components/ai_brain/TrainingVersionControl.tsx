import React from 'react';
import { TrainingVersion, DataSource } from '../../types';

interface TrainingVersionControlProps {
    versions: TrainingVersion[];
    setVersions: React.Dispatch<React.SetStateAction<TrainingVersion[]>>;
    dataSources: DataSource[];
}

const TrainingVersionControl: React.FC<TrainingVersionControlProps> = ({ versions, setVersions, dataSources }) => {
    
    const getDataSourceName = (id: string) => dataSources.find(ds => ds.id === id)?.name || 'Unknown Source';

    const handleActivateVersion = (id: string) => {
        if (confirm('Activating an old version may impact performance. Are you sure?')) {
            setVersions(prev => prev.map(v => ({...v, isActive: v.id === id})));
        }
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 animate-fade-in-up">
             <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">Training & Versions</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Review training history and manage model versions.</p>
                </div>
            </div>

            <div className="space-y-6">
                {versions.slice().reverse().map(version => (
                    <div key={version.id} className={`p-4 rounded-lg border-l-4 ${version.isActive ? 'bg-primary-50 dark:bg-primary-900/40 border-primary-500' : 'bg-slate-50 dark:bg-slate-800/50 border-slate-300'}`}>
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                <span className="font-bold font-display text-lg text-slate-700 dark:text-slate-200">{version.versionNumber}</span>
                                <div>
                                    <p className="font-semibold text-slate-800 dark:text-slate-100">Trained on {new Date(version.trainingDate).toLocaleDateString()}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{version.notes}</p>
                                </div>
                            </div>
                            <div>
                                {version.isActive ? (
                                    <span className="px-3 py-1 text-xs font-bold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">Active</span>
                                ) : (
                                    <button onClick={() => handleActivateVersion(version.id)} className="px-3 py-1 text-xs font-semibold rounded-full bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600">
                                        Activate
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-4">
                             <div>
                                <h4 className="text-sm font-semibold mb-2">Performance Metrics</h4>
                                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                                    <div className="bg-white dark:bg-slate-700/50 p-2 rounded">
                                        <div className="font-bold text-lg text-accent-500">{version.performanceMetrics.accuracy}%</div>
                                        <div className="text-slate-500">Accuracy</div>
                                    </div>
                                    <div className="bg-white dark:bg-slate-700/50 p-2 rounded">
                                        <div className="font-bold text-lg text-accent-500">{version.performanceMetrics.diversity}%</div>
                                        <div className="text-slate-500">Diversity</div>
                                    </div>
                                     <div className="bg-white dark:bg-slate-700/50 p-2 rounded">
                                        <div className="font-bold text-lg text-accent-500">{version.performanceMetrics.novelty}%</div>
                                        <div className="text-slate-500">Novelty</div>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold mb-2">Data Sources Used ({version.dataSources.length})</h4>
                                <ul className="text-xs list-disc list-inside text-slate-600 dark:text-slate-400">
                                    {version.dataSources.map(dsId => <li key={dsId}>{getDataSourceName(dsId)}</li>)}
                                </ul>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TrainingVersionControl;

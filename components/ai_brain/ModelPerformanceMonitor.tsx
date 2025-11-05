import React from 'react';
import { ModelPerformanceMetrics } from '../../types';

interface ModelPerformanceMonitorProps {
    metrics: ModelPerformanceMetrics;
}

const Gauge: React.FC<{ label: string, value: number, colorClass: string }> = ({ label, value, colorClass }) => {
    const circumference = 2 * Math.PI * 45; // r=45
    const offset = circumference - (value / 100) * circumference;

    return (
        <div className="flex flex-col items-center text-center p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
            <div className="relative w-32 h-32">
                 <svg className="w-full h-full" viewBox="0 0 100 100">
                    {/* Background circle */}
                    <circle
                        className="text-slate-200 dark:text-slate-700"
                        strokeWidth="10"
                        stroke="currentColor"
                        fill="transparent"
                        r="45"
                        cx="50"
                        cy="50"
                    />
                    {/* Progress circle */}
                    <circle
                        className={colorClass}
                        strokeWidth="10"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                        r="45"
                        cx="50"
                        cy="50"
                        style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
                    />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold font-display text-slate-800 dark:text-slate-100">{value}%</span>
            </div>
            <p className="text-sm font-semibold mt-3">{label}</p>
        </div>
    );
};


const ModelPerformanceMonitor: React.FC<ModelPerformanceMonitorProps> = ({ metrics }) => {
    const overallScore = (metrics.accuracy + metrics.diversity + metrics.responseQuality + metrics.trainingCoverage) / 4;

    return (
         <div className="space-y-6 animate-fade-in-up">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 flex flex-col items-center justify-center text-center">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Overall Performance Score</p>
                    <p className="text-7xl font-bold font-display text-primary-500 my-2">{overallScore.toFixed(1)}</p>
                    <p className="text-xs text-slate-400">Last Trained: {new Date(metrics.lastTrainedAt).toLocaleString()}</p>
                </div>
                 <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">
                    <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100 mb-4">Core Metrics</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-100 dark:bg-slate-700/50 p-3 rounded-lg">
                            <div className="text-xs text-slate-500 dark:text-slate-400">Response Quality</div>
                            <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{metrics.responseQuality}%</div>
                        </div>
                        <div className="bg-slate-100 dark:bg-slate-700/50 p-3 rounded-lg">
                            <div className="text-xs text-slate-500 dark:text-slate-400">Training Coverage</div>
                            <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{metrics.trainingCoverage}%</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <Gauge label="Accuracy" value={metrics.accuracy} colorClass="text-accent-500" />
                <Gauge label="Diversity" value={metrics.diversity} colorClass="text-pink-500" />
                {/* FIX: Use the 'novelty' metric from props instead of a derived calculation. This aligns with the updated type and fixes a type error where a string was passed to a number prop. */}
                <Gauge label="Novelty / Creativity" value={metrics.novelty} colorClass="text-primary-500" />
            </div>
         </div>
    );
};

export default ModelPerformanceMonitor;
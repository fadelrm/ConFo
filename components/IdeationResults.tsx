import React from 'react';
import { ContentIdea } from '../types';
import Spinner from './common/Spinner';

interface IdeationResultsProps {
  ideas: ContentIdea[];
  onRegenerate: () => void;
  onContinue: () => void;
  isLoading: boolean;
}

const IdeationResults: React.FC<IdeationResultsProps> = ({ ideas, onRegenerate, onContinue, isLoading }) => {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-8 relative animate-fade-in-up">
      <button
        onClick={onRegenerate}
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-accent-500 to-accent-600 text-white font-bold py-4 px-4 rounded-xl hover:opacity-90 transition-opacity shadow-lg shadow-accent-500/20 disabled:opacity-50"
      >
        {isLoading ? <Spinner /> : '✨'}
        Regenerate Ideas
      </button>

      <div className="mt-8">
        <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100 mb-4">
          Generated Ideas ({ideas.length})
        </h2>
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-4 -mr-4">
          {ideas.map((idea, index) => (
            <div key={index} className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4 flex items-center border-l-4 border-accent-500">
              <p className="text-slate-700 dark:text-slate-300">{idea.title}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8">
         <button
            onClick={onContinue}
            className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 px-4 rounded-xl transition-colors shadow-lg shadow-blue-500/20"
         >
            Continue to Curation →
        </button>
      </div>
    </div>
  );
};

export default IdeationResults;

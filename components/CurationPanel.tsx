import React, { useState, useMemo, useEffect } from 'react';
import { ContentIdea } from '../types';

interface CurationPanelProps {
  initialIdeas: ContentIdea[];
  onComplete: (selectedIdeas: ContentIdea[]) => void;
  onBack: () => void;
}

const Star: React.FC<{ filled: boolean; onClick: () => void; onMouseEnter: () => void; onMouseLeave: () => void; }> = 
    ({ filled, onClick, onMouseEnter, onMouseLeave }) => (
    <svg 
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        className={`w-6 h-6 cursor-pointer transition-colors ${filled ? 'text-yellow-400' : 'text-slate-300 hover:text-yellow-200'}`}
        fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

const IdeaCard: React.FC<{ 
    idea: ContentIdea; 
    onToggleSelect: (title: string) => void;
    onRate: (title: string, rating: number) => void;
}> = ({ idea, onToggleSelect, onRate }) => {
    const [hoverRating, setHoverRating] = useState(0);
    
    return (
        <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-sm border ${idea.isSelected ? 'border-primary-500 ring-2 ring-primary-500/50' : 'border-slate-200 dark:border-slate-700'} p-4 flex flex-col transition-all`}>
            <div className="flex items-start mb-2">
                <input
                    type="checkbox"
                    checked={idea.isSelected}
                    onChange={() => onToggleSelect(idea.title)}
                    className="h-5 w-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500 mt-0.5"
                />
                <span className="ml-3 text-xs font-semibold bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 px-2 py-1 rounded-full">{idea.pillar}</span>
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex-grow">{idea.title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-4">{idea.description}</p>
            <div className="mt-auto pt-4 border-t border-slate-200 dark:border-slate-700">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Rate this idea:</p>
                <div className="flex items-center" onMouseLeave={() => setHoverRating(0)}>
                    {[1, 2, 3, 4, 5].map(star => (
                        <Star 
                            key={star}
                            filled={(hoverRating || idea.rating || 0) >= star}
                            onClick={() => onRate(idea.title, star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => {}}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

const CurationPanel: React.FC<CurationPanelProps> = ({ initialIdeas, onComplete, onBack }) => {
    const [ideas, setIdeas] = useState<ContentIdea[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const CURATION_CACHE_KEY = 'content_forge_curated_ideas';

    // Load from sessionStorage cache on mount
    useEffect(() => {
        try {
            const cached = sessionStorage.getItem(CURATION_CACHE_KEY);
            if (cached) {
                const cachedIdeas: ContentIdea[] = JSON.parse(cached);
                // Merge cached selections/ratings with initial ideas
                const merged = initialIdeas.map(idea => {
                    const cachedIdea = cachedIdeas.find(ci => ci.title === idea.title);
                    if (cachedIdea) {
                        return {
                            ...idea,
                            isSelected: cachedIdea.isSelected !== undefined ? cachedIdea.isSelected : true,
                            rating: cachedIdea.rating || 0,
                        };
                    }
                    return { ...idea, isSelected: true, rating: 0 };
                });
                setIdeas(merged);
                return;
            }
        } catch (error) {
            console.warn('Failed to load cached curated ideas:', error);
        }
        
        // Initialize with default selections if no cache
        setIdeas(initialIdeas.map(idea => ({ ...idea, isSelected: true, rating: 0 })));
    }, [initialIdeas]);

    // Save to sessionStorage cache whenever ideas change
    useEffect(() => {
        if (ideas.length === 0) return;
        
        try {
            // Only cache selection state and ratings
            const cache = ideas.map(idea => ({
                title: idea.title,
                isSelected: idea.isSelected,
                rating: idea.rating,
            }));
            sessionStorage.setItem(CURATION_CACHE_KEY, JSON.stringify(cache));
        } catch (error) {
            console.warn('Failed to save curated ideas to cache:', error);
        }
    }, [ideas]);

    const handleToggleSelect = (title: string) => {
        setIdeas(ideas.map(idea => idea.title === title ? { ...idea, isSelected: !idea.isSelected } : idea));
    };

    const handleRate = (title: string, rating: number) => {
        setIdeas(ideas.map(idea => idea.title === title ? { ...idea, rating: idea.rating === rating ? 0 : rating } : idea));
    };

    const handleSelectAll = (select: boolean) => {
        setIdeas(ideas.map(idea => ({ ...idea, isSelected: select })));
    };

    const filteredIdeas = useMemo(() => {
        return ideas.filter(idea => idea.title.toLowerCase().includes(searchQuery.toLowerCase()));
    }, [ideas, searchQuery]);

    const selectedCount = useMemo(() => ideas.filter(idea => idea.isSelected).length, [ideas]);
    const allSelected = selectedCount === ideas.length && ideas.length > 0;

    return (
        <div className="animate-fade-in-up">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold font-display text-slate-800 dark:text-white flex items-center justify-center gap-2">
                    Step 2: Curation <span className="text-2xl">⭐</span>
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-2">Select and rate the ideas you want to develop.</p>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 p-4 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-700 sticky top-4 z-10">
                <div className="relative w-full sm:w-auto sm:flex-grow max-w-md">
                     <input
                        type="text"
                        placeholder="Search ideas..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => handleSelectAll(!allSelected)}
                        className="flex items-center gap-2 text-sm font-semibold px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        {allSelected ? 'Deselect All' : 'Select All'}
                    </button>
                    <span className="font-bold text-accent-500 dark:text-accent-400">{selectedCount} selected</span>
                </div>
            </div>
            
            {/* Ideas Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredIdeas.map((idea, index) => (
                    <IdeaCard 
                        key={`${idea.title}-${index}`} 
                        idea={idea}
                        onToggleSelect={handleToggleSelect}
                        onRate={handleRate}
                    />
                ))}
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-12">
                 <button 
                    onClick={onBack}
                    className="px-6 py-2 font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors"
                >
                    &larr; Back
                </button>
                 <button 
                    onClick={() => onComplete(ideas.filter(i => i.isSelected))}
                    className="px-8 py-3 font-semibold text-white bg-accent-500 rounded-lg hover:bg-accent-600 transition-colors shadow-lg shadow-accent-500/20"
                >
                    Continue to Expansion &rarr;
                </button>
            </div>
        </div>
    );
};

export default CurationPanel;

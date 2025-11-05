import React, { useState, useEffect } from 'react';
import { ContentIdea, ContentPiece, Persona, Platform, DataSource } from '../types';
import { getApiService } from '../services/apiService';
import { getModelForOperation } from '../services/defaultLLM';
import Spinner from './common/Spinner';
import { handleTextFieldKeyDown } from '../utils/textFieldUtils';

interface EditorPanelProps {
  ideas: ContentIdea[];
  onSave: (piece: Omit<ContentPiece, 'status' | 'platform' | 'publishedDate' | 'performance' | 'versions'> & { platform?: Platform }) => void;
  onBack: () => void;
  onApiError: (error: any) => void;
  model: string;
  allPersonas: Persona[];
  dataSources?: DataSource[];
}

const EditorPanel: React.FC<EditorPanelProps> = ({ ideas, onSave, onBack, onApiError, model, allPersonas, dataSources = [] }) => {
  const [activeIdeaIndex, setActiveIdeaIndex] = useState(0);
  const [contentPieces, setContentPieces] = useState<Partial<ContentPiece>[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('Generic');
  
  const [isExpanding, setIsExpanding] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [activeContentTab, setActiveContentTab] = useState<'expanded' | 'rewritten'>('expanded');

  // Cache key for sessionStorage
  const CACHE_KEY = 'content_forge_expanded_content';

  // Helper function to clear cache for specific idea or all
  const clearCache = (ideaTitle?: string) => {
    try {
      if (ideaTitle) {
        const cached = sessionStorage.getItem(CACHE_KEY);
        if (cached) {
          const cachedPieces: Record<string, Partial<ContentPiece>> = JSON.parse(cached);
          delete cachedPieces[ideaTitle];
          sessionStorage.setItem(CACHE_KEY, JSON.stringify(cachedPieces));
        }
      } else {
        // Clear all cache
        sessionStorage.removeItem(CACHE_KEY);
      }
    } catch (error) {
      console.warn('Failed to clear cache:', error);
    }
  };
  
  // Simplified platform options as per user request
  const platforms: Platform[] = [
    'YouTube',
    'Email',
    'X_Threads_Short',  // X & Threads (Short/quote Post)
    'X_Threads_Thread',  // X & Threads (Thread Post)
    'Short_Video',       // Short Video (TikTok, IG)
    'Community',         // Community/Tribe
    'LinkedIn',
    'TTS_Script'         // TTS Script (Text-to-Speech optimized)
  ];

  // Platform display labels mapping
  const getPlatformLabel = (platform: Platform): string => {
    const labels: Record<Platform, string> = {
      'YouTube': 'YouTube',
      'Email': 'Email',
      'X_Threads_Short': 'X & Threads (Short/quote Post)',
      'X_Threads_Thread': 'X & Threads (Thread Post)',
      'Short_Video': 'Short Video (TikTok, IG)',
      'Community': 'Community/Tribe',
      'LinkedIn': 'LinkedIn',
      'TTS_Script': 'TTS Script',
      'Generic': 'Generic'
    };
    return labels[platform] || platform;
  };

  const activeIdea = ideas[activeIdeaIndex];
  const activeContentPiece = contentPieces[activeIdeaIndex] || {};

  // Load from sessionStorage cache on mount
  useEffect(() => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const cachedPieces: Record<string, Partial<ContentPiece>> = JSON.parse(cached);
        // Merge cached pieces with current ideas
        const merged = ideas.map(idea => {
          const cachedPiece = cachedPieces[idea.title];
          if (cachedPiece && cachedPiece.expandedContent) {
            // Restore idea object to cached piece
            return {
              ...cachedPiece,
              idea, // Use current idea, but keep cached expanded content
            };
          }
          return { id: idea.title, idea };
        });
        setContentPieces(merged);
        return;
      }
    } catch (error) {
      console.warn('Failed to load cached expanded content:', error);
    }
    
    // Initialize with empty pieces if no cache
    setContentPieces(ideas.map(idea => ({ id: idea.title, idea })));
  }, [ideas]);

  // Save to sessionStorage cache whenever contentPieces change
  useEffect(() => {
    if (contentPieces.length === 0) return;
    
    try {
      // Create a map of expanded content by idea title
      const cache: Record<string, Partial<ContentPiece>> = {};
      contentPieces.forEach(piece => {
        if (piece.idea?.title && piece.expandedContent) {
          // Only cache pieces with expanded content
          cache[piece.idea.title] = {
            id: piece.id,
            expandedContent: piece.expandedContent,
            rewrittenContent: piece.rewrittenContent,
            personaId: piece.personaId,
            platform: piece.platform,
            twitterContent: piece.twitterContent,
            // Don't cache the idea object to save space
          };
        }
      });
      
      // Only save if there's something to cache
      if (Object.keys(cache).length > 0) {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache));
      }
    } catch (error) {
      console.warn('Failed to save expanded content to cache:', error);
    }
  }, [contentPieces]);

  const updateActiveContentPiece = (updates: Partial<ContentPiece>) => {
    setContentPieces(prev => {
        const newPieces = [...prev];
        newPieces[activeIdeaIndex] = { ...newPieces[activeIdeaIndex], ...updates };
        return newPieces;
    });
  };

  const expandContentForIndex = async (index: number) => {
    try {
      const apiService = getApiService();
      // Use the selected platform for this expansion
      const currentPlatform = contentPieces[index]?.platform || selectedPlatform;
      // Use default LLM if available, otherwise use provided model
      const modelToUse = getModelForOperation(model);
      
      // For X_Threads_Short, generate 3 variations
      const isShortPost = currentPlatform === 'X_Threads_Short';
      const result = await apiService.expandContent(modelToUse, ideas[index], currentPlatform, dataSources, isShortPost);
      
      // Handle variations (array) or single content (string)
      if (isShortPost && Array.isArray(result)) {
        // 3 variations received
        setContentPieces(prev => {
          const newPieces = [...prev];
          newPieces[index] = { 
            ...newPieces[index], 
            expandedVariations: result,
            expandedContent: result[0] || '', // Default to first variation
            selectedVariationIndex: 0,
            platform: currentPlatform
          };
          return newPieces;
        });
      } else {
        // Single content (string)
        const content = typeof result === 'string' ? result : (Array.isArray(result) ? result[0] : '');
        setContentPieces(prev => {
          const newPieces = [...prev];
          newPieces[index] = { 
            ...newPieces[index], 
            expandedContent: content,
            expandedVariations: undefined,
            selectedVariationIndex: undefined,
            platform: currentPlatform
          };
          return newPieces;
        });
      }
    } catch (error) {
      console.error(`Failed to expand idea at index ${index}:`, error);
      onApiError(error);
      throw error;
    }
  };

  const handleExpandContent = async (index: number) => {
    setIsExpanding(true);
    try {
      await expandContentForIndex(index);
    } catch (e) {
      // Error is handled by onApiError
    } finally {
      setIsExpanding(false);
    }
  };
  
  const handleExpandAll = async () => {
    setIsExpanding(true);
    try {
      for (let i = 0; i < ideas.length; i++) {
        if (!contentPieces[i]?.expandedContent) {
          await expandContentForIndex(i);
          await new Promise(res => setTimeout(res, 500));
        }
      }
    } catch (e) {
       console.warn("'Expand All' was interrupted due to an API error.");
    } finally {
      setIsExpanding(false);
    }
  };

  const handleRewrite = async (persona: Persona) => {
    if (!activeContentPiece.expandedContent) return;
    updateActiveContentPiece({ personaId: persona.id });
    setIsRewriting(true);
    updateActiveContentPiece({ rewrittenContent: '' });
    // Switch to rewritten tab on mobile when persona is selected
    setActiveContentTab('rewritten');
    try {
      const apiService = getApiService();
      // Use default LLM if available, otherwise use provided model
      const modelToUse = getModelForOperation(model);
      const content = await apiService.rewriteWithPersona(modelToUse, activeContentPiece.expandedContent, persona);
      updateActiveContentPiece({ rewrittenContent: content });
    } catch (error) {
      console.error(error);
      onApiError(error);
    } finally {
      setIsRewriting(false);
    }
  };
  

  const handleSave = () => {
    if (!activeContentPiece.expandedContent) return;
    const pieceToSave = {
      id: new Date().toISOString() + Math.random(),
      idea: activeIdea,
      expandedContent: activeContentPiece.expandedContent,
      ...activeContentPiece,
      platform: activeContentPiece.platform || selectedPlatform, // Ensure platform is saved
    };
    onSave(pieceToSave);
    // Optionally clear cache for saved content to free up space
    // clearCache(activeIdea.title);
  };

  if (!activeIdea) {
    return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">No Ideas Selected</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Please go back to the Curation step and select some ideas to expand.</p>
             <button 
                onClick={onBack}
                className="mt-6 px-6 py-2 font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
            >
                &larr; Back to Curation
            </button>
        </div>
    );
  }

  const activePersona = allPersonas.find(p => p.id === activeContentPiece.personaId);

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in-up">
        {/* Mobile: Horizontal Scrollable Tabs */}
        <div className="lg:hidden">
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-base sm:text-lg font-bold">Selected Ideas ({activeIdeaIndex + 1}/{ideas.length})</h2>
                <button 
                    onClick={handleExpandAll}
                    disabled={isExpanding}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 touch-manipulation min-h-[2.75rem]"
                >
                    {isExpanding ? <Spinner className="w-4 h-4" /> : 'Expand All'}
                </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-3 sm:-mx-4 px-3 sm:px-4 scrollbar-hide">
                {ideas.map((idea, index) => {
                    const piece = contentPieces[index];
                    const isExpanded = !!piece?.expandedContent;
                    return (
                <button 
                    key={idea.title}
                    onClick={() => setActiveIdeaIndex(index)}
                            className={`flex-shrink-0 min-w-[200px] sm:min-w-[240px] text-left p-3 sm:p-4 rounded-lg border-2 transition-all relative touch-manipulation ${
                                index === activeIdeaIndex 
                                    ? 'bg-primary-50 dark:bg-primary-900/40 border-primary-500 shadow-md' 
                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 active:border-primary-300'
                            }`}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-bold bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 px-1.5 py-0.5 rounded flex-shrink-0">
                                            {index + 1}
                                        </span>
                                        {isExpanded && (
                                            <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-1.5 py-0.5 rounded-full flex-shrink-0">
                                                ✓
                                            </span>
                                        )}
                                    </div>
                                    <h3 className={`text-sm sm:text-base font-semibold line-clamp-2 ${index === activeIdeaIndex ? 'text-primary-800 dark:text-primary-200' : 'text-slate-800 dark:text-slate-100'}`}>
                                        {idea.title}
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                        {idea.description}
                                    </p>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>

        {/* Mobile: Main Content Area */}
        <div className="lg:hidden space-y-4 sm:space-y-6">
            <div className="p-4 sm:p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-4">
                    <h2 className="text-lg sm:text-xl font-bold font-display">{activeIdea.title}</h2>
                    <span className="text-xs font-semibold bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 px-2 py-1 rounded-full self-start sm:self-auto">{activeIdea.pillar}</span>
                </div>
                
                {/* Platform Selection - Mobile */}
                {!activeContentPiece.expandedContent && !isExpanding && (
                    <div className="mb-4">
                        <label htmlFor="platform-select-mobile" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Select Platform for Expansion
                        </label>
                        <select
                            id="platform-select-mobile"
                            value={activeContentPiece.platform || selectedPlatform}
                            onChange={(e) => {
                                const platform = e.target.value as Platform;
                                setSelectedPlatform(platform);
                                updateActiveContentPiece({ platform });
                            }}
                            className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 touch-manipulation min-h-[2.75rem]"
                        >
                            {platforms.map(platform => (
                                <option key={platform} value={platform}>{getPlatformLabel(platform)}</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Content will be optimized for {getPlatformLabel(activeContentPiece.platform || selectedPlatform)}
                        </p>
                    </div>
                )}
                
                {/* Platform change option for already expanded content - Mobile */}
                {activeContentPiece.expandedContent && activeContentPiece.platform && (
                    <div className="mb-4">
                        <label htmlFor="platform-change-mobile" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Change Platform (will regenerate content)
                        </label>
                        <select
                            id="platform-change-mobile"
                            value={activeContentPiece.platform}
                            onChange={(e) => {
                                const newPlatform = e.target.value as Platform;
                                if (newPlatform !== activeContentPiece.platform) {
                                    updateActiveContentPiece({ 
                                        platform: newPlatform,
                                        expandedContent: '',
                                        rewrittenContent: '',
                                    });
                                    handleExpandContent(activeIdeaIndex);
                                }
                            }}
                            className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 touch-manipulation min-h-[2.75rem]"
                        >
                            {platforms.map(platform => (
                                <option key={platform} value={platform}>{getPlatformLabel(platform)}</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Changing platform will regenerate the expanded content for the new platform.
                        </p>
                    </div>
                )}
                
                {/* Show selected platform if content is expanded - Mobile */}
                {activeContentPiece.expandedContent && activeContentPiece.platform && !isExpanding && (
                    <div className="mb-4 flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Platform:</span>
                        <span className="text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-2 py-1 rounded-full">
                            {activeContentPiece.platform}
                        </span>
                        <span className="text-xs text-green-600 dark:text-green-400">
                            ✓ Expanded
                        </span>
                    </div>
                )}
                
                {!activeContentPiece.expandedContent && !isExpanding && (
                    <button 
                        onClick={() => handleExpandContent(activeIdeaIndex)} 
                        className="w-full px-6 py-3 bg-primary-500 text-white font-semibold rounded-lg hover:bg-primary-600 transition-colors touch-manipulation min-h-[2.75rem] shadow-md active:scale-95"
                    >
                        Expand Idea for {getPlatformLabel(activeContentPiece.platform || selectedPlatform)}
                    </button>
                )}
                
                {/* Regenerate button for already expanded content - Mobile */}
                {activeContentPiece.expandedContent && !isExpanding && (
                    <div className="space-y-2">
                        <button 
                            onClick={() => {
                                if (activeIdea?.title) {
                                    clearCache(activeIdea.title);
                                }
                                updateActiveContentPiece({ 
                                    expandedContent: '',
                                    rewrittenContent: '',
                                });
                                handleExpandContent(activeIdeaIndex);
                            }} 
                            className="w-full px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 text-sm touch-manipulation min-h-[2.75rem] shadow-md active:scale-95"
                            title="Regenerate expanded content"
                        >
                            🔄 Regenerate Expanded Content
                        </button>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Content already expanded. Click to regenerate.
                        </p>
                    </div>
                )}
            </div>

            {/* Mobile: Tab Navigation for Expanded/Rewritten */}
            <div className="lg:hidden">
                <div className="flex border-b border-slate-200 dark:border-slate-700 mb-4 bg-white dark:bg-slate-800 rounded-t-xl overflow-hidden">
                    <button
                        onClick={() => setActiveContentTab('expanded')}
                        className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors relative touch-manipulation min-h-[2.75rem] ${
                            activeContentTab === 'expanded'
                                ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 border-b-2 border-primary-500'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                        }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <span>Expanded</span>
                            {activeContentPiece.expandedContent && (
                                <span className="text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center">
                                    ✓
                                </span>
                            )}
                            {activeContentPiece.expandedContent && (
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                    ({activeContentPiece.expandedContent.length})
                                </span>
                            )}
                        </div>
                    </button>
                    <button
                        onClick={() => setActiveContentTab('rewritten')}
                        className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors relative touch-manipulation min-h-[2.75rem] ${
                            activeContentTab === 'rewritten'
                                ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 border-b-2 border-primary-500'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                        }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <span>{activePersona ? `Rewritten as ${activePersona.name}` : 'Rewritten'}</span>
                            {activeContentPiece.rewrittenContent && (
                                <span className="text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center">
                                    ✓
                                </span>
                            )}
                            {activeContentPiece.rewrittenContent && (
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                    ({activeContentPiece.rewrittenContent.length})
                                </span>
                            )}
                        </div>
                    </button>
                </div>
                
                {/* Mobile: Single Content View */}
                {activeContentTab === 'expanded' ? (
                    <div className="mb-4 animate-fade-in">
                        <h3 className="font-bold text-base sm:text-lg mb-2">Expanded Content</h3>
                        <div className="p-3 sm:p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 min-h-[300px]">
                            {isExpanding ? (
                                <div className="flex items-center justify-center h-48"><Spinner /></div>
                            ) : (
                                <>
                                    <textarea 
                                        value={activeContentPiece.expandedContent || ''}
                                        onChange={(e) => updateActiveContentPiece({ expandedContent: e.target.value })}
                                        onKeyDown={handleTextFieldKeyDown}
                                        className="w-full h-64 sm:h-80 bg-slate-50 dark:bg-slate-700/50 border-none rounded-lg p-3 text-sm resize-none focus:ring-2 focus:ring-primary-500 touch-manipulation"
                                        placeholder="Click 'Expand Idea' to generate content..."
                                    />
                                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">
                                            {activeContentPiece.expandedContent ? 'Content ready' : 'No content yet'}
                                        </span>
                                        <span className={`text-xs font-semibold ${(activeContentPiece.expandedContent?.length || 0) > 280 ? 'text-red-500' : 'text-slate-400'}`}>
                                            {activeContentPiece.expandedContent?.length || 0} / 280
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="mb-4 animate-fade-in">
                        <h3 className="font-bold text-base sm:text-lg mb-2">
                            {activePersona ? `Rewritten as ${activePersona.name}` : 'Rewritten Content'}
                        </h3>
                        <div className="p-3 sm:p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 min-h-[300px]">
                            {isRewriting ? (
                                <div className="flex items-center justify-center h-48"><Spinner /></div>
                            ) : (
                                <>
                                    <textarea 
                                        value={activeContentPiece.rewrittenContent || ''}
                                        onChange={(e) => updateActiveContentPiece({ rewrittenContent: e.target.value })}
                                        onKeyDown={handleTextFieldKeyDown}
                                        className="w-full h-64 sm:h-80 bg-slate-50 dark:bg-slate-700/50 border-none rounded-lg p-3 text-sm resize-none focus:ring-2 focus:ring-primary-500 touch-manipulation"
                                        placeholder={activeContentPiece.expandedContent ? "Select a persona to rewrite..." : "Expand content first..."}
                                    />
                                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">
                                            {activeContentPiece.rewrittenContent ? 'Content ready' : activeContentPiece.expandedContent ? 'Select persona to rewrite' : 'Expand content first'}
                                        </span>
                                        <span className={`text-xs font-semibold ${(activeContentPiece.rewrittenContent?.length || 0) > 280 ? 'text-red-500' : 'text-slate-400'}`}>
                                            {activeContentPiece.rewrittenContent?.length || 0} / 280
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Mobile: Persona Selection */}
            <div className="lg:hidden p-4 sm:p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-base sm:text-lg mb-3">Rewrite with a Persona</h3>
                
                {/* Mobile: Horizontal Scrollable Persona Selection */}
                <div className="flex gap-2 overflow-x-auto pb-2 -mx-2 px-2 scrollbar-hide snap-x snap-mandatory">
                    {allPersonas.map(p => (
                        <button 
                            key={p.id} 
                            onClick={() => handleRewrite(p)}
                            disabled={!activeContentPiece.expandedContent || isRewriting}
                            className={`flex-shrink-0 px-4 py-2.5 text-sm font-semibold rounded-full border-2 transition-colors disabled:opacity-50 touch-manipulation min-h-[2.75rem] snap-start ${
                                activeContentPiece.personaId === p.id 
                                    ? 'bg-primary-500 text-white border-primary-500 shadow-md' 
                                    : 'bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 hover:border-primary-400 hover:text-primary-500 active:scale-95'
                            }`}
                        >
                            {p.name}
                        </button>
                    ))}
                </div>
                {activeContentPiece.personaId && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 text-center">
                        Active: {allPersonas.find(p => p.id === activeContentPiece.personaId)?.name}
                    </p>
                )}
            </div>


            {/* Mobile: Save Button */}
            <div className="lg:hidden flex justify-end pt-4">
                <button 
                    onClick={handleSave}
                    disabled={!activeContentPiece.expandedContent}
                    className="w-full sm:w-auto px-6 sm:px-8 py-3 font-semibold text-white bg-accent-500 rounded-lg hover:bg-accent-600 transition-colors shadow-lg shadow-accent-500/20 disabled:bg-accent-300 disabled:cursor-not-allowed touch-manipulation min-h-[2.75rem]"
                >
                    Save to Library
                </button>
            </div>
        </div>

        {/* Desktop: Sidebar + Main Content Grid */}
        <div className="hidden lg:grid lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-1 space-y-3">
                <h2 className="text-lg font-bold">Selected Ideas ({activeIdeaIndex + 1}/{ideas.length})</h2>
                <div className="space-y-2 max-h-[calc(100vh-200px)] overflow-y-auto pr-2">
                    {ideas.map((idea, index) => {
                        const piece = contentPieces[index];
                        const isExpanded = !!piece?.expandedContent;
                        return (
                            <button 
                                key={idea.title}
                                onClick={() => setActiveIdeaIndex(index)}
                                className={`w-full text-left p-4 rounded-lg border-2 transition-all relative ${
                                    index === activeIdeaIndex 
                                        ? 'bg-primary-50 dark:bg-primary-900/40 border-primary-500 shadow-md' 
                                        : 'bg-white dark:bg-slate-800 border-transparent hover:border-primary-300'
                                }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-bold bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 px-1.5 py-0.5 rounded">
                                                {index + 1}
                                            </span>
                                            {isExpanded && (
                                                <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-0.5 rounded-full">
                                                    ✓
                                                </span>
                                            )}
                                        </div>
                                        <h3 className={`font-semibold ${index === activeIdeaIndex ? 'text-primary-800 dark:text-primary-200' : ''}`}>
                                            {idea.title}
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                            {idea.description}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
            </div>
             <button 
                onClick={handleExpandAll}
                disabled={isExpanding}
                className="w-full flex items-center justify-center gap-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold py-3 px-4 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-50"
            >
              {isExpanding ? <><Spinner className="w-5 h-5" /> Expanding All...</> : 'Expand All Ideas'}
            </button>
        </div>

            {/* Main Content Area - Desktop */}
            <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold font-display">{activeIdea.title}</h2>
                    <span className="text-xs font-semibold bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 px-2 py-1 rounded-full">{activeIdea.pillar}</span>
                </div>
                
                {/* Platform Selection */}
                {!activeContentPiece.expandedContent && !isExpanding && (
                    <div className="mb-4">
                        <label htmlFor="platform-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Select Platform for Expansion
                        </label>
                        <select
                            id="platform-select"
                            value={activeContentPiece.platform || selectedPlatform}
                            onChange={(e) => {
                                const platform = e.target.value as Platform;
                                setSelectedPlatform(platform);
                                updateActiveContentPiece({ platform });
                            }}
                            className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 touch-manipulation min-h-[2.75rem]"
                        >
                            {platforms.map(platform => (
                                <option key={platform} value={platform}>{getPlatformLabel(platform)}</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Content will be optimized for {getPlatformLabel(activeContentPiece.platform || selectedPlatform)}
                        </p>
                    </div>
                )}
                
                {/* Platform change option for already expanded content */}
                {activeContentPiece.expandedContent && activeContentPiece.platform && (
                    <div className="mb-4">
                        <label htmlFor="platform-change" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Change Platform (will regenerate content)
                        </label>
                        <select
                            id="platform-change"
                            value={activeContentPiece.platform}
                            onChange={(e) => {
                                const newPlatform = e.target.value as Platform;
                                if (newPlatform !== activeContentPiece.platform) {
                                    // Clear expanded content and regenerate with new platform
                                    updateActiveContentPiece({ 
                                        platform: newPlatform,
                                        expandedContent: '',
                                        rewrittenContent: '', // Clear rewritten content too
                                    });
                                    handleExpandContent(activeIdeaIndex);
                                }
                            }}
                            className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 touch-manipulation min-h-[2.75rem]"
                        >
                            {platforms.map(platform => (
                                <option key={platform} value={platform}>{getPlatformLabel(platform)}</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Changing platform will regenerate the expanded content for the new platform.
                        </p>
                    </div>
                )}
                
                {/* Show selected platform if content is expanded */}
                {activeContentPiece.expandedContent && activeContentPiece.platform && !isExpanding && (
                    <div className="mb-4 flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Platform:</span>
                        <span className="text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-2 py-1 rounded-full">
                            {activeContentPiece.platform}
                        </span>
                        <span className="text-xs text-green-600 dark:text-green-400">
                            ✓ Expanded
                        </span>
                    </div>
                )}
                
                {!activeContentPiece.expandedContent && !isExpanding && (
                    <button 
                        onClick={() => handleExpandContent(activeIdeaIndex)} 
                        className="px-4 py-2 bg-primary-500 text-white font-semibold rounded-lg hover:bg-primary-600"
                    >
                        Expand Idea for {getPlatformLabel(activeContentPiece.platform || selectedPlatform)}
                    </button>
                )}
                
                {/* Regenerate button for already expanded content */}
                {activeContentPiece.expandedContent && !isExpanding && (
                    <div className="space-y-2">
                        <button 
                            onClick={() => {
                                // Clear cache for this idea first
                                if (activeIdea?.title) {
                                    clearCache(activeIdea.title);
                                }
                                // Clear expanded content to force re-expansion
                                updateActiveContentPiece({ 
                                    expandedContent: '',
                                    rewrittenContent: '', // Also clear rewritten content
                                });
                                handleExpandContent(activeIdeaIndex);
                            }} 
                            className="w-full sm:w-auto px-6 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 text-sm touch-manipulation min-h-[2.75rem] shadow-md active:scale-95"
                            title="Regenerate expanded content"
                        >
                            🔄 Regenerate Expanded Content
                        </button>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Content already expanded. Click to regenerate.
                        </p>
                    </div>
                )}
            </div>

            {/* Mobile: Tab Navigation for Expanded/Rewritten */}
            <div className="lg:hidden">
                <div className="flex border-b border-slate-200 dark:border-slate-700 mb-4 bg-white dark:bg-slate-800 rounded-t-xl overflow-hidden">
                    <button
                        onClick={() => setActiveContentTab('expanded')}
                        className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors relative touch-manipulation min-h-[2.75rem] ${
                            activeContentTab === 'expanded'
                                ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 border-b-2 border-primary-500'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                        }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <span>Expanded</span>
                            {activeContentPiece.expandedContent && (
                                <span className="text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center">
                                    ✓
                                </span>
                            )}
                            {activeContentPiece.expandedContent && (
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                    ({activeContentPiece.expandedContent.length})
                                </span>
                            )}
                        </div>
                    </button>
                    <button
                        onClick={() => setActiveContentTab('rewritten')}
                        className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors relative touch-manipulation min-h-[2.75rem] ${
                            activeContentTab === 'rewritten'
                                ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 border-b-2 border-primary-500'
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                        }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <span>{activePersona ? `Rewritten as ${activePersona.name}` : 'Rewritten'}</span>
                            {activeContentPiece.rewrittenContent && (
                                <span className="text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center">
                                    ✓
                                </span>
                            )}
                            {activeContentPiece.rewrittenContent && (
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                    ({activeContentPiece.rewrittenContent.length})
                                </span>
                            )}
                        </div>
                    </button>
                </div>
                
                {/* Mobile: Single Content View */}
                {activeContentTab === 'expanded' ? (
                    <div className="mb-4 animate-fade-in">
                        <h3 className="font-bold text-base sm:text-lg mb-2">Expanded Content</h3>
                        <div className="p-3 sm:p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 min-h-[300px]">
                            {isExpanding ? (
                                <div className="flex items-center justify-center h-48"><Spinner /></div>
                            ) : (
                                <>
                                    <textarea 
                                        value={activeContentPiece.expandedContent || ''}
                                        onChange={(e) => updateActiveContentPiece({ expandedContent: e.target.value })}
                                        onKeyDown={handleTextFieldKeyDown}
                                        className="w-full h-64 sm:h-80 bg-slate-50 dark:bg-slate-700/50 border-none rounded-lg p-3 text-sm resize-none focus:ring-2 focus:ring-primary-500 touch-manipulation"
                                        placeholder="Click 'Expand Idea' to generate content..."
                                    />
                                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">
                                            {activeContentPiece.expandedContent ? 'Content ready' : 'No content yet'}
                                        </span>
                                        <span className={`text-xs font-semibold ${(activeContentPiece.expandedContent?.length || 0) > 280 ? 'text-red-500' : 'text-slate-400'}`}>
                                            {activeContentPiece.expandedContent?.length || 0} / 280
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="mb-4 animate-fade-in">
                        <h3 className="font-bold text-base sm:text-lg mb-2">
                            {activePersona ? `Rewritten as ${activePersona.name}` : 'Rewritten Content'}
                        </h3>
                        <div className="p-3 sm:p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 min-h-[300px]">
                            {isRewriting ? (
                                <div className="flex items-center justify-center h-48"><Spinner /></div>
                            ) : (
                                <>
                                    <textarea 
                                        value={activeContentPiece.rewrittenContent || ''}
                                        onChange={(e) => updateActiveContentPiece({ rewrittenContent: e.target.value })}
                                        onKeyDown={handleTextFieldKeyDown}
                                        className="w-full h-64 sm:h-80 bg-slate-50 dark:bg-slate-700/50 border-none rounded-lg p-3 text-sm resize-none focus:ring-2 focus:ring-primary-500 touch-manipulation"
                                        placeholder={activeContentPiece.expandedContent ? "Select a persona to rewrite..." : "Expand content first..."}
                                    />
                                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                                        <span className="text-xs text-slate-500 dark:text-slate-400">
                                            {activeContentPiece.rewrittenContent ? 'Content ready' : activeContentPiece.expandedContent ? 'Select persona to rewrite' : 'Expand content first'}
                                        </span>
                                        <span className={`text-xs font-semibold ${(activeContentPiece.rewrittenContent?.length || 0) > 280 ? 'text-red-500' : 'text-slate-400'}`}>
                                            {activeContentPiece.rewrittenContent?.length || 0} / 280
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Desktop: Two-Column Grid (unchanged) */}
            <div className="hidden lg:grid lg:grid-cols-2 gap-4 sm:gap-6">
                <div>
                     <h3 className="font-bold text-base sm:text-lg mb-2">Expanded Content</h3>
                     <div className="p-3 sm:p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 min-h-[200px]">
                        {isExpanding ? (
                            <div className="flex items-center justify-center h-48"><Spinner /></div>
                        ) : (
                            <>
                                <textarea 
                                    value={activeContentPiece.expandedContent || ''}
                                    onChange={(e) => updateActiveContentPiece({ expandedContent: e.target.value })}
                                    onKeyDown={handleTextFieldKeyDown}
                                    className="w-full h-48 bg-slate-50 dark:bg-slate-700/50 border-none rounded-lg p-3 text-sm resize-none focus:ring-2 focus:ring-primary-500 touch-manipulation"
                                    placeholder="Click 'Expand Idea' to generate content..."
                                />
                                <div className="text-right text-xs mt-1 pr-1">
                                  <span className={(activeContentPiece.expandedContent?.length || 0) > 280 ? 'text-red-500 font-semibold' : 'text-slate-400'}>
                                    {activeContentPiece.expandedContent?.length || 0} / 280
                                  </span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
                 <div>
                     <h3 className="font-bold text-base sm:text-lg mb-2">
                        {activePersona ? `Rewritten as ${activePersona.name}` : 'Rewritten Content'}
                    </h3>
                     <div className="p-3 sm:p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 min-h-[200px]">
                        {isRewriting ? (
                            <div className="flex items-center justify-center h-48"><Spinner /></div>
                        ) : (
                             <>
                                <textarea 
                                    value={activeContentPiece.rewrittenContent || ''}
                                    onChange={(e) => updateActiveContentPiece({ rewrittenContent: e.target.value })}
                                    onKeyDown={handleTextFieldKeyDown}
                                    className="w-full h-48 bg-slate-50 dark:bg-slate-700/50 border-none rounded-lg p-3 text-sm resize-none focus:ring-2 focus:ring-primary-500 touch-manipulation"
                                    placeholder={activeContentPiece.expandedContent ? "Select a persona to rewrite..." : "Expand content first..."}
                                />
                                <div className="text-right text-xs mt-1 pr-1">
                                  <span className={(activeContentPiece.rewrittenContent?.length || 0) > 280 ? 'text-red-500 font-semibold' : 'text-slate-400'}>
                                    {activeContentPiece.rewrittenContent?.length || 0} / 280
                                  </span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
            
            {/* Desktop: Persona Selection */}
            <div className="hidden lg:block p-4 sm:p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-base sm:text-lg mb-3">Rewrite with a Persona</h3>
                <div className="flex flex-wrap gap-2">
                    {allPersonas.map(p => (
                        <button 
                            key={p.id} 
                            onClick={() => handleRewrite(p)}
                            disabled={!activeContentPiece.expandedContent || isRewriting}
                            className={`px-3 py-2 text-sm font-semibold rounded-full border-2 transition-colors disabled:opacity-50 touch-manipulation min-h-[2.75rem] ${
                                activeContentPiece.personaId === p.id 
                                    ? 'bg-primary-500 text-white border-primary-500' 
                                    : 'bg-transparent border-slate-300 dark:border-slate-600 hover:border-primary-400 hover:text-primary-500'
                            }`}
                        >
                            {p.name}
                        </button>
                    ))}
                </div>
            </div>

            
            {/* Desktop: Save Button */}
            <div className="hidden lg:flex lg:justify-end lg:pt-4">
                 <button 
                    onClick={handleSave}
                    disabled={!activeContentPiece.expandedContent}
                    className="px-6 sm:px-8 py-3 font-semibold text-white bg-accent-500 rounded-lg hover:bg-accent-600 transition-colors shadow-lg shadow-accent-500/20 disabled:bg-accent-300 disabled:cursor-not-allowed touch-manipulation min-h-[2.75rem]"
                >
                    Save to Library
                </button>
            </div>
        </div>
        </div>
    </div>
  );
};

export default EditorPanel;

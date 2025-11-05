import React, { useState, useEffect, useRef } from 'react';
import { ContentPiece, Persona, ContentStatus, Platform, ContentVersion, ContentIdea } from '../types';
import Spinner from './common/Spinner';
import { getApiService } from '../services/apiService';
import { getModelForOperation } from '../services/defaultLLM';
import { handleTextFieldKeyDown } from '../utils/textFieldUtils';

interface EditContentModalProps {
  piece: ContentPiece;
  onClose: () => void;
  onSave: (updatedPiece: ContentPiece) => void;
  onArchive: (id: string) => void;
  onConvert?: (convertedPiece: Omit<ContentPiece, 'status' | 'platform' | 'publishedDate' | 'performance' | 'versions'> & { platform: Platform }) => void;
  model: string;
  allPersonas: Persona[];
}

const HistoryPanel: React.FC<{
    versions: ContentVersion[];
    onRestore: (text: string) => void;
}> = ({ versions, onRestore }) => (
    <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
        <h3 className="font-bold text-slate-600 dark:text-slate-300 mb-2">📜 VERSION HISTORY</h3>
        <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
            {versions.slice().reverse().map((version, index) => (
                <div key={index} className="text-xs p-2 bg-slate-100 dark:bg-slate-700/50 rounded-md">
                    <div className="flex justify-between items-center">
                        <span className="font-semibold text-slate-500">
                            {new Date(version.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <button 
                            onClick={() => onRestore(version.text)}
                            className="font-bold text-primary-500 hover:underline"
                        >
                            Restore
                        </button>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 mt-1 truncate">
                        {version.text}
                    </p>
                </div>
            ))}
        </div>
    </div>
);

const EditContentModal: React.FC<EditContentModalProps> = ({ piece, onClose, onSave, onArchive, onConvert, model, allPersonas }) => {
  const [editedText, setEditedText] = useState('');
  const [editedStatus, setEditedStatus] = useState<ContentStatus>(piece.status);
  const [editedPlatform, setEditedPlatform] = useState<Platform>(piece.platform);
  const [isRephrasing, setIsRephrasing] = useState(false);
  const [isShortening, setIsShortening] = useState(false);
  const [isExpanding, setIsExpanding] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [targetPlatform, setTargetPlatform] = useState<Platform>('Generic');
  const [showConvertDropdown, setShowConvertDropdown] = useState(false);
  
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

  const [autoTriggered, setAutoTriggered] = useState(false);
  const autoRephraseRef = useRef(false);
  const autoExtractRef = useRef(false);

  useEffect(() => {
    setEditedText(piece.rewrittenContent || piece.expandedContent);
    setEditedStatus(piece.status);
    setEditedPlatform(piece.platform);
    // Check for auto-trigger flags when piece changes
    autoRephraseRef.current = !!(piece as any).autoRephrase;
    autoExtractRef.current = !!(piece as any).autoExtract;
    setAutoTriggered(false); // Reset auto trigger when piece changes
  }, [piece]);

  // Auto-trigger rephrase or extract if requested (only once when modal opens)
  useEffect(() => {
    if (!autoTriggered && editedText && (autoRephraseRef.current || autoExtractRef.current)) {
      setAutoTriggered(true);
      // Small delay to ensure modal is fully rendered and handlers are ready
      const timer = setTimeout(() => {
        if (autoRephraseRef.current) {
          handleRephrase();
          autoRephraseRef.current = false; // Clear flag
        } else if (autoExtractRef.current) {
          handleShorten(); // Extract uses shorten to get key points
          autoExtractRef.current = false; // Clear flag
        }
      }, 500);
      
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedText, autoTriggered]);

  const handleSave = () => {
    const updatedPiece: ContentPiece = {
      ...piece,
      status: editedStatus,
      platform: editedPlatform,
      rewrittenContent: piece.rewrittenContent ? editedText : piece.rewrittenContent,
      expandedContent: piece.rewrittenContent ? piece.expandedContent : editedText,
    };
    onSave(updatedPiece);
  };
  
  const handleCopy = () => {
      navigator.clipboard.writeText(editedText).catch(err => console.error('Failed to copy text: ', err));
  };
  
  const handleArchive = () => {
      onArchive(piece.id);
  };

  const handleRephrase = async () => {
    setIsRephrasing(true);
    try {
        const apiService = getApiService();
        // Use default LLM if available, otherwise use provided model
        const modelToUse = getModelForOperation(model);
        const rephrasedText = await apiService.rephraseContent(modelToUse, editedText);
        setEditedText(rephrasedText);
    } catch (error) {
        console.error("Failed to rephrase content:", error);
    } finally {
        setIsRephrasing(false);
    }
  };

  const handleShorten = async () => {
    setIsShortening(true);
    try {
        const apiService = getApiService();
        // Use default LLM if available, otherwise use provided model
        const modelToUse = getModelForOperation(model);
        const shortenedText = await apiService.shortenContent(modelToUse, editedText);
        setEditedText(shortenedText);
    } catch (error) {
        console.error("Failed to shorten content:", error);
    } finally {
        setIsShortening(false);
    }
  };

  const handleExpand = async () => {
    setIsExpanding(true);
    try {
        const apiService = getApiService();
        // Use default LLM if available, otherwise use provided model
        const modelToUse = getModelForOperation(model);
        const expandedText = await apiService.expandEditedContent(modelToUse, editedText);
        setEditedText(expandedText);
    } catch (error) {
        console.error("Failed to expand content:", error);
    } finally {
        setIsExpanding(false);
    }
  };

  const handleConvert = async (targetPlatform: Platform) => {
    if (!onConvert) return;
    
    setIsConverting(true);
    setShowConvertDropdown(false);
    
    try {
        const apiService = getApiService();
        
        // Create a ContentIdea from the current content
        const contentIdea: ContentIdea = {
            title: `${piece.idea.title} (${targetPlatform})`,
            description: `Converted from ${piece.platform} to ${targetPlatform}`,
            pillar: piece.idea.pillar
        };
        
        // Use platform-specific expansion to convert the content
        // Use default LLM if available, otherwise use provided model
        const modelToUse = getModelForOperation(model);
        const convertedContent = await apiService.expandContent(modelToUse, contentIdea, targetPlatform);
        
        // Create new content piece with converted content
        const convertedPiece: Omit<ContentPiece, 'status' | 'platform' | 'publishedDate' | 'performance' | 'versions'> & { platform: Platform } = {
            id: new Date().toISOString() + Math.random(),
            idea: {
                title: contentIdea.title,
                description: contentIdea.description,
                pillar: contentIdea.pillar
            },
            expandedContent: convertedContent,
            platform: targetPlatform,
            personaId: piece.personaId,
            // Preserve other properties if needed
            ...(piece.image && { image: piece.image }),
            ...(piece.twitterContent && { twitterContent: piece.twitterContent })
        };
        
        // Auto save to library via callback
        onConvert(convertedPiece);
        
        // Show success feedback (parent component will show toast)
        setTargetPlatform('Generic'); // Reset
    } catch (error) {
        console.error("Failed to convert content:", error);
        alert("Failed to convert content. Please try again.");
    } finally {
        setIsConverting(false);
    }
  };

  const persona = allPersonas.find(p => p.id === piece.personaId);
  const formattedDate = new Date(piece.publishedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const isAiActionRunning = isRephrasing || isShortening || isExpanding;

  return (
    <>
      {/* Mobile: Bottom Sheet */}
      <div className="md:hidden fixed inset-0 z-50">
        <div className="fixed inset-0 bg-black/50 animate-fade-in" onClick={onClose} />
        <div className="fixed inset-x-0 bottom-0 bg-white dark:bg-slate-900 rounded-t-3xl shadow-2xl max-h-[90vh] flex flex-col animate-slide-up" onClick={e => e.stopPropagation()}>
          {/* Handle bar */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-12 h-1.5 bg-slate-300 dark:bg-slate-600 rounded-full" />
          </div>
          
          {/* Header */}
          <div className="px-4 pb-3 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold font-display text-slate-800 dark:text-white">📝 Edit Content</h2>
              <button
                onClick={onClose}
                className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors touch-manipulation"
                aria-label="Close"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-600 dark:text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 truncate">"{piece.idea.title}"</p>
          </div>
          
          {/* Content - Mobile optimized */}
          <div className="flex-1 overflow-y-auto overscroll-contain">
            <div className="p-4 space-y-4">
              {/* Mobile: Simplified single column layout */}
              <div className="space-y-4">
                {/* Metadata */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 space-y-4">
                  <h3 className="font-bold text-sm text-slate-600 dark:text-slate-300 mb-3">🏷️ METADATA</h3>
                  {/* Status, Platform, Date - all options for mobile */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Platform</label>
                      <select value={editedPlatform} onChange={e => setEditedPlatform(e.target.value as Platform)} className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none touch-manipulation min-h-[2.75rem]">
                        {platforms.map(p => <option key={p} value={p}>{getPlatformLabel(p)}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Status</label>
                      <select value={editedStatus} onChange={e => setEditedStatus(e.target.value as ContentStatus)} className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none touch-manipulation min-h-[2.75rem]">
                        {Object.values(ContentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Date</label>
                      <p className="px-3 py-2.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-800 dark:text-slate-200 font-semibold">
                        {formattedDate}
                      </p>
                    </div>
                  </div>
                  
                  {/* Performance - Mobile */}
                  {piece.performance && (
                    <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                      <h3 className="font-bold text-sm text-slate-600 dark:text-slate-300 mb-2">📊 PERFORMANCE</h3>
                      <div className="text-sm space-y-1">
                        <p><span className="text-slate-500 dark:text-slate-400">Impressions:</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{piece.performance.impressions.toLocaleString()}</span></p>
                        <p><span className="text-slate-500 dark:text-slate-400">Engagement:</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{piece.performance.engagementRate}%</span></p>
                        <p><span className="text-slate-500 dark:text-slate-400">Clicks:</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{piece.performance.clicks}</span></p>
                      </div>
                    </div>
                  )}
                  
                  {/* Styling Options - Mobile */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                    <h3 className="font-bold text-sm text-slate-600 dark:text-slate-300 mb-2">🎨 STYLING OPTIONS</h3>
                    <div className="text-sm space-y-1">
                      <p><span className="text-slate-500 dark:text-slate-400">Tone:</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{persona?.name || 'Original'}</span></p>
                      <p><span className="text-slate-500 dark:text-slate-400">Audience:</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{piece.idea.pillar}</span></p>
                    </div>
                  </div>

                  {/* AI Suggestions - Mobile */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                    <h3 className="font-bold text-sm text-slate-600 dark:text-slate-300 mb-2">🧠 AI SUGGESTIONS</h3>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={handleShorten} disabled={isAiActionRunning} className="text-sm text-primary-600 dark:text-primary-400 hover:underline disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 touch-manipulation min-h-[2.75rem] px-3 py-1.5 rounded-lg border border-primary-200 dark:border-primary-800 hover:bg-primary-50 dark:hover:bg-primary-900/20">
                        {isShortening ? <><Spinner className="w-4 h-4" /> Shortening...</> : 'Shorten'}
                      </button>
                      <button onClick={handleExpand} disabled={isAiActionRunning} className="text-sm text-primary-600 dark:text-primary-400 hover:underline disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 touch-manipulation min-h-[2.75rem] px-3 py-1.5 rounded-lg border border-primary-200 dark:border-primary-800 hover:bg-primary-50 dark:hover:bg-primary-900/20">
                        {isExpanding ? <><Spinner className="w-4 h-4" /> Expanding...</> : 'Expand'}
                      </button>
                    </div>
                  </div>

                  {/* Convert Platform - Mobile */}
                  {onConvert && (
                    <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                      <h3 className="font-bold text-sm text-slate-600 dark:text-slate-300 mb-2">🔄 Convert Platform</h3>
                      <div className="space-y-2">
                        <select
                          value={targetPlatform}
                          onChange={(e) => setTargetPlatform(e.target.value as Platform)}
                          disabled={isConverting || !onConvert}
                          className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none touch-manipulation min-h-[2.75rem] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <option value="">Select target platform...</option>
                          {platforms.filter(p => p !== piece.platform).map(p => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => targetPlatform && targetPlatform !== piece.platform && handleConvert(targetPlatform)}
                          disabled={isConverting || !targetPlatform || !onConvert || targetPlatform === piece.platform}
                          className="w-full px-3 py-2.5 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 touch-manipulation min-h-[2.75rem]"
                        >
                          {isConverting ? (
                            <>
                              <Spinner className="w-4 h-4" />
                              Converting to {targetPlatform}...
                            </>
                          ) : (
                            <>🔄 Convert to {targetPlatform || 'Platform'}</>
                          )}
                        </button>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Convert content to another platform using platform-specific optimization. New content will be saved to library as draft.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Version History - Mobile */}
                  {piece.versions && piece.versions.length > 0 && (
                    <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                      <h3 className="font-bold text-sm text-slate-600 dark:text-slate-300 mb-2">📜 VERSION HISTORY</h3>
                      <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
                        {piece.versions.slice().reverse().map((version, index) => (
                          <div key={index} className="text-xs p-2 bg-slate-100 dark:bg-slate-700/50 rounded-md">
                            <div className="flex justify-between items-center">
                              <span className="font-semibold text-slate-500 dark:text-slate-400">
                                {new Date(version.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </span>
                              <button 
                                onClick={() => setEditedText(version.text)}
                                className="font-bold text-primary-500 dark:text-primary-400 hover:underline touch-manipulation"
                              >
                                Restore
                              </button>
                            </div>
                            <p className="text-slate-600 dark:text-slate-400 mt-1 truncate">
                              {version.text.substring(0, 50)}...
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Text Editor - Full width on mobile */}
                <div>
                  <textarea
                    value={editedText}
                    onChange={(e) => setEditedText(e.target.value)}
                    onKeyDown={handleTextFieldKeyDown}
                    className="w-full min-h-[300px] bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-sm sm:text-base resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
                    placeholder="Edit your content here..."
                  />
                </div>
                
                {/* Actions */}
                <div className="flex flex-col gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                  <button onClick={handleCopy} className="w-full px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 touch-manipulation min-h-[2.75rem]">
                    📋 Copy
                  </button>
                  <button onClick={handleArchive} className="w-full px-4 py-3 text-sm font-semibold text-red-600 bg-red-100 dark:bg-red-900/50 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-200 dark:hover:bg-red-900 touch-manipulation min-h-[2.75rem]">
                    🗑️ Archive
                  </button>
                  <button onClick={handleRephrase} disabled={isAiActionRunning} className="w-full px-4 py-3 text-sm font-semibold rounded-lg border bg-white dark:bg-slate-700 disabled:opacity-50 flex items-center justify-center gap-2 touch-manipulation min-h-[2.75rem]">
                    {isRephrasing ? <><Spinner className="w-4 h-4" /> Rephrasing...</> : '🔄 Rephrase'}
                  </button>
                  <button onClick={handleSave} className="w-full px-6 py-3 text-sm font-semibold text-white bg-accent-500 rounded-lg hover:bg-accent-600 touch-manipulation min-h-[2.75rem]">
                    💾 Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Desktop: Full Modal */}
      <div className="hidden md:flex fixed inset-0 bg-black/60 z-50 items-center justify-center p-4 animate-fade-in-up" onClick={onClose}>
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-6xl h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-2xl font-bold font-display text-slate-800 dark:text-white">📝 Edit Content: "{piece.idea.title}"</h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            aria-label="Close"
            title="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-grow grid grid-cols-1 md:grid-cols-3 gap-6 p-6 overflow-hidden">
          <div className="md:col-span-1 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 flex flex-col gap-4 overflow-y-auto">
            <div>
              <h3 className="font-bold text-slate-600 dark:text-slate-300 mb-2">🏷️ METADATA</h3>
              <div className="text-sm space-y-3">
                 <div>
                    <label htmlFor="platform-select" className="text-slate-500 dark:text-slate-400">Platform:</label>
                    <select 
                        id="platform-select"
                        value={editedPlatform}
                        onChange={e => setEditedPlatform(e.target.value as Platform)}
                        className="w-full mt-1 p-1.5 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 focus:ring-1 focus:ring-primary-500 outline-none"
                    >
                        {platforms.map(p => <option key={p} value={p}>{getPlatformLabel(p)}</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="status-select" className="text-slate-500 dark:text-slate-400">Status:</label>
                     <select 
                        id="status-select"
                        value={editedStatus}
                        onChange={e => setEditedStatus(e.target.value as ContentStatus)}
                        className="w-full mt-1 p-1.5 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 focus:ring-1 focus:ring-primary-500 outline-none"
                    >
                        {Object.values(ContentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <p><span className="text-slate-500 dark:text-slate-400">Date:</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{formattedDate}</span></p>
              </div>
            </div>

            {piece.performance && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                    <h3 className="font-bold text-slate-600 dark:text-slate-300 mb-2">📊 PERFORMANCE</h3>
                    <div className="text-sm space-y-1">
                        <p><span className="text-slate-500 dark:text-slate-400">Impressions:</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{piece.performance.impressions.toLocaleString()}</span></p>
                        <p><span className="text-slate-500 dark:text-slate-400">Engagement:</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{piece.performance.engagementRate}%</span></p>
                        <p><span className="text-slate-500 dark:text-slate-400">Clicks:</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{piece.performance.clicks}</span></p>
                    </div>
                </div>
            )}
            
            <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-slate-600 dark:text-slate-300 mb-2">🎨 STYLING OPTIONS</h3>
                <div className="text-sm space-y-1">
                    <p><span className="text-slate-500 dark:text-slate-400">Tone:</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{persona?.name || 'Original'}</span></p>
                    <p><span className="text-slate-500 dark:text-slate-400">Audience:</span> <span className="font-semibold text-slate-800 dark:text-slate-200">{piece.idea.pillar}</span></p>
                </div>
            </div>

             <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-slate-600 dark:text-slate-300 mb-2">🧠 AI SUGGESTIONS</h3>
                <div className="flex flex-wrap gap-2">
                    <button onClick={handleShorten} disabled={isAiActionRunning} className="text-sm text-primary-600 dark:text-primary-400 hover:underline disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1">
                        {isShortening ? <><Spinner className="w-4 h-4" /> Shortening...</> : 'Shorten'}
                    </button>
                    <button onClick={handleExpand} disabled={isAiActionRunning} className="text-sm text-primary-600 dark:text-primary-400 hover:underline disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1">
                         {isExpanding ? <><Spinner className="w-4 h-4" /> Expanding...</> : 'Expand'}
                    </button>
                </div>
            </div>
            
            <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-slate-600 dark:text-slate-300 mb-2">🔄 CONVERT TO PLATFORM</h3>
                <div className="relative">
                    <select
                        value={targetPlatform}
                        onChange={(e) => setTargetPlatform(e.target.value as Platform)}
                        disabled={isConverting || !onConvert}
                        className="w-full mt-1 p-1.5 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 focus:ring-1 focus:ring-primary-500 outline-none text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <option value="">Select target platform...</option>
                        {platforms.filter(p => p !== piece.platform).map(p => (
                            <option key={p} value={p}>{p}</option>
                        ))}
                    </select>
                    <button
                        onClick={() => targetPlatform && targetPlatform !== piece.platform && handleConvert(targetPlatform)}
                        disabled={isConverting || !targetPlatform || !onConvert || targetPlatform === piece.platform}
                        className="w-full mt-2 px-3 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isConverting ? (
                            <>
                                <Spinner className="w-4 h-4" />
                                Converting to {targetPlatform}...
                            </>
                        ) : (
                            <>🔄 Convert to {targetPlatform || 'Platform'}</>
                        )}
                    </button>
                    {onConvert && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                            Convert content to another platform using platform-specific optimization. New content will be saved to library as draft.
                        </p>
                    )}
                </div>
            </div>
            
            {piece.versions && piece.versions.length > 0 && (
                <HistoryPanel versions={piece.versions} onRestore={setEditedText} />
            )}

          </div>

          <div className="md:col-span-2 flex flex-col">
            <textarea
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              onKeyDown={handleTextFieldKeyDown}
              className="w-full h-full flex-grow bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-sm sm:text-base resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
        
          <div className="p-4 bg-slate-100 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex flex-wrap justify-end items-center gap-3">
              <button onClick={handleCopy} className="px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 touch-manipulation min-h-[2.75rem]">📋 Copy</button>
              <button onClick={handleArchive} className="px-4 py-2.5 text-sm font-semibold text-red-600 bg-red-100 dark:bg-red-900/50 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-200 dark:hover:bg-red-900 touch-manipulation min-h-[2.75rem]">🗑️ Archive</button>
              <button onClick={handleRephrase} disabled={isAiActionRunning} className="px-4 py-2.5 text-sm font-semibold rounded-lg border bg-white dark:bg-slate-700 disabled:opacity-50 flex items-center gap-2 touch-manipulation min-h-[2.75rem]">
                  {isRephrasing ? <><Spinner className="w-4 h-4" /> Rephrasing...</> : '🔄 Rephrase'}
              </button>
              <button onClick={handleSave} className="px-6 py-2.5 text-sm font-semibold text-white bg-accent-500 rounded-lg hover:bg-accent-600 touch-manipulation min-h-[2.75rem]">💾 Save</button>
          </div>
        </div>
      </div>
    </>
  );
};

export default EditContentModal;

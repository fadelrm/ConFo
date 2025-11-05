import React, { useState } from 'react';

interface ThreadOptions {
    postCount: number;
    hashtags: string;
    customCTA: string;
}

interface TwitterFormatModalProps {
  onSelectFormat: (format: 'single' | 'thread', options?: ThreadOptions) => void;
  onClose: () => void;
}

const TwitterFormatModal: React.FC<TwitterFormatModalProps> = ({ onSelectFormat, onClose }) => {
  const [postCount, setPostCount] = useState(10);
  const [hashtags, setHashtags] = useState('');
  const [customCTA, setCustomCTA] = useState('');
  
  const handleSelect = (format: 'single' | 'thread') => {
    if (format === 'thread') {
        onSelectFormat('thread', { postCount, hashtags, customCTA });
    } else {
        onSelectFormat('single');
    }
    onClose();
  };

  return (
    <div 
        className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fade-in-up"
        onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-5xl p-8 transform transition-all"
        onClick={e => e.stopPropagation()}
      >
        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold font-display text-slate-800 dark:text-white">Format Your Content for Twitter/X</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Choose how you want to maximize engagement on Twitter/X</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Single Tweet Card */}
            <div className="border border-slate-200 dark:border-slate-700 rounded-2xl p-6 flex flex-col bg-slate-50 dark:bg-slate-800/50">
                <div className="mb-4">
                    <span className="text-xs font-bold uppercase tracking-wider bg-pink-100 text-pink-700 px-2 py-1 rounded-full">Quick Hit</span>
                    <div className="flex items-center gap-3 mt-3">
                        <div className="bg-slate-200 dark:bg-slate-700 p-3 rounded-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-600 dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                        </div>
                        <div>
                            <h3 className="text-xl font-bold font-display">Single Tweet</h3>
                            <p className="text-sm text-slate-500">Perfect for quotes and impactful statements</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 mb-4">
                    <div>
                        <div className="text-xs text-slate-500 uppercase font-semibold">Max Characters</div>
                        <div className="text-lg font-bold text-primary-500">280</div>
                    </div>
                    <div>
                        <div className="text-xs text-slate-500 uppercase font-semibold">Best For</div>
                        <div className="text-lg font-bold text-primary-500">Quick Hits</div>
                    </div>
                </div>

                <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-2 mb-4">
                    <li className="flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg> Quick to create</li>
                    <li className="flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg> Ideal for viral thoughts</li>
                    <li className="flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg> High engagement rate</li>
                    <li className="flex items-center gap-2"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg> Perfect for quotes</li>
                </ul>

                <div className="mt-auto p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                    <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Example</p>
                    <p className="text-sm">🚀 Just launched something amazing. Check it out now and let me know what you think!</p>
                    <p className="text-xs text-slate-400 mt-2">100/280 characters</p>
                </div>

                <button 
                    onClick={() => handleSelect('single')}
                    className="w-full mt-6 bg-accent-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-accent-600 transition-colors"
                >
                Select Single Tweet
                </button>
            </div>
            
            {/* Twitter Thread Card */}
            <div className="border-2 border-primary-500 rounded-2xl p-6 flex flex-col bg-slate-50 dark:bg-slate-800/50 relative ring-4 ring-primary-500/20">
                <div className="mb-4">
                    <span className="text-xs font-bold uppercase tracking-wider bg-pink-100 text-pink-700 px-2 py-1 rounded-full">Deep Dive</span>
                    <div className="flex items-center gap-3 mt-3">
                        <div className="bg-slate-200 dark:bg-slate-700 p-3 rounded-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-600 dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 011-1h1a2 2 0 100-4H7a1 1 0 01-1-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" /></svg>
                        </div>
                        <div>
                            <h3 className="text-xl font-bold font-display">Twitter Thread</h3>
                            <p className="text-sm text-slate-500">Deep dives using the proven PAS framework</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-4 mb-4">
                    <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">Customization</h4>
                    <div>
                        <label htmlFor="post-count" className="block text-xs font-medium text-slate-500 mb-1">Number of Posts: <span className="font-bold text-primary-500">{postCount}</span></label>
                        <input
                            id="post-count"
                            type="range"
                            min="3"
                            max="10"
                            value={postCount}
                            onChange={(e) => setPostCount(Number(e.target.value))}
                            className="w-full h-2 bg-slate-200 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="hashtags" className="block text-xs font-medium text-slate-500 mb-1">Hashtags (optional)</label>
                        <input
                            id="hashtags"
                            type="text"
                            value={hashtags}
                            onChange={(e) => setHashtags(e.target.value)}
                            placeholder="e.g., #AI #ContentCreation"
                            className="w-full bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="custom-cta" className="block text-xs font-medium text-slate-500 mb-1">Custom CTA (optional)</label>
                        <input
                            id="custom-cta"
                            type="text"
                            value={customCTA}
                            onChange={(e) => setCustomCTA(e.target.value)}
                            placeholder="e.g., Follow me for more tips!"
                            className="w-full bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500"
                        />
                    </div>
                </div>

                <div className="mt-auto p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                    <p className="text-xs text-slate-500 uppercase font-semibold mb-2">Thread Structure (PAS Framework)</p>
                    <div className="relative pl-5 text-sm">
                        <div className="absolute left-2.5 top-2 bottom-2 w-0.5 bg-slate-200 dark:bg-slate-700"></div>
                        <div className="relative mb-2">
                            <div className="absolute -left-3.5 top-1 w-2 h-2 rounded-full bg-slate-400"></div>
                            <span className="font-semibold">1/{postCount}</span>: Hook: Grab attention with bold statement
                        </div>
                        <div className="relative">
                            <div className="absolute -left-3.5 top-1 w-2 h-2 rounded-full bg-slate-400"></div>
                            <span className="font-semibold">...</span>: Problem, Agitate, Solution
                        </div>
                    </div>
                </div>

                <button 
                    onClick={() => handleSelect('thread')}
                    className="w-full mt-6 bg-accent-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-accent-600 transition-colors"
                >
                Select Twitter Thread
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default TwitterFormatModal;
import React from 'react';
import { TwitterPost } from '../types';
import { handleTextFieldKeyDown } from '../utils/textFieldUtils';

interface ThreadEditorProps {
    tweets: TwitterPost[];
    onTweetsChange: (tweets: TwitterPost[]) => void;
}

const ThreadEditor: React.FC<ThreadEditorProps> = ({ tweets = [], onTweetsChange }) => {

    const handleTextChange = (id: number, newText: string) => {
        const updatedTweets = tweets.map(tweet => 
            tweet.id === id ? { ...tweet, content: newText } : tweet
        );
        onTweetsChange(updatedTweets);
    };

    const copyToClipboard = () => {
        const threadText = tweets.map(t => t.content).join('\n\n');
        navigator.clipboard.writeText(threadText).then(() => {
            alert('Thread copied to clipboard!');
        }).catch(err => {
            console.error('Failed to copy: ', err);
            alert('Failed to copy thread.');
        });
    };

    return (
        <div className="p-4 sm:p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <h3 className="font-bold text-base sm:text-lg">Twitter/X Formatted Content</h3>
                <button 
                    onClick={copyToClipboard}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-slate-100 dark:bg-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 touch-manipulation min-h-[2.75rem] w-full sm:w-auto"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    Copy All
                </button>
            </div>
            <div className="space-y-4 max-h-[60vh] sm:max-h-80 overflow-y-auto pr-2">
                {tweets.map((tweet) => (
                    <div key={tweet.id} className="bg-slate-50 dark:bg-slate-700/30 rounded-xl p-3 sm:p-4">
                        <label className="text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-2 block">{tweet.section} ({tweet.id}/{tweets.length})</label>
                        <div className="relative">
                            <textarea
                                value={tweet.content}
                                onChange={(e) => handleTextChange(tweet.id, e.target.value)}
                                onKeyDown={handleTextFieldKeyDown}
                                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-sm resize-none focus:ring-2 focus:ring-primary-500 touch-manipulation min-h-[100px]"
                                rows={4}
                            />
                            <span className={`absolute bottom-2 right-2 text-xs font-medium ${tweet.content.length > 280 ? 'text-red-500' : 'text-slate-400'}`}>
                                {tweet.content.length}/280
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ThreadEditor;

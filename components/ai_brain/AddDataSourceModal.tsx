import React, { useState, useCallback, useRef } from 'react';
import { DataSource } from '../../types';
import { handleTextFieldKeyDown } from '../../utils/textFieldUtils';

interface AddDataSourceModalProps {
  onClose: () => void;
  onAdd: (source: Omit<DataSource, 'id' | 'uploadedAt' | 'status'>) => void;
}

const getFileType = (fileName: string): DataSource['type'] => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
        case 'csv':
            return 'spreadsheet';
        case 'pdf':
        case 'doc':
        case 'docx':
            return 'document';
        case 'txt':
        default:
            return 'text';
    }
};

const AddDataSourceModal: React.FC<AddDataSourceModalProps> = ({ onClose, onAdd }) => {
    const [activeTab, setActiveTab] = useState<'file' | 'text'>('file');
    const [isDragging, setIsDragging] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [textName, setTextName] = useState('');
    const [textContent, setTextContent] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = useCallback((selectedFile: File | null) => {
        if (selectedFile) {
            // Basic validation
            const allowedTypes = ['text/plain', 'text/csv', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
            if (allowedTypes.includes(selectedFile.type) || selectedFile.name.endsWith('.csv') || selectedFile.name.endsWith('.txt')) {
                setFile(selectedFile);
            } else {
                alert('Unsupported file type. Please upload a .txt, .csv, or .pdf file.');
            }
        }
    }, []);

    const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }, []);

    const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files && e.dataTransfer.files[0];
        handleFileSelect(droppedFile);
    }, [handleFileSelect]);

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files && e.target.files[0];
        handleFileSelect(selectedFile);
    };

    const handleSubmit = () => {
        if (activeTab === 'file' && file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target?.result as string;
                const newSource: Omit<DataSource, 'id' | 'uploadedAt' | 'status'> = {
                    name: file.name,
                    type: getFileType(file.name),
                    content: content,
                    tags: ['new', 'upload'],
                    source: 'File Upload',
                };
                onAdd(newSource);
            };
            reader.onerror = () => {
                alert('Failed to read file.');
            };
            reader.readAsText(file);
        } else if (activeTab === 'text' && textName.trim() && textContent.trim()) {
            const newSource: Omit<DataSource, 'id' | 'uploadedAt' | 'status'> = {
                name: textName.trim().endsWith('.txt') ? textName.trim() : `${textName.trim()}.txt`,
                type: 'text',
                content: textContent,
                tags: ['new', 'text-input'],
                source: 'Text Input',
            };
            onAdd(newSource);
        }
    };

    const isSubmitDisabled = 
        (activeTab === 'file' && !file) || 
        (activeTab === 'text' && (!textName.trim() || !textContent.trim()));

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fade-in-up" onClick={onClose}>
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-2xl flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-slate-200 dark:border-slate-800">
                    <h2 className="text-2xl font-bold font-display text-slate-800 dark:text-white">Add New Data Source</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Upload a file or paste text to add to the AI's knowledge base.</p>
                </div>

                <div className="p-6 flex-grow">
                    <div className="flex border-b border-slate-200 dark:border-slate-700 mb-6">
                        <button onClick={() => setActiveTab('file')} className={`px-4 py-2 text-sm font-semibold ${activeTab === 'file' ? 'border-b-2 border-primary-500 text-primary-600 dark:text-primary-300' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>Upload File</button>
                        <button onClick={() => setActiveTab('text')} className={`px-4 py-2 text-sm font-semibold ${activeTab === 'text' ? 'border-b-2 border-primary-500 text-primary-600 dark:text-primary-300' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}>Add Text</button>
                    </div>

                    {activeTab === 'file' && (
                        <div 
                            onDragOver={onDragOver}
                            onDragLeave={onDragLeave}
                            onDrop={onDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${isDragging ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30' : 'border-slate-300 dark:border-slate-600 hover:border-primary-400'}`}
                        >
                            <input type="file" ref={fileInputRef} onChange={handleFileInputChange} className="hidden" accept=".txt,.csv,.pdf,.doc,.docx" />
                            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                            <p className="mt-2 font-semibold text-slate-700 dark:text-slate-200">Drag & drop a file here or click to select</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Supported: TXT, CSV, PDF, DOCX</p>
                            {file && (
                                <div className="mt-4 text-left text-sm p-3 bg-slate-100 dark:bg-slate-700 rounded-md">
                                    <p className="font-semibold">Selected: {file.name}</p>
                                    <p className="text-xs text-slate-500">{Math.round(file.size / 1024)} KB</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'text' && (
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="text-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Source Name</label>
                                <input id="text-name" type="text" value={textName} onChange={e => setTextName(e.target.value)} onKeyDown={handleTextFieldKeyDown} placeholder="e.g., Customer Feedback Notes" className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                            </div>
                            <div>
                                <label htmlFor="text-content" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Content</label>
                                <textarea id="text-content" value={textContent} onChange={e => setTextContent(e.target.value)} onKeyDown={handleTextFieldKeyDown} rows={6} placeholder="Paste your text content here..." className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary-500" />
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600">Cancel</button>
                    <button onClick={handleSubmit} disabled={isSubmitDisabled} className="px-6 py-2 text-sm font-semibold text-white bg-accent-500 rounded-lg hover:bg-accent-600 disabled:bg-accent-300 disabled:cursor-not-allowed">Add Source</button>
                </div>
            </div>
        </div>
    );
};

export default AddDataSourceModal;
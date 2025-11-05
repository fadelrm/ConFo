import React, { useState } from 'react';
import { DataSource } from '../../types';
import AddDataSourceModal from './AddDataSourceModal';
import PreviewDataSourceModal from './PreviewDataSourceModal';
import DeleteConfirmationModal from './DeleteConfirmationModal';

interface DataSourceManagerProps {
    dataSources: DataSource[];
    setDataSources: React.Dispatch<React.SetStateAction<DataSource[]>>;
}

const FileIcon: React.FC<{ type: DataSource['type'] }> = ({ type }) => {
    const quillIcon = (
        <div className="bg-yellow-100/60 dark:bg-yellow-900/30 p-2.5 rounded-lg">
             <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L13.196 5.196z" />
            </svg>
        </div>
    );
    const spreadsheetIcon = (
        <div className="bg-slate-200/60 dark:bg-slate-700/50 p-2.5 rounded-lg">
             <svg className="w-5 h-5 text-slate-600 dark:text-slate-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V7a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
        </div>
    );

    if (type === 'spreadsheet') {
        return spreadsheetIcon;
    }
    return quillIcon;
};


const DataSourceManager: React.FC<DataSourceManagerProps> = ({ dataSources, setDataSources }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [previewingSource, setPreviewingSource] = useState<DataSource | null>(null);
    const [sourceToDelete, setSourceToDelete] = useState<DataSource | null>(null);

    const handleToggleStatus = (id: string) => {
        setDataSources(prev => prev.map(ds => ds.id === id ? {...ds, status: ds.status === 'active' ? 'inactive' : 'active'} : ds));
    };

    const handleDelete = (dataSource: DataSource) => {
        setSourceToDelete(dataSource);
    };

    const confirmDelete = () => {
        if (sourceToDelete) {
            setDataSources(prev => prev.filter(ds => ds.id !== sourceToDelete.id));
            setSourceToDelete(null);
        }
    };

    const handleAddDataSource = (sourceData: Omit<DataSource, 'id' | 'uploadedAt' | 'status'>) => {
        const newSource: DataSource = {
            ...sourceData,
            id: `ds_${Date.now()}`,
            uploadedAt: new Date().toISOString(),
            status: 'active',
        };
        setDataSources(prev => [newSource, ...prev]);
        setIsModalOpen(false);
    };
    
    const handleAddTags = (dataSourceId: string, newTagsString: string) => {
        const newTags = newTagsString
            .split(',')
            .map(tag => tag.trim().toLowerCase())
            .filter(tag => tag !== '');

        if (newTags.length === 0) return;

        setDataSources(prev => 
            prev.map(ds => {
                if (ds.id === dataSourceId) {
                    const updatedTags = [...new Set([...ds.tags, ...newTags])];
                    return { ...ds, tags: updatedTags };
                }
                return ds;
            })
        );
    };

    const handleRemoveTag = (dataSourceId: string, tagToRemove: string) => {
        setDataSources(prev => 
            prev.map(ds => {
                if (ds.id === dataSourceId) {
                    return {
                        ...ds,
                        tags: ds.tags.filter(tag => tag !== tagToRemove)
                    };
                }
                return ds;
            })
        );
    };


    return (
        <>
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 animate-fade-in-up">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">Data Sources</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Manage the knowledge base for your AI.</p>
                    </div>
                    <button 
                        onClick={() => setIsModalOpen(true)} 
                        className="px-4 py-2 text-sm font-semibold text-primary-700 bg-primary-100 dark:text-primary-200 dark:bg-primary-500/20 rounded-lg hover:bg-primary-200 dark:hover:bg-primary-500/30 transition-colors"
                    >
                        + Add Source
                    </button>
                </div>
                
                <div className="space-y-2">
                    {dataSources.map(ds => (
                        <div key={ds.id} className="flex items-center gap-4 px-2 py-2 hover:bg-slate-50 dark:hover:bg-slate-900/50 rounded-lg transition-colors group">
                            <div className="flex-shrink-0">
                                <FileIcon type={ds.type} />
                            </div>
                            <div className="flex-grow min-w-0">
                                <p className="font-semibold text-sm text-slate-700 dark:text-slate-200 truncate">{ds.name}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{ds.content.substring(0, 75)}{ds.content.length > 75 ? '...' : ''}</p>
                            </div>
                            <div className="flex-shrink-0 w-48">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {ds.tags.map(tag => (
                                        <span key={tag} className="flex items-center gap-1 text-xs font-medium bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300 pl-2 pr-1 py-0.5 rounded-full">
                                            {tag}
                                            <button onClick={() => handleRemoveTag(ds.id, tag)} className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        </span>
                                    ))}
                                    <input
                                        type="text"
                                        placeholder="+ tag"
                                        list="platform-tags"
                                        onKeyDown={(e) => {
                                            const input = e.target as HTMLInputElement;
                                            if ((e.key === 'Enter' || e.key === ',') && input.value.trim()) {
                                                e.preventDefault();
                                                handleAddTags(ds.id, input.value);
                                                input.value = '';
                                            }
                                        }}
                                        onBlur={(e) => {
                                            const input = e.target as HTMLInputElement;
                                            if (input.value.trim()) {
                                                handleAddTags(ds.id, input.value);
                                                input.value = '';
                                            }
                                        }}
                                        className="text-xs bg-transparent outline-none p-1 w-20 focus:ring-1 focus:ring-primary-500 rounded"
                                    />
                                    <datalist id="platform-tags">
                                        <option value="youtube" />
                                        <option value="email" />
                                        <option value="twitter" />
                                        <option value="x/twitter" />
                                        <option value="threads" />
                                        <option value="tiktok" />
                                        <option value="instagram" />
                                        <option value="facebook" />
                                        <option value="linkedin" />
                                        <option value="community" />
                                        <option value="generic" />
                                    </datalist>
                                </div>
                            </div>
                            <div className="flex-shrink-0 w-28 text-sm text-slate-500 dark:text-slate-400 text-right">
                                {new Date(ds.uploadedAt).toLocaleDateString('en-US')}
                            </div>
                            <div className="flex-shrink-0 w-24 flex justify-end">
                                <button 
                                    onClick={() => handleToggleStatus(ds.id)} 
                                    className={`flex items-center justify-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full transition-colors ${ds.status === 'active' ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}
                                >
                                    {ds.status === 'active' && <span className="w-1.5 h-1.5 bg-green-500 dark:bg-green-400 rounded-full"></span>}
                                    {ds.status === 'active' ? 'Active' : 'Inactive'}
                                </button>
                            </div>
                            <div className="flex-shrink-0 w-24 flex justify-end items-center gap-1">
                                {(ds.type === 'text' || ds.type === 'document') && (
                                     <button 
                                        onClick={() => setPreviewingSource(ds)}
                                        className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        aria-label="Preview data source"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    </button>
                                )}
                                <button 
                                    onClick={() => handleDelete(ds)} 
                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full transition-opacity"
                                    aria-label="Delete data source"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            {isModalOpen && (
                <AddDataSourceModal
                    onClose={() => setIsModalOpen(false)}
                    onAdd={handleAddDataSource}
                />
            )}
            {previewingSource && (
                <PreviewDataSourceModal 
                    dataSource={previewingSource}
                    onClose={() => setPreviewingSource(null)}
                />
            )}
            {sourceToDelete && (
                <DeleteConfirmationModal
                    itemName={sourceToDelete.name}
                    onConfirm={confirmDelete}
                    onCancel={() => setSourceToDelete(null)}
                />
            )}
        </>
    );
};

export default DataSourceManager;
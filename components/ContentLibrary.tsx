import React, { useState, useMemo } from 'react';
import { ContentPiece, Persona, ContentStatus, Platform, ContentIdea } from '../types';
import EditContentModal from './EditContentModal';

interface ContentLibraryProps {
  library: ContentPiece[];
  onArchive: (id: string) => void;
  onUpdate: (piece: ContentPiece) => void;
  model: string;
  allPersonas: Persona[];
}

const PlatformIcon: React.FC<{ platform: Platform }> = ({ platform }) => {
    switch (platform) {
        case 'YouTube': return <svg className="h-4 w-4 text-red-600" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>;
        case 'Email': return <svg className="h-4 w-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>;
        case 'X/Twitter': return <svg className="h-4 w-4 text-black dark:text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
        case 'Threads': return <svg className="h-4 w-4 text-black dark:text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M15.15 2.032c-1.78-.38-3.66-.58-5.55-.58-1.9 0-3.77.2-5.55.58C1.4 2.652 0 4.632 0 7.042v1.36c0 1.25.44 2.4 1.17 3.29-.6.28-1.17.78-1.17 1.51v1.36c0 2.41 1.4 4.39 4.05 5.01 1.78.38 3.66.58 5.55.58 1.9 0 3.77-.2 5.55-.58 2.65-.62 4.05-2.6 4.05-5.01v-1.36c0-.73-.57-1.23-1.17-1.51.73-.89 1.17-2.04 1.17-3.29V7.042c0-2.41-1.4-4.39-4.05-5.01zM18.8 8.402c0 .8-.25 1.51-.68 2.08-.43.57-.96.9-1.51 1.03v-3.11c.55.13 1.08.46 1.51 1.03.43.57.68 1.28.68 2.08zM12 11.232c-1.17 0-2.1-.93-2.1-2.1s.93-2.1 2.1-2.1 2.1.93 2.1 2.1-.93 2.1-2.1 2.1zm-4.6-1.03v3.11c-.55-.13-1.08-.46-1.51-1.03-.43-.57-.68-1.28-.68-2.08 0-.8.25-1.51.68-2.08.43-.57.96-.9 1.51-1.03v3.11zm4.6 6.31c-1.98 0-3.59-1.61-3.59-3.59v-.53h7.18v.53c0 1.98-1.61 3.59-3.59 3.59z"/></svg>;
        case 'TikTok': return <svg className="h-4 w-4 text-black dark:text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-2.43.03-4.83-.95-6.43-2.8-1.59-1.87-2.32-4.35-2.09-6.83.23-2.47 1.33-4.8 3.17-6.27.12-.1.24-.2.36-.31.02-3.21.02-6.42.01-9.63H12.525z M12.025 6.88a5.12 5.12 0 105.12 5.11 5.12 5.12 0 00-5.12-5.11z"/></svg>;
        case 'Instagram': return <svg className="h-4 w-4 text-pink-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.266.058 2.15.24 2.91.534.787.3 1.457.71 2.122 1.375.666.666 1.076 1.335 1.375 2.122.295.76.477 1.644.534 2.91.058 1.265.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.058 1.266-.24 2.15-.534 2.91-.3.787-.71 1.457-1.375 2.122-.666.666-1.335 1.076-2.122 1.375-.76.295-1.644.477-2.91.534-1.265.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.266-.058-2.15-.24-2.91-.534-.787-.3-1.457-.71-2.122-1.375-.666-.666-1.076-1.335-1.375-2.122-.295-.76-.477-1.644-.534-2.91-.058-1.265-.07-1.646-.07-4.85s.012-3.584.07-4.85c.058 1.266.24 2.15.534 2.91.3-.787.71 1.457 1.375-2.122.666-.666 1.335-1.076 2.122-1.375.76-.295 1.644-.477 2.91-.534A48.348 48.348 0 0112 2.163zm0 1.447c-3.142 0-3.504.012-4.72.068-1.19.054-1.928.232-2.528.455a2.44 2.44 0 00-1.282 1.282c-.223.6-.401 1.338-.455 2.528-.056 1.216-.068 1.578-.068 4.72s.012 3.504.068 4.72c.054 1.19.232 1.928.455 2.528a2.44 2.44 0 001.282 1.282c.6.223 1.338.401 2.528.455 1.216.056 1.578.068 4.72.068s3.504-.012 4.72-.068c1.19-.054 1.928-.232 2.528-.455a2.44 2.44 0 001.282-1.282c.223-.6.401-1.338-.455-2.528.056-1.216.068-1.578.068-4.72s-.012-3.504-.068-4.72c-.054-1.19-.232-1.928-.455-2.528a2.44 2.44 0 00-1.282-1.282c-.6-.223-1.338-.401-2.528-.455A46.9 46.9 0 0012 3.61zm0 2.162a6.225 6.225 0 100 12.45 6.225 6.225 0 000-12.45zm0 10.162a3.937 3.937 0 110-7.875 3.937 3.937 0 010 7.875zm6.406-11.845a1.44 1.44 0 100 2.88 1.44 1.44 0 000-2.88z"/></svg>;
        case 'Facebook': return <svg className="h-4 w-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>;
        case 'LinkedIn': return <svg className="h-4 w-4 text-blue-700" fill="currentColor" viewBox="0 0 24 24"><path d="M22.23 0H1.77C.79 0 0 .79 0 1.77v20.46C0 23.21.79 24 1.77 24h20.46c.98 0 1.77-.79 1.77-1.77V1.77C24 .79 23.21 0 22.23 0zM7.12 20.45H3.56V9H7.12v11.45zM5.34 7.43c-1.11 0-2-.89-2-2s.89-2 2-2 2 .89 2 2-.89 2-2 2zm15.11 13.02h-3.56v-5.58c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.95v5.67H9.34V9h3.42v1.57h.05c.48-1 1.66-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.27z"/></svg>;
        case 'Community': return <svg className="h-4 w-4 text-purple-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/></svg>;
        case 'Generic': return <svg className="h-4 w-4 text-slate-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>;
        default: return <svg className="h-4 w-4 text-slate-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>;
    }
};

const getStatusColor = (status: ContentStatus) => {
    switch(status) {
        case ContentStatus.PUBLISHED: return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
        case ContentStatus.SCHEDULED: return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
        case ContentStatus.DRAFT: return 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200';
        default: return 'bg-slate-100 text-slate-800';
    }
};

const StatCard: React.FC<{ label: string; value?: string | number; children?: React.ReactNode }> = ({ label, value, children }) => (
    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg">
        <div className="text-sm text-slate-500 dark:text-slate-400">{label}</div>
        {value !== undefined ? (
            <>
                <div className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100 mt-1">{value}</div>
                {children && <div className="text-xs text-slate-400 mt-2">{children}</div>}
            </>
        ) : (
            children
        )}
    </div>
);

const ContentCard: React.FC<{ 
    piece: ContentPiece; 
    onArchive: (id: string) => void;
    onEdit: (piece: ContentPiece) => void;
    onRephrase?: (piece: ContentPiece) => void;
    onExtract?: (piece: ContentPiece) => void;
    persona?: Persona;
    isSelected?: boolean;
    onSelect?: (id: string) => void;
}> = ({ piece, onArchive, onEdit, onRephrase, onExtract, persona, isSelected = false, onSelect }) => {
    const formattedDate = new Date(piece.publishedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    return (
        <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col group border-2 ${isSelected ? 'border-primary-500 ring-2 ring-primary-200' : 'border-transparent'}`}>
            <div className="p-4 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2 flex-1">
                        {onSelect && (
                            <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => onSelect(piece.id)}
                                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500 cursor-pointer"
                                onClick={(e) => e.stopPropagation()}
                            />
                        )}
                         <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getStatusColor(piece.status)}`}>{piece.status}</span>
                         <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <PlatformIcon platform={piece.platform} />
                            <span>{formattedDate}</span>
                         </div>
                    </div>
                </div>
                {piece.image && <img src={piece.image} alt={piece.idea.title} className="w-full h-32 object-cover rounded-md mb-3" />}
                
                <h3 
                    onClick={() => onEdit(piece)}
                    className="font-bold font-display mb-2 text-slate-800 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors cursor-pointer hover:underline line-clamp-2 text-xs sm:text-sm md:text-base"
                    title="Click to view/edit"
                >
                    {piece.idea.title.length > 80 ? `${piece.idea.title.substring(0, 80)}...` : piece.idea.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 flex-grow line-clamp-2 sm:line-clamp-3">
                    {((piece.rewrittenContent || piece.expandedContent) || '').length > 150 
                        ? `${(piece.rewrittenContent || piece.expandedContent).substring(0, 150)}...` 
                        : (piece.rewrittenContent || piece.expandedContent)}
                </p>
                
                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-slate-500">Pillar:</span>
                        <span className="font-semibold bg-primary-100 text-primary-800 dark:bg-primary-900/50 dark:text-primary-200 px-2 py-0.5 rounded">{piece.idea.pillar}</span>
                    </div>
                    {persona && (
                         <div className="flex justify-between items-center">
                            <span className="text-slate-500">Tone:</span>
                            <div className="flex items-center gap-2">
                                <img src={persona.avatar} alt={persona.name} className="w-5 h-5 rounded-full" />
                                <span className="font-semibold">{persona.name}</span>
                            </div>
                        </div>
                    )}
                </div>

                {piece.performance && piece.status === ContentStatus.PUBLISHED && (
                    <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 grid grid-cols-3 gap-2 text-center">
                        <div>
                            <div className="text-xs text-slate-500">Impressions</div>
                            <div className="font-bold text-lg">{piece.performance.impressions.toLocaleString()}</div>
                        </div>
                         <div>
                            <div className="text-xs text-slate-500">Engagement</div>
                            <div className="font-bold text-lg">{piece.performance.engagementRate}%</div>
                        </div>
                         <div>
                            <div className="text-xs text-slate-500">Clicks</div>
                            <div className="font-bold text-lg">{piece.performance.clicks}</div>
                        </div>
                    </div>
                )}
            </div>

             <div className="p-2 bg-slate-50 dark:bg-slate-700/50 flex justify-end items-center gap-1">
                 <button onClick={() => onEdit(piece)} className="p-1.5 text-xs font-semibold rounded-md hover:bg-slate-200 dark:hover:bg-slate-600">✏️ Edit</button>
                 <button 
                     onClick={() => onRephrase ? onRephrase(piece) : onEdit(piece)} 
                     className="p-1.5 text-xs font-semibold rounded-md hover:bg-slate-200 dark:hover:bg-slate-600"
                     title="Rephrase content with AI"
                 >
                     🔁 Rephrase
                 </button>
                 <button 
                     onClick={() => onExtract ? onExtract(piece) : onEdit(piece)} 
                     className="p-1.5 text-xs font-semibold rounded-md hover:bg-slate-200 dark:hover:bg-slate-600"
                     title="Extract key points"
                 >
                     💡 Extract
                 </button>
                <button onClick={() => onArchive(piece.id)} className="p-1.5 rounded-md hover:bg-red-100 dark:hover:bg-red-900/50 text-red-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
                </button>
            </div>
        </div>
    );
};

const ContentLibrary: React.FC<ContentLibraryProps> = ({ library, onArchive, onUpdate, model, allPersonas }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<ContentStatus | 'all'>('all');
    const [platformFilter, setPlatformFilter] = useState<Platform | 'all'>('all');
    const [editingPiece, setEditingPiece] = useState<ContentPiece | null>(null);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    const getPersona = (id?: string) => allPersonas.find(p => p.id === id);

    const stats = useMemo(() => {
        return {
            total: library.length,
            platforms: library.reduce((acc, p) => ({...acc, [p.platform]: (acc[p.platform] || 0) + 1}), {} as Record<Platform, number>),
            statuses: library.reduce((acc, p) => ({...acc, [p.status]: (acc[p.status] || 0) + 1}), {} as Record<ContentStatus, number>)
        }
    }, [library]);

    const filteredLibrary = useMemo(() => {
        return library.filter(piece => {
            const matchesSearch = piece.idea.title.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === 'all' || piece.status === statusFilter;
            const matchesPlatform = platformFilter === 'all' || piece.platform === platformFilter;
            return matchesSearch && matchesStatus && matchesPlatform;
        });
    }, [library, searchQuery, statusFilter, platformFilter]);

    // Export functions
    const escapeCSV = (text: string): string => {
        if (!text) return '';
        
        // Replace newlines with spaces or keep them but ensure proper quoting
        // Untuk CSV, newline harus di dalam quoted field
        const normalizedText = String(text).trim();
        
        // Jika mengandung tab, newline, comma, atau double quote, harus di-quote
        if (normalizedText.includes('\t') || normalizedText.includes('\n') || normalizedText.includes('\r') || normalizedText.includes(',') || normalizedText.includes('"')) {
            // Escape double quotes dengan double quotes
            // Replace newlines dengan space agar tetap 1 row per content
            const escaped = normalizedText
                .replace(/\r\n/g, ' ')  // Replace Windows line breaks dengan space
                .replace(/\n/g, ' ')    // Replace Unix line breaks dengan space
                .replace(/\r/g, ' ')     // Replace Mac line breaks dengan space
                .replace(/"/g, '""');    // Escape double quotes
            return `"${escaped}"`;
        }
        return normalizedText;
    };

    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const exportToCSV = () => {
        const selectedPieces = filteredLibrary.filter(piece => selectedIds.has(piece.id));
        
        if (selectedPieces.length === 0) {
            alert('Please select at least one content to export.');
            return;
        }

        // Header sesuai contoh (menggunakan tab separator)
        const headers = ['Caption', 'Media', 'Title', 'Date'];
        
        // Build CSV rows - setiap piece menjadi 1 row
        const rows = selectedPieces.map(piece => {
            // Ambil caption lengkap (multiline akan dijadikan single line dengan space)
            const caption = (piece.rewrittenContent || piece.expandedContent || '')
                .replace(/\r\n/g, ' ')  // Replace Windows line breaks
                .replace(/\n/g, ' ')   // Replace Unix line breaks
                .replace(/\r/g, ' ')   // Replace Mac line breaks
                .replace(/\s+/g, ' ')  // Normalize multiple spaces to single space
                .trim();
            
            // Media: image URL jika ada, kalau tidak pakai platform
            const media = piece.image || piece.platform || '';
            
            // Title
            const title = piece.idea.title || '';
            
            // Date
            const date = formatDate(piece.publishedDate);
            
            // Join dengan tab separator (sesuai contoh)
            return [
                escapeCSV(caption),
                escapeCSV(media),
                escapeCSV(title),
                escapeCSV(date)
            ].join('\t');
        });

        // Combine header and rows dengan newline
        const csvContent = [headers.join('\t'), ...rows].join('\n');
        
        // Create and download file
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' }); // BOM for Excel compatibility
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `content-library-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        // Clear selection after export
        setSelectedIds(new Set());
    };

    const exportToTXT = () => {
        const selectedPieces = filteredLibrary.filter(piece => selectedIds.has(piece.id));
        
        if (selectedPieces.length === 0) {
            alert('Please select at least one content to export.');
            return;
        }

        // Build TXT content
        const txtLines: string[] = [];
        
        selectedPieces.forEach((piece, index) => {
            txtLines.push(`=== Content ${index + 1} ===`);
            txtLines.push(`Title: ${piece.idea.title}`);
            txtLines.push(`Platform: ${piece.platform}`);
            txtLines.push(`Date: ${formatDate(piece.publishedDate)}`);
            txtLines.push(`Status: ${piece.status}`);
            txtLines.push(`Pillar: ${piece.idea.pillar}`);
            txtLines.push('');
            txtLines.push('Caption:');
            txtLines.push(piece.rewrittenContent || piece.expandedContent || '');
            txtLines.push('');
            if (piece.image) {
                txtLines.push(`Media: ${piece.image}`);
                txtLines.push('');
            }
            txtLines.push('---');
            txtLines.push('');
        });

        // Create and download file
        const txtContent = txtLines.join('\n');
        const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `content-library-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        // Clear selection after export
        setSelectedIds(new Set());
    };

    const handleSelectAll = () => {
        const allFilteredIds = new Set(filteredLibrary.map(p => p.id));
        const allSelected = filteredLibrary.length > 0 && filteredLibrary.every(p => selectedIds.has(p.id));
        
        if (allSelected) {
            // Deselect all filtered items
            const newSelected = new Set(selectedIds);
            filteredLibrary.forEach(p => newSelected.delete(p.id));
            setSelectedIds(newSelected);
        } else {
            // Select all filtered items
            const newSelected = new Set(selectedIds);
            filteredLibrary.forEach(p => newSelected.add(p.id));
            setSelectedIds(newSelected);
        }
    };

    const handleSelectItem = (id: string) => {
        const newSelected = new Set(selectedIds);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedIds(newSelected);
    };

    const platformEntries = Object.entries(stats.platforms) as [Platform, number][];

    const handleEditSave = (updatedPiece: ContentPiece) => {
        onUpdate(updatedPiece);
        setEditingPiece(null);
    };
    
    const handleConvert = (convertedPiece: Omit<ContentPiece, 'status' | 'platform' | 'publishedDate' | 'performance' | 'versions'> & { platform: Platform }) => {
        // Create new ContentPiece from converted piece
        const newPiece: ContentPiece = {
            ...convertedPiece,
            status: ContentStatus.DRAFT,
            publishedDate: new Date().toISOString(),
            performance: { impressions: 0, engagementRate: 0, clicks: 0 },
            versions: [{ text: convertedPiece.expandedContent, timestamp: new Date().toISOString() }],
        };
        
        // Add new content to library (not update, but create new)
        onUpdate(newPiece);
        setEditingPiece(null);
    };

    // Handler for Rephrase - open modal and trigger rephrase
    const handleRephrase = (piece: ContentPiece) => {
        setEditingPiece({ ...piece, autoRephrase: true } as any);
    };

    // Handler for Extract - open modal and trigger extract (shorten to key points)
    const handleExtract = (piece: ContentPiece) => {
        setEditingPiece({ ...piece, autoExtract: true } as any);
    };

    return (
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 space-y-4 sm:space-y-6 lg:space-y-8 animate-fade-in-up">
            <div>
                 <h1 className="text-xl sm:text-2xl md:text-3xl font-bold font-display mb-1 sm:mb-2">📚 Content Library</h1>
                 <p className="text-xs sm:text-sm md:text-base text-slate-500 dark:text-slate-400">Your central hub for all created content.</p>
            </div>
            
            {/* Stats - Responsive grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                <StatCard label="Total Content" value={stats.total} />
                <StatCard label="Platforms">
                   <div className="flex items-center gap-4 mt-2 flex-wrap">
                        {platformEntries.map(([platform, count]) => (
                            <div key={platform} className="flex items-center gap-1.5 text-sm font-semibold">
                                <PlatformIcon platform={platform} /> {count}
                            </div>
                        ))}
                   </div>
                </StatCard>
                 <StatCard label="Status Breakdown">
                     <div className="flex items-center gap-4 mt-2 flex-wrap">
                        {Object.entries(stats.statuses).map(([status, count]) => (
                           <div key={status} className={`text-sm font-semibold px-2 py-0.5 rounded-full ${getStatusColor(status as ContentStatus)}`}>{status}: {count}</div>
                        ))}
                   </div>
                 </StatCard>
            </div>
            
            <div className="p-4 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row gap-4">
                 <div className="relative flex-grow">
                     <input
                        type="text"
                        placeholder="Search by title..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} className="py-3 sm:py-2.5 px-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 outline-none touch-manipulation min-h-[2.75rem]">
                    <option value="all">All Statuses</option>
                    {Object.values(ContentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                 <select value={platformFilter} onChange={e => setPlatformFilter(e.target.value as any)} className="py-3 sm:py-2.5 px-3 text-sm sm:text-base border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 outline-none touch-manipulation min-h-[2.75rem]">
                    <option value="all">All Platforms</option>
                        {(['YouTube', 'Email', 'X/Twitter', 'Threads', 'TikTok', 'Instagram', 'Facebook', 'LinkedIn', 'Community', 'Generic'] as Platform[]).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                </div>
                
                {/* Export controls */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-2 sm:gap-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={filteredLibrary.length > 0 && filteredLibrary.every(p => selectedIds.has(p.id))}
                                onChange={handleSelectAll}
                                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                            />
                            <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
                                Select All ({selectedIds.size} selected)
                            </span>
                        </label>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <button
                            onClick={exportToCSV}
                            disabled={selectedIds.size === 0}
                            className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:bg-slate-300 disabled:cursor-not-allowed disabled:text-slate-500 dark:disabled:bg-slate-600 flex items-center justify-center gap-2"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Export CSV
                        </button>
                        <button
                            onClick={exportToTXT}
                            disabled={selectedIds.size === 0}
                            className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed disabled:text-slate-500 dark:disabled:bg-slate-600 flex items-center justify-center gap-2"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Export TXT
                        </button>
                    </div>
                </div>
            </div>

            {filteredLibrary.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                    <h3 className="mt-2 text-sm font-medium text-slate-900 dark:text-white">No content found</h3>
                    <p className="mt-1 text-sm text-slate-500">{library.length > 0 ? 'Try adjusting your filters.' : 'Start by generating ideas and saving them here.'}</p>
                </div>
            ) : filteredLibrary.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredLibrary.map(piece => (
                        <ContentCard 
                            key={piece.id} 
                            piece={piece} 
                            onArchive={onArchive} 
                            onEdit={() => setEditingPiece(piece)}
                            onRephrase={handleRephrase}
                            onExtract={handleExtract}
                            persona={getPersona(piece.personaId)} 
                            isSelected={selectedIds.has(piece.id)}
                            onSelect={handleSelectItem}
                        />
                    ))}
                </div>
            ) : null}

            {editingPiece && (
                <EditContentModal 
                    piece={editingPiece}
                    onClose={() => setEditingPiece(null)}
                    onSave={handleEditSave}
                    onArchive={(id) => {
                        onArchive(id);
                        setEditingPiece(null);
                    }}
                    onConvert={handleConvert}
                    model={model}
                    allPersonas={allPersonas}
                />
            )}
        </div>
    );
};

export default ContentLibrary;

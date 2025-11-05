import React, { useState } from 'react';

interface HeaderProps {
  onMenuClick?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    
    const LogoIcon = () => (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white">
            <path d="M12 2.75L13.8341 8.16588L19.25 10L13.8341 11.8341L12 17.25L10.1659 11.8341L4.75 10L10.1659 8.16588L12 2.75Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M5.75 18.25L6.91588 15.5841L9.58 14.41L6.91588 13.2441L5.75 10.58L4.58412 13.2441L1.92 14.41L4.58412 15.5841L5.75 18.25Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    );

    const handleMenuClick = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
        if (onMenuClick) {
            onMenuClick();
        }
    };

    return (
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 w-full border-b border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 sm:h-20">
                    <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                        {/* Hamburger Menu (Mobile only) */}
                        <button
                            onClick={handleMenuClick}
                            className="md:hidden w-11 h-11 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors touch-manipulation"
                            aria-label="Toggle menu"
                            aria-expanded={isMobileMenuOpen}
                        >
                            {isMobileMenuOpen ? (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-700 dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-700 dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            )}
                        </button>
                        
                        <div className="bg-primary-500 p-2 sm:p-3 rounded-xl flex-shrink-0">
                            <LogoIcon />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h1 className="text-base sm:text-lg md:text-xl font-bold font-display text-slate-800 dark:text-white truncate">Content Forge AI</h1>
                            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 hidden sm:block">Ideate. Curate. Create.</p>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
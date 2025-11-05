// Utility to handle keyboard shortcuts for text fields
export const handleTextFieldKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  // Handle Ctrl/Cmd + A (Select All)
  if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
    e.preventDefault();
    const target = e.target as HTMLInputElement | HTMLTextAreaElement;
    target.select();
    return true;
  }
  return false;
};


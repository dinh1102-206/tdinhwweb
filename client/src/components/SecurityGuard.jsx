import { useEffect } from 'react';

export default function SecurityGuard() {
  useEffect(() => {
    // 1. Allow Context Menu on inputs & textareas for pasting tokens, block on background
    const handleContextMenu = (e) => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable) {
        return true;
      }
      e.preventDefault();
      return false;
    };

    // 2. Block View Source & Save Page shortcuts
    const handleKeyDown = (e) => {
      // Ctrl+U (View Source)
      if (e.ctrlKey && (e.keyCode === 85 || e.keyCode === 117)) {
        e.preventDefault();
        return false;
      }

      // Ctrl+S (Save Page)
      if (e.ctrlKey && (e.keyCode === 83 || e.keyCode === 115)) {
        e.preventDefault();
        return false;
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return null;
}

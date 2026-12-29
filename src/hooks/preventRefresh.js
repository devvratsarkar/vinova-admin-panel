import { useEffect } from 'react';

// Warns before the tab is closed / reloaded. `isActive` (optional) is checked when it happens, so a form that was
// just saved can turn the warning off (pass a function that reads a ref).
const usePreventRefresh = (isActive) => {
    useEffect(() => {
        const handleBeforeUnload = (event) => {
            if (typeof isActive === 'function' && !isActive()) return;
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [isActive]);
};

export default usePreventRefresh;

'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

interface KidsLibraryContextValue {
    enabled: boolean;
    setEnabled: (enabled: boolean) => void;
}

const KidsLibraryContext = createContext<KidsLibraryContextValue | undefined>(undefined);

export function KidsLibraryProvider({
    children,
    initialEnabled,
}: {
    children: ReactNode;
    initialEnabled: boolean;
}) {
    const [enabled, setEnabled] = useState(initialEnabled);
    const value = useMemo(() => ({ enabled, setEnabled }), [enabled]);

    return <KidsLibraryContext.Provider value={value}>{children}</KidsLibraryContext.Provider>;
}

export function useKidsLibrary() {
    const context = useContext(KidsLibraryContext);
    if (!context) {
        throw new Error('useKidsLibrary must be used within KidsLibraryProvider');
    }
    return context;
}

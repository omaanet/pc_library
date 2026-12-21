'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { BookDialogTemplate } from '@/config/book-dialog-template';

interface BookDialogTemplateContextValue {
    template: BookDialogTemplate;
    setTemplate: (template: BookDialogTemplate) => void;
}

const BookDialogTemplateContext = createContext<BookDialogTemplateContextValue | undefined>(undefined);

export function BookDialogTemplateProvider({
    children,
    initialTemplate,
}: {
    children: ReactNode;
    initialTemplate: BookDialogTemplate;
}) {
    const [template, setTemplate] = useState<BookDialogTemplate>(initialTemplate);
    const value = useMemo(() => ({ template, setTemplate }), [template]);

    return <BookDialogTemplateContext.Provider value={value}>{children}</BookDialogTemplateContext.Provider>;
}

export function useBookDialogTemplate() {
    const context = useContext(BookDialogTemplateContext);
    if (!context) {
        throw new Error('useBookDialogTemplate must be used within BookDialogTemplateProvider');
    }
    return context;
}

// src/providers/providers.tsx
'use client';

import * as React from 'react';
import { LibraryProvider } from '@/context/library-context';
import { AuthProvider } from '@/context/auth-context';
import { QueryProvider } from './query-provider';
import { UserPreferencesProvider } from './user-preferences-provider';
import type { User } from '@/types';
import { BookAccessProvider } from '@/context/book-access-context';
import type { BookAccessSettings } from '@/config/book-access';
import { BookDialogTemplateProvider } from '@/context/book-dialog-template-context';
import type { BookDialogTemplate } from '@/config/book-dialog-template';
import { KidsLibraryProvider } from '@/context/kids-library-context';

export function Providers({
    children,
    initialUser,
    initialBookAccessSettings,
    initialBookDialogTemplate,
    initialKidsLibraryEnabled,
}: {
    children: React.ReactNode;
    initialUser: User | null;
    initialBookAccessSettings: BookAccessSettings;
    initialBookDialogTemplate: BookDialogTemplate;
    initialKidsLibraryEnabled: boolean;
}) {
    return (
        <QueryProvider>
            <AuthProvider initialUser={initialUser}>
                <BookAccessProvider initialSettings={initialBookAccessSettings}>
                    <BookDialogTemplateProvider initialTemplate={initialBookDialogTemplate}>
                        <KidsLibraryProvider initialEnabled={initialKidsLibraryEnabled}>
                            <UserPreferencesProvider>
                                <LibraryProvider>
                                    {children}
                                </LibraryProvider>
                            </UserPreferencesProvider>
                        </KidsLibraryProvider>
                    </BookDialogTemplateProvider>
                </BookAccessProvider>
            </AuthProvider>
        </QueryProvider>
    );
}

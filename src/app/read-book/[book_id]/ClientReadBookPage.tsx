"use client";

import { useState } from 'react';
import type { Book } from '@/types';
import { BackButton } from './BackButton';
import { useAuth } from '@/context/auth-context';
import dynamic from 'next/dynamic';

interface ClientReadBookPageProps {
    bookId: string;
    book: Book | undefined;
    initialPage: number;
    variant?: 'general' | 'kids';
}

// Dynamically import PageReader to avoid SSR issues with DOM manipulation
const PageReader = dynamic(() => import('./PageReader'), { ssr: false });

export default function ClientReadBookPage({ bookId, book, initialPage, variant = 'general' }: ClientReadBookPageProps) {
    const { state } = useAuth();
    const { user, isLoading } = state;

    // Show loading state while checking authentication
    if (isLoading) {
        return (
            <>
                {/* <div className="flex items-center justify-center h-screen">
                    <div className="text-center font-light text-xl text-gray-300">Caricamento...</div>
                </div> */}
            </>
        );
    }

    return (
        <div className={`h-full w-full ${variant === 'kids' ? 'kids-world' : ''}`}>
            {/* Back Button */}
            <BackButton variant={variant} />

            {/* Main Content Area */}
            <div className={`min-h-screen flex flex-col relative text-foreground ${variant === 'kids' ? 'bg-[hsl(var(--kids-sky))]' : 'bg-background'}`}>
                {!book ? (
                    <div className="flex items-center justify-center h-screen">
                        <p>Racconto non trovato.</p>
                    </div>
                ) : (
                    <>
                        <PageReader book={book} bookId={bookId} user={user} initialPage={initialPage} variant={variant} />
                    </>
                )}
            </div>
        </div>
    );
}

'use client';

import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { useAuth } from '@/context/auth-context';
import { useBookAccess } from '@/context/book-access-context';
import { useLibrary } from '@/context/library-context';
import { useToast } from '@/components/ui/use-toast';
import { useBookViewTracking } from '@/hooks/use-vercel-book-tracking';
import { saveLibraryReturnState } from '@/lib/library-return-state';
import { getBookPresentationMode, type BookPresentationMode } from '@/lib/book-visibility';
import type { Book } from '@/types';

const IS_DEVELOPMENT = process.env.NODE_ENV === 'development';
const DEFAULT_DEVELOPMENT_EMAIL = 'oscar@omaa.it';

export interface BookDialogProps {
    book: Book | null;
    detail?: 'loading' | { retry: () => void };
    open: boolean;
    onOpenChange: (open: boolean) => void;
    isAuthenticated?: boolean;
    onLoginClick?: () => void;
}

export interface BookAuthorMessageState {
    open: boolean;
    setOpen: (open: boolean) => void;
    message: string;
    setMessage: (message: string) => void;
    recipient: string;
    setRecipient: (recipient: string) => void;
    showRecipient: boolean;
    sending: boolean;
    submit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}

export interface BookDialogController {
    presentationMode: BookPresentationMode;
    hasVisibleReading: boolean;
    hasVisibleAudio: boolean;
    canAccessBookFeatures: boolean;
    isPdfRequesting: boolean;
    requestPdf: () => Promise<void>;
    authorMessage: BookAuthorMessageState;
    isCoverZoomOpen: boolean;
    openCoverZoom: () => void;
    handleCoverZoomOpenChange: (open: boolean) => void;
    coverZoomTriggerRef: RefObject<HTMLButtonElement | null>;
    handleReaderNavigation: () => void;
    /** Pass to the Radix Dialog: keeps the dialog mounted while the reader route loads. */
    handleDialogOpenChange: (open: boolean) => void;
}

/**
 * State and behaviour shared by every book dialog template (classic and editorial):
 * access flags, PDF request with retry after login, author message, cover zoom and
 * the library return state saved before navigating to the reader.
 */
export function useBookDialog({
    book,
    detail,
    open,
    onOpenChange,
    isAuthenticated = true,
    onLoginClick,
}: BookDialogProps): BookDialogController {
    useBookViewTracking(book?.id, open && !detail);
    const [isPdfRequesting, setIsPdfRequesting] = useState(false);
    const [isAuthorMessageOpen, setIsAuthorMessageOpen] = useState(false);
    const [authorMessage, setAuthorMessage] = useState('');
    const [authorMessageRecipient, setAuthorMessageRecipient] = useState(DEFAULT_DEVELOPMENT_EMAIL);
    const [isAuthorMessageSending, setIsAuthorMessageSending] = useState(false);
    const [isCoverZoomOpen, setIsCoverZoomOpen] = useState(false);
    const { toast } = useToast();
    const { state: authState } = useAuth();
    const { requireAuthenticationForBookAccess } = useBookAccess();
    const {
        state: { filters, sort, viewMode },
    } = useLibrary();
    const pendingActionRef = useRef<{
        type: 'request-pdf';
        bookId: string;
    } | null>(null);
    const isReaderNavigationRef = useRef(false);
    const coverZoomTriggerRef = useRef<HTMLButtonElement>(null);
    const presentationMode = book ? getBookPresentationMode(book) : 'unavailable';
    const hasVisibleReading = presentationMode === 'reading-only' || presentationMode === 'reading-and-audio';
    const hasVisibleAudio = presentationMode === 'audio-only' || presentationMode === 'reading-and-audio';
    const canAccessBookFeatures = isAuthenticated || !requireAuthenticationForBookAccess;

    const handleReaderNavigation = () => {
        if (!book) return;

        isReaderNavigationRef.current = true;
        saveLibraryReturnState({
            selectedBookId: book.id,
            filters,
            sort,
            viewMode,
        });
    };

    const handleCoverZoomOpenChange = (nextOpen: boolean) => {
        setIsCoverZoomOpen(nextOpen);

        if (!nextOpen) {
            requestAnimationFrame(() => coverZoomTriggerRef.current?.focus());
        }
    };

    const handleDialogOpenChange = (nextOpen: boolean) => {
        if (!nextOpen && isReaderNavigationRef.current) return;
        if (!nextOpen) setIsCoverZoomOpen(false);
        onOpenChange(nextOpen);
    };

    const requestPdf = async () => {
        if (!book) return;

        if (!authState.isAuthenticated) {
            pendingActionRef.current = {
                type: 'request-pdf',
                bookId: book.id,
            };
            onLoginClick?.();
            toast({
                title: 'Accesso richiesto',
                description: 'Devi effettuare l\'accesso per richiedere un PDF',
                variant: 'default',
                className: 'bg-blue-100 border-blue-500 text-blue-800',
            });
            return;
        }

        setIsPdfRequesting(true);

        try {
            const response = await fetch(`/api/request-book/${book.id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const data = await response.json();

            if (!response.ok) {
                // Handle 401 Unauthorized errors by showing the AuthModal
                if (response.status === 401 && onLoginClick) {
                    // Save the pending action to retry after login
                    pendingActionRef.current = {
                        type: 'request-pdf',
                        bookId: book.id
                    };

                    onLoginClick();

                    toast({
                        title: 'Accesso richiesto',
                        description: 'Devi effettuare l\'accesso per richiedere un PDF',
                        variant: 'default',
                        className: 'bg-blue-100 border-blue-500 text-blue-800'
                    });
                } else {
                    throw new Error(data.error || 'Si è verificato un errore durante l\'invio della richiesta');
                }
            } else {
                toast({
                    title: 'Richiesta inviata',
                    description: 'La richiesta per il PDF è stata inviata con successo.',
                    variant: 'default',
                    className: 'bg-green-100 border-green-500 text-green-800'
                });
            }
        } catch (error) {
            console.error('Errore nella richiesta del PDF:', error);
            toast({
                title: 'Errore',
                description: error instanceof Error ? error.message : 'Si è verificato un errore durante l\'invio della richiesta',
                variant: 'destructive',
                className: 'bg-orange-100 border-red-600 text-red-700'
            });
        } finally {
            setIsPdfRequesting(false);
        }
    };

    // Retry the pending PDF request once the user has logged in.
    useEffect(() => {
        if (authState.isAuthenticated && pendingActionRef.current) {
            const pendingAction = pendingActionRef.current;

            // Clear the pending action immediately to prevent loops
            pendingActionRef.current = null;

            if (pendingAction.type === 'request-pdf' && book?.id === pendingAction.bookId) {
                // Small delay to ensure auth is fully established
                setTimeout(() => {
                    toast({
                        title: 'Autenticazione completata',
                        description: 'Riproviamo a richiedere il PDF...',
                        variant: 'default',
                        className: 'bg-green-100 border-green-500 text-green-800'
                    });

                    requestPdf();
                }, 500);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [authState.isAuthenticated, book]);

    useEffect(() => {
        setAuthorMessage('');
        setIsAuthorMessageOpen(false);
    }, [book?.id]);

    const submitAuthorMessage = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!book || !authorMessage.trim()) return;

        setIsAuthorMessageSending(true);

        try {
            const csrfResponse = await fetch('/api/csrf-token', {
                credentials: 'include',
            });
            if (!csrfResponse.ok) {
                throw new Error('Impossibile preparare l\'invio. Riprova.');
            }

            const { token } = await csrfResponse.json() as { token: string };
            const response = await fetch(`/api/books/${book.id}/author-message`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    'x-csrf-token': token,
                },
                body: JSON.stringify({
                    message: authorMessage.trim(),
                    ...(IS_DEVELOPMENT && { destinationEmail: authorMessageRecipient.trim() }),
                }),
            });
            const data = await response.json() as { error?: string };

            if (!response.ok) {
                throw new Error(data.error || 'Si è verificato un errore durante l\'invio del messaggio.');
            }

            setAuthorMessage('');
            setIsAuthorMessageOpen(false);
            toast({
                title: 'Messaggio inviato',
                description: 'Il tuo messaggio è stato inviato all\'autore.',
                variant: 'default',
                className: 'bg-green-100 border-green-500 text-green-800',
            });
        } catch (error) {
            console.error('Errore durante l\'invio del messaggio all\'autore:', error);
            toast({
                title: 'Errore',
                description: error instanceof Error
                    ? error.message
                    : 'Si è verificato un errore durante l\'invio del messaggio.',
                variant: 'destructive',
                className: 'bg-orange-100 border-red-600 text-red-700',
            });
        } finally {
            setIsAuthorMessageSending(false);
        }
    };

    return {
        presentationMode,
        hasVisibleReading,
        hasVisibleAudio,
        canAccessBookFeatures,
        isPdfRequesting,
        requestPdf,
        authorMessage: {
            open: isAuthorMessageOpen,
            setOpen: (nextOpen) => {
                if (!isAuthorMessageSending) setIsAuthorMessageOpen(nextOpen);
            },
            message: authorMessage,
            setMessage: setAuthorMessage,
            recipient: authorMessageRecipient,
            setRecipient: setAuthorMessageRecipient,
            showRecipient: IS_DEVELOPMENT,
            sending: isAuthorMessageSending,
            submit: submitAuthorMessage,
        },
        isCoverZoomOpen,
        openCoverZoom: () => setIsCoverZoomOpen(true),
        handleCoverZoomOpenChange,
        coverZoomTriggerRef,
        handleReaderNavigation,
        handleDialogOpenChange,
    };
}

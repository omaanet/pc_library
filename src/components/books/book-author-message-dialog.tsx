'use client';

import { Loader2, Send } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { BookAuthorMessageState } from './use-book-dialog';

/** "Scrivi all'autore" form, shared by every book dialog template. */
export function BookAuthorMessageDialog({
    bookTitle,
    state,
}: {
    bookTitle: string;
    state: BookAuthorMessageState;
}) {
    return (
        <Dialog open={state.open} onOpenChange={state.setOpen}>
            <DialogContent className="sm:max-w-lg">
                <form className="flex min-h-0 flex-col" onSubmit={state.submit}>
                    <DialogHeader className="px-6 pb-3 pt-6 sm:px-8 sm:pb-4 sm:pt-7">
                        <DialogTitle>Scrivi all'autore</DialogTitle>
                        <DialogDescription>
                            Invia un messaggio riguardo a “{bookTitle}”.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="min-h-0 space-y-5 overflow-y-auto px-6 py-4 sm:px-8 sm:py-5">
                        {state.showRecipient && (
                            <div className="space-y-2">
                                <Label htmlFor="author-message-recipient">
                                    Email destinatario
                                    <span className="ml-1 font-normal text-muted-foreground">(sviluppo)</span>
                                </Label>
                                <Input
                                    id="author-message-recipient"
                                    type="email"
                                    value={state.recipient}
                                    onChange={(event) => state.setRecipient(event.target.value)}
                                    required
                                    disabled={state.sending}
                                    autoComplete="off"
                                    autoFocus
                                />
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="author-message">Messaggio</Label>
                            <Textarea
                                id="author-message"
                                value={state.message}
                                onChange={(event) => state.setMessage(event.target.value)}
                                placeholder="Scrivi qui il tuo messaggio..."
                                className="min-h-36 resize-y"
                                maxLength={5000}
                                required
                                autoFocus={!state.showRecipient}
                                disabled={state.sending}
                            />
                        </div>
                    </div>
                    <DialogFooter className="shrink-0 gap-2 border-t bg-muted/20 px-6 py-4 sm:gap-0 sm:px-8 sm:py-5">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => state.setOpen(false)}
                            disabled={state.sending}
                            className="h-9 px-3 text-sm sm:h-10 sm:px-4"
                        >
                            Annulla
                        </Button>
                        <Button
                            type="submit"
                            disabled={state.sending || !state.message.trim()}
                            className="h-9 bg-violet-700 px-3 text-sm text-white hover:bg-violet-800 sm:h-10 sm:px-4"
                        >
                            {state.sending ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="mr-2 h-4 w-4" />
                            )}
                            Invia
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

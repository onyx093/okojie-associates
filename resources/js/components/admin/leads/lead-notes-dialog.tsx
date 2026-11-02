import { router } from '@inertiajs/react';
import * as React from 'react';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { notes as leadNotes } from '@/routes/admin/leads';
import type { LeadItem } from './types';

export interface LeadNotesDialogProps {
    lead: LeadItem | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function LeadNotesDialog({
    lead,
    open,
    onOpenChange,
}: LeadNotesDialogProps) {
    const [notesText, setNotesText] = React.useState('');
    const [isSaving, setIsSaving] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (lead) {
            setNotesText(lead.notes || '');
            setErrorMessage(null);
        }
    }, [lead]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!lead) return;

        setIsSaving(true);
        setErrorMessage(null);

        router.patch(
            leadNotes.url({ lead: lead.id }),
            { notes: notesText },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSaving(false);
                    onOpenChange(false);
                },
                onError: (errors) => {
                    setIsSaving(false);
                    const firstErr = Object.values(errors)[0];
                    setErrorMessage(
                        typeof firstErr === 'string'
                            ? firstErr
                            : 'Failed to save notes.',
                    );
                },
            },
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Lead Notes: {lead?.name}</DialogTitle>
                        <DialogDescription>
                            Internal notes visible only to firm staff and
                            preparers.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-2 py-4">
                        <label htmlFor="lead-notes" className="sr-only">
                            Internal notes
                        </label>
                        <Textarea
                            id="lead-notes"
                            rows={4}
                            placeholder="Enter follow-up details, tax situation notes..."
                            value={notesText}
                            onChange={(e) => setNotesText(e.target.value)}
                            className="text-xs"
                        />
                        {errorMessage && (
                            <p className="text-xs text-destructive">
                                {errorMessage}
                            </p>
                        )}
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={isSaving}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSaving}>
                            {isSaving ? 'Saving...' : 'Save Notes'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

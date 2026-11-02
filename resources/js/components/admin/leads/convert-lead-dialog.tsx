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
import { convert as leadConvert } from '@/routes/admin/leads';
import type { LeadItem, PreparerOption } from './types';

export interface ConvertLeadDialogProps {
    lead: LeadItem | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    preparers: PreparerOption[];
}

export function ConvertLeadDialog({
    lead,
    open,
    onOpenChange,
    preparers,
}: ConvertLeadDialogProps) {
    const currentYear = new Date().getFullYear();
    const [preparerId, setPreparerId] = React.useState<string>('');
    const [isConverting, setIsConverting] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (lead) {
            setPreparerId('');
            setErrorMessage(null);
        }
    }, [lead]);

    const handleConvert = (e: React.FormEvent) => {
        e.preventDefault();
        if (!lead) return;

        setIsConverting(true);
        setErrorMessage(null);

        router.post(
            leadConvert.url({ lead: lead.id }),
            {
                preparer_id: preparerId ? parseInt(preparerId, 10) : null,
            },
            {
                onSuccess: () => {
                    setIsConverting(false);
                    onOpenChange(false);
                },
                onError: (errors) => {
                    setIsConverting(false);
                    const firstErr = Object.values(errors)[0];
                    setErrorMessage(
                        typeof firstErr === 'string'
                            ? firstErr
                            : 'Failed to convert lead.',
                    );
                },
            },
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <form onSubmit={handleConvert}>
                    <DialogHeader>
                        <DialogTitle>Convert to a client?</DialogTitle>
                        <DialogDescription>
                            This creates a client account and a {currentYear}{' '}
                            return for{' '}
                            <strong className="font-semibold text-foreground">
                                {lead?.name}
                            </strong>{' '}
                            and emails them an invitation to set up their
                            portal.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-2 py-4">
                        <label
                            htmlFor="assign-preparer"
                            className="block text-xs font-medium text-foreground"
                        >
                            Assign preparer
                        </label>
                        <select
                            id="assign-preparer"
                            value={preparerId}
                            onChange={(e) => setPreparerId(e.target.value)}
                            className="rounded-input h-9 w-full border border-input bg-background px-3 py-1.5 text-xs text-foreground shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                            <option value="">Assign later</option>
                            {preparers.map((p) => (
                                <option key={p.id} value={String(p.id)}>
                                    {p.name} ({p.role})
                                </option>
                            ))}
                        </select>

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
                            disabled={isConverting}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isConverting}>
                            {isConverting
                                ? 'Converting...'
                                : 'Convert to client'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

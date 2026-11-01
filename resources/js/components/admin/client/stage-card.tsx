import { router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, FileText } from 'lucide-react';
import * as React from 'react';

import {
    Chip,
    ConfirmDialog,
    Inner,
    Shell,
    ShellHead,
} from '@/components/primitives';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { status as returnStatus } from '@/routes/admin/returns';
import type { StatusOption, TaxReturnDetail } from './types';

export interface StageCardProps {
    taxReturn: TaxReturnDetail;
    allStatuses: StatusOption[];
    clientName: string;
}

export function StageCard({
    taxReturn,
    allStatuses,
    clientName,
}: StageCardProps) {
    const [isAdvanceOpen, setIsAdvanceOpen] = React.useState(false);
    const [isReverseOpen, setIsReverseOpen] = React.useState(false);
    const [reverseReason, setReverseReason] = React.useState('');
    const [reverseError, setReverseError] = React.useState<string | null>(null);
    const [isUpdating, setIsUpdating] = React.useState(false);

    // Sort statuses by order
    const sortedStatuses = React.useMemo(
        () => [...allStatuses].sort((a, b) => a.order - b.order),
        [allStatuses],
    );

    const currentOrder = taxReturn.statusOrder;
    const nextStage = sortedStatuses.find((s) => s.order === currentOrder + 1);
    const prevStage = sortedStatuses.find((s) => s.order === currentOrder - 1);

    const getStatusHint = () => {
        switch (taxReturn.status) {
            case 'intake_received':
                return 'Intake submitted by client. Ready to begin preparation.';
            case 'in_preparation':
                return 'Review documents and draft federal and state returns.';
            case 'ready_for_review':
                return 'Waiting for the client to e-sign. They were notified.';
            case 'e_signed':
                return `Form 8879 e-signed${taxReturn.signedAt ? ` on ${taxReturn.signedAt}` : ''}. Ready to e-file.`;
            case 'e_filed':
                return `Return e-filed with IRS and state${taxReturn.filedAt ? ` on ${taxReturn.filedAt}` : ''}.`;
            default:
                return 'Return is in progress.';
        }
    };

    const handleAdvance = () => {
        if (!nextStage) return;
        setIsUpdating(true);
        router.patch(
            returnStatus.url({ taxReturn: taxReturn.id }),
            {
                status: nextStage.value,
                reason: null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsAdvanceOpen(false);
                    setIsUpdating(false);
                },
                onError: () => setIsUpdating(false),
            },
        );
    };

    const handleReverse = () => {
        if (!prevStage) return;
        const trimmed = reverseReason.trim();
        if (!trimmed) {
            setReverseError('A reason is required when moving back.');
            return;
        }

        setIsUpdating(true);
        setReverseError(null);
        router.patch(
            returnStatus.url({ taxReturn: taxReturn.id }),
            {
                status: prevStage.value,
                reason: trimmed,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsReverseOpen(false);
                    setReverseReason('');
                    setIsUpdating(false);
                },
                onError: (errors) => {
                    setReverseError(errors.reason || 'Failed to move back.');
                    setIsUpdating(false);
                },
            },
        );
    };

    return (
        <Shell aria-labelledby="stage-title">
            <ShellHead
                title={
                    <span
                        id="stage-title"
                        className="inline-flex items-center gap-2"
                    >
                        <FileText className="size-4 text-primary" />
                        {taxReturn.taxYear} return
                    </span>
                }
                right={
                    <Chip
                        tone={
                            taxReturn.status === 'e_filed'
                                ? 'success'
                                : taxReturn.status === 'ready_for_review'
                                  ? 'warning'
                                  : 'accent'
                        }
                        dot
                    >
                        {taxReturn.statusLabel}
                    </Chip>
                }
            />
            <Inner>
                {/* 5-stage Rail */}
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                    {sortedStatuses.map((s) => {
                        const isDone = s.order < currentOrder;
                        const isNow = s.order === currentOrder;

                        return (
                            <div
                                key={s.value}
                                aria-current={isNow ? 'step' : undefined}
                                className={cn(
                                    'grid gap-1.5 rounded-[10px] p-2.5 text-[12.5px] transition-colors',
                                    isNow &&
                                        'bg-primary/10 font-medium text-primary shadow-[inset_0_0_0_1.5px_var(--color-primary,#10b981)]',
                                    isDone &&
                                        'bg-secondary/40 text-foreground/80 shadow-[inset_0_0_0_1px_var(--color-border,#e5e7eb)]',
                                    !isNow &&
                                        !isDone &&
                                        'bg-secondary/20 text-muted-foreground opacity-60 shadow-[inset_0_0_0_1px_var(--color-border,#e5e7eb)]',
                                )}
                            >
                                <span
                                    className={cn(
                                        'h-[3px] rounded-[3px]',
                                        isNow || isDone
                                            ? 'bg-primary'
                                            : 'bg-border',
                                    )}
                                />
                                <span className="truncate">{s.label}</span>
                            </div>
                        );
                    })}
                </div>

                {/* Stage Actions */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
                    <span className="min-w-[200px] flex-1 text-xs text-muted-foreground">
                        {getStatusHint()}
                    </span>

                    <div className="flex items-center gap-2">
                        {prevStage && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setReverseReason('');
                                    setReverseError(null);
                                    setIsReverseOpen(true);
                                }}
                                className="h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                            >
                                <ArrowLeft className="size-3.5" />
                                Move back
                            </Button>
                        )}

                        {nextStage && (
                            <Button
                                type="button"
                                variant="default"
                                size="sm"
                                onClick={() => setIsAdvanceOpen(true)}
                                className="h-9 gap-1.5 text-xs"
                            >
                                Mark as {nextStage.label.toLowerCase()}
                                <ArrowRight className="size-3.5" />
                            </Button>
                        )}
                    </div>
                </div>
            </Inner>

            {/* Advance Dialog */}
            {nextStage && (
                <ConfirmDialog
                    open={isAdvanceOpen}
                    onOpenChange={setIsAdvanceOpen}
                    title={
                        nextStage.value === 'e_signed'
                            ? 'Mark as e-signed?'
                            : `Mark as ${nextStage.label.toLowerCase()}?`
                    }
                    description={
                        nextStage.value === 'e_signed'
                            ? `Only do this if ${clientName} signed Form 8879 outside the portal. The client will be notified.`
                            : `Move return progress to "${nextStage.label}"? The client will be notified.`
                    }
                    confirmLabel={`Mark as ${nextStage.label.toLowerCase()}`}
                    cancelLabel="Cancel"
                    disabled={isUpdating}
                    onConfirm={handleAdvance}
                />
            )}

            {/* Reverse Dialog (Requires Reason) */}
            {prevStage && (
                <ConfirmDialog
                    open={isReverseOpen}
                    onOpenChange={setIsReverseOpen}
                    title={`Move back to ${prevStage.label}?`}
                    description="The client won’t be able to sign until you mark it ready again. A reason is required and is kept in the history."
                    confirmLabel="Move back"
                    cancelLabel="Cancel"
                    disabled={isUpdating || !reverseReason.trim()}
                    onConfirm={handleReverse}
                >
                    <div className="space-y-1.5 pt-2">
                        <label
                            htmlFor="reason"
                            className="text-xs font-medium text-foreground"
                        >
                            Reason <span className="text-destructive">*</span>
                        </label>
                        <Textarea
                            id="reason"
                            rows={3}
                            placeholder="e.g. Missing a form, rechecking a credit"
                            value={reverseReason}
                            onChange={(e) => {
                                setReverseReason(e.target.value);
                                if (reverseError) setReverseError(null);
                            }}
                            className="text-xs"
                        />
                        {reverseError && (
                            <p className="text-xs text-destructive">
                                {reverseError}
                            </p>
                        )}
                    </div>
                </ConfirmDialog>
            )}
        </Shell>
    );
}

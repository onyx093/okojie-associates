import { router } from '@inertiajs/react';
import { Check, CreditCard, DollarSign } from 'lucide-react';
import * as React from 'react';

import {
    Chip,
    ConfirmDialog,
    Inner,
    Shell,
    ShellHead,
} from '@/components/primitives';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { update as invoiceUpdate } from '@/routes/admin/invoices';
import type { TaxReturnDetail } from './types';

export interface InvoiceCardProps {
    taxReturn: TaxReturnDetail;
    clientName: string;
    tierValue?: string | null;
}

export function InvoiceCard({
    taxReturn,
    clientName,
    tierValue,
}: InvoiceCardProps) {
    const invoice = taxReturn.invoice;
    const isPaid = Boolean(invoice?.isPaid);

    const [amountInput, setAmountInput] = React.useState(
        invoice?.amountDollars || '',
    );
    const [isUpdatingAmount, setIsUpdatingAmount] = React.useState(false);
    const [isPaidDialogOpen, setIsPaidDialogOpen] = React.useState(false);
    const [isMarkingPaid, setIsMarkingPaid] = React.useState(false);

    // Synchronize amount input if taxReturn prop updates
    React.useEffect(() => {
        if (invoice?.amountDollars) {
            setAmountInput(invoice.amountDollars);
        }
    }, [invoice?.amountDollars]);

    const getTierRange = () => {
        switch (tierValue) {
            case 'upload_and_go':
                return '$150–$250';
            case 'premium_remote':
                return '$350–$550';
            case 'hybrid':
            default:
                return '$225–$350';
        }
    };

    const handleSaveAmount = (e: React.FormEvent) => {
        e.preventDefault();
        setIsUpdatingAmount(true);

        router.patch(
            invoiceUpdate.url({ taxReturn: taxReturn.id }),
            { amount_dollars: amountInput },
            {
                preserveScroll: true,
                onFinish: () => setIsUpdatingAmount(false),
            },
        );
    };

    const handleMarkPaidOffline = () => {
        setIsMarkingPaid(true);

        router.patch(
            invoiceUpdate.url({ taxReturn: taxReturn.id }),
            { mark_paid_offline: true },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsPaidDialogOpen(false);
                    setIsMarkingPaid(false);
                },
                onError: () => setIsMarkingPaid(false),
            },
        );
    };

    const statusTone = isPaid
        ? 'success'
        : invoice?.amountCents && invoice.amountCents > 0
          ? 'warning'
          : 'neutral';

    const statusLabel = isPaid
        ? 'Paid'
        : invoice?.statusLabel || 'Awaiting quote';

    return (
        <Shell aria-labelledby="inv-title">
            <ShellHead
                title={
                    <span
                        id="inv-title"
                        className="inline-flex items-center gap-2"
                    >
                        <CreditCard className="size-4 text-primary" />
                        Invoice
                    </span>
                }
                right={
                    <Chip tone={statusTone} dot>
                        {statusLabel}
                    </Chip>
                }
            />
            <Inner>
                {/* Current Fee & Tier Range */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                        <div className="text-muted-foreground">Current fee</div>
                        <div className="mt-0.5 font-mono text-base font-semibold text-foreground">
                            {invoice?.formattedAmount || 'Awaiting quote'}
                        </div>
                    </div>
                    <div>
                        <div className="text-muted-foreground">Tier range</div>
                        <div className="mt-0.5 font-mono text-sm font-medium text-foreground">
                            {getTierRange()}
                        </div>
                    </div>
                </div>

                <div className="my-3 h-px bg-border" />

                {isPaid ? (
                    <div className="flex items-center gap-2 rounded-[8px] bg-secondary/30 p-2.5 text-xs font-medium text-emerald-500">
                        <Check className="size-4" />
                        <span>Paid offline {invoice?.paidAt}</span>
                    </div>
                ) : (
                    <>
                        <form onSubmit={handleSaveAmount} className="space-y-2">
                            <label
                                htmlFor="fee"
                                className="block text-xs font-medium text-foreground"
                            >
                                Set amount (USD)
                            </label>
                            <div className="flex items-center gap-2">
                                <div className="relative flex-1">
                                    <DollarSign className="absolute top-2.5 left-2.5 size-3.5 text-muted-foreground" />
                                    <Input
                                        id="fee"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        inputMode="decimal"
                                        placeholder="275.00"
                                        value={amountInput}
                                        onChange={(e) =>
                                            setAmountInput(e.target.value)
                                        }
                                        className="h-9 pl-7 font-mono text-xs"
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    variant="secondary"
                                    size="sm"
                                    disabled={isUpdatingAmount}
                                    className="h-9 text-xs"
                                >
                                    {isUpdatingAmount
                                        ? 'Updating...'
                                        : 'Update fee'}
                                </Button>
                            </div>
                        </form>

                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setIsPaidDialogOpen(true)}
                            className="mt-2.5 w-full text-xs text-muted-foreground hover:text-foreground"
                        >
                            Mark paid offline
                        </Button>
                    </>
                )}
            </Inner>

            {/* Mark Paid Offline Dialog */}
            <ConfirmDialog
                open={isPaidDialogOpen}
                onOpenChange={setIsPaidDialogOpen}
                title="Mark this invoice as paid?"
                description={`Use this when ${clientName} paid in the office by cash, check or card. The ${invoice?.formattedAmount || 'invoice'} will show as paid in her portal.`}
                confirmLabel="Mark as paid"
                cancelLabel="Cancel"
                disabled={isMarkingPaid}
                onConfirm={handleMarkPaidOffline}
            />
        </Shell>
    );
}

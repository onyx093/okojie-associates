import { Calendar, CheckCircle2, CreditCard } from 'lucide-react';

import { Chip } from '@/components/primitives';
import { Button } from '@/components/ui/button';
import type { LeadItem } from './types';

export interface LeadRowProps {
    lead: LeadItem;
    onEditNotes: (lead: LeadItem) => void;
    onMarkContacted: (leadId: string) => void;
    onConvert: (lead: LeadItem) => void;
    onClose?: (leadId: string) => void;
    onReopen?: (leadId: string) => void;
}

export function LeadRow({
    lead,
    onEditNotes,
    onMarkContacted,
    onConvert,
    onClose,
    onReopen,
}: LeadRowProps) {
    const isQuote = lead.kind === 'quote';
    const isConverted = lead.status === 'converted';
    const isClosed = lead.status === 'closed';

    const getTierLabel = (tier: string | null) => {
        if (!tier) return 'Not sure';
        switch (tier.toLowerCase()) {
            case 'upload_and_go':
                return 'Upload & Go';
            case 'hybrid':
                return 'Hybrid';
            case 'premium_remote':
                return 'Premium Remote';
            default:
                return tier.replace(/_/g, ' ');
        }
    };

    const formatConsultPreference = () => {
        const parts: string[] = [];
        parts.push(lead.preferredDate ? lead.preferredDate : 'Any day');
        if (lead.timeWindow) parts.push(lead.timeWindow);
        if (lead.format) parts.push(lead.format);
        return parts.join(' · ');
    };

    const getStatusTone = () => {
        switch (lead.status) {
            case 'new':
                return 'accent';
            case 'contacted':
                return 'warning';
            case 'converted':
                return 'success';
            case 'closed':
            default:
                return 'neutral';
        }
    };

    return (
        <div className="grid grid-cols-1 gap-4 border-t border-border p-4 transition-colors first:border-t-0 hover:bg-secondary/10 sm:grid-cols-2 xl:grid-cols-[minmax(160px,1.1fr)_minmax(0,1.4fr)_110px_minmax(150px,1fr)_176px] xl:items-start">
            {/* 1. Contact Column */}
            <div>
                <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    {isQuote ? (
                        <CreditCard className="size-3.5 text-primary" />
                    ) : (
                        <Calendar className="size-3.5 text-primary" />
                    )}
                    {lead.kindLabel}
                </span>

                <b className="block text-sm font-medium text-foreground">
                    {lead.name}
                </b>
                <small className="block truncate text-xs text-muted-foreground">
                    {lead.email}
                </small>
                {lead.phone && (
                    <small className="block font-mono text-xs text-muted-foreground">
                        {lead.phone}
                    </small>
                )}
                <small className="mt-0.5 block text-xs text-muted-foreground/80">
                    {lead.createdAt}
                    {lead.refCode && ` · REF: ${lead.refCode}`}
                </small>
            </div>

            {/* 2. Details Column */}
            <div className="text-xs">
                {isQuote ? (
                    <>
                        <Chip tone="neutral" className="mb-1.5">
                            {getTierLabel(lead.tierInterest)}
                        </Chip>
                        {lead.situation && (
                            <p className="leading-relaxed break-words text-muted-foreground">
                                {lead.situation}
                            </p>
                        )}
                    </>
                ) : (
                    <>
                        <p className="mb-1 font-medium text-foreground">
                            {formatConsultPreference()}
                        </p>
                        {lead.situation && (
                            <p className="leading-relaxed break-words text-muted-foreground">
                                {lead.situation}
                            </p>
                        )}
                    </>
                )}
            </div>

            {/* 3. Status Column */}
            <div>
                <Chip tone={getStatusTone()} dot={lead.status !== 'closed'}>
                    {lead.statusLabel}
                </Chip>
            </div>

            {/* 4. Internal Notes Column */}
            <div>
                {lead.notes ? (
                    <div className="rounded-[8px] border border-border/80 bg-secondary/30 p-2.5 text-xs">
                        <div className="leading-relaxed whitespace-pre-wrap text-foreground/90">
                            {lead.notes}
                        </div>
                        <button
                            type="button"
                            onClick={() => onEditNotes(lead)}
                            className="mt-1.5 block cursor-pointer text-[11.5px] font-medium text-primary hover:underline"
                        >
                            Edit note
                        </button>
                    </div>
                ) : (
                    <div className="rounded-[8px] border border-border/60 bg-secondary/20 p-2.5 text-xs text-muted-foreground">
                        <span className="italic">No notes</span>
                        <button
                            type="button"
                            onClick={() => onEditNotes(lead)}
                            className="mt-1.5 block cursor-pointer text-[11.5px] font-medium text-primary not-italic hover:underline"
                        >
                            Add note
                        </button>
                    </div>
                )}
            </div>

            {/* 5. Actions Column */}
            <div className="flex flex-wrap items-center gap-1.5 xl:justify-end">
                {isConverted ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500">
                        <CheckCircle2 className="size-3.5" />
                        Converted
                    </span>
                ) : isClosed ? (
                    onReopen && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => onReopen(lead.id)}
                            className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                        >
                            Reopen
                        </Button>
                    )
                ) : (
                    <>
                        {lead.status === 'new' && (
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => onMarkContacted(lead.id)}
                                className="h-8 px-3 text-xs"
                            >
                                Contacted
                            </Button>
                        )}
                        <Button
                            type="button"
                            variant="default"
                            size="sm"
                            onClick={() => onConvert(lead)}
                            className="h-8 px-3 text-xs"
                        >
                            Convert
                        </Button>
                        {lead.status === 'contacted' && onClose && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => onClose(lead.id)}
                                className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
                            >
                                Close
                            </Button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

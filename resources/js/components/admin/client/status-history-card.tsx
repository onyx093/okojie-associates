import { Clock } from 'lucide-react';

import { EmptyState, Inner, Shell, ShellHead } from '@/components/primitives';
import { cn } from '@/lib/utils';
import type { TaxReturnDetail } from './types';

export interface StatusHistoryCardProps {
    statusEvents: TaxReturnDetail['statusEvents'];
}

export function StatusHistoryCard({ statusEvents }: StatusHistoryCardProps) {
    return (
        <Shell aria-labelledby="hist-title">
            <ShellHead
                title={
                    <span
                        id="hist-title"
                        className="inline-flex items-center gap-2"
                    >
                        <Clock className="size-4 text-primary" />
                        Status history
                    </span>
                }
            />
            <Inner>
                {statusEvents.length === 0 ? (
                    <EmptyState
                        icon={<Clock className="size-5" />}
                        title="No history yet"
                        body="Status changes and audit records will appear here."
                    />
                ) : (
                    <div className="relative space-y-0">
                        {statusEvents.map((evt, idx) => {
                            const isLast = idx === statusEvents.length - 1;
                            const isReversal = Boolean(evt.reason);

                            return (
                                <div
                                    key={evt.id}
                                    className={cn(
                                        'relative flex gap-3 pb-4 text-[13px]',
                                        isLast && 'pb-0',
                                    )}
                                >
                                    {/* Connector line */}
                                    {!isLast && (
                                        <span
                                            aria-hidden="true"
                                            className="absolute top-4 bottom-0 left-[5px] w-[2px] bg-border"
                                        />
                                    )}

                                    {/* Bullet point */}
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            'relative mt-1 size-3 shrink-0 rounded-full bg-background ring-2 transition-colors',
                                            isReversal
                                                ? 'ring-amber-500'
                                                : 'ring-primary',
                                        )}
                                    />

                                    {/* Details */}
                                    <div className="min-w-0 flex-1">
                                        <b className="font-medium text-foreground">
                                            {isReversal
                                                ? `Moved back to ${evt.to}`
                                                : evt.to}
                                        </b>
                                        <small className="block text-xs text-muted-foreground">
                                            {evt.byUserName} · {evt.createdAt}
                                        </small>
                                        {evt.reason && (
                                            <p className="mt-1 text-xs text-muted-foreground italic">
                                                &ldquo;{evt.reason}&rdquo;
                                            </p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Inner>
        </Shell>
    );
}

import { Gift } from 'lucide-react';

import { Chip, Inner, Shell, ShellHead } from '@/components/primitives';
import type { ClientDetail, ReferralItem } from './types';

export interface ReferralsCardProps {
    client: ClientDetail;
    referrals: ReferralItem[];
}

export function ReferralsCard({ client, referrals }: ReferralsCardProps) {
    const filedCount = referrals.filter(
        (r) => r.status === 'filed' || r.status === 'rewarded',
    ).length;

    const friendsReferredSummary =
        referrals.length > 0
            ? `${referrals.length} · ${filedCount} filed`
            : '0';

    return (
        <Shell aria-labelledby="ref-title">
            <ShellHead
                title={
                    <span
                        id="ref-title"
                        className="inline-flex items-center gap-2"
                    >
                        <Gift className="size-4 text-primary" />
                        Referrals
                    </span>
                }
            />
            <Inner>
                <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">
                            Referral code
                        </span>
                        <span className="font-mono font-medium text-foreground">
                            {client.referralCode || '—'}
                        </span>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">
                            Referred by
                        </span>
                        <span className="font-mono text-foreground">
                            {client.referredByCode || 'None'}
                        </span>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">
                            Friends referred
                        </span>
                        <span className="font-medium text-foreground">
                            {friendsReferredSummary}
                        </span>
                    </div>

                    {referrals.length > 0 && (
                        <div className="mt-3 space-y-1.5 border-t border-border pt-2.5">
                            {referrals.map((r) => (
                                <div
                                    key={r.id}
                                    className="flex items-center justify-between rounded-[6px] bg-secondary/30 px-2.5 py-1.5 text-[11px]"
                                >
                                    <div>
                                        <span className="font-medium text-foreground">
                                            {r.friendName}
                                        </span>
                                        <span className="ml-1 text-muted-foreground">
                                            ({r.friendEmail})
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Chip
                                            tone="neutral"
                                            className="px-1.5 py-0 text-[10px] capitalize"
                                        >
                                            {r.statusLabel || r.status}
                                        </Chip>
                                        <span className="font-semibold text-foreground">
                                            {r.reward}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </Inner>
        </Shell>
    );
}

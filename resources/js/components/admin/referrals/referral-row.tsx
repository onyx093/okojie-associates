import { ArrowRight, CheckCircle2 } from 'lucide-react';
import * as React from 'react';

import { Avatar } from '@/components/primitives/avatar';
import { Button } from '@/components/ui/button';
import { StatusLabel, type StatusTone } from '@/components/primitives/chip';
import type { ReferralItem } from './types';

export interface ReferralRowProps {
    referral: ReferralItem;
    onReward: (referral: ReferralItem) => void;
}

function resolveStatusTone(status: string): StatusTone {
    switch (status) {
        case 'filed':
        case 'rewarded':
            return 'ok';
        case 'signed_up':
            return 'info';
        case 'sent':
        default:
            return 'wait';
    }
}

export function ReferralRow({ referral, onReward }: ReferralRowProps) {
    const isRewarded = referral.status === 'rewarded';
    const canMarkRewarded =
        (referral.canReward || referral.status === 'filed') && !isRewarded;
    const tone = resolveStatusTone(referral.status);

    return (
        <tr className="hover:bg-card-hover/40 border-b border-border transition-colors">
            {/* Referrer */}
            <td className="px-3 py-3">
                <div className="flex items-center gap-2.5">
                    <Avatar name={referral.referrerName} size="sm" />
                    <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-foreground">
                            {referral.referrerName}
                        </div>
                        <div className="truncate text-[11px] text-muted-foreground">
                            {referral.referrerEmail}
                        </div>
                    </div>
                </div>
            </td>

            {/* Arrow */}
            <td className="w-5 px-0 py-3 text-center">
                <ArrowRight
                    className="size-3.5 text-muted-foreground"
                    aria-hidden="true"
                />
            </td>

            {/* Friend */}
            <td className="px-3 py-3">
                <div className="flex items-center gap-2.5">
                    <Avatar name={referral.friendName} size="sm" />
                    <div className="min-w-0">
                        <div className="truncate text-xs font-medium text-foreground">
                            {referral.friendName}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                            {referral.hasSignedUp
                                ? 'Account created'
                                : 'Invite only'}
                        </div>
                    </div>
                </div>
            </td>

            {/* Status */}
            <td className="px-3 py-3">
                <StatusLabel tone={tone}>
                    {referral.statusLabel || referral.status}
                </StatusLabel>
            </td>

            {/* Reward */}
            <td className="px-3 py-3 font-mono text-xs font-semibold text-foreground tabular-nums">
                {referral.formattedReward}
            </td>

            {/* Date sent */}
            <td className="px-3 py-3 text-xs whitespace-nowrap text-muted-foreground">
                {referral.createdAt}
            </td>

            {/* Action */}
            <td className="px-3 py-3 text-right">
                {isRewarded ? (
                    <span className="inline-flex items-center justify-end gap-1 text-xs font-medium text-success">
                        <CheckCircle2 className="size-3.5" />
                        Rewarded
                    </span>
                ) : canMarkRewarded ? (
                    <Button
                        size="compact"
                        variant="primary"
                        onClick={() => onReward(referral)}
                    >
                        Mark rewarded
                    </Button>
                ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                )}
            </td>
        </tr>
    );
}

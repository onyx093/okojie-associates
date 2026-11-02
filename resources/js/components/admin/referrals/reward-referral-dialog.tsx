import { router } from '@inertiajs/react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { reward as referralReward } from '@/routes/admin/referrals';
import type { ReferralItem } from './types';

export interface RewardReferralDialogProps {
    referral: ReferralItem | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function RewardReferralDialog({
    referral,
    open,
    onOpenChange,
}: RewardReferralDialogProps) {
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const handleConfirm = (e: React.FormEvent) => {
        e.preventDefault();
        if (!referral) return;

        setIsSubmitting(true);
        router.post(
            referralReward.url({ referral: referral.id }),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSubmitting(false);
                    onOpenChange(false);
                },
                onError: () => {
                    setIsSubmitting(false);
                },
            },
        );
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[420px]">
                <form onSubmit={handleConfirm}>
                    <DialogHeader>
                        <DialogTitle>Mark as rewarded?</DialogTitle>
                        <DialogDescription className="text-sm text-muted-foreground">
                            This records a{' '}
                            <strong className="font-semibold text-foreground">
                                {referral?.formattedReward}
                            </strong>{' '}
                            payout to{' '}
                            <strong className="font-semibold text-foreground">
                                {referral?.referrerName}
                            </strong>
                            , based on their friend’s tier. Send the reward
                            before you confirm.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-6 flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Recording...' : 'Mark as rewarded'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

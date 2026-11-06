import { Head } from '@inertiajs/react';
import { CheckCircle2, Gift, Send, UserCheck } from 'lucide-react';
import * as React from 'react';

import {
    EmptyState,
    Inner,
    Metric,
    MetricStrip,
    Pager,
    SegLinks,
    Shell,
    ShellHead,
} from '@/components/primitives';
import {
    ReferralRow,
    RewardReferralDialog,
    type AdminReferralsProps,
    type ReferralItem,
} from '@/components/admin/referrals';
import { AppShellLayout, PageHead } from '@/layouts/app-shell-layout';
import { Button } from '@/components/ui/button';
import { index as adminReferrals } from '@/routes/admin/referrals';

export default function AdminReferrals({
    referrals,
    filters,
    counts,
    totals,
}: AdminReferralsProps) {
    const [selectedReferral, setSelectedReferral] =
        React.useState<ReferralItem | null>(null);

    const hasInvites = totals.invites > 0;

    const statusTabs = [
        {
            label: 'Ready to reward',
            count: counts.ready,
            href: adminReferrals.url({
                query: { status: 'ready' },
            }),
            active: filters.status === 'ready' || filters.status === '',
        },
        {
            label: 'All',
            count: counts.all,
            href: adminReferrals.url({
                query: { status: 'all' },
            }),
            active: filters.status === 'all',
        },
    ];

    return (
        <AppShellLayout area="admin" activeKey="referrals">
            <Head title="Admin — Referrals" />

            <PageHead
                eyebrow="Workspace"
                title="Referrals"
                sub="Every client referral and its reward."
            />

            {/* Metrics Shell: Referral totals */}
            <section aria-label="Referral totals" className="mb-4">
                <Shell>
                    <MetricStrip columns={4}>
                        <Metric
                            label="Invites sent"
                            tone="indigo"
                            icon={<Send className="size-4" />}
                            value={hasInvites ? totals.invites : 0}
                            context={
                                hasInvites ? 'This season' : '— No data yet'
                            }
                        />
                        <Metric
                            label="Signed up"
                            tone="amber"
                            icon={<UserCheck className="size-4" />}
                            value={hasInvites ? totals.signedUp : 0}
                            context={
                                hasInvites
                                    ? `${totals.signedUpPercent}% of invites`
                                    : '— No data yet'
                            }
                        />
                        <Metric
                            label="Filed"
                            tone="green"
                            icon={<CheckCircle2 className="size-4" />}
                            value={hasInvites ? totals.filed : 0}
                            context={
                                hasInvites
                                    ? totals.readyToReward > 0
                                        ? `${totals.readyToReward} ready to reward`
                                        : '0 ready to reward'
                                    : '— No data yet'
                            }
                            hot={hasInvites && totals.readyToReward > 0}
                        />
                        <Metric
                            label="Rewards paid"
                            tone="rose"
                            icon={<Gift className="size-4" />}
                            value={
                                hasInvites ? totals.rewardsPaidFormatted : '$0'
                            }
                            context={
                                hasInvites
                                    ? `${totals.rewardedClients} client${totals.rewardedClients === 1 ? '' : 's'}`
                                    : '— No data yet'
                            }
                        />
                    </MetricStrip>
                </Shell>
            </section>

            {/* Main Shell: All referrals */}
            <section aria-labelledby="ref-title">
                <Shell>
                    <ShellHead
                        title={
                            <span
                                id="ref-title"
                                className="inline-flex items-center gap-2"
                            >
                                <Gift className="size-4 text-primary" />
                                All referrals
                            </span>
                        }
                        right={<SegLinks items={statusTabs} />}
                    />

                    <Inner className="p-0">
                        {referrals.data.length === 0 ? (
                            <div className="p-8">
                                {counts.all > 0 &&
                                (filters.status === 'ready' ||
                                    filters.status === '') ? (
                                    <EmptyState
                                        icon={
                                            <Gift className="size-6 text-muted-foreground" />
                                        }
                                        title="No referrals ready to reward"
                                        body="All filed referrals have already been rewarded. View all referrals to check pending invitations and sign-ups."
                                        actions={
                                            <Button
                                                variant="secondary"
                                                size="compact"
                                                asChild
                                            >
                                                <a
                                                    href={adminReferrals.url({
                                                        query: {
                                                            status: 'all',
                                                        },
                                                    })}
                                                >
                                                    Show all referrals
                                                </a>
                                            </Button>
                                        }
                                    />
                                ) : (
                                    <EmptyState
                                        icon={
                                            <Gift className="size-6 text-muted-foreground" />
                                        }
                                        title="No referrals recorded yet"
                                        body="When clients share their link or send invites from their portal, referrals appear here."
                                    />
                                )}
                            </div>
                        ) : (
                            <>
                                <div className="overflow-x-auto">
                                    <table className="w-full border-collapse text-left">
                                        <thead>
                                            <tr className="border-b border-border bg-card/60 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                                                <th className="px-3 py-2.5">
                                                    Referrer
                                                </th>
                                                <th className="w-5 px-0 py-2.5 text-center">
                                                    <span className="sr-only">
                                                        Arrow
                                                    </span>
                                                </th>
                                                <th className="px-3 py-2.5">
                                                    Friend
                                                </th>
                                                <th className="px-3 py-2.5">
                                                    Status
                                                </th>
                                                <th className="px-3 py-2.5 text-right">
                                                    Reward
                                                </th>
                                                <th className="px-3 py-2.5">
                                                    Sent
                                                </th>
                                                <th className="px-3 py-2.5 text-right">
                                                    <span className="sr-only">
                                                        Action
                                                    </span>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border">
                                            {referrals.data.map((ref) => (
                                                <ReferralRow
                                                    key={ref.id}
                                                    referral={ref}
                                                    onReward={(item) =>
                                                        setSelectedReferral(
                                                            item,
                                                        )
                                                    }
                                                />
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="border-t border-border p-3">
                                    <Pager
                                        from={referrals.from}
                                        to={referrals.to}
                                        total={referrals.total}
                                        prevUrl={referrals.prev_page_url}
                                        nextUrl={referrals.next_page_url}
                                        noun="referrals"
                                    />
                                </div>
                            </>
                        )}
                    </Inner>
                </Shell>
            </section>

            <RewardReferralDialog
                referral={selectedReferral}
                open={Boolean(selectedReferral)}
                onOpenChange={(open) => !open && setSelectedReferral(null)}
            />
        </AppShellLayout>
    );
}

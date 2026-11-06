import * as React from 'react';

import { register } from '@/dev/fixtures';
import type {
    AdminReferralsProps,
    ReferralItem,
} from '@/components/admin/referrals/types';

// Dynamic lazy import prevents Vite from converting pages/admin/referrals into an internal chunk
const AdminReferrals = React.lazy(() => import('@/pages/admin/referrals'));

const SAMPLE_REFERRALS: ReferralItem[] = [
    {
        id: 'ref-1',
        referrerName: 'Denise Robinson',
        referrerEmail: 'denise.robinson@example.com',
        friendName: 'Marcus Thompson',
        friendEmail: 'marcus.t@example.com',
        hasSignedUp: true,
        status: 'filed',
        statusLabel: 'Filed',
        rewardCents: 5000,
        formattedReward: '$50.00',
        canReward: true,
        createdAt: 'Jan 30, 2026',
    },
    {
        id: 'ref-2',
        referrerName: 'Alicia Morgan',
        referrerEmail: 'alicia.m@example.com',
        friendName: 'Sofia Lopez',
        friendEmail: 'sofia.lopez@example.com',
        hasSignedUp: true,
        status: 'filed',
        statusLabel: 'Filed',
        rewardCents: 2500,
        formattedReward: '$25.00',
        canReward: true,
        createdAt: 'Jan 27, 2026',
    },
    {
        id: 'ref-3',
        referrerName: 'Brian Nguyen',
        referrerEmail: 'brian.nguyen@example.com',
        friendName: 'Kwame Asante',
        friendEmail: 'kwame.asante@example.com',
        hasSignedUp: true,
        status: 'filed',
        statusLabel: 'Filed',
        rewardCents: 5000,
        formattedReward: '$50.00',
        canReward: true,
        createdAt: 'Jan 22, 2026',
    },
    {
        id: 'ref-4',
        referrerName: 'Denise Robinson',
        referrerEmail: 'denise.robinson@example.com',
        friendName: 'Priya Shah',
        friendEmail: 'priya.shah@example.com',
        hasSignedUp: true,
        status: 'signed_up',
        statusLabel: 'Signed up',
        rewardCents: null,
        formattedReward: '—',
        canReward: false,
        createdAt: 'Feb 4, 2026',
    },
    {
        id: 'ref-5',
        referrerName: 'James Okafor',
        referrerEmail: 'james.okafor@example.com',
        friendName: 'Emeka Obi',
        friendEmail: 'emeka.obi@example.com',
        hasSignedUp: false,
        status: 'sent',
        statusLabel: 'Sent',
        rewardCents: null,
        formattedReward: '—',
        canReward: false,
        createdAt: 'Feb 8, 2026',
    },
    {
        id: 'ref-6',
        referrerName: 'Marcus Thompson',
        referrerEmail: 'marcus.t@example.com',
        friendName: 'Lena Brooks',
        friendEmail: 'lena.brooks@example.com',
        hasSignedUp: true,
        status: 'rewarded',
        statusLabel: 'Rewarded',
        rewardCents: 2500,
        formattedReward: '$25.00',
        canReward: false,
        createdAt: 'Jan 12, 2026',
    },
];

const DEFAULT_TOTALS = {
    invites: 86,
    signedUp: 34,
    signedUpPercent: 40,
    filed: 21,
    readyToReward: 5,
    rewardsPaidCents: 64000,
    rewardsPaidFormatted: '$640',
    rewardedClients: 16,
};

const EMPTY_TOTALS = {
    invites: 0,
    signedUp: 0,
    signedUpPercent: 0,
    filed: 0,
    readyToReward: 0,
    rewardsPaidCents: 0,
    rewardsPaidFormatted: '$0',
    rewardedClients: 0,
};

function createProps(
    overrides?: Partial<AdminReferralsProps>,
): AdminReferralsProps {
    const readyItems = SAMPLE_REFERRALS.filter((r) => r.status === 'filed');

    return {
        referrals: {
            data: readyItems,
            from: 1,
            to: readyItems.length,
            total: readyItems.length,
            prev_page_url: null,
            next_page_url: null,
            links: [],
        },
        filters: {
            status: 'ready',
        },
        counts: {
            ready: readyItems.length,
            all: SAMPLE_REFERRALS.length,
        },
        totals: DEFAULT_TOTALS,
        ...overrides,
    };
}

register({
    id: 'page-admin-referrals',
    title: 'Admin — Referrals',
    states: [
        {
            label: 'Ready to reward (Default)',
            render: () => {
                const props = createProps();
                return (
                    <React.Suspense fallback={<div>Loading...</div>}>
                        <AdminReferrals {...props} />
                    </React.Suspense>
                );
            },
        },
        {
            label: 'All referrals (Mixed statuses)',
            render: () => {
                const props = createProps({
                    referrals: {
                        data: SAMPLE_REFERRALS,
                        from: 1,
                        to: SAMPLE_REFERRALS.length,
                        total: SAMPLE_REFERRALS.length,
                        prev_page_url: null,
                        next_page_url: null,
                        links: [],
                    },
                    filters: {
                        status: 'all',
                    },
                });
                return (
                    <React.Suspense fallback={<div>Loading...</div>}>
                        <AdminReferrals {...props} />
                    </React.Suspense>
                );
            },
        },
        {
            label: 'Empty state (No referrals recorded)',
            render: () => {
                const props = createProps({
                    referrals: {
                        data: [],
                        from: null,
                        to: null,
                        total: 0,
                        prev_page_url: null,
                        next_page_url: null,
                        links: [],
                    },
                    filters: {
                        status: 'ready',
                    },
                    counts: {
                        ready: 0,
                        all: 0,
                    },
                    totals: EMPTY_TOTALS,
                });
                return (
                    <React.Suspense fallback={<div>Loading...</div>}>
                        <AdminReferrals {...props} />
                    </React.Suspense>
                );
            },
        },
        {
            label: 'Empty ready tab (No referrals ready to reward)',
            render: () => {
                const props = createProps({
                    referrals: {
                        data: [],
                        from: null,
                        to: null,
                        total: 0,
                        prev_page_url: null,
                        next_page_url: null,
                        links: [],
                    },
                    filters: {
                        status: 'ready',
                    },
                    counts: {
                        ready: 0,
                        all: SAMPLE_REFERRALS.length,
                    },
                    totals: {
                        ...DEFAULT_TOTALS,
                        readyToReward: 0,
                    },
                });
                return (
                    <React.Suspense fallback={<div>Loading...</div>}>
                        <AdminReferrals {...props} />
                    </React.Suspense>
                );
            },
        },
    ],
});

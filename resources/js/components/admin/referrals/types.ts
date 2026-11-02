export interface ReferralItem {
    id: string;
    referrerName: string;
    referrerEmail: string;
    friendName: string;
    friendEmail: string;
    hasSignedUp: boolean;
    status: 'sent' | 'signed_up' | 'filed' | 'rewarded';
    statusLabel: string;
    rewardCents: number | null;
    formattedReward: string;
    canReward: boolean;
    createdAt: string;
}

export interface ReferralTotals {
    invites: number;
    signedUp: number;
    signedUpPercent: number;
    filed: number;
    readyToReward: number;
    rewardsPaidCents: number;
    rewardsPaidFormatted: string;
    rewardedClients: number;
}

export interface ReferralCounts {
    ready: number;
    all: number;
}

export interface ReferralFilters {
    status: string;
}

export interface PaginatedReferrals {
    data: ReferralItem[];
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    links?: Array<{ url: string | null; label: string; active: boolean }>;
}

export interface AdminReferralsProps {
    referrals: PaginatedReferrals;
    filters: ReferralFilters;
    counts: ReferralCounts;
    totals: ReferralTotals;
}

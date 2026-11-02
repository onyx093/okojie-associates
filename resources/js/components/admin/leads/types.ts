export interface LeadItem {
    id: string;
    kind: string;
    kindLabel: string;
    name: string;
    email: string;
    phone: string | null;
    tierInterest: string | null;
    situation: string | null;
    preferredDate: string | null;
    timeWindow: string | null;
    format: string | null;
    notes: string | null;
    refCode: string | null;
    status: string;
    statusLabel: string;
    createdAt: string;
}

export interface AdminLeadsCounts {
    new: number;
    contacted: number;
    converted: number;
    closed: number;
    all: number;
}

export interface AdminLeadsFilters {
    kind: string;
    status: string;
    search: string;
}

export interface PreparerOption {
    id: number;
    name: string;
    email: string;
    role: string;
}

export interface OptionItem {
    value: string;
    label: string;
}

export interface LeadsProps {
    leads: {
        data: LeadItem[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        total: number;
        from?: number | null;
        to?: number | null;
        prev_page_url?: string | null;
        next_page_url?: string | null;
    };
    filters: AdminLeadsFilters;
    counts: AdminLeadsCounts;
    preparers: PreparerOption[];
    kinds: OptionItem[];
    statuses: OptionItem[];
}

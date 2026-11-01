export interface ClientDetail {
    id: number;
    name: string | null;
    email: string;
    phone: string | null;
    tier: string | null;
    tierLabel: string;
    referralCode: string | null;
    referredByCode: string | null;
    createdAt: string;
}

export interface TaxReturnDetail {
    id: string;
    taxYear: number;
    status: string;
    statusLabel: string;
    statusOrder: number;
    preparerId: number | null;
    preparerName: string;
    signedAt: string | null;
    filedAt: string | null;
    returnSummary?: RawReturnSummary | null;
    invoice: {
        id: string;
        amountCents: number | null;
        amountDollars: string;
        formattedAmount: string;
        status: string;
        statusLabel: string;
        isPaid: boolean;
        paidAt: string | null;
    } | null;
    statusEvents: Array<{
        id: string;
        from: string | null;
        to: string;
        byUserName: string;
        reason: string | null;
        createdAt: string;
    }>;
}

export interface DocumentItem {
    id: string;
    fileName: string;
    docType: string;
    docTypeLabel: string;
    fileSizeBytes: number;
    formattedSize: string;
    scanStatus: string;
    scanStatusLabel: string;
    createdAt: string;
    downloadUrl: string;
}

export interface AppointmentItem {
    id: string;
    preferredDate: string;
    timeWindow: string;
    format: string;
    topic: string | null;
    notes: string | null;
    status: string;
    statusLabel: string;
    createdAt: string;
    scheduled_at?: string | null;
    scheduled_at_formatted?: string | null;
    join_url?: string | null;
}

export interface MessageItem {
    id: string;
    fromUserId: number;
    toUserId: number;
    fromName: string;
    isFromStaff: boolean;
    body: string;
    readAt: string | null;
    formattedDate: string;
    attachments: Array<{
        id: string;
        filename: string;
        size_formatted: string;
        download_url: string;
    }>;
}

export interface ReferralItem {
    id: string;
    friendName: string;
    friendEmail: string;
    status: string;
    statusLabel: string;
    reward: string;
    createdAt: string;
}

export interface PreparerOption {
    id: number;
    name: string;
    email: string;
    role: string;
}

export interface StatusOption {
    value: string;
    label: string;
    order: number;
}

export interface TierOption {
    value: string;
    label: string;
}

export interface RawReturnSummary {
    federal: {
        result: 'refund' | 'owed' | 'even';
        amount_cents: number;
    };
    state: {
        code: 'PA' | 'MD' | 'NJ' | 'DE';
        result: 'refund' | 'owed' | 'even';
        amount_cents: number;
    } | null;
    bank_last4: string | null;
    filing_status: string;
    filing_method: string;
    forms: Array<{
        name: string;
        pages: number;
        document_id: string | null;
    }>;
}

export interface SummaryOptionLists {
    results: Array<{ value: string; label: string }>;
    states: Array<{ value: string; label: string }>;
    filingStatuses: Array<{ value: string; label: string }>;
    filingMethods: Array<{ value: string; label: string }>;
}

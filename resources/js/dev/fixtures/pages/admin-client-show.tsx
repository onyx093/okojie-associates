import * as React from 'react';

import type { ClientShowProps } from '@/pages/admin/client-show';
import { register } from '@/dev/fixtures';

// Dynamic lazy import prevents Vite from converting pages/admin/client-show into an internal chunk
const AdminClientShow = React.lazy(() => import('@/pages/admin/client-show'));

const SAMPLE_STATUSES = [
    { value: 'intake_received', label: 'Intake received', order: 0 },
    { value: 'in_preparation', label: 'In preparation', order: 1 },
    { value: 'ready_for_review', label: 'Ready for review', order: 2 },
    { value: 'e_signed', label: 'E-signed', order: 3 },
    { value: 'e_filed', label: 'E-filed', order: 4 },
];

const SAMPLE_TIERS = [
    { value: 'upload_and_go', label: 'Upload & Go' },
    { value: 'hybrid', label: 'Hybrid' },
    { value: 'premium_remote', label: 'Premium Remote' },
];

const SAMPLE_PREPARERS = [
    {
        id: 101,
        name: 'Adaeze Okojie',
        email: 'adaeze@okojietax.com',
        role: 'Lead CPA',
    },
    {
        id: 102,
        name: 'Kofi Boateng',
        email: 'kofi@okojietax.com',
        role: 'Tax Associate',
    },
];

const BASE_CLIENT = {
    id: 1,
    name: 'Denise Robinson',
    email: 'denise.r@example.com',
    phone: '(267) 555-0118',
    tier: 'hybrid',
    tierLabel: 'Hybrid',
    referralCode: 'DENISE-R',
    referredByCode: null,
    createdAt: 'Jan 28, 2026',
};

// 1. Ready for Review (Standard)
const PROPS_READY_FOR_REVIEW: ClientShowProps = {
    client: BASE_CLIENT,
    taxReturn: {
        id: 'ret-101',
        taxYear: 2026,
        status: 'ready_for_review',
        statusLabel: 'Ready for review',
        statusOrder: 2,
        preparerId: 101,
        preparerName: 'Adaeze Okojie',
        signedAt: null,
        filedAt: null,
        returnSummary: {
            federal: {
                result: 'refund',
                amount_cents: 241800,
            },
            state: {
                code: 'PA',
                result: 'refund',
                amount_cents: 34000,
            },
            bank_last4: '1234',
            filing_status: 'single',
            filing_method: 'e-file',
            forms: [
                { name: 'Form 1040', pages: 2, document_id: 'doc-1' },
                { name: 'Schedule 1', pages: 1, document_id: null },
                { name: 'PA-40', pages: 2, document_id: 'doc-2' },
            ],
        },
        invoice: {
            id: 'inv-101',
            amountCents: 27500,
            amountDollars: '275.00',
            formattedAmount: '$275.00',
            status: 'open',
            statusLabel: 'Open',
            isPaid: false,
            paidAt: null,
        },
        statusEvents: [
            {
                id: 'evt-4',
                from: 'In preparation',
                to: 'Ready for review',
                byUserName: 'Adaeze Okojie',
                reason: null,
                createdAt: 'Feb 11, 3:02 PM',
            },
            {
                id: 'evt-3',
                from: 'Ready for review',
                to: 'In preparation',
                byUserName: 'Adaeze Okojie',
                reason: 'Missing 1098-T page 2, rechecking education credit.',
                createdAt: 'Feb 10, 11:40 AM',
            },
            {
                id: 'evt-2',
                from: 'In preparation',
                to: 'Ready for review',
                byUserName: 'Adaeze Okojie',
                reason: null,
                createdAt: 'Feb 9, 5:15 PM',
            },
            {
                id: 'evt-1',
                from: 'Intake received',
                to: 'In preparation',
                byUserName: 'Adaeze Okojie',
                reason: null,
                createdAt: 'Feb 3, 2:40 PM',
            },
        ],
    },
    documents: [
        {
            id: 'doc-1',
            fileName: 'W2_2026_TempleUniversity.pdf',
            docType: 'w2',
            docTypeLabel: 'W-2',
            fileSizeBytes: 219136,
            formattedSize: '214 KB',
            scanStatus: 'clean',
            scanStatusLabel: 'Clean',
            createdAt: 'Feb 2, 2026',
            downloadUrl: '#',
        },
        {
            id: 'doc-2',
            fileName: '1099-INT_PNC.pdf',
            docType: '1099_int',
            docTypeLabel: '1099',
            fileSizeBytes: 90112,
            formattedSize: '88 KB',
            scanStatus: 'clean',
            scanStatusLabel: 'Clean',
            createdAt: 'Feb 2, 2026',
            downloadUrl: '#',
        },
        {
            id: 'doc-3',
            fileName: 'drivers-license-front.jpg',
            docType: 'id',
            docTypeLabel: 'ID',
            fileSizeBytes: 1258291,
            formattedSize: '1.2 MB',
            scanStatus: 'clean',
            scanStatusLabel: 'Clean',
            createdAt: 'Feb 2, 2026',
            downloadUrl: '#',
        },
        {
            id: 'doc-4',
            fileName: '2025_federal_return.pdf',
            docType: 'prior_return',
            docTypeLabel: 'Prior return',
            fileSizeBytes: 655360,
            formattedSize: '640 KB',
            scanStatus: 'clean',
            scanStatusLabel: 'Clean',
            createdAt: 'Feb 3, 2026',
            downloadUrl: '#',
        },
    ],
    appointments: [
        {
            id: 'apt-1',
            preferredDate: 'Feb 18, 2026',
            timeWindow: 'Afternoon',
            format: 'Phone',
            topic: 'Question about my 1098-T',
            notes: 'Need clarification on deductible books expense',
            status: 'requested',
            statusLabel: 'Requested',
            createdAt: 'Feb 12, 2026',
            scheduled_at: null,
            scheduled_at_formatted: null,
            join_url: null,
        },
        {
            id: 'apt-2',
            preferredDate: 'Feb 12, 2026',
            timeWindow: 'Afternoon',
            format: 'Video',
            topic: 'Review call',
            notes: null,
            status: 'confirmed',
            statusLabel: 'Confirmed',
            createdAt: 'Feb 8, 2026',
            scheduled_at: '2026-02-12T16:30:00Z',
            scheduled_at_formatted: 'Thu, Feb 12 · 4:30 PM',
            join_url: 'https://meet.google.com/abc-defg-hij',
        },
    ],
    messages: [
        {
            id: 'msg-1',
            fromUserId: 101,
            toUserId: 1,
            fromName: 'Adaeze',
            isFromStaff: true,
            body: 'Welcome to Okojie Online! I’ll be your preparer this year.',
            readAt: '2026-01-28T12:00:00Z',
            formattedDate: 'Jan 28',
            attachments: [],
        },
        {
            id: 'msg-2',
            fromUserId: 101,
            toUserId: 1,
            fromName: 'Adaeze',
            isFromStaff: true,
            body: 'Thanks for uploading everything so quickly. I’ve started on your federal and PA return.',
            readAt: '2026-02-03T10:00:00Z',
            formattedDate: 'Feb 3',
            attachments: [],
        },
        {
            id: 'msg-3',
            fromUserId: 101,
            toUserId: 1,
            fromName: 'Adaeze',
            isFromStaff: true,
            body: 'Page 2 of your 1098-T is missing. Could you upload it before Thursday?',
            readAt: null,
            formattedDate: 'Today 9:12 AM',
            attachments: [],
        },
    ],
    referrals: [
        {
            id: 'ref-1',
            friendName: 'Marcus Robinson',
            friendEmail: 'marcus@example.com',
            status: 'filed',
            statusLabel: 'Filed',
            reward: '$25.00',
            createdAt: 'Feb 1, 2026',
        },
        {
            id: 'ref-2',
            friendName: 'Sarah Jenkins',
            friendEmail: 'sarah.j@example.com',
            status: 'pending',
            statusLabel: 'Pending',
            reward: 'Pending',
            createdAt: 'Feb 5, 2026',
        },
    ],
    preparers: SAMPLE_PREPARERS,
    allStatuses: SAMPLE_STATUSES,
    allTiers: SAMPLE_TIERS,
};

// 2. In Preparation with Reversal
const PROPS_IN_PREPARATION: ClientShowProps = {
    ...PROPS_READY_FOR_REVIEW,
    taxReturn: {
        ...PROPS_READY_FOR_REVIEW.taxReturn,
        status: 'in_preparation',
        statusLabel: 'In preparation',
        statusOrder: 1,
        invoice: {
            id: 'inv-101',
            amountCents: null,
            amountDollars: '',
            formattedAmount: 'Awaiting quote',
            status: 'draft',
            statusLabel: 'Awaiting quote',
            isPaid: false,
            paidAt: null,
        },
    },
};

// 3. E-Signed & Paid (Locked Summary)
const PROPS_ESIGNED_PAID: ClientShowProps = {
    ...PROPS_READY_FOR_REVIEW,
    taxReturn: {
        ...PROPS_READY_FOR_REVIEW.taxReturn,
        status: 'e_signed',
        statusLabel: 'E-signed',
        statusOrder: 3,
        signedAt: 'Feb 14, 2026 11:20 AM',
        invoice: {
            id: 'inv-101',
            amountCents: 27500,
            amountDollars: '275.00',
            formattedAmount: '$275.00',
            status: 'paid',
            statusLabel: 'Paid',
            isPaid: true,
            paidAt: 'Feb 14, 2026 11:22 AM',
        },
    },
};

// 4. Empty State & Infected Document
const PROPS_EMPTY_INFECTED: ClientShowProps = {
    ...PROPS_READY_FOR_REVIEW,
    client: {
        ...BASE_CLIENT,
        name: 'New Client',
        email: 'new.client@example.com',
        phone: null,
    },
    taxReturn: {
        id: 'ret-102',
        taxYear: 2026,
        status: 'intake_received',
        statusLabel: 'Intake received',
        statusOrder: 0,
        preparerId: null,
        preparerName: 'Unassigned',
        signedAt: null,
        filedAt: null,
        returnSummary: null,
        invoice: null,
        statusEvents: [
            {
                id: 'evt-0',
                from: null,
                to: 'Intake received',
                byUserName: 'System',
                reason: null,
                createdAt: 'Jan 28, 10:58 AM',
            },
        ],
    },
    documents: [
        {
            id: 'doc-infected',
            fileName: 'receipts_bundle.zip',
            docType: 'other',
            docTypeLabel: 'Other',
            fileSizeBytes: 3565158,
            formattedSize: '3.4 MB',
            scanStatus: 'infected',
            scanStatusLabel: 'Infected',
            createdAt: 'Feb 1, 2026',
            downloadUrl: '#',
        },
    ],
    appointments: [],
    messages: [],
    referrals: [],
};

register({
    id: 'page-admin-client-show',
    title: 'Admin / Client Detail',
    states: [
        {
            label: 'Ready for review (Standard)',
            render: () => (
                <React.Suspense
                    fallback={
                        <div className="p-8 text-center text-sm">
                            Loading workspace...
                        </div>
                    }
                >
                    <AdminClientShow {...PROPS_READY_FOR_REVIEW} />
                </React.Suspense>
            ),
        },
        {
            label: 'In preparation (With reversal history)',
            render: () => (
                <React.Suspense
                    fallback={
                        <div className="p-8 text-center text-sm">
                            Loading workspace...
                        </div>
                    }
                >
                    <AdminClientShow {...PROPS_IN_PREPARATION} />
                </React.Suspense>
            ),
        },
        {
            label: 'E-signed & paid (Locked summary)',
            render: () => (
                <React.Suspense
                    fallback={
                        <div className="p-8 text-center text-sm">
                            Loading workspace...
                        </div>
                    }
                >
                    <AdminClientShow {...PROPS_ESIGNED_PAID} />
                </React.Suspense>
            ),
        },
        {
            label: 'Empty state & infected document',
            render: () => (
                <React.Suspense
                    fallback={
                        <div className="p-8 text-center text-sm">
                            Loading workspace...
                        </div>
                    }
                >
                    <AdminClientShow {...PROPS_EMPTY_INFECTED} />
                </React.Suspense>
            ),
        },
    ],
});

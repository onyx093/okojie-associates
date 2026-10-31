import * as React from 'react';

import { register } from '@/dev/fixtures';
import type { ClientItem, ClientsProps } from '@/pages/admin/clients';

// Dynamic lazy import prevents Vite from converting pages/admin/clients into an internal chunk
const AdminClients = React.lazy(() => import('@/pages/admin/clients'));

const SAMPLE_STATUSES = [
    { value: 'intake_received', label: 'Intake received' },
    { value: 'in_preparation', label: 'In preparation' },
    { value: 'ready_for_review', label: 'Ready for review' },
    { value: 'e_signed', label: 'E-signed' },
    { value: 'e_filed', label: 'E-filed' },
];

const SAMPLE_TIERS = [
    { value: 'upload_and_go', label: 'Upload & Go' },
    { value: 'hybrid', label: 'Hybrid' },
    { value: 'premium_remote', label: 'Premium Remote' },
];

const SAMPLE_CLIENTS: ClientItem[] = [
    {
        id: 1,
        name: 'Denise Robinson',
        email: 'denise.r@example.com',
        phone: '267-555-0118',
        tier: 'hybrid',
        tierLabel: 'Hybrid',
        returnStatus: 'ready_for_review',
        returnStatusLabel: 'Ready for review',
        preparerName: 'Adaeze Okojie',
        preparerId: 101,
        invoiceStatus: 'open',
        invoiceAmount: '$275.00',
        createdAt: 'Feb 12, 2026',
    },
    {
        id: 2,
        name: 'Marcus Thompson',
        email: 'marcus.t@example.com',
        phone: '215-555-0199',
        tier: 'upload_and_go',
        tierLabel: 'Upload & Go',
        returnStatus: 'e_filed',
        returnStatusLabel: 'E-filed',
        preparerName: 'Adaeze Okojie',
        preparerId: 101,
        invoiceStatus: 'paid',
        invoiceAmount: '$185.00',
        createdAt: 'Feb 10, 2026',
    },
    {
        id: 3,
        name: 'Priya Shah',
        email: 'priya.shah@example.com',
        phone: '410-555-0144',
        tier: 'premium_remote',
        tierLabel: 'Premium Remote',
        returnStatus: 'in_preparation',
        returnStatusLabel: 'In preparation',
        preparerName: 'Kofi Boateng',
        preparerId: 102,
        invoiceStatus: 'awaiting_quote',
        invoiceAmount: 'Awaiting quote',
        createdAt: 'Feb 8, 2026',
    },
    {
        id: 4,
        name: 'Terrence Wallace',
        email: 't.wallace@example.com',
        phone: '215-555-0177',
        tier: 'hybrid',
        tierLabel: 'Hybrid',
        returnStatus: 'intake_received',
        returnStatusLabel: 'Intake received',
        preparerName: 'Unassigned',
        preparerId: null,
        invoiceStatus: 'awaiting_quote',
        invoiceAmount: 'Awaiting quote',
        createdAt: 'Feb 7, 2026',
    },
    {
        id: 5,
        name: 'Alicia Morgan',
        email: 'alicia.m@example.com',
        phone: '267-555-0122',
        tier: 'hybrid',
        tierLabel: 'Hybrid',
        returnStatus: 'e_signed',
        returnStatusLabel: 'E-signed',
        preparerName: 'Adaeze Okojie',
        preparerId: 101,
        invoiceStatus: 'paid',
        invoiceAmount: '$310.00',
        createdAt: 'Feb 5, 2026',
    },
    {
        id: 6,
        name: 'James Okafor',
        email: 'j.okafor@example.com',
        phone: '410-555-0188',
        tier: 'premium_remote',
        tierLabel: 'Premium Remote',
        returnStatus: 'in_preparation',
        returnStatusLabel: 'In preparation',
        preparerName: 'Kofi Boateng',
        preparerId: 102,
        invoiceStatus: 'awaiting_quote',
        invoiceAmount: 'Awaiting quote',
        createdAt: 'Feb 4, 2026',
    },
    {
        id: 7,
        name: 'Sofia Lopez',
        email: 'sofia.lopez@example.com',
        phone: '215-555-0133',
        tier: 'upload_and_go',
        tierLabel: 'Upload & Go',
        returnStatus: 'ready_for_review',
        returnStatusLabel: 'Ready for review',
        preparerName: 'Adaeze Okojie',
        preparerId: 101,
        invoiceStatus: 'open',
        invoiceAmount: '$195.00',
        createdAt: 'Feb 2, 2026',
    },
    {
        id: 8,
        name: 'Brian Nguyen',
        email: 'brian.n@example.com',
        phone: '267-555-0155',
        tier: 'hybrid',
        tierLabel: 'Hybrid',
        returnStatus: 'e_filed',
        returnStatusLabel: 'E-filed',
        preparerName: 'Kofi Boateng',
        preparerId: 102,
        invoiceStatus: 'paid',
        invoiceAmount: '$240.00',
        createdAt: 'Jan 30, 2026',
    },
];

const SAMPLE_METRICS: ClientsProps['metrics'] = {
    inPreparation: { count: 41, deltaWeek: 6 },
    waitingSignature: { count: 12, oldestDays: 4 },
    unpaid: { count: 14, amountCents: 348000, amountFormatted: '$3,480' },
    eFiled: { count: 57, deltaWeek: 9 },
};

const EMPTY_METRICS: ClientsProps['metrics'] = {
    inPreparation: { count: 0, deltaWeek: 0 },
    waitingSignature: { count: 0, oldestDays: 0 },
    unpaid: { count: 0, amountCents: 0, amountFormatted: '$0' },
    eFiled: { count: 0, deltaWeek: 0 },
};

register({
    id: 'page-admin-clients',
    title: 'Admin / Clients',
    states: [
        {
            label: 'Data state (Default / Mockup)',
            render: () => (
                <React.Suspense fallback={null}>
                    <AdminClients
                        clients={{
                            data: SAMPLE_CLIENTS,
                            total: 128,
                            from: 1,
                            to: 8,
                            prev_page_url: null,
                            next_page_url: '/admin/clients?page=2',
                            links: [
                                { url: null, label: 'Previous', active: false },
                                {
                                    url: '/admin/clients?page=1',
                                    label: '1',
                                    active: true,
                                },
                                {
                                    url: '/admin/clients?page=2',
                                    label: '2',
                                    active: false,
                                },
                                {
                                    url: '/admin/clients?page=2',
                                    label: 'Next',
                                    active: false,
                                },
                            ],
                        }}
                        filters={{
                            search: '',
                            status: '',
                            tier: '',
                            scope: 'all',
                        }}
                        scopeCounts={{
                            mine: 24,
                            all: 128,
                        }}
                        statuses={SAMPLE_STATUSES}
                        tiers={SAMPLE_TIERS}
                        metrics={SAMPLE_METRICS}
                        isPreparer={false}
                    />
                </React.Suspense>
            ),
        },
        {
            label: 'Filtered / empty search results',
            render: () => (
                <React.Suspense fallback={null}>
                    <AdminClients
                        clients={{
                            data: [],
                            total: 0,
                            from: null,
                            to: null,
                            prev_page_url: null,
                            next_page_url: null,
                            links: [],
                        }}
                        filters={{
                            search: 'Nonexistent Taxpayer',
                            status: '',
                            tier: '',
                            scope: 'all',
                        }}
                        scopeCounts={{
                            mine: 24,
                            all: 128,
                        }}
                        statuses={SAMPLE_STATUSES}
                        tiers={SAMPLE_TIERS}
                        metrics={SAMPLE_METRICS}
                        isPreparer={false}
                    />
                </React.Suspense>
            ),
        },
        {
            label: 'Completely empty directory',
            render: () => (
                <React.Suspense fallback={null}>
                    <AdminClients
                        clients={{
                            data: [],
                            total: 0,
                            from: null,
                            to: null,
                            prev_page_url: null,
                            next_page_url: null,
                            links: [],
                        }}
                        filters={{
                            search: '',
                            status: '',
                            tier: '',
                            scope: 'all',
                        }}
                        scopeCounts={{
                            mine: 0,
                            all: 0,
                        }}
                        statuses={SAMPLE_STATUSES}
                        tiers={SAMPLE_TIERS}
                        metrics={EMPTY_METRICS}
                        isPreparer={false}
                    />
                </React.Suspense>
            ),
        },
        {
            label: 'Zero metrics (No data yet)',
            render: () => (
                <React.Suspense fallback={null}>
                    <AdminClients
                        clients={{
                            data: SAMPLE_CLIENTS,
                            total: 8,
                            from: 1,
                            to: 8,
                            prev_page_url: null,
                            next_page_url: null,
                            links: [],
                        }}
                        filters={{
                            search: '',
                            status: '',
                            tier: '',
                            scope: 'mine',
                        }}
                        scopeCounts={{
                            mine: 8,
                            all: 8,
                        }}
                        statuses={SAMPLE_STATUSES}
                        tiers={SAMPLE_TIERS}
                        metrics={EMPTY_METRICS}
                        isPreparer={true}
                    />
                </React.Suspense>
            ),
        },
    ],
});

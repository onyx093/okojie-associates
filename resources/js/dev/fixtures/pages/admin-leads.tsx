import * as React from 'react';

import { register } from '@/dev/fixtures';
import type { LeadItem, LeadsProps } from '@/pages/admin/leads';

// Dynamic lazy import prevents Vite from converting pages/admin/leads into an internal chunk
const AdminLeads = React.lazy(() => import('@/pages/admin/leads'));

const SAMPLE_KINDS = [
    { value: 'quote', label: 'Quote request' },
    { value: 'consult', label: 'Consultation' },
];

const SAMPLE_STATUSES = [
    { value: 'new', label: 'New' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'converted', label: 'Converted' },
    { value: 'closed', label: 'Closed' },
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

const SAMPLE_LEADS: LeadItem[] = [
    {
        id: 'lead-1',
        kind: 'quote',
        kindLabel: 'Quote request',
        name: 'Kwame Asante',
        email: 'kwame.asante@example.com',
        phone: '(215) 555-0190',
        tierInterest: 'premium_remote',
        situation:
            'Self-employed photographer, rental property in Delaware. Behind on quarterly estimates.',
        preferredDate: null,
        timeWindow: null,
        format: null,
        notes: null,
        refCode: 'DENISE-R',
        status: 'new',
        statusLabel: 'New',
        createdAt: '2h ago',
    },
    {
        id: 'lead-2',
        kind: 'consult',
        kindLabel: 'Consultation',
        name: 'Grace Mensah',
        email: 'grace.mensah@example.com',
        phone: '(410) 555-0133',
        tierInterest: null,
        situation: 'Baltimore office consultation. First time hiring a CPA.',
        preferredDate: 'Feb 13, 2026',
        timeWindow: 'Morning',
        format: 'In person',
        notes: 'Called once, left voicemail.',
        refCode: null,
        status: 'new',
        statusLabel: 'New',
        createdAt: '5h ago',
    },
    {
        id: 'lead-3',
        kind: 'quote',
        kindLabel: 'Quote request',
        name: 'Daniel Park',
        email: 'd.park@example.com',
        phone: null,
        tierInterest: 'upload_and_go',
        situation: 'W-2 only, student at Temple University.',
        preferredDate: null,
        timeWindow: null,
        format: null,
        notes: null,
        refCode: null,
        status: 'new',
        statusLabel: 'New',
        createdAt: 'Yesterday',
    },
    {
        id: 'lead-4',
        kind: 'consult',
        kindLabel: 'Consultation',
        name: 'Ruth Adeyemi',
        email: 'ruth.a@example.com',
        phone: '(215) 555-0164',
        tierInterest: null,
        situation: 'Got an IRS letter (CP2000) about tax year 2024.',
        preferredDate: 'Any day',
        timeWindow: 'Evening',
        format: 'Video',
        notes: null,
        refCode: null,
        status: 'new',
        statusLabel: 'New',
        createdAt: 'Yesterday',
    },
    {
        id: 'lead-5',
        kind: 'quote',
        kindLabel: 'Quote request',
        name: 'Olivia Carter',
        email: 'olivia.carter@example.com',
        phone: '(267) 555-0141',
        tierInterest: null,
        situation: 'Two kids, first time filing with Earned Income Tax Credit.',
        preferredDate: null,
        timeWindow: null,
        format: null,
        notes: null,
        refCode: null,
        status: 'new',
        statusLabel: 'New',
        createdAt: 'Feb 9',
    },
    {
        id: 'lead-6',
        kind: 'quote',
        kindLabel: 'Quote request',
        name: 'Samuel Reyes',
        email: 's.reyes@example.com',
        phone: null,
        tierInterest: 'hybrid',
        situation:
            'Moved from New Jersey to Pennsylvania mid-year. Dual state return.',
        preferredDate: null,
        timeWindow: null,
        format: null,
        notes: null,
        refCode: null,
        status: 'new',
        statusLabel: 'New',
        createdAt: 'Feb 9',
    },
];

const DEFAULT_COUNTS: LeadsProps['counts'] = {
    new: 6,
    contacted: 9,
    converted: 31,
    closed: 4,
    all: 50,
};

const BASE_PROPS: LeadsProps = {
    leads: {
        data: SAMPLE_LEADS,
        total: 6,
        from: 1,
        to: 6,
        prev_page_url: null,
        next_page_url: null,
        links: [
            { url: null, label: 'Previous', active: false },
            { url: '/admin/leads?page=1', label: '1', active: true },
            { url: null, label: 'Next', active: false },
        ],
    },
    filters: {
        kind: '',
        status: 'new',
        search: '',
    },
    counts: DEFAULT_COUNTS,
    preparers: SAMPLE_PREPARERS,
    kinds: SAMPLE_KINDS,
    statuses: SAMPLE_STATUSES,
};

register({
    id: 'page-admin-leads',
    title: 'Admin / Leads',
    states: [
        {
            label: 'Data state (Default / Mockup)',
            render: () => (
                <React.Suspense
                    fallback={
                        <div className="p-8 text-center text-sm">
                            Loading leads...
                        </div>
                    }
                >
                    <AdminLeads {...BASE_PROPS} />
                </React.Suspense>
            ),
        },
        {
            label: 'Empty state (No new leads)',
            render: () => (
                <React.Suspense
                    fallback={
                        <div className="p-8 text-center text-sm">
                            Loading leads...
                        </div>
                    }
                >
                    <AdminLeads
                        {...BASE_PROPS}
                        leads={{
                            data: [],
                            total: 0,
                            from: null,
                            to: null,
                            prev_page_url: null,
                            next_page_url: null,
                            links: [],
                        }}
                        filters={{
                            kind: '',
                            status: 'new',
                            search: '',
                        }}
                    />
                </React.Suspense>
            ),
        },
        {
            label: 'Filtered / empty search',
            render: () => (
                <React.Suspense
                    fallback={
                        <div className="p-8 text-center text-sm">
                            Loading leads...
                        </div>
                    }
                >
                    <AdminLeads
                        {...BASE_PROPS}
                        leads={{
                            data: [],
                            total: 0,
                            from: null,
                            to: null,
                            prev_page_url: null,
                            next_page_url: null,
                            links: [],
                        }}
                        filters={{
                            kind: '',
                            status: 'all',
                            search: 'Nonexistent lead',
                        }}
                    />
                </React.Suspense>
            ),
        },
        {
            label: 'Converted & closed leads',
            render: () => (
                <React.Suspense
                    fallback={
                        <div className="p-8 text-center text-sm">
                            Loading leads...
                        </div>
                    }
                >
                    <AdminLeads
                        {...BASE_PROPS}
                        leads={{
                            ...BASE_PROPS.leads,
                            data: [
                                {
                                    ...SAMPLE_LEADS[0],
                                    status: 'converted',
                                    statusLabel: 'Converted',
                                    notes: 'Client account created. Sent invite email.',
                                },
                                {
                                    ...SAMPLE_LEADS[1],
                                    status: 'contacted',
                                    statusLabel: 'Contacted',
                                    notes: 'Left message with assistant.',
                                },
                                {
                                    ...SAMPLE_LEADS[2],
                                    status: 'closed',
                                    statusLabel: 'Closed',
                                    notes: 'Decided to file using Free File.',
                                },
                            ],
                            total: 3,
                            from: 1,
                            to: 3,
                        }}
                        filters={{
                            kind: '',
                            status: 'all',
                            search: '',
                        }}
                    />
                </React.Suspense>
            ),
        },
    ],
});

import { Head, router } from '@inertiajs/react';
import { Download, Inbox, Search, X } from 'lucide-react';
import * as React from 'react';

import {
    ConvertLeadDialog,
    LeadNotesDialog,
    LeadRow,
} from '@/components/admin/leads';
import type { LeadItem, LeadsProps } from '@/components/admin/leads/types';
import {
    EmptyState,
    FilterButton,
    Inner,
    Pager,
    SearchInput,
    SegLinks,
    Shell,
    ShellHead,
    TableToolbar,
} from '@/components/primitives';
import { Button } from '@/components/ui/button';
import { AppShellLayout, PageHead } from '@/layouts/app-shell-layout';
import {
    exportMethod as adminLeadsExport,
    index as adminLeads,
    status as leadStatus,
} from '@/routes/admin/leads';

export type {
    AdminLeadsCounts,
    AdminLeadsFilters,
    LeadItem,
    LeadsProps,
    OptionItem,
    PreparerOption,
} from '@/components/admin/leads/types';

export default function Leads({
    leads,
    filters,
    counts,
    preparers,
    kinds,
    statuses,
}: LeadsProps) {
    const [searchTerm, setSearchTerm] = React.useState(filters.search || '');
    const [selectedNotesLead, setSelectedNotesLead] =
        React.useState<LeadItem | null>(null);
    const [isNotesOpen, setIsNotesOpen] = React.useState(false);
    const [selectedConvertLead, setSelectedConvertLead] =
        React.useState<LeadItem | null>(null);
    const [isConvertOpen, setIsConvertOpen] = React.useState(false);

    // Synchronize searchTerm when filters.search updates externally
    React.useEffect(() => {
        setSearchTerm(filters.search || '');
    }, [filters.search]);

    // Debounced search effect
    React.useEffect(() => {
        const timer = setTimeout(() => {
            if (searchTerm !== (filters.search || '')) {
                router.get(
                    adminLeads.url({
                        query: {
                            kind: filters.kind || undefined,
                            status: filters.status || undefined,
                            search: searchTerm.trim() || undefined,
                        },
                    }),
                    {},
                    {
                        preserveState: true,
                        preserveScroll: true,
                        replace: true,
                    },
                );
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchTerm, filters.search, filters.kind, filters.status]);

    const handleFilterChange = (
        key: 'kind' | 'status',
        value: string | null,
    ) => {
        router.get(
            adminLeads.url({
                query: {
                    kind:
                        key === 'kind'
                            ? value || undefined
                            : filters.kind || undefined,
                    status:
                        key === 'status'
                            ? value || undefined
                            : filters.status || undefined,
                    search: filters.search || undefined,
                },
            }),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleClearFilters = () => {
        setSearchTerm('');
        router.get(
            adminLeads.url(),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleMarkContacted = (leadId: string) => {
        router.patch(
            leadStatus.url({ lead: leadId }),
            { status: 'contacted' },
            { preserveScroll: true },
        );
    };

    const handleClose = (leadId: string) => {
        router.patch(
            leadStatus.url({ lead: leadId }),
            { status: 'closed' },
            { preserveScroll: true },
        );
    };

    const handleReopen = (leadId: string) => {
        router.patch(
            leadStatus.url({ lead: leadId }),
            { status: 'new' },
            { preserveScroll: true },
        );
    };

    const openNotes = (lead: LeadItem) => {
        setSelectedNotesLead(lead);
        setIsNotesOpen(true);
    };

    const openConvert = (lead: LeadItem) => {
        setSelectedConvertLead(lead);
        setIsConvertOpen(true);
    };

    const exportUrl = adminLeadsExport.url({
        query: {
            kind: filters.kind || undefined,
            status: filters.status || undefined,
            search: filters.search || undefined,
        },
    });

    const hasFilters = Boolean(
        searchTerm ||
        filters.kind ||
        (filters.status && filters.status !== 'all'),
    );

    const statusTabs = [
        ...statuses.map((s) => ({
            label: s.label,
            count: counts[s.value as keyof typeof counts],
            href: adminLeads.url({
                query: {
                    search: filters.search || undefined,
                    kind: filters.kind || undefined,
                    status: s.value,
                },
            }),
            active: filters.status === s.value,
        })),
        {
            label: 'All',
            count: counts.all,
            href: adminLeads.url({
                query: {
                    search: filters.search || undefined,
                    kind: filters.kind || undefined,
                    status: 'all',
                },
            }),
            active: filters.status === 'all' || filters.status === '',
        },
    ];

    const isNewTabEmpty =
        filters.status === 'new' &&
        leads.data.length === 0 &&
        !searchTerm &&
        !filters.kind;

    return (
        <AppShellLayout area="admin" activeKey="leads">
            <Head title="Admin — Leads" />

            <PageHead
                eyebrow="Workspace"
                title="Leads"
                sub="Quote requests and consultation bookings from the website."
                actions={
                    <Button variant="secondary" size="compact" asChild>
                        <a href={exportUrl} download>
                            <Download className="size-4" />
                            Export CSV
                        </a>
                    </Button>
                }
            />

            <Shell aria-labelledby="leads-title">
                <ShellHead
                    title={
                        <span
                            id="leads-title"
                            className="inline-flex items-center gap-2"
                        >
                            <Inbox className="size-4 text-primary" />
                            Inquiries
                        </span>
                    }
                    right={<SegLinks items={statusTabs} />}
                />

                <Inner className="p-3">
                    {/* Toolbar */}
                    <TableToolbar
                        left={
                            <>
                                <SearchInput
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    onClear={() => setSearchTerm('')}
                                    placeholder="Search name or email"
                                />
                                <FilterButton
                                    label="Kind"
                                    options={kinds}
                                    value={filters.kind}
                                    onSelect={(val) =>
                                        handleFilterChange('kind', val)
                                    }
                                    allLabel="All kinds"
                                />
                                {hasFilters && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="compact"
                                        onClick={handleClearFilters}
                                        className="text-xs text-muted-foreground hover:text-foreground"
                                    >
                                        <X className="mr-1 size-3.5" />
                                        Clear filters
                                    </Button>
                                )}
                            </>
                        }
                    />

                    {/* Leads Data List */}
                    {leads.data.length > 0 ? (
                        <div className="mt-3">
                            {/* Column Header */}
                            <div className="mb-2 hidden gap-4 rounded-[10px] bg-secondary/30 p-3 text-xs font-medium text-muted-foreground xl:grid xl:grid-cols-[minmax(160px,1.1fr)_minmax(0,1.4fr)_110px_minmax(150px,1fr)_176px]">
                                <span>Contact</span>
                                <span>Details</span>
                                <span>Status</span>
                                <span>Internal notes</span>
                                <span className="sr-only text-right">
                                    Actions
                                </span>
                            </div>

                            {/* Lead Cards */}
                            <div className="overflow-hidden rounded-[10px] border border-border bg-card">
                                {leads.data.map((lead) => (
                                    <LeadRow
                                        key={lead.id}
                                        lead={lead}
                                        onEditNotes={openNotes}
                                        onMarkContacted={handleMarkContacted}
                                        onConvert={openConvert}
                                        onClose={handleClose}
                                        onReopen={handleReopen}
                                    />
                                ))}
                            </div>

                            {/* Pager */}
                            <div className="mt-4">
                                <Pager
                                    from={leads.from}
                                    to={leads.to}
                                    total={leads.total}
                                    prevUrl={leads.prev_page_url}
                                    nextUrl={leads.next_page_url}
                                    noun="leads"
                                />
                            </div>
                        </div>
                    ) : isNewTabEmpty ? (
                        <div className="py-8">
                            <EmptyState
                                icon={<Inbox className="size-5" />}
                                title="No new leads"
                                body="Quote requests and consultation bookings from the website land here."
                                actions={
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() =>
                                            handleFilterChange('status', 'all')
                                        }
                                    >
                                        Show all leads
                                    </Button>
                                }
                            />
                        </div>
                    ) : (
                        <div className="py-8">
                            <EmptyState
                                icon={<Search className="size-5" />}
                                title="No matching leads"
                                body="Try adjusting your search terms or filter criteria."
                                actions={
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={handleClearFilters}
                                    >
                                        Clear filters
                                    </Button>
                                }
                            />
                        </div>
                    )}
                </Inner>
            </Shell>

            {/* Internal Notes Modal */}
            <LeadNotesDialog
                lead={selectedNotesLead}
                open={isNotesOpen}
                onOpenChange={setIsNotesOpen}
            />

            {/* Convert to Client Modal (D-12) */}
            <ConvertLeadDialog
                lead={selectedConvertLead}
                open={isConvertOpen}
                onOpenChange={setIsConvertOpen}
                preparers={preparers}
            />
        </AppShellLayout>
    );
}

import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    Clock,
    CreditCard,
    Download,
    FileText,
    Inbox,
    PenLine,
    Search,
    UserPlus,
    Users,
    X,
} from 'lucide-react';
import * as React from 'react';

import {
    Avatar,
    Chip,
    DataTable,
    EmptyState,
    Field,
    FilterButton,
    IconButton,
    Inner,
    Metric,
    MetricStrip,
    Pager,
    SearchInput,
    SegLinks,
    Shell,
    ShellHead,
    StatusLabel,
    type StatusTone,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
    TableToolbar,
} from '@/components/primitives';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { AppShellLayout } from '@/layouts/app-shell-layout';
import {
    exportMethod as adminClientsExport,
    index as adminClients,
    invite as adminClientsInvite,
    show as clientShow,
} from '@/routes/admin/clients';
import { index as adminLeads } from '@/routes/admin/leads';

export interface ClientItem {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    tier: string | null;
    tierLabel: string;
    returnStatus: string | null;
    returnStatusLabel: string;
    preparerName: string;
    preparerId: number | null;
    invoiceStatus: string | null;
    invoiceAmount: string;
    createdAt: string;
}

export interface AdminClientsMetrics {
    inPreparation: {
        count: number;
        deltaWeek: number;
    };
    waitingSignature: {
        count: number;
        oldestDays: number;
    };
    unpaid: {
        amountCents: number;
        amountFormatted: string;
        count: number;
    };
    eFiled: {
        count: number;
        deltaWeek: number;
    };
}

export interface ClientsProps {
    clients: {
        data: ClientItem[];
        from?: number | null;
        to?: number | null;
        total: number;
        prev_page_url?: string | null;
        next_page_url?: string | null;
        links: Array<{ url: string | null; label: string; active: boolean }>;
    };
    filters: {
        search: string;
        status: string;
        tier: string;
        scope: 'mine' | 'all';
    };
    scopeCounts: {
        mine: number;
        all: number;
    };
    statuses: Array<{ value: string; label: string }>;
    tiers: Array<{ value: string; label: string }>;
    metrics: AdminClientsMetrics;
    isPreparer: boolean;
}

function returnStatusConfig(status: string | null): {
    tone: StatusTone;
    icon: React.ReactNode;
} {
    switch (status) {
        case 'intake_received':
            return { tone: 'wait', icon: <Inbox className="size-3.5" /> };
        case 'in_preparation':
            return { tone: 'info', icon: <Clock className="size-3.5" /> };
        case 'ready_for_review':
            return { tone: 'warn', icon: <PenLine className="size-3.5" /> };
        case 'e_signed':
            return { tone: 'info', icon: <Check className="size-3.5" /> };
        case 'e_filed':
            return { tone: 'ok', icon: <Check className="size-3.5" /> };
        default:
            return { tone: 'wait', icon: <Inbox className="size-3.5" /> };
    }
}

function invoiceStatusConfig(status: string | null): {
    tone: StatusTone;
    label: string;
} {
    switch (status) {
        case 'paid':
            return { tone: 'ok', label: 'Paid' };
        case 'open':
            return { tone: 'warn', label: 'Open' };
        case 'draft':
        case 'awaiting_quote':
        default:
            return { tone: 'wait', label: 'Awaiting quote' };
    }
}

function InviteClientDialog({
    open,
    onOpenChange,
    tiers,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    tiers: Array<{ value: string; label: string }>;
}) {
    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            email: '',
            tier: '',
        });

    const handleClose = () => {
        reset();
        clearErrors();
        onOpenChange(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(adminClientsInvite.url(), {
            onSuccess: () => {
                handleClose();
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[440px]">
                <DialogHeader>
                    <DialogTitle>Invite a client</DialogTitle>
                    <DialogDescription>
                        Send an email invitation with a secure link to set up
                        their password and start their return.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                    <Field
                        label="Full name"
                        htmlFor="invite-name"
                        error={errors.name}
                    >
                        <Input
                            id="invite-name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="e.g. Denise Robinson"
                            required
                            autoFocus
                        />
                    </Field>

                    <Field
                        label="Email address"
                        htmlFor="invite-email"
                        error={errors.email}
                    >
                        <Input
                            id="invite-email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="e.g. denise@example.com"
                            required
                        />
                    </Field>

                    <Field
                        label="Service tier"
                        htmlFor="invite-tier"
                        optional="optional"
                        error={errors.tier}
                    >
                        <select
                            id="invite-tier"
                            value={data.tier}
                            onChange={(e) => setData('tier', e.target.value)}
                            className="flex h-10 w-full rounded-control border border-input bg-card px-3 py-2 text-sm text-foreground shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                            <option value="">No tier selected</option>
                            {tiers.map((t) => (
                                <option key={t.value} value={t.value}>
                                    {t.label}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={handleClose}
                            disabled={processing}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={processing}
                        >
                            {processing ? 'Sending…' : 'Send invitation'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

export default function Clients({
    clients,
    filters,
    scopeCounts,
    statuses,
    tiers,
    metrics,
}: ClientsProps) {
    const [inviteOpen, setInviteOpen] = React.useState(false);
    const [searchTerm, setSearchTerm] = React.useState(filters.search || '');
    const isInitialRender = React.useRef(true);

    const taxYear = new Date().getFullYear();

    // Debounced search update
    React.useEffect(() => {
        if (isInitialRender.current) {
            isInitialRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            if (searchTerm !== (filters.search || '')) {
                router.get(
                    adminClients.url({
                        query: {
                            ...filters,
                            search: searchTerm || undefined,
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
    }, [searchTerm, filters]);

    const handleFilterChange = (
        key: 'status' | 'tier',
        value: string | null,
    ) => {
        router.get(
            adminClients.url({
                query: {
                    ...filters,
                    [key]: value || undefined,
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
            adminClients.url({
                query: {
                    scope: filters.scope,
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

    const hasFilters = Boolean(searchTerm || filters.status || filters.tier);

    const hasAnyMetrics =
        metrics.inPreparation.count > 0 ||
        metrics.waitingSignature.count > 0 ||
        metrics.unpaid.count > 0 ||
        metrics.eFiled.count > 0;

    const exportUrl = adminClientsExport.url({
        query: {
            search: filters.search || undefined,
            status: filters.status || undefined,
            tier: filters.tier || undefined,
            scope: filters.scope || undefined,
        },
    });

    return (
        <AppShellLayout
            area="admin"
            activeKey="clients"
            headTitle="Clients — Workspace | Okojie Staff"
            eyebrow="Workspace"
            title="Clients"
            sub={`${taxYear} filing season · ${clients.total} client${clients.total === 1 ? '' : 's'}`}
            actions={
                <>
                    <Button variant="secondary" size="compact" asChild>
                        <a href={exportUrl} download>
                            <Download className="size-4" />
                            Export
                        </a>
                    </Button>
                    <Button
                        variant="primary"
                        size="compact"
                        onClick={() => setInviteOpen(true)}
                    >
                        <UserPlus className="size-4" />
                        Invite a client
                    </Button>
                </>
            }
        >
            <Head title="Admin — Clients" />

            {/* Metrics Shell: Season at a glance */}
            <section aria-label="Season at a glance" className="mb-4">
                <Shell>
                    <MetricStrip columns={4}>
                        <Metric
                            label="In preparation"
                            tone="indigo"
                            icon={<FileText />}
                            value={
                                hasAnyMetrics ? metrics.inPreparation.count : 0
                            }
                            context={
                                hasAnyMetrics
                                    ? `+${metrics.inPreparation.deltaWeek} this week`
                                    : '— No data yet'
                            }
                        />
                        <Metric
                            label="Waiting on signature"
                            tone="amber"
                            icon={<PenLine />}
                            value={
                                hasAnyMetrics
                                    ? metrics.waitingSignature.count
                                    : 0
                            }
                            context={
                                hasAnyMetrics
                                    ? `Oldest: ${metrics.waitingSignature.oldestDays} day${metrics.waitingSignature.oldestDays === 1 ? '' : 's'}`
                                    : '— No data yet'
                            }
                        />
                        <Metric
                            label="Unpaid invoices"
                            tone="rose"
                            icon={<CreditCard />}
                            value={
                                hasAnyMetrics
                                    ? metrics.unpaid.amountFormatted
                                    : '$0'
                            }
                            context={
                                hasAnyMetrics
                                    ? `${metrics.unpaid.count} open`
                                    : '— No data yet'
                            }
                        />
                        <Metric
                            label="E-filed"
                            tone="green"
                            icon={<Check />}
                            value={hasAnyMetrics ? metrics.eFiled.count : 0}
                            context={
                                hasAnyMetrics
                                    ? `+${metrics.eFiled.deltaWeek} this week`
                                    : '— No data yet'
                            }
                        />
                    </MetricStrip>
                </Shell>
            </section>

            {/* Main Shell: All clients */}
            <section aria-labelledby="tbl-title">
                <Shell>
                    <ShellHead
                        headingId="tbl-title"
                        icon={<Users className="size-[18px]" />}
                        title="All clients"
                        right={
                            <SegLinks
                                aria-label="Which clients"
                                items={[
                                    {
                                        href: adminClients.url({
                                            query: {
                                                ...filters,
                                                scope: 'mine',
                                            },
                                        }),
                                        label: 'Assigned to me',
                                        count: scopeCounts.mine,
                                        active: filters.scope === 'mine',
                                    },
                                    {
                                        href: adminClients.url({
                                            query: {
                                                ...filters,
                                                scope: 'all',
                                            },
                                        }),
                                        label: 'All clients',
                                        count: scopeCounts.all,
                                        active: filters.scope === 'all',
                                    },
                                ]}
                            />
                        }
                    />

                    <Inner className="p-3">
                        <TableToolbar
                            left={
                                <>
                                    <SearchInput
                                        value={searchTerm}
                                        onChange={(e) =>
                                            setSearchTerm(e.target.value)
                                        }
                                        onClear={() => setSearchTerm('')}
                                        placeholder="Search name, email or phone"
                                    />
                                    <FilterButton
                                        label="Status"
                                        options={statuses}
                                        value={filters.status}
                                        onSelect={(val) =>
                                            handleFilterChange('status', val)
                                        }
                                        allLabel="All statuses"
                                    />
                                    <FilterButton
                                        label="Tier"
                                        options={tiers}
                                        value={filters.tier}
                                        onSelect={(val) =>
                                            handleFilterChange('tier', val)
                                        }
                                        allLabel="All tiers"
                                    />
                                    {hasFilters && (
                                        <Button
                                            variant="ghost"
                                            size="compact"
                                            onClick={handleClearFilters}
                                            className="text-xs text-muted-foreground hov:text-foreground"
                                        >
                                            <X className="mr-1 size-3.5" />
                                            Clear filters
                                        </Button>
                                    )}
                                </>
                            }
                        />

                        {clients.data.length > 0 ? (
                            <div>
                                <div className="overflow-x-auto">
                                    <DataTable>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Taxpayer</TableHead>
                                                <TableHead>Tier</TableHead>
                                                <TableHead>
                                                    Return status
                                                </TableHead>
                                                <TableHead>Preparer</TableHead>
                                                <TableHead className="text-right">
                                                    Invoice
                                                </TableHead>
                                                <TableHead className="w-10">
                                                    <span className="sr-only">
                                                        Actions
                                                    </span>
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {clients.data.map((client) => {
                                                const retConfig =
                                                    returnStatusConfig(
                                                        client.returnStatus,
                                                    );
                                                const invConfig =
                                                    invoiceStatusConfig(
                                                        client.invoiceStatus,
                                                    );

                                                return (
                                                    <TableRow
                                                        key={client.id}
                                                        onClick={() =>
                                                            router.visit(
                                                                clientShow.url({
                                                                    client: client.id,
                                                                }),
                                                            )
                                                        }
                                                        className="group cursor-pointer transition-colors hov:bg-sunken/60"
                                                    >
                                                        {/* Taxpayer */}
                                                        <TableCell className="py-3">
                                                            <div className="flex items-center gap-3">
                                                                <Avatar
                                                                    name={
                                                                        client.name
                                                                    }
                                                                    size="sm"
                                                                />
                                                                <div className="min-w-0">
                                                                    <Link
                                                                        href={clientShow.url(
                                                                            {
                                                                                client: client.id,
                                                                            },
                                                                        )}
                                                                        className="block truncate font-medium text-foreground transition-colors group-hover:text-primary"
                                                                        onClick={(
                                                                            e,
                                                                        ) =>
                                                                            e.stopPropagation()
                                                                        }
                                                                    >
                                                                        {
                                                                            client.name
                                                                        }
                                                                    </Link>
                                                                    <span className="block truncate text-[12px] text-fg-3">
                                                                        {
                                                                            client.email
                                                                        }
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </TableCell>

                                                        {/* Tier */}
                                                        <TableCell className="py-3">
                                                            <Chip tone="neutral">
                                                                {
                                                                    client.tierLabel
                                                                }
                                                            </Chip>
                                                        </TableCell>

                                                        {/* Return Status */}
                                                        <TableCell className="py-3">
                                                            <StatusLabel
                                                                tone={
                                                                    retConfig.tone
                                                                }
                                                                icon={
                                                                    retConfig.icon
                                                                }
                                                            >
                                                                {
                                                                    client.returnStatusLabel
                                                                }
                                                            </StatusLabel>
                                                        </TableCell>

                                                        {/* Preparer */}
                                                        <TableCell className="py-3">
                                                            {client.preparerName &&
                                                            client.preparerName !==
                                                                'Unassigned' ? (
                                                                <div className="flex items-center gap-2">
                                                                    <Avatar
                                                                        name={
                                                                            client.preparerName
                                                                        }
                                                                        size="sm"
                                                                        className="size-6 text-[10px]"
                                                                    />
                                                                    <span className="truncate text-[13px] text-foreground">
                                                                        {
                                                                            client.preparerName
                                                                        }
                                                                    </span>
                                                                </div>
                                                            ) : (
                                                                <span className="text-[13px] text-fg-3 italic">
                                                                    Unassigned
                                                                </span>
                                                            )}
                                                        </TableCell>

                                                        {/* Invoice */}
                                                        <TableCell className="py-3 text-right">
                                                            <div className="inline-flex flex-col items-end">
                                                                <b className="font-medium text-foreground tabular-nums">
                                                                    {client.invoiceAmount ||
                                                                        '—'}
                                                                </b>
                                                                <StatusLabel
                                                                    tone={
                                                                        invConfig.tone
                                                                    }
                                                                    className="text-[11px]"
                                                                >
                                                                    {
                                                                        invConfig.label
                                                                    }
                                                                </StatusLabel>
                                                            </div>
                                                        </TableCell>

                                                        {/* Actions */}
                                                        <TableCell className="py-3 text-right">
                                                            <IconButton
                                                                asChild
                                                                size="sm"
                                                                variant="ghost"
                                                                aria-label={`Open ${client.name}`}
                                                                onClick={(e) =>
                                                                    e.stopPropagation()
                                                                }
                                                            >
                                                                <Link
                                                                    href={clientShow.url(
                                                                        {
                                                                            client: client.id,
                                                                        },
                                                                    )}
                                                                >
                                                                    <ArrowRight className="size-4" />
                                                                </Link>
                                                            </IconButton>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </DataTable>
                                </div>

                                <Pager
                                    from={clients.from}
                                    to={clients.to}
                                    total={clients.total}
                                    prevUrl={clients.prev_page_url}
                                    nextUrl={clients.next_page_url}
                                    noun="clients"
                                />
                            </div>
                        ) : hasFilters ? (
                            <EmptyState
                                icon={<Search className="size-5" />}
                                title="No matching clients"
                                body="Try adjusting your search terms or clearing your status and tier filters."
                                actions={
                                    <Button
                                        variant="secondary"
                                        onClick={handleClearFilters}
                                    >
                                        Clear filters
                                    </Button>
                                }
                            />
                        ) : (
                            <EmptyState
                                icon={<Users className="size-5" />}
                                title="No clients yet"
                                body="Convert a lead or invite a client, and their return will show up here."
                                actions={
                                    <>
                                        <Button
                                            variant="secondary"
                                            onClick={() => setInviteOpen(true)}
                                        >
                                            Invite a client
                                        </Button>
                                        <Button variant="primary" asChild>
                                            <Link href={adminLeads.url()}>
                                                Review leads
                                            </Link>
                                        </Button>
                                    </>
                                }
                            />
                        )}
                    </Inner>
                </Shell>
            </section>

            {/* Invite Client Dialog */}
            <InviteClientDialog
                open={inviteOpen}
                onOpenChange={setInviteOpen}
                tiers={tiers}
            />
        </AppShellLayout>
    );
}

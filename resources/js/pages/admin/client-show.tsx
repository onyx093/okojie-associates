import { Head } from '@inertiajs/react';
import * as React from 'react';

import {
    AppointmentsCard,
    ClientHead,
    DocumentsCard,
    InvoiceCard,
    MessagesCard,
    ReferralsCard,
    ReturnSummaryCard,
    StageCard,
    StatusHistoryCard,
} from '@/components/admin/client';
import type {
    AppointmentItem,
    ClientDetail,
    DocumentItem,
    MessageItem,
    PreparerOption,
    RawReturnSummary,
    ReferralItem,
    StatusOption,
    SummaryOptionLists,
    TaxReturnDetail,
    TierOption,
} from '@/components/admin/client/types';
import { AppShellLayout } from '@/layouts/app-shell-layout';

export interface ClientShowProps {
    client: ClientDetail;
    taxReturn: TaxReturnDetail;
    documents: DocumentItem[];
    appointments: AppointmentItem[];
    messages: MessageItem[];
    referrals: ReferralItem[];
    preparers: PreparerOption[];
    allStatuses: StatusOption[];
    allTiers: TierOption[];
    returnSummary?: RawReturnSummary | null;
    summaryOptions?: SummaryOptionLists;
}

export default function ClientShow({
    client,
    taxReturn,
    documents,
    appointments,
    messages,
    referrals,
    preparers,
    allStatuses,
    allTiers,
    returnSummary,
    summaryOptions,
}: ClientShowProps) {
    const resolvedTaxReturn: TaxReturnDetail = React.useMemo(
        () => ({
            ...taxReturn,
            returnSummary: taxReturn.returnSummary ?? returnSummary ?? null,
        }),
        [taxReturn, returnSummary],
    );

    const clientDisplayName = client.name || client.email;

    return (
        <AppShellLayout area="admin" activeKey="clients">
            <Head title={`Admin - ${clientDisplayName}`} />

            {/* Back link + Client Head */}
            <ClientHead
                client={client}
                taxReturn={resolvedTaxReturn}
                preparers={preparers}
                allTiers={allTiers}
            />

            {/* Two-Column Workspace Layout */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                {/* Main Column */}
                <div className="space-y-6 lg:col-span-7">
                    {/* Stage Progress */}
                    <StageCard
                        taxReturn={resolvedTaxReturn}
                        allStatuses={allStatuses}
                        clientName={clientDisplayName}
                    />

                    {/* Return Summary Shell */}
                    <ReturnSummaryCard
                        taxReturn={resolvedTaxReturn}
                        documents={documents}
                        summaryOptions={summaryOptions}
                    />

                    {/* Uploaded Documents */}
                    <DocumentsCard documents={documents} />

                    {/* Messages to Client */}
                    <MessagesCard client={client} messages={messages} />
                </div>

                {/* Side Column */}
                <div className="space-y-6 lg:col-span-5">
                    {/* Invoice */}
                    <InvoiceCard
                        taxReturn={resolvedTaxReturn}
                        clientName={clientDisplayName}
                        tierValue={client.tier}
                    />

                    {/* Appointments */}
                    <AppointmentsCard appointments={appointments} />

                    {/* Status History */}
                    <StatusHistoryCard
                        statusEvents={resolvedTaxReturn.statusEvents}
                    />

                    {/* Referrals */}
                    <ReferralsCard client={client} referrals={referrals} />
                </div>
            </div>
        </AppShellLayout>
    );
}

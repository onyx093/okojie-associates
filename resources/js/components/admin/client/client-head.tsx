import { Link, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import * as React from 'react';

import { Avatar, Chip } from '@/components/primitives';
import {
    index as adminClients,
    preparer as clientPreparer,
} from '@/routes/admin/clients';
import type { ClientDetail, PreparerOption, TierOption } from './types';

export interface ClientHeadProps {
    client: ClientDetail;
    taxReturn: {
        id: string;
        preparerId: number | null;
        preparerName: string;
    };
    preparers: PreparerOption[];
    allTiers?: TierOption[];
}

export function ClientHead({ client, taxReturn, preparers }: ClientHeadProps) {
    const [isUpdatingPreparer, setIsUpdatingPreparer] = React.useState(false);

    const handlePreparerChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        const preparerId = val === 'unassigned' ? null : parseInt(val, 10);

        setIsUpdatingPreparer(true);
        router.patch(
            clientPreparer.url({ client: client.id }),
            { preparer_id: preparerId },
            {
                preserveScroll: true,
                onFinish: () => setIsUpdatingPreparer(false),
            },
        );
    };

    return (
        <div className="mb-6">
            <Link
                href={adminClients.url()}
                className="mb-2 inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
            >
                <ArrowLeft className="size-3.5" />
                All clients
            </Link>

            <header className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Avatar
                        name={client.name || client.email}
                        size="lg"
                        className="hidden size-14 text-lg font-semibold sm:inline-flex"
                    />
                    <div>
                        <h1 className="text-[clamp(22px,2.4vw,28px)] leading-[1.15] font-medium tracking-[-0.025em] text-foreground">
                            {client.name || 'Unnamed Client'}
                        </h1>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-[13.5px] text-muted-foreground">
                            <Chip tone="neutral">{client.tierLabel}</Chip>
                            <span>{client.email}</span>
                            {client.phone && (
                                <span className="font-mono">
                                    {client.phone}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex flex-col gap-1">
                        <label htmlFor="prep" className="sr-only">
                            Assigned preparer
                        </label>
                        <select
                            id="prep"
                            value={
                                taxReturn.preparerId
                                    ? String(taxReturn.preparerId)
                                    : 'unassigned'
                            }
                            onChange={handlePreparerChange}
                            disabled={isUpdatingPreparer}
                            className="rounded-input h-10 min-w-[200px] border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
                        >
                            <option value="unassigned">
                                Preparer: Unassigned
                            </option>
                            {preparers.map((p) => (
                                <option key={p.id} value={String(p.id)}>
                                    Preparer: {p.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </header>
        </div>
    );
}

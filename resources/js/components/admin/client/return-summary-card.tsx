import { router } from '@inertiajs/react';
import { Calculator, Check, Lock, Plus, Trash2 } from 'lucide-react';
import * as React from 'react';

import { Chip, Field, Inner, Shell, ShellHead } from '@/components/primitives';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { summary as returnSummaryRoute } from '@/routes/admin/returns';
import type {
    DocumentItem,
    SummaryOptionLists,
    TaxReturnDetail,
} from './types';

export interface ReturnSummaryCardProps {
    taxReturn: TaxReturnDetail;
    documents: DocumentItem[];
    summaryOptions?: SummaryOptionLists;
}

const DEFAULT_RESULTS = [
    { value: 'refund', label: 'Refund' },
    { value: 'owed', label: 'Amount owed' },
    { value: 'even', label: 'Zero balance / Even' },
];

const DEFAULT_STATES = [
    { value: 'PA', label: 'Pennsylvania (PA)' },
    { value: 'MD', label: 'Maryland (MD)' },
    { value: 'NJ', label: 'New Jersey (NJ)' },
    { value: 'DE', label: 'Delaware (DE)' },
];

const DEFAULT_FILING_STATUSES = [
    { value: 'single', label: 'Single' },
    { value: 'married_joint', label: 'Married filing jointly' },
    { value: 'married_separate', label: 'Married filing separately' },
    { value: 'head_of_household', label: 'Head of household' },
    {
        value: 'qualifying_surviving_spouse',
        label: 'Qualifying surviving spouse',
    },
];

export function ReturnSummaryCard({
    taxReturn,
    documents,
    summaryOptions,
}: ReturnSummaryCardProps) {
    const isLocked = taxReturn.statusOrder >= 3; // e_signed (3) or e_filed (4)

    const existingSummary = taxReturn.returnSummary;

    // Form state
    const [fedResult, setFedResult] = React.useState<
        'refund' | 'owed' | 'even'
    >(existingSummary?.federal?.result || 'refund');
    const [fedDollars, setFedDollars] = React.useState<string>(
        existingSummary?.federal?.amount_cents !== undefined
            ? (existingSummary.federal.amount_cents / 100).toFixed(2)
            : '0.00',
    );

    const [hasState, setHasState] = React.useState<boolean>(
        Boolean(existingSummary?.state),
    );
    const [stateCode, setStateCode] = React.useState<'PA' | 'MD' | 'NJ' | 'DE'>(
        existingSummary?.state?.code || 'PA',
    );
    const [stateResult, setStateResult] = React.useState<
        'refund' | 'owed' | 'even'
    >(existingSummary?.state?.result || 'refund');
    const [stateDollars, setStateDollars] = React.useState<string>(
        existingSummary?.state?.amount_cents !== undefined
            ? (existingSummary.state.amount_cents / 100).toFixed(2)
            : '0.00',
    );

    const [bankLast4, setBankLast4] = React.useState<string>(
        existingSummary?.bank_last4 || '',
    );
    const [filingStatus, setFilingStatus] = React.useState<string>(
        existingSummary?.filing_status || 'single',
    );
    const [filingMethod] = React.useState<string>(
        existingSummary?.filing_method || 'e-file',
    );

    const [forms, setForms] = React.useState<
        Array<{ name: string; pages: number; document_id: string | null }>
    >(
        existingSummary?.forms && existingSummary.forms.length > 0
            ? existingSummary.forms
            : [
                  { name: 'Form 1040', pages: 2, document_id: null },
                  { name: 'PA-40', pages: 2, document_id: null },
              ],
    );

    const [isSaving, setIsSaving] = React.useState(false);
    const [savedSuccess, setSavedSuccess] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

    const results = summaryOptions?.results || DEFAULT_RESULTS;
    const states = summaryOptions?.states || DEFAULT_STATES;
    const filingStatuses =
        summaryOptions?.filingStatuses || DEFAULT_FILING_STATUSES;

    const handleAddForm = () => {
        if (forms.length >= 12) return;
        setForms([...forms, { name: '', pages: 1, document_id: null }]);
    };

    const handleRemoveForm = (index: number) => {
        setForms(forms.filter((_, i) => i !== index));
    };

    const handleFormChange = (
        index: number,
        field: 'name' | 'pages' | 'document_id',
        value: string | number | null,
    ) => {
        setForms(
            forms.map((f, i) => {
                if (i !== index) return f;
                return { ...f, [field]: value };
            }),
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isLocked) return;

        const fedCents = Math.round(parseFloat(fedDollars || '0') * 100);
        const stateCents = hasState
            ? Math.round(parseFloat(stateDollars || '0') * 100)
            : 0;

        const payload = {
            federal: {
                result: fedResult,
                amount_cents: isNaN(fedCents) ? 0 : fedCents,
            },
            state: hasState
                ? {
                      code: stateCode,
                      result: stateResult,
                      amount_cents: isNaN(stateCents) ? 0 : stateCents,
                  }
                : null,
            bank_last4: bankLast4.trim() ? bankLast4.trim() : null,
            filing_status: filingStatus,
            filing_method: filingMethod,
            forms: forms
                .filter((f) => f.name.trim().length > 0)
                .map((f) => ({
                    name: f.name.trim(),
                    pages: Math.max(1, Number(f.pages) || 1),
                    document_id: f.document_id || null,
                })),
        };

        setIsSaving(true);
        setErrorMessage(null);

        router.patch(
            returnSummaryRoute.url({ taxReturn: taxReturn.id }),
            payload,
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSaving(false);
                    setSavedSuccess(true);
                    setTimeout(() => setSavedSuccess(false), 3000);
                },
                onError: (errors) => {
                    setIsSaving(false);
                    const firstError = Object.values(errors)[0];
                    setErrorMessage(
                        typeof firstError === 'string'
                            ? firstError
                            : 'Failed to update return summary.',
                    );
                },
            },
        );
    };

    return (
        <Shell aria-labelledby="summary-title">
            <ShellHead
                title={
                    <span
                        id="summary-title"
                        className="inline-flex items-center gap-2"
                    >
                        <Calculator className="size-4 text-primary" />
                        Prepared return summary
                    </span>
                }
                right={
                    isLocked ? (
                        <Chip tone="neutral" className="gap-1">
                            <Lock className="size-3" />
                            Locked
                        </Chip>
                    ) : existingSummary ? (
                        <Chip tone="success">Ready for client</Chip>
                    ) : (
                        <Chip tone="warning">Drafting</Chip>
                    )
                }
            />
            <Inner>
                {isLocked ? (
                    /* Read-Only Locked View */
                    <div className="space-y-4">
                        <div className="rounded-[10px] bg-secondary/30 p-3 text-xs text-muted-foreground">
                            Return summary is locked after Form 8879 has been
                            e-signed.
                        </div>

                        {existingSummary ? (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="rounded-[10px] border border-border bg-card p-3">
                                        <div className="text-xs text-muted-foreground">
                                            Federal return
                                        </div>
                                        <div className="mt-1 text-lg font-semibold text-foreground">
                                            $
                                            {(
                                                existingSummary.federal
                                                    .amount_cents / 100
                                            ).toFixed(2)}{' '}
                                            <span className="text-xs font-normal text-muted-foreground capitalize">
                                                (
                                                {existingSummary.federal.result}
                                                )
                                            </span>
                                        </div>
                                    </div>
                                    {existingSummary.state && (
                                        <div className="rounded-[10px] border border-border bg-card p-3">
                                            <div className="text-xs text-muted-foreground">
                                                State (
                                                {existingSummary.state.code})
                                            </div>
                                            <div className="mt-1 text-lg font-semibold text-foreground">
                                                $
                                                {(
                                                    existingSummary.state
                                                        .amount_cents / 100
                                                ).toFixed(2)}{' '}
                                                <span className="text-xs font-normal text-muted-foreground capitalize">
                                                    (
                                                    {
                                                        existingSummary.state
                                                            .result
                                                    }
                                                    )
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-xs">
                                    <div className="text-muted-foreground">
                                        Filing status
                                    </div>
                                    <div className="font-medium text-foreground capitalize">
                                        {existingSummary.filing_status.replace(
                                            /_/g,
                                            ' ',
                                        )}
                                    </div>

                                    <div className="text-muted-foreground">
                                        Filing method
                                    </div>
                                    <div className="font-medium text-foreground">
                                        {existingSummary.filing_method}
                                    </div>

                                    <div className="text-muted-foreground">
                                        Bank account
                                    </div>
                                    <div className="font-mono text-foreground">
                                        {existingSummary.bank_last4
                                            ? `•••• ${existingSummary.bank_last4}`
                                            : 'None'}
                                    </div>
                                </div>

                                {existingSummary.forms &&
                                    existingSummary.forms.length > 0 && (
                                        <div className="border-t border-border pt-3">
                                            <div className="mb-2 text-xs font-medium text-foreground">
                                                Prepared forms (
                                                {existingSummary.forms.length})
                                            </div>
                                            <ul className="space-y-1 text-xs">
                                                {existingSummary.forms.map(
                                                    (f, i) => (
                                                        <li
                                                            key={i}
                                                            className="flex items-center justify-between text-muted-foreground"
                                                        >
                                                            <span className="font-medium text-foreground">
                                                                {f.name}
                                                            </span>
                                                            <span>
                                                                {f.pages}{' '}
                                                                {f.pages === 1
                                                                    ? 'page'
                                                                    : 'pages'}
                                                            </span>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </div>
                                    )}
                            </div>
                        ) : (
                            <div className="py-4 text-center text-xs text-muted-foreground">
                                No summary details were saved before signing.
                            </div>
                        )}
                    </div>
                ) : (
                    /* Editable Form View */
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Federal section */}
                        <div className="space-y-2 rounded-[10px] border border-border p-3">
                            <div className="text-xs font-semibold text-foreground">
                                Federal return (IRS)
                            </div>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <Field label="Federal outcome">
                                    <select
                                        value={fedResult}
                                        onChange={(e) =>
                                            setFedResult(
                                                e.target.value as
                                                    | 'refund'
                                                    | 'owed'
                                                    | 'even',
                                            )
                                        }
                                        className="rounded-input h-9 w-full border border-input bg-background px-2.5 text-xs text-foreground"
                                    >
                                        {results.map((r) => (
                                            <option
                                                key={r.value}
                                                value={r.value}
                                            >
                                                {r.label}
                                            </option>
                                        ))}
                                    </select>
                                </Field>

                                <Field label="Amount ($ USD)">
                                    <div className="relative">
                                        <span className="absolute top-2 left-2.5 text-xs text-muted-foreground">
                                            $
                                        </span>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={fedDollars}
                                            onChange={(e) =>
                                                setFedDollars(e.target.value)
                                            }
                                            className="h-9 pl-6 text-xs"
                                        />
                                    </div>
                                </Field>
                            </div>
                        </div>

                        {/* State section */}
                        <div className="space-y-2 rounded-[10px] border border-border p-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-foreground">
                                    State return
                                </span>
                                <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <input
                                        type="checkbox"
                                        checked={hasState}
                                        onChange={(e) =>
                                            setHasState(e.target.checked)
                                        }
                                        className="rounded border-input text-primary focus:ring-primary"
                                    />
                                    Include state
                                </label>
                            </div>

                            {hasState && (
                                <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
                                    <Field label="State agency">
                                        <select
                                            value={stateCode}
                                            onChange={(e) =>
                                                setStateCode(
                                                    e.target.value as
                                                        | 'PA'
                                                        | 'MD'
                                                        | 'NJ'
                                                        | 'DE',
                                                )
                                            }
                                            className="rounded-input h-9 w-full border border-input bg-background px-2.5 text-xs text-foreground"
                                        >
                                            {states.map((s) => (
                                                <option
                                                    key={s.value}
                                                    value={s.value}
                                                >
                                                    {s.label}
                                                </option>
                                            ))}
                                        </select>
                                    </Field>

                                    <Field label="State outcome">
                                        <select
                                            value={stateResult}
                                            onChange={(e) =>
                                                setStateResult(
                                                    e.target.value as
                                                        | 'refund'
                                                        | 'owed'
                                                        | 'even',
                                                )
                                            }
                                            className="rounded-input h-9 w-full border border-input bg-background px-2.5 text-xs text-foreground"
                                        >
                                            {results.map((r) => (
                                                <option
                                                    key={r.value}
                                                    value={r.value}
                                                >
                                                    {r.label}
                                                </option>
                                            ))}
                                        </select>
                                    </Field>

                                    <Field label="Amount ($ USD)">
                                        <div className="relative">
                                            <span className="absolute top-2 left-2.5 text-xs text-muted-foreground">
                                                $
                                            </span>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={stateDollars}
                                                onChange={(e) =>
                                                    setStateDollars(
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-9 pl-6 text-xs"
                                            />
                                        </div>
                                    </Field>
                                </div>
                            )}
                        </div>

                        {/* Return details: filing status, bank */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <Field label="Filing status">
                                <select
                                    value={filingStatus}
                                    onChange={(e) =>
                                        setFilingStatus(e.target.value)
                                    }
                                    className="rounded-input h-9 w-full border border-input bg-background px-2.5 text-xs text-foreground"
                                >
                                    {filingStatuses.map((fs) => (
                                        <option key={fs.value} value={fs.value}>
                                            {fs.label}
                                        </option>
                                    ))}
                                </select>
                            </Field>

                            <Field label="Direct deposit bank last 4 digits (optional)">
                                <Input
                                    type="text"
                                    maxLength={4}
                                    placeholder="e.g. 1234"
                                    value={bankLast4}
                                    onChange={(e) =>
                                        setBankLast4(
                                            e.target.value
                                                .replace(/\D/g, '')
                                                .slice(0, 4),
                                        )
                                    }
                                    className="h-9 font-mono text-xs"
                                />
                            </Field>
                        </div>

                        {/* Forms list */}
                        <div className="space-y-2 border-t border-border pt-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-foreground">
                                    Prepared forms & schedules ({forms.length})
                                </span>
                                {forms.length < 12 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleAddForm}
                                        className="h-7 gap-1 px-2 text-xs text-primary"
                                    >
                                        <Plus className="size-3" />
                                        Add form
                                    </Button>
                                )}
                            </div>

                            <div className="space-y-2">
                                {forms.map((form, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center gap-2 rounded-[8px] border border-border bg-secondary/10 p-2 text-xs"
                                    >
                                        <div className="flex-1">
                                            <Input
                                                type="text"
                                                placeholder="Form name (e.g. Form 1040)"
                                                value={form.name}
                                                onChange={(e) =>
                                                    handleFormChange(
                                                        index,
                                                        'name',
                                                        e.target.value,
                                                    )
                                                }
                                                className="h-8 text-xs"
                                                required
                                            />
                                        </div>

                                        <div className="w-20">
                                            <Input
                                                type="number"
                                                min={1}
                                                max={500}
                                                placeholder="Pages"
                                                value={form.pages}
                                                onChange={(e) =>
                                                    handleFormChange(
                                                        index,
                                                        'pages',
                                                        parseInt(
                                                            e.target.value,
                                                            10,
                                                        ) || 1,
                                                    )
                                                }
                                                className="h-8 text-xs"
                                            />
                                        </div>

                                        {documents.length > 0 && (
                                            <div className="w-40">
                                                <select
                                                    value={
                                                        form.document_id || ''
                                                    }
                                                    onChange={(e) =>
                                                        handleFormChange(
                                                            index,
                                                            'document_id',
                                                            e.target.value ||
                                                                null,
                                                        )
                                                    }
                                                    className="rounded-input h-8 w-full truncate border border-input bg-background px-2 text-[11px] text-foreground"
                                                >
                                                    <option value="">
                                                        No linked file
                                                    </option>
                                                    {documents.map((d) => (
                                                        <option
                                                            key={d.id}
                                                            value={d.id}
                                                        >
                                                            {d.fileName}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                handleRemoveForm(index)
                                            }
                                            className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                                            aria-label="Remove form"
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {errorMessage && (
                            <p className="text-xs text-destructive">
                                {errorMessage}
                            </p>
                        )}

                        <div className="flex items-center justify-between pt-2">
                            <span className="text-xs text-muted-foreground">
                                {savedSuccess ? (
                                    <span className="inline-flex items-center gap-1 font-medium text-emerald-500">
                                        <Check className="size-3.5" />
                                        Summary saved!
                                    </span>
                                ) : (
                                    'Visible to client on their review & e-sign step.'
                                )}
                            </span>

                            <Button
                                type="submit"
                                size="sm"
                                disabled={isSaving}
                                className="h-9 text-xs"
                            >
                                {isSaving
                                    ? 'Saving...'
                                    : 'Save prepared summary'}
                            </Button>
                        </div>
                    </form>
                )}
            </Inner>
        </Shell>
    );
}

import { Ban, Check, Clock, Download, FileText, Upload } from 'lucide-react';

import {
    Chip,
    EmptyState,
    Inner,
    Shell,
    ShellHead,
} from '@/components/primitives';
import { Button } from '@/components/ui/button';
import type { DocumentItem } from './types';

export interface DocumentsCardProps {
    documents: DocumentItem[];
}

export function DocumentsCard({ documents }: DocumentsCardProps) {
    const getFileExt = (fileName: string) => {
        const parts = fileName.split('.');
        if (parts.length > 1) {
            return parts.pop()?.toUpperCase().slice(0, 4) || 'FILE';
        }
        return 'FILE';
    };

    return (
        <Shell aria-labelledby="docs-title">
            <ShellHead
                title={
                    <span
                        id="docs-title"
                        className="inline-flex items-center gap-2"
                    >
                        <Upload className="size-4 text-primary" />
                        Uploaded documents
                    </span>
                }
                right={
                    documents.length > 0 ? (
                        <span className="text-xs font-normal text-muted-foreground">
                            {documents.length}{' '}
                            {documents.length === 1 ? 'file' : 'files'}
                        </span>
                    ) : undefined
                }
            />
            {documents.length === 0 ? (
                <Inner className="py-6">
                    <EmptyState
                        icon={<FileText className="size-5" />}
                        title="No documents uploaded yet"
                        body="Files the client uploads in their portal appear here after scanning."
                    />
                </Inner>
            ) : (
                <div className="overflow-x-auto p-1.5">
                    <table className="w-full text-left text-xs">
                        <thead>
                            <tr className="border-b border-border text-muted-foreground">
                                <th className="p-2.5 font-medium">File</th>
                                <th className="p-2.5 font-medium">Type</th>
                                <th className="p-2.5 font-medium">Scan</th>
                                <th className="p-2.5 text-right font-medium">
                                    <span className="sr-only">Download</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60">
                            {documents.map((doc) => {
                                const isInfected =
                                    doc.scanStatus === 'infected';
                                const isClean = doc.scanStatus === 'clean';

                                return (
                                    <tr
                                        key={doc.id}
                                        className="transition-colors hover:bg-secondary/20"
                                    >
                                        <td className="p-2.5">
                                            <div className="flex items-center gap-2.5">
                                                <span className="inline-flex h-7 min-w-[34px] items-center justify-center rounded-[6px] bg-secondary/80 font-mono text-[10px] font-semibold text-muted-foreground">
                                                    {getFileExt(doc.fileName)}
                                                </span>
                                                <div className="max-w-[200px] min-w-0 sm:max-w-xs">
                                                    <div
                                                        className="truncate font-medium text-foreground"
                                                        title={doc.fileName}
                                                    >
                                                        {doc.fileName}
                                                    </div>
                                                    <div className="text-[11px] text-muted-foreground">
                                                        {doc.formattedSize} ·{' '}
                                                        {doc.createdAt}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-2.5 whitespace-nowrap">
                                            <Chip tone="neutral">
                                                {doc.docTypeLabel}
                                            </Chip>
                                        </td>
                                        <td className="p-2.5 whitespace-nowrap">
                                            {isClean ? (
                                                <span className="inline-flex items-center gap-1 font-medium text-emerald-500">
                                                    <Check className="size-3.5" />
                                                    Clean
                                                </span>
                                            ) : isInfected ? (
                                                <span className="inline-flex items-center gap-1 font-medium text-destructive">
                                                    <Ban className="size-3.5" />
                                                    Infected
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 font-medium text-amber-500">
                                                    <Clock className="size-3.5" />
                                                    {doc.scanStatusLabel ||
                                                        'Scanning'}
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-2.5 text-right whitespace-nowrap">
                                            {isInfected ? (
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    disabled
                                                    aria-label="Blocked"
                                                    className="size-8 cursor-not-allowed p-0 text-muted-foreground opacity-50"
                                                >
                                                    <Download className="size-3.5" />
                                                </Button>
                                            ) : (
                                                <a
                                                    href={doc.downloadUrl}
                                                    download
                                                    aria-label="Download"
                                                    className="inline-flex size-8 items-center justify-center rounded-btn text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                                                >
                                                    <Download className="size-3.5" />
                                                </a>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </Shell>
    );
}

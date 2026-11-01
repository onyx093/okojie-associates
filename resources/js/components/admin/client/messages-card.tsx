import { router } from '@inertiajs/react';
import {
    Download,
    FileIcon,
    MessageSquare,
    Paperclip,
    Send,
    X,
} from 'lucide-react';
import * as React from 'react';

import { EmptyState, Inner, Shell, ShellHead } from '@/components/primitives';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { store as clientMessageStore } from '@/routes/admin/clients/messages';
import type { ClientDetail, MessageItem } from './types';

export interface MessagesCardProps {
    client: ClientDetail;
    messages: MessageItem[];
}

export function MessagesCard({ client, messages }: MessagesCardProps) {
    const [body, setBody] = React.useState('');
    const [attachments, setAttachments] = React.useState<File[]>([]);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

    const fileInputRef = React.useRef<HTMLInputElement | null>(null);
    const threadBottomRef = React.useRef<HTMLDivElement | null>(null);

    React.useEffect(() => {
        if (messages.length > 0) {
            threadBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages.length]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        const newFiles = Array.from(e.target.files);
        const combined = [...attachments, ...newFiles].slice(0, 3);
        setAttachments(combined);
        e.target.value = '';
    };

    const handleRemoveAttachment = (index: number) => {
        setAttachments(attachments.filter((_, i) => i !== index));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = body.trim();
        if (!trimmed && attachments.length === 0) return;

        setIsSubmitting(true);
        setErrorMessage(null);

        const formData = new FormData();
        formData.append('body', trimmed);
        attachments.forEach((file) => {
            formData.append('attachments[]', file);
        });

        router.post(clientMessageStore.url({ client: client.id }), formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setBody('');
                setAttachments([]);
                setIsSubmitting(false);
            },
            onError: (errors) => {
                setIsSubmitting(false);
                const firstErr = Object.values(errors)[0];
                setErrorMessage(
                    typeof firstErr === 'string'
                        ? firstErr
                        : 'Failed to send message.',
                );
            },
        });
    };

    return (
        <Shell aria-labelledby="msg-title">
            <ShellHead
                title={
                    <span
                        id="msg-title"
                        className="inline-flex items-center gap-2"
                    >
                        <MessageSquare className="size-4 text-primary" />
                        Messages to client
                    </span>
                }
            />
            <Inner>
                {/* Messages Thread */}
                {messages.length === 0 ? (
                    <div className="py-4">
                        <EmptyState
                            icon={<MessageSquare className="size-5" />}
                            title="No messages yet"
                            body="Send the client an update. They’ll see it in their portal and get an email."
                        />
                    </div>
                ) : (
                    <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
                        {messages.map((m) => {
                            const isStaff = m.isFromStaff;

                            return (
                                <div
                                    key={m.id}
                                    className={cn(
                                        'flex flex-col',
                                        isStaff ? 'items-end' : 'items-start',
                                    )}
                                >
                                    <div
                                        className={cn(
                                            'max-w-[85%] rounded-[14px] px-3.5 py-2.5 text-[13.5px] leading-relaxed',
                                            isStaff
                                                ? 'rounded-br-[4px] bg-primary text-primary-foreground'
                                                : 'rounded-bl-[4px] bg-secondary/50 text-foreground',
                                        )}
                                    >
                                        <div className="whitespace-pre-wrap">
                                            {m.body}
                                        </div>

                                        {/* Attachments */}
                                        {m.attachments &&
                                            m.attachments.length > 0 && (
                                                <div className="mt-2 space-y-1 border-t border-white/20 pt-1.5">
                                                    {m.attachments.map(
                                                        (att) => (
                                                            <a
                                                                key={att.id}
                                                                href={
                                                                    att.download_url
                                                                }
                                                                className={cn(
                                                                    'flex items-center gap-1.5 rounded-[6px] px-2 py-1 text-xs transition-opacity hover:opacity-80',
                                                                    isStaff
                                                                        ? 'bg-black/15 text-white'
                                                                        : 'bg-background text-foreground',
                                                                )}
                                                            >
                                                                <Paperclip className="size-3" />
                                                                <span className="max-w-[180px] truncate">
                                                                    {
                                                                        att.filename
                                                                    }
                                                                </span>
                                                                <span className="text-[10px] opacity-70">
                                                                    (
                                                                    {
                                                                        att.size_formatted
                                                                    }
                                                                    )
                                                                </span>
                                                                <Download className="ml-auto size-3 opacity-80" />
                                                            </a>
                                                        ),
                                                    )}
                                                </div>
                                            )}

                                        <small
                                            className={cn(
                                                'mt-1 block text-[11.5px]',
                                                isStaff
                                                    ? 'text-primary-foreground/75'
                                                    : 'text-muted-foreground',
                                            )}
                                        >
                                            {m.fromName} · {m.formattedDate}
                                            {m.readAt === null && isStaff && (
                                                <span className="ml-1 opacity-80">
                                                    · Unread
                                                </span>
                                            )}
                                        </small>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={threadBottomRef} />
                    </div>
                )}

                {/* Composer Form */}
                <form
                    onSubmit={handleSubmit}
                    className="mt-3.5 space-y-2 border-t border-border pt-3"
                >
                    <label htmlFor="compose" className="sr-only">
                        Message
                    </label>
                    <Textarea
                        id="compose"
                        rows={2}
                        placeholder={`Write an update for ${client.name ? client.name.split(' ')[0] : 'client'}…`}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        className="min-h-[50px] resize-none text-xs"
                    />

                    {/* Selected attachment previews */}
                    {attachments.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {attachments.map((file, idx) => (
                                <span
                                    key={idx}
                                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-secondary/30 px-2 py-1 text-[11px] text-foreground"
                                >
                                    <FileIcon className="size-3 text-muted-foreground" />
                                    <span className="max-w-[140px] truncate">
                                        {file.name}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleRemoveAttachment(idx)
                                        }
                                        className="text-muted-foreground hover:text-destructive"
                                        aria-label="Remove attachment"
                                    >
                                        <X className="size-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}

                    {errorMessage && (
                        <p className="text-xs text-destructive">
                            {errorMessage}
                        </p>
                    )}

                    <div className="flex items-center justify-between gap-2">
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            onChange={handleFileChange}
                            className="hidden"
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={isSubmitting || attachments.length >= 3}
                            onClick={() => fileInputRef.current?.click()}
                            className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                        >
                            <Paperclip className="size-3.5" />
                            Attach ({attachments.length}/3)
                        </Button>

                        <Button
                            type="submit"
                            size="sm"
                            disabled={
                                isSubmitting ||
                                (!body.trim() && attachments.length === 0)
                            }
                            className="h-8 gap-1.5 text-xs"
                        >
                            <Send className="size-3.5" />
                            {isSubmitting ? 'Posting...' : 'Post'}
                        </Button>
                    </div>
                </form>
            </Inner>
        </Shell>
    );
}

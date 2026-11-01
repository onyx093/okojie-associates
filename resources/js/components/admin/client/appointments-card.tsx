import { router } from '@inertiajs/react';
import { Calendar, ExternalLink, Video } from 'lucide-react';
import * as React from 'react';

import {
    Chip,
    ConfirmDialog,
    EmptyState,
    Field,
    Inner,
    Shell,
    ShellHead,
} from '@/components/primitives';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { status as appointmentStatus } from '@/routes/admin/appointments';
import type { AppointmentItem } from './types';

export interface AppointmentsCardProps {
    appointments: AppointmentItem[];
}

export function AppointmentsCard({ appointments }: AppointmentsCardProps) {
    const [confirmingAppt, setConfirmingAppt] =
        React.useState<AppointmentItem | null>(null);
    const [cancellingAppt, setCancellingAppt] =
        React.useState<AppointmentItem | null>(null);

    const [scheduledAt, setScheduledAt] = React.useState('');
    const [joinUrl, setJoinUrl] = React.useState('');
    const [isUpdating, setIsUpdating] = React.useState(false);
    const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

    const openConfirmDialog = (appt: AppointmentItem) => {
        setConfirmingAppt(appt);
        // Default scheduled_at to tomorrow 2:00 PM if none exists
        const defaultDate = new Date();
        defaultDate.setDate(defaultDate.getDate() + 1);
        defaultDate.setHours(14, 0, 0, 0);
        // Format YYYY-MM-DDTHH:mm
        const formattedLocal = defaultDate.toISOString().slice(0, 16);

        setScheduledAt(
            appt.scheduled_at ? appt.scheduled_at.slice(0, 16) : formattedLocal,
        );
        setJoinUrl(appt.join_url || '');
        setErrorMsg(null);
    };

    const handleConfirmAppointment = () => {
        if (!confirmingAppt) return;
        setIsUpdating(true);
        setErrorMsg(null);

        router.patch(
            appointmentStatus.url({ appointment: confirmingAppt.id }),
            {
                status: 'confirmed',
                scheduled_at: scheduledAt || null,
                join_url: joinUrl.trim() || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setConfirmingAppt(null);
                    setIsUpdating(false);
                },
                onError: (errors) => {
                    setIsUpdating(false);
                    const first = Object.values(errors)[0];
                    setErrorMsg(
                        typeof first === 'string'
                            ? first
                            : 'Failed to confirm appointment.',
                    );
                },
            },
        );
    };

    const handleCancelAppointment = () => {
        if (!cancellingAppt) return;
        setIsUpdating(true);

        router.patch(
            appointmentStatus.url({ appointment: cancellingAppt.id }),
            { status: 'cancelled' },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCancellingAppt(null);
                    setIsUpdating(false);
                },
                onError: () => setIsUpdating(false),
            },
        );
    };

    return (
        <Shell aria-labelledby="appt-title">
            <ShellHead
                title={
                    <span
                        id="appt-title"
                        className="inline-flex items-center gap-2"
                    >
                        <Calendar className="size-4 text-primary" />
                        Appointments
                    </span>
                }
                right={
                    appointments.length > 0 ? (
                        <span className="text-xs font-normal text-muted-foreground">
                            {appointments.length}
                        </span>
                    ) : undefined
                }
            />
            <Inner>
                {appointments.length === 0 ? (
                    <EmptyState
                        icon={<Calendar className="size-5" />}
                        title="No appointments"
                        body="Requests from the client’s portal show up here to confirm."
                    />
                ) : (
                    <div className="divide-y divide-border/60">
                        {appointments.map((appt) => {
                            const isRequested = appt.status === 'requested';
                            const isConfirmed = appt.status === 'confirmed';

                            const metaString =
                                isConfirmed && appt.scheduled_at_formatted
                                    ? `${appt.format} · ${appt.scheduled_at_formatted}`
                                    : `${appt.format} · ${appt.preferredDate} · ${appt.timeWindow}`;

                            return (
                                <div
                                    key={appt.id}
                                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                                >
                                    <div className="min-w-0 flex-1">
                                        <b className="block truncate text-xs font-medium text-foreground">
                                            {appt.topic ||
                                                'General Consultation'}
                                        </b>
                                        <small className="block text-[11.5px] text-muted-foreground">
                                            {metaString}
                                        </small>
                                        {isConfirmed && appt.join_url && (
                                            <a
                                                href={appt.join_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-1 inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                                            >
                                                <Video className="size-3" />
                                                Join call
                                                <ExternalLink className="size-2.5" />
                                            </a>
                                        )}
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1.5">
                                        {isRequested ? (
                                            <>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    onClick={() =>
                                                        openConfirmDialog(appt)
                                                    }
                                                    className="h-7 px-2.5 text-xs"
                                                >
                                                    Confirm
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        setCancellingAppt(appt)
                                                    }
                                                    className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
                                                >
                                                    Cancel
                                                </Button>
                                            </>
                                        ) : (
                                            <Chip
                                                tone={
                                                    isConfirmed
                                                        ? 'success'
                                                        : appt.status ===
                                                            'cancelled'
                                                          ? 'danger'
                                                          : 'neutral'
                                                }
                                                dot
                                            >
                                                {appt.statusLabel}
                                            </Chip>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Inner>

            {/* Confirm Appointment Dialog */}
            <ConfirmDialog
                open={!!confirmingAppt}
                onOpenChange={(open) => !open && setConfirmingAppt(null)}
                title="Confirm appointment"
                description={`Set the scheduled time and video link for this ${confirmingAppt?.format.toLowerCase()} consultation.`}
                confirmLabel="Confirm appointment"
                cancelLabel="Cancel"
                disabled={isUpdating}
                onConfirm={handleConfirmAppointment}
            >
                <div className="space-y-3 pt-2 text-xs">
                    <Field label="Scheduled Date & Time">
                        <Input
                            type="datetime-local"
                            value={scheduledAt}
                            onChange={(e) => setScheduledAt(e.target.value)}
                            className="h-9 text-xs"
                            required
                        />
                    </Field>

                    <Field label="Join URL (optional for video calls)">
                        <Input
                            type="url"
                            placeholder="https://meet.google.com/abc-defg-hij"
                            value={joinUrl}
                            onChange={(e) => setJoinUrl(e.target.value)}
                            className="h-9 text-xs"
                        />
                    </Field>

                    {errorMsg && (
                        <p className="text-xs text-destructive">{errorMsg}</p>
                    )}
                </div>
            </ConfirmDialog>

            {/* Cancel Appointment Dialog */}
            <ConfirmDialog
                open={!!cancellingAppt}
                onOpenChange={(open) => !open && setCancellingAppt(null)}
                title="Cancel appointment?"
                description="Are you sure you want to cancel this appointment request? The client will be informed."
                confirmLabel="Cancel appointment"
                cancelLabel="Keep appointment"
                variant="danger"
                disabled={isUpdating}
                onConfirm={handleCancelAppointment}
            />
        </Shell>
    );
}

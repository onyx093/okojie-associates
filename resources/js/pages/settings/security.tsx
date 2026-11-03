import { Head, router } from '@inertiajs/react';
import { usePasskeyRegister } from '@laravel/passkeys/react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import {
    Check,
    Copy,
    KeyRound,
    Monitor,
    Plus,
    RefreshCw,
    Shield,
    Smartphone,
    Tablet,
    Trash2,
} from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';

import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import PasswordInput from '@/components/password-input';
import { Chip } from '@/components/primitives/chip';
import { Field } from '@/components/primitives/field';
import { Inner, Shell, ShellHead } from '@/components/primitives/shell';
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
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Spinner } from '@/components/ui/spinner';
import { useClipboard } from '@/hooks/use-clipboard';
import { OTP_MAX_LENGTH, useTwoFactorAuth } from '@/hooks/use-two-factor-auth';
import { SettingsShellLayout } from '@/layouts/settings-shell-layout';
import {
    confirm as confirmTwoFactor,
    disable as disableTwoFactor,
    enable as enableTwoFactor,
    regenerateRecoveryCodes,
} from '@/routes/two-factor';
import type { Passkey } from '@/types/auth';

export type SessionItem = {
    id: string;
    ip: string | null;
    device: string;
    lastActiveAt: string;
    lastActiveHuman: string;
    isCurrent: boolean;
};

export interface SecurityProps {
    canManageTwoFactor?: boolean;
    canManagePasskeys?: boolean;
    passkeys?: Passkey[];
    passwordRules?: string;
    passwordChangedAt?: string | null;
    sessions?: SessionItem[];
    twoFactorEnabled?: boolean;
    requiresConfirmation?: boolean;
}

function formatPasswordChangedAt(dateString?: string | null): string | null {
    if (!dateString) return null;
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return null;
    const now = new Date();
    const diffSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diffSeconds < 60) return 'Changed just now';
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `Changed ${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `Changed ${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Changed yesterday';
    if (diffDays < 30) return `Changed ${diffDays} days ago`;
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12)
        return `Changed ${diffMonths} ${diffMonths === 1 ? 'month' : 'months'} ago`;
    const diffYears = Math.floor(diffMonths / 12);
    return `Changed ${diffYears} ${diffYears === 1 ? 'year' : 'years'} ago`;
}

function getDeviceIcon(device: string) {
    const lower = device.toLowerCase();
    if (
        lower.includes('iphone') ||
        lower.includes('android') ||
        lower.includes('mobile')
    ) {
        return Smartphone;
    }
    if (lower.includes('ipad') || lower.includes('tablet')) {
        return Tablet;
    }
    return Monitor;
}

export default function Security({
    canManageTwoFactor = true,
    canManagePasskeys = true,
    passkeys = [],
    passwordRules,
    passwordChangedAt,
    sessions = [],
    twoFactorEnabled = false,
    requiresConfirmation: _requiresConfirmation = false,
}: SecurityProps) {
    // -------------------------------------------------------------
    // Password Update State
    // -------------------------------------------------------------
    const [currentPassword, setCurrentPassword] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [passwordConfirmation, setPasswordConfirmation] = React.useState('');
    const [isUpdatingPassword, setIsUpdatingPassword] = React.useState(false);
    const [passwordErrors, setPasswordErrors] = React.useState<
        Record<string, string>
    >({});

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsUpdatingPassword(true);
        setPasswordErrors({});

        router.put(
            SecurityController.update.url(),
            {
                current_password: currentPassword,
                password,
                password_confirmation: passwordConfirmation,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCurrentPassword('');
                    setPassword('');
                    setPasswordConfirmation('');
                    setIsUpdatingPassword(false);
                    toast.success('Password updated');
                },
                onError: (errors) => {
                    setIsUpdatingPassword(false);
                    setPasswordErrors(errors);
                },
            },
        );
    };

    // -------------------------------------------------------------
    // Two-Factor Setup & Recovery State
    // -------------------------------------------------------------
    const {
        qrCodeSvg,
        manualSetupKey,
        recoveryCodesList,
        fetchSetupData,
        fetchRecoveryCodes,
        clearTwoFactorAuthData,
    } = useTwoFactorAuth();

    const [setupModalOpen, setSetupModalOpen] = React.useState(false);
    const [isStartingSetup, setIsStartingSetup] = React.useState(false);
    const [otpCode, setOtpCode] = React.useState('');
    const [otpError, setOtpError] = React.useState<string | null>(null);
    const [isSubmittingOtp, setIsSubmittingOtp] = React.useState(false);

    const [recoveryCodesOpen, setRecoveryCodesOpen] = React.useState(false);
    const [copiedAllCodes, setCopiedAllCodes] = React.useState(false);
    const [isRegeneratingCodes, setIsRegeneratingCodes] = React.useState(false);
    const [, copy] = useClipboard();

    const [disableModalOpen, setDisableModalOpen] = React.useState(false);
    const [isDisabling2FA, setIsDisabling2FA] = React.useState(false);

    const handleStartTwoFactorSetup = () => {
        setIsStartingSetup(true);
        router.post(
            enableTwoFactor.url(),
            {},
            {
                preserveScroll: true,
                onSuccess: async () => {
                    await fetchSetupData();
                    setIsStartingSetup(false);
                    setSetupModalOpen(true);
                },
                onError: () => {
                    setIsStartingSetup(false);
                    toast.error('Failed to initiate two-factor authentication');
                },
            },
        );
    };

    const handleConfirmOtp = (e: React.FormEvent) => {
        e.preventDefault();
        if (otpCode.length < OTP_MAX_LENGTH) return;

        setIsSubmittingOtp(true);
        setOtpError(null);

        router.post(
            confirmTwoFactor.url(),
            { code: otpCode },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSubmittingOtp(false);
                    setSetupModalOpen(false);
                    setOtpCode('');
                    toast.success('Two-factor authentication enabled');
                    router.reload();
                },
                onError: (errors) => {
                    setIsSubmittingOtp(false);
                    setOtpError(
                        errors.code || 'Invalid authentication code provided.',
                    );
                },
            },
        );
    };

    const handleOpenRecoveryCodes = async () => {
        setRecoveryCodesOpen(true);
        if (recoveryCodesList.length === 0) {
            await fetchRecoveryCodes();
        }
    };

    const handleCopyAllCodes = async () => {
        if (recoveryCodesList.length === 0) return;
        const success = await copy(recoveryCodesList.join('\n'));
        if (success) {
            setCopiedAllCodes(true);
            toast.success('Recovery codes copied');
            setTimeout(() => setCopiedAllCodes(false), 2000);
        }
    };

    const handleRegenerateCodes = () => {
        setIsRegeneratingCodes(true);
        router.post(
            regenerateRecoveryCodes.url(),
            {},
            {
                preserveScroll: true,
                onSuccess: async () => {
                    await fetchRecoveryCodes();
                    setIsRegeneratingCodes(false);
                    toast.success('New recovery codes generated');
                },
                onError: () => {
                    setIsRegeneratingCodes(false);
                    toast.error('Failed to regenerate recovery codes');
                },
            },
        );
    };

    const handleDisable2FA = () => {
        setIsDisabling2FA(true);
        router.delete(disableTwoFactor.url(), {
            preserveScroll: true,
            onSuccess: () => {
                setIsDisabling2FA(false);
                setDisableModalOpen(false);
                clearTwoFactorAuthData();
                toast.success('Two-factor authentication disabled');
                router.reload();
            },
            onError: () => {
                setIsDisabling2FA(false);
                toast.error('Failed to disable two-factor authentication');
            },
        });
    };

    // -------------------------------------------------------------
    // Passkeys State
    // -------------------------------------------------------------
    const [addPasskeyOpen, setAddPasskeyOpen] = React.useState(false);
    const [passkeyName, setPasskeyName] = React.useState('');
    const [deletePasskeyId, setDeletePasskeyId] = React.useState<number | null>(
        null,
    );
    const [isDeletingPasskey, setIsDeletingPasskey] = React.useState(false);

    const {
        register,
        isLoading: isRegisteringPasskey,
        error: passkeyRegisterError,
        isSupported: isPasskeySupported,
    } = usePasskeyRegister({
        onSuccess: () => {
            setPasskeyName('');
            setAddPasskeyOpen(false);
            toast.success('Passkey registered');
            router.reload();
        },
    });

    const handleAddPasskeySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!passkeyName.trim()) return;
        await register(passkeyName.trim());
    };

    const handleDeletePasskey = () => {
        if (!deletePasskeyId) return;
        setIsDeletingPasskey(true);
        router.delete(`/user/passkeys/${deletePasskeyId}`, {
            preserveScroll: true,
            onSuccess: () => {
                setIsDeletingPasskey(false);
                setDeletePasskeyId(null);
                toast.success('Passkey removed');
                router.reload();
            },
            onError: () => {
                setIsDeletingPasskey(false);
                toast.error('Failed to remove passkey');
            },
        });
    };

    // -------------------------------------------------------------
    // Signed-in Sessions State
    // -------------------------------------------------------------
    const [signOutOthersOpen, setSignOutOthersOpen] = React.useState(false);
    const [signOutPassword, setSignOutPassword] = React.useState('');
    const [isSigningOutOthers, setIsSigningOutOthers] = React.useState(false);
    const [signOutError, setSignOutError] = React.useState<string | null>(null);

    const otherSessionsCount = sessions.filter((s) => !s.isCurrent).length;

    const handleSignOutOthers = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSigningOutOthers(true);
        setSignOutError(null);

        router.delete(SecurityController.destroyOtherSessions.url(), {
            data: { current_password: signOutPassword },
            preserveScroll: true,
            onSuccess: () => {
                setIsSigningOutOthers(false);
                setSignOutOthersOpen(false);
                setSignOutPassword('');
                toast.success('Signed out of other devices');
            },
            onError: (errors) => {
                setIsSigningOutOthers(false);
                setSignOutError(
                    errors.current_password || 'Incorrect password',
                );
            },
        });
    };

    const passwordChangedHint = formatPasswordChangedAt(passwordChangedAt);

    return (
        <SettingsShellLayout activeTab="security">
            <Head title="Settings — Security" />

            <div className="flex flex-col gap-6">
                {/* ------------------------------------------------------------- */}
                {/* Update Password Shell */}
                {/* ------------------------------------------------------------- */}
                <Shell aria-labelledby="pw-t">
                    <ShellHead>
                        <div className="flex items-center gap-2">
                            <KeyRound
                                className="size-4 text-primary"
                                aria-hidden="true"
                            />
                            <h2
                                id="pw-t"
                                className="text-base font-semibold text-foreground"
                            >
                                Update password
                            </h2>
                        </div>
                        {passwordChangedHint && (
                            <span className="text-[13px] text-muted-foreground">
                                {passwordChangedHint}
                            </span>
                        )}
                    </ShellHead>
                    <Inner>
                        <form
                            onSubmit={handlePasswordSubmit}
                            className="flex flex-col gap-4"
                        >
                            <p className="text-[13.5px] text-muted-foreground">
                                Use a long, random password: at least 12
                                characters.
                            </p>

                            <Field
                                label="Current password"
                                error={passwordErrors.current_password}
                                htmlFor="current_password"
                            >
                                <PasswordInput
                                    id="current_password"
                                    name="current_password"
                                    value={currentPassword}
                                    onChange={(e) =>
                                        setCurrentPassword(e.target.value)
                                    }
                                    autoComplete="current-password"
                                    placeholder="••••••••••••"
                                    required
                                />
                            </Field>

                            <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                                <Field
                                    label="New password"
                                    error={passwordErrors.password}
                                    htmlFor="password"
                                >
                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        autoComplete="new-password"
                                        placeholder="••••••••••••"
                                        passwordrules={passwordRules}
                                        showStrengthMeter
                                        required
                                    />
                                </Field>

                                <Field
                                    label="Confirm new password"
                                    error={passwordErrors.password_confirmation}
                                    htmlFor="password_confirmation"
                                >
                                    <PasswordInput
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        value={passwordConfirmation}
                                        onChange={(e) =>
                                            setPasswordConfirmation(
                                                e.target.value,
                                            )
                                        }
                                        autoComplete="new-password"
                                        placeholder="••••••••••••"
                                        passwordrules={passwordRules}
                                        required
                                    />
                                </Field>
                            </div>

                            <div className="mt-2 flex items-center justify-between pt-1">
                                <span />
                                <Button
                                    type="submit"
                                    variant="primary"
                                    disabled={
                                        isUpdatingPassword ||
                                        !currentPassword ||
                                        !password ||
                                        !passwordConfirmation
                                    }
                                    data-test="update-password-button"
                                >
                                    {isUpdatingPassword
                                        ? 'Updating…'
                                        : 'Update password'}
                                </Button>
                            </div>
                        </form>
                    </Inner>
                </Shell>

                {/* ------------------------------------------------------------- */}
                {/* Two-Factor Authentication Shell */}
                {/* ------------------------------------------------------------- */}
                {canManageTwoFactor && (
                    <Shell aria-labelledby="mfa-t">
                        <ShellHead>
                            <div className="flex items-center gap-2">
                                <Shield
                                    className="size-4 text-primary"
                                    aria-hidden="true"
                                />
                                <h2
                                    id="mfa-t"
                                    className="text-base font-semibold text-foreground"
                                >
                                    Two-factor authentication
                                </h2>
                            </div>
                            <Chip
                                tone={twoFactorEnabled ? 'success' : 'neutral'}
                                dot
                            >
                                {twoFactorEnabled ? 'On' : 'Off'}
                            </Chip>
                        </ShellHead>
                        <Inner>
                            <div className="divide-y divide-border">
                                {/* Authenticator App Row */}
                                <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0 max-sm:flex-col max-sm:items-start">
                                    <div>
                                        <b className="block text-sm font-medium text-foreground">
                                            Authenticator app
                                        </b>
                                        <small className="block text-[13px] text-muted-foreground">
                                            {twoFactorEnabled
                                                ? 'Prompted for a 6-digit code from your authenticator app when signing in.'
                                                : 'Add an extra layer of security when signing in.'}
                                        </small>
                                    </div>
                                    <div className="flex items-center gap-2 max-sm:w-full max-sm:justify-end">
                                        {twoFactorEnabled ? (
                                            <>
                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    onClick={
                                                        handleOpenRecoveryCodes
                                                    }
                                                >
                                                    View recovery codes
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={() =>
                                                        setDisableModalOpen(
                                                            true,
                                                        )
                                                    }
                                                >
                                                    Disable
                                                </Button>
                                            </>
                                        ) : (
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                onClick={
                                                    handleStartTwoFactorSetup
                                                }
                                                disabled={isStartingSetup}
                                            >
                                                {isStartingSetup
                                                    ? 'Preparing…'
                                                    : 'Set up'}
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {/* Passkeys Row */}
                                {canManagePasskeys && (
                                    <div className="flex flex-col gap-3 py-3.5 last:pb-0">
                                        <div className="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-start">
                                            <div>
                                                <b className="block text-sm font-medium text-foreground">
                                                    Passkeys
                                                </b>
                                                <small className="block text-[13px] text-muted-foreground">
                                                    Sign in with Touch ID, Face
                                                    ID or a security key.
                                                </small>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                onClick={() => {
                                                    const ua =
                                                        navigator.userAgent;
                                                    const browser = [
                                                        {
                                                            pattern: /Edg|Edge/,
                                                            name: 'Edge',
                                                        },
                                                        {
                                                            pattern:
                                                                /OPR|Opera|OPiOS/,
                                                            name: 'Opera',
                                                        },
                                                        {
                                                            pattern:
                                                                /Firefox|FxiOS/,
                                                            name: 'Firefox',
                                                        },
                                                        {
                                                            pattern:
                                                                /Chrome|CriOS/,
                                                            name: 'Chrome',
                                                        },
                                                        {
                                                            pattern: /Safari/,
                                                            name: 'Safari',
                                                        },
                                                    ].find(({ pattern }) =>
                                                        pattern.test(ua),
                                                    )?.name;
                                                    const os = [
                                                        {
                                                            pattern: /iPhone/,
                                                            name: 'iPhone',
                                                        },
                                                        {
                                                            pattern:
                                                                /iPad|Macintosh(?=.*Mobile)/,
                                                            name: 'iPad',
                                                        },
                                                        {
                                                            pattern: /Android/,
                                                            name: 'Android',
                                                        },
                                                        {
                                                            pattern: /Mac/,
                                                            name: 'Mac',
                                                        },
                                                        {
                                                            pattern: /Windows/,
                                                            name: 'Windows',
                                                        },
                                                    ].find(({ pattern }) =>
                                                        pattern.test(ua),
                                                    )?.name;
                                                    const defaultName =
                                                        [browser, os]
                                                            .filter(Boolean)
                                                            .join(' on ') ||
                                                        'My Device';
                                                    setPasskeyName(defaultName);
                                                    setAddPasskeyOpen(true);
                                                }}
                                            >
                                                <Plus className="mr-1.5 size-4" />
                                                Add passkey
                                            </Button>
                                        </div>

                                        {/* Registered Passkeys List */}
                                        {passkeys.length > 0 && (
                                            <div className="mt-2 divide-y divide-border rounded-xl border border-border bg-card/50">
                                                {passkeys.map((passkey) => (
                                                    <div
                                                        key={passkey.id}
                                                        className="flex items-center justify-between p-3"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-sunken text-muted-foreground">
                                                                <KeyRound className="size-4" />
                                                            </div>
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-sm font-medium text-foreground">
                                                                        {
                                                                            passkey.name
                                                                        }
                                                                    </span>
                                                                    {passkey.authenticator && (
                                                                        <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground uppercase ring-1 ring-border ring-inset">
                                                                            {
                                                                                passkey.authenticator
                                                                            }
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <span className="text-[12.5px] text-muted-foreground">
                                                                    Added{' '}
                                                                    {
                                                                        passkey.created_at_diff
                                                                    }
                                                                    {passkey.last_used_at_diff &&
                                                                        ` · Last used ${passkey.last_used_at_diff}`}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                            onClick={() =>
                                                                setDeletePasskeyId(
                                                                    passkey.id,
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="size-4" />
                                                            <span className="sr-only">
                                                                Remove passkey
                                                            </span>
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </Inner>
                    </Shell>
                )}

                {/* ------------------------------------------------------------- */}
                {/* Signed-in Devices Shell */}
                {/* ------------------------------------------------------------- */}
                <Shell aria-labelledby="ss-t">
                    <ShellHead>
                        <div className="flex items-center gap-2">
                            <Monitor
                                className="size-4 text-primary"
                                aria-hidden="true"
                            />
                            <h2
                                id="ss-t"
                                className="text-base font-semibold text-foreground"
                            >
                                Signed-in devices
                            </h2>
                        </div>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-8 text-[13px]"
                            disabled={otherSessionsCount === 0}
                            onClick={() => setSignOutOthersOpen(true)}
                        >
                            Sign out others
                        </Button>
                    </ShellHead>
                    <Inner>
                        {sessions.length > 0 ? (
                            <div className="divide-y divide-border">
                                {sessions.map((session) => {
                                    const DeviceIcon = getDeviceIcon(
                                        session.device,
                                    );
                                    return (
                                        <div
                                            key={session.id}
                                            className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                                        >
                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
                                                <DeviceIcon className="size-4" />
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <b className="block truncate text-sm font-medium text-foreground">
                                                    {session.device}
                                                </b>
                                                <small className="block truncate text-[13px] text-muted-foreground">
                                                    {session.ip
                                                        ? `${session.ip} · `
                                                        : ''}
                                                    {session.isCurrent
                                                        ? 'This device'
                                                        : session.lastActiveHuman}
                                                </small>
                                            </div>
                                            {session.isCurrent && (
                                                <Chip tone="success" dot>
                                                    Active now
                                                </Chip>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="py-2 text-sm text-muted-foreground">
                                No active device sessions recorded.
                            </p>
                        )}
                    </Inner>
                </Shell>
            </div>

            {/* ------------------------------------------------------------- */}
            {/* Modal: 2FA Setup */}
            {/* ------------------------------------------------------------- */}
            <Dialog open={setupModalOpen} onOpenChange={setSetupModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            Set up two-factor authentication
                        </DialogTitle>
                        <DialogDescription>
                            Scan the QR code with your authenticator app (Google
                            Authenticator, Apple Passwords, 1Password) and enter
                            the 6-digit code.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex flex-col items-center gap-4 py-3">
                        {qrCodeSvg ? (
                            <div
                                className="aspect-square w-48 rounded-xl border border-border bg-white p-2.5 shadow-sm [&_svg]:size-full"
                                dangerouslySetInnerHTML={{ __html: qrCodeSvg }}
                            />
                        ) : (
                            <div className="flex h-48 w-48 items-center justify-center rounded-xl border border-border bg-sunken">
                                <Spinner className="size-6 text-muted-foreground" />
                            </div>
                        )}

                        {manualSetupKey && (
                            <div className="flex w-full flex-col gap-1 text-center">
                                <span className="text-xs text-muted-foreground">
                                    Can’t scan? Enter this key manually:
                                </span>
                                <code className="block rounded bg-muted px-2 py-1 font-mono text-xs select-all">
                                    {manualSetupKey}
                                </code>
                            </div>
                        )}

                        <form
                            onSubmit={handleConfirmOtp}
                            className="flex w-full flex-col items-center gap-3 pt-2"
                        >
                            <InputOTP
                                name="code"
                                maxLength={OTP_MAX_LENGTH}
                                value={otpCode}
                                onChange={setOtpCode}
                                disabled={isSubmittingOtp}
                                pattern={REGEXP_ONLY_DIGITS}
                                autoFocus
                            >
                                <InputOTPGroup className="gap-2">
                                    {Array.from(
                                        { length: OTP_MAX_LENGTH },
                                        (_, index) => (
                                            <InputOTPSlot
                                                key={index}
                                                index={index}
                                                className="h-12 w-10 font-mono text-lg"
                                            />
                                        ),
                                    )}
                                </InputOTPGroup>
                            </InputOTP>

                            {otpError && (
                                <p className="text-xs text-destructive">
                                    {otpError}
                                </p>
                            )}

                            <DialogFooter className="mt-4 flex w-full justify-end gap-2 sm:justify-end">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setSetupModalOpen(false)}
                                    disabled={isSubmittingOtp}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    disabled={
                                        isSubmittingOtp ||
                                        otpCode.length < OTP_MAX_LENGTH
                                    }
                                >
                                    {isSubmittingOtp
                                        ? 'Verifying…'
                                        : 'Confirm & Activate'}
                                </Button>
                            </DialogFooter>
                        </form>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ------------------------------------------------------------- */}
            {/* Modal: Recovery Codes */}
            {/* ------------------------------------------------------------- */}
            <Dialog
                open={recoveryCodesOpen}
                onOpenChange={setRecoveryCodesOpen}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>2FA recovery codes</DialogTitle>
                        <DialogDescription>
                            Recovery codes let you regain access if you lose
                            your 2FA device. Each code can only be used once.
                            Store them in a secure password manager.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-2">
                        {recoveryCodesList.length > 0 ? (
                            <div className="grid grid-cols-2 gap-2 rounded-xl bg-sunken p-4 font-mono text-xs tracking-wider text-foreground select-all">
                                {recoveryCodesList.map((code) => (
                                    <span key={code}>{code}</span>
                                ))}
                            </div>
                        ) : (
                            <div className="flex items-center justify-center py-6">
                                <Spinner className="size-5 text-muted-foreground" />
                            </div>
                        )}
                    </div>

                    <DialogFooter className="flex w-full items-center justify-between gap-2 sm:justify-between">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="gap-1.5"
                            onClick={handleRegenerateCodes}
                            disabled={isRegeneratingCodes}
                        >
                            <RefreshCw
                                className={`size-3.5 ${isRegeneratingCodes ? 'animate-spin' : ''}`}
                            />
                            Regenerate
                        </Button>

                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={handleCopyAllCodes}
                                disabled={recoveryCodesList.length === 0}
                                className="gap-1.5"
                            >
                                {copiedAllCodes ? (
                                    <Check className="size-4 text-emerald-600" />
                                ) : (
                                    <Copy className="size-4" />
                                )}
                                {copiedAllCodes ? 'Copied' : 'Copy all'}
                            </Button>
                            <Button
                                type="button"
                                variant="primary"
                                onClick={() => setRecoveryCodesOpen(false)}
                            >
                                Done
                            </Button>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ------------------------------------------------------------- */}
            {/* Modal: Disable 2FA */}
            {/* ------------------------------------------------------------- */}
            <Dialog open={disableModalOpen} onOpenChange={setDisableModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            Disable two-factor authentication
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to disable two-factor
                            authentication? Your account will only be protected
                            by your password.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setDisableModalOpen(false)}
                            disabled={isDisabling2FA}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleDisable2FA}
                            disabled={isDisabling2FA}
                        >
                            {isDisabling2FA ? 'Disabling…' : 'Disable 2FA'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ------------------------------------------------------------- */}
            {/* Modal: Add Passkey */}
            {/* ------------------------------------------------------------- */}
            <Dialog open={addPasskeyOpen} onOpenChange={setAddPasskeyOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add passkey</DialogTitle>
                        <DialogDescription>
                            Create a passkey to sign in quickly and securely
                            with Touch ID, Face ID, or Windows Hello.
                        </DialogDescription>
                    </DialogHeader>

                    {!isPasskeySupported ? (
                        <p className="py-2 text-sm text-destructive">
                            Passkeys are not supported in this browser.
                        </p>
                    ) : (
                        <form
                            onSubmit={handleAddPasskeySubmit}
                            className="space-y-4 py-2"
                        >
                            <Field
                                label="Passkey name"
                                hint="Helps you recognize this device later"
                                htmlFor="passkey-name"
                            >
                                <Input
                                    id="passkey-name"
                                    type="text"
                                    value={passkeyName}
                                    onChange={(e) =>
                                        setPasskeyName(e.target.value)
                                    }
                                    placeholder="e.g. MacBook Pro, iPhone 15"
                                    autoFocus
                                    required
                                />
                            </Field>

                            {passkeyRegisterError && (
                                <p className="text-xs text-destructive">
                                    {passkeyRegisterError}
                                </p>
                            )}

                            <DialogFooter className="gap-2 sm:justify-end">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setAddPasskeyOpen(false)}
                                    disabled={isRegisteringPasskey}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    disabled={
                                        isRegisteringPasskey ||
                                        !passkeyName.trim()
                                    }
                                >
                                    {isRegisteringPasskey
                                        ? 'Registering…'
                                        : 'Register passkey'}
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            {/* ------------------------------------------------------------- */}
            {/* Modal: Remove Passkey */}
            {/* ------------------------------------------------------------- */}
            <Dialog
                open={deletePasskeyId !== null}
                onOpenChange={(open) => !open && setDeletePasskeyId(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Remove passkey</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to remove this passkey? You
                            will no longer be able to use it to sign in.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setDeletePasskeyId(null)}
                            disabled={isDeletingPasskey}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleDeletePasskey}
                            disabled={isDeletingPasskey}
                        >
                            {isDeletingPasskey ? 'Removing…' : 'Remove passkey'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ------------------------------------------------------------- */}
            {/* Modal: Sign Out Others */}
            {/* ------------------------------------------------------------- */}
            <Dialog
                open={signOutOthersOpen}
                onOpenChange={setSignOutOthersOpen}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Sign out of other devices</DialogTitle>
                        <DialogDescription>
                            Please enter your password to sign out of all other
                            active browser sessions across your devices.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSignOutOthers} className="space-y-4">
                        <Field
                            label="Current password"
                            error={signOutError ?? undefined}
                            htmlFor="signout_current_password"
                        >
                            <PasswordInput
                                id="signout_current_password"
                                name="signout_current_password"
                                value={signOutPassword}
                                onChange={(e) =>
                                    setSignOutPassword(e.target.value)
                                }
                                placeholder="••••••••••••"
                                autoComplete="current-password"
                                autoFocus
                                required
                            />
                        </Field>

                        <DialogFooter className="gap-2 sm:justify-end">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => {
                                    setSignOutOthersOpen(false);
                                    setSignOutPassword('');
                                    setSignOutError(null);
                                }}
                                disabled={isSigningOutOthers}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={
                                    isSigningOutOthers || !signOutPassword
                                }
                            >
                                {isSigningOutOthers
                                    ? 'Signing out…'
                                    : 'Sign out other devices'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </SettingsShellLayout>
    );
}

import { Head, Link, router, usePage } from '@inertiajs/react';
import { AlertTriangle, Camera, User as UserIcon } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';

import { Avatar } from '@/components/primitives/avatar';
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
import { SettingsShellLayout } from '@/layouts/settings-shell-layout';
import {
    destroy as profileDestroy,
    update as profileUpdate,
} from '@/routes/profile';
import {
    destroy as destroyAvatar,
    store as storeAvatar,
} from '@/routes/profile/avatar';
import type { Auth, SharedData } from '@/types';

// Email verification is disabled in Fortify, so Wayfinder no longer generates
// `@/routes/verification`. Point at Fortify's route directly until it's re-enabled.
const VERIFICATION_NOTIFICATION_URL = '/email/verification-notification';

export interface OfficeOption {
    slug: string;
    label: string;
}

export interface ProfileProps {
    mustVerifyEmail: boolean;
    status?: string;
    offices?: OfficeOption[];
}

export default function Profile({
    mustVerifyEmail,
    status,
    offices = [],
}: ProfileProps) {
    const page = usePage<SharedData & { auth: Auth }>();
    const user = page.props.auth.user;

    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const [uploadingAvatar, setUploadingAvatar] = React.useState(false);
    const [removingAvatar, setRemovingAvatar] = React.useState(false);

    const passwordInputRef = React.useRef<HTMLInputElement>(null);

    const [name, setName] = React.useState(user.name);
    const [title, setTitle] = React.useState(user.title ?? '');
    const [email, setEmail] = React.useState(user.email);
    const [office, setOffice] = React.useState(user.office ?? '');
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [errors, setErrors] = React.useState<Record<string, string>>({});

    const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
    const [deletePassword, setDeletePassword] = React.useState('');
    const [isDeleting, setIsDeleting] = React.useState(false);
    const [deleteError, setDeleteError] = React.useState<string | null>(null);

    const isStaff =
        user.role === 'admin' ||
        user.role === 'preparer' ||
        Boolean(user.title || user.office);

    React.useEffect(() => {
        setName(user.name);
        setTitle(user.title ?? '');
        setEmail(user.email);
        setOffice(user.office ?? '');
    }, [user.name, user.title, user.email, user.office]);

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingAvatar(true);
        router.post(
            storeAvatar.url(),
            { avatar: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    setUploadingAvatar(false);
                    if (fileInputRef.current) {
                        fileInputRef.current.value = '';
                    }
                },
            },
        );
    };

    const handleAvatarRemove = () => {
        setRemovingAvatar(true);
        router.delete(destroyAvatar.url(), {
            preserveScroll: true,
            onFinish: () => setRemovingAvatar(false),
        });
    };

    const handleProfileSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrors({});

        router.patch(
            profileUpdate.url(),
            {
                name,
                title: isStaff ? title.trim() || null : null,
                email,
                office: isStaff ? office || null : null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setIsSubmitting(false);
                    toast.success('Profile saved');
                },
                onError: (errs) => {
                    setIsSubmitting(false);
                    setErrors(errs);
                },
            },
        );
    };

    const handleDeleteAccount = (e: React.FormEvent) => {
        e.preventDefault();
        setIsDeleting(true);
        setDeleteError(null);

        router.delete(profileDestroy.url(), {
            data: { password: deletePassword },
            preserveScroll: true,
            onError: (errs) => {
                setIsDeleting(false);
                setDeleteError(errs.password ?? 'Failed to delete account.');
                passwordInputRef.current?.focus();
            },
            onSuccess: () => {
                setIsDeleting(false);
                setDeleteDialogOpen(false);
            },
        });
    };

    return (
        <SettingsShellLayout activeTab="profile">
            <Head title="Settings — Profile" />

            {/* Profile Information Shell */}
            <Shell aria-labelledby="pf-t">
                <ShellHead
                    title={
                        <span
                            id="pf-t"
                            className="inline-flex items-center gap-2"
                        >
                            <UserIcon className="size-4 text-primary" />
                            Profile
                        </span>
                    }
                />

                <Inner className="p-5">
                    <p className="-mt-1 mb-4 text-[13.5px] text-muted-foreground">
                        Your name and email as clients and colleagues see them.
                    </p>

                    {/* Avatar row */}
                    <div className="mb-6 flex items-center gap-4">
                        <Avatar
                            name={user.name}
                            src={user.avatarUrl}
                            size="xl"
                            className="size-16 text-xl"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/png,image/jpeg,image/jpg,image/webp"
                                className="hidden"
                                onChange={handleAvatarUpload}
                            />
                            <Button
                                type="button"
                                variant="secondary"
                                size="compact"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploadingAvatar}
                            >
                                <Camera className="size-3.5" />
                                {uploadingAvatar
                                    ? 'Uploading...'
                                    : 'Upload photo'}
                            </Button>
                            {user.avatarUrl && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="compact"
                                    onClick={handleAvatarRemove}
                                    disabled={removingAvatar}
                                >
                                    {removingAvatar ? 'Removing...' : 'Remove'}
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Profile Form */}
                    <form onSubmit={handleProfileSubmit} className="space-y-4">
                        {isStaff ? (
                            <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                                <Field
                                    label="Name"
                                    htmlFor="name"
                                    error={errors.name}
                                >
                                    <Input
                                        id="name"
                                        name="name"
                                        value={name}
                                        onChange={(e) =>
                                            setName(e.target.value)
                                        }
                                        autoComplete="name"
                                        required
                                    />
                                </Field>

                                <Field
                                    label={
                                        <span>
                                            Title{' '}
                                            <span className="font-normal text-muted-foreground">
                                                (optional)
                                            </span>
                                        </span>
                                    }
                                    htmlFor="title"
                                    error={errors.title}
                                >
                                    <Input
                                        id="title"
                                        name="title"
                                        value={title}
                                        onChange={(e) =>
                                            setTitle(e.target.value)
                                        }
                                        placeholder="e.g. Enrolled Agent"
                                    />
                                </Field>
                            </div>
                        ) : (
                            <Field
                                label="Name"
                                htmlFor="name"
                                error={errors.name}
                            >
                                <Input
                                    id="name"
                                    name="name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    autoComplete="name"
                                    required
                                />
                            </Field>
                        )}

                        <Field
                            label="Email address"
                            htmlFor="email"
                            error={errors.email}
                            hint="Changing this sends a verification link to the new address."
                        >
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                inputMode="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                required
                            />
                        </Field>

                        {isStaff && offices.length > 0 && (
                            <Field
                                label="Office"
                                htmlFor="office"
                                error={errors.office}
                            >
                                <select
                                    id="office"
                                    name="office"
                                    value={office}
                                    onChange={(e) => setOffice(e.target.value)}
                                    className="rounded-input h-9 w-full border border-input bg-background px-3 py-1.5 text-xs text-foreground shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                >
                                    <option value="">
                                        Select an office...
                                    </option>
                                    {offices.map((off) => (
                                        <option key={off.slug} value={off.slug}>
                                            {off.label}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                        )}

                        {mustVerifyEmail && user.email_verified_at === null && (
                            <div className="rounded-inner border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-600 dark:text-amber-400">
                                Your email address is unverified.{' '}
                                <Link
                                    href={VERIFICATION_NOTIFICATION_URL}
                                    method="post"
                                    as="button"
                                    className="font-medium underline hover:text-amber-700 dark:hover:text-amber-300"
                                >
                                    Click here to re-send the verification
                                    email.
                                </Link>
                                {status === 'verification-link-sent' && (
                                    <div className="mt-1 font-medium text-emerald-600">
                                        A new verification link has been sent to
                                        your email address.
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex items-center justify-between pt-2">
                            <span className="text-xs text-muted-foreground">
                                {status === 'profile-updated' ||
                                status === 'Profile updated.' ? (
                                    <span className="font-medium text-success">
                                        Profile saved
                                    </span>
                                ) : null}
                            </span>
                            <Button
                                type="submit"
                                variant="primary"
                                disabled={isSubmitting}
                                data-test="update-profile-button"
                            >
                                {isSubmitting ? 'Saving...' : 'Save changes'}
                            </Button>
                        </div>
                    </form>
                </Inner>
            </Shell>

            {/* Danger Zone Shell */}
            <Shell className="border-destructive/25" aria-labelledby="dz-t">
                <ShellHead
                    title={
                        <span
                            id="dz-t"
                            className="inline-flex items-center gap-2 text-destructive"
                        >
                            <AlertTriangle className="size-4" />
                            Delete account
                        </span>
                    }
                />
                <Inner className="p-5">
                    <p className="text-[13.5px] text-muted-foreground">
                        Permanently remove your {isStaff ? 'staff ' : ''}
                        account.
                        {isStaff
                            ? ' Clients assigned to you will become unassigned.'
                            : ' All of your data and documents will be permanently removed.'}{' '}
                        This can’t be undone.
                    </p>

                    <div className="mt-4 flex justify-end">
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => setDeleteDialogOpen(true)}
                            data-test="delete-user-button"
                        >
                            Delete account
                        </Button>
                    </div>
                </Inner>
            </Shell>

            {/* Delete Account Modal Dialog */}
            <Dialog
                open={deleteDialogOpen}
                onOpenChange={(open) => {
                    setDeleteDialogOpen(open);
                    if (!open) {
                        setDeletePassword('');
                        setDeleteError(null);
                    }
                }}
            >
                <DialogContent className="max-w-[420px]">
                    <form onSubmit={handleDeleteAccount}>
                        <DialogHeader>
                            <DialogTitle>
                                Are you sure you want to delete your account?
                            </DialogTitle>
                            <DialogDescription className="text-sm text-muted-foreground">
                                Once your account is deleted, all of its
                                resources and data will be permanently deleted.
                                Please enter your password to confirm you would
                                like to permanently delete your account.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-2 py-4">
                            <label
                                htmlFor="delete-password"
                                className="block text-xs font-medium text-foreground"
                            >
                                Password
                            </label>
                            <Input
                                id="delete-password"
                                ref={passwordInputRef}
                                type="password"
                                value={deletePassword}
                                onChange={(e) =>
                                    setDeletePassword(e.target.value)
                                }
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                            />
                            {deleteError && (
                                <p className="text-xs text-destructive">
                                    {deleteError}
                                </p>
                            )}
                        </div>

                        <DialogFooter className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => setDeleteDialogOpen(false)}
                                disabled={isDeleting}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={isDeleting}
                                data-test="confirm-delete-user-button"
                            >
                                {isDeleting ? 'Deleting...' : 'Delete account'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </SettingsShellLayout>
    );
}

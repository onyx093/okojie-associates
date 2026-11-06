import * as React from 'react';

import { register } from '@/dev/fixtures';
import type { Passkey } from '@/types/auth';

// Dynamic lazy import prevents Vite from converting pages/settings/security into an internal chunk
const Security = React.lazy(() => import('@/pages/settings/security'));

const SAMPLE_PASSKEYS: Passkey[] = [
    {
        id: 1,
        name: 'MacBook Pro (Touch ID)',
        authenticator: 'Apple',
        created_at_diff: '2 weeks ago',
        last_used_at_diff: 'yesterday',
    },
    {
        id: 2,
        name: 'YubiKey 5C NFC',
        authenticator: 'Security Key',
        created_at_diff: '1 month ago',
        last_used_at_diff: '3 days ago',
    },
];

const SAMPLE_SESSIONS = [
    {
        id: 'sess_1',
        ip: '192.0.2.10',
        device: 'Chrome on macOS',
        lastActiveAt: '2026-11-02T12:00:00Z',
        lastActiveHuman: 'Active now',
        isCurrent: true,
    },
    {
        id: 'sess_2',
        ip: '198.51.100.25',
        device: 'Safari on iPhone',
        lastActiveAt: '2026-11-02T10:00:00Z',
        lastActiveHuman: '2 hours ago',
        isCurrent: false,
    },
    {
        id: 'sess_3',
        ip: '203.0.113.99',
        device: 'Edge on Windows',
        lastActiveAt: '2026-11-01T12:00:00Z',
        lastActiveHuman: 'Yesterday',
        isCurrent: false,
    },
];

register({
    id: 'page-settings-security',
    title: 'Settings — Security',
    states: [
        {
            label: 'Full Security (2FA On, Passkeys, Multiple Sessions)',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <Security
                        canManageTwoFactor={true}
                        twoFactorEnabled={true}
                        canManagePasskeys={true}
                        passkeys={SAMPLE_PASSKEYS}
                        passwordChangedAt="2026-09-02T12:00:00Z"
                        passwordRules="min:12"
                        sessions={SAMPLE_SESSIONS}
                    />
                </React.Suspense>
            ),
        },
        {
            label: 'Minimal Security (2FA Off, No Passkeys, Current Device Only)',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <Security
                        canManageTwoFactor={true}
                        twoFactorEnabled={false}
                        canManagePasskeys={true}
                        passkeys={[]}
                        passwordChangedAt={null}
                        passwordRules="min:12"
                        sessions={[SAMPLE_SESSIONS[0]]}
                    />
                </React.Suspense>
            ),
        },
        {
            label: 'Recently Changed Password & Single Passkey',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <Security
                        canManageTwoFactor={true}
                        twoFactorEnabled={true}
                        canManagePasskeys={true}
                        passkeys={[SAMPLE_PASSKEYS[0]]}
                        passwordChangedAt={new Date(
                            Date.now() - 5 * 60 * 1000,
                        ).toISOString()}
                        passwordRules="min:12"
                        sessions={SAMPLE_SESSIONS.slice(0, 2)}
                    />
                </React.Suspense>
            ),
        },
        {
            label: 'Features Disabled (Password & Current Session Only)',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <Security
                        canManageTwoFactor={false}
                        twoFactorEnabled={false}
                        canManagePasskeys={false}
                        passkeys={[]}
                        passwordChangedAt={null}
                        passwordRules="min:12"
                        sessions={[SAMPLE_SESSIONS[0]]}
                    />
                </React.Suspense>
            ),
        },
    ],
});

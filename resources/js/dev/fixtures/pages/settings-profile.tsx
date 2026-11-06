import * as React from 'react';

import { register } from '@/dev/fixtures';

// Dynamic lazy import prevents Vite from converting pages/settings/profile into an internal chunk
const Profile = React.lazy(() => import('@/pages/settings/profile'));

const SAMPLE_OFFICES = [
    { slug: 'germantown-ave', label: '5601 Germantown Ave, Philadelphia' },
    { slug: 'n-broad-st', label: '2301 N. Broad St, Philadelphia' },
    { slug: 'w-chelten-ave', label: '6300 W. Chelten Ave, Philadelphia' },
    {
        slug: 'liberty-heights-baltimore',
        label: '4100 Liberty Heights Ave, Baltimore',
    },
];

register({
    id: 'page-settings-profile',
    title: 'Settings — Profile',
    states: [
        {
            label: 'Staff Profile (With offices & full fields)',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <Profile
                        mustVerifyEmail={false}
                        offices={SAMPLE_OFFICES}
                        status="profile-updated"
                    />
                </React.Suspense>
            ),
        },
        {
            label: 'Client Profile (Streamlined D-09)',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <Profile
                        mustVerifyEmail={false}
                        offices={[]}
                        status={undefined}
                    />
                </React.Suspense>
            ),
        },
        {
            label: 'Unverified Email Notice',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <Profile
                        mustVerifyEmail={true}
                        offices={SAMPLE_OFFICES}
                        status="verification-link-sent"
                    />
                </React.Suspense>
            ),
        },
        {
            label: 'Profile Saved (Confirmation State)',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <Profile
                        mustVerifyEmail={false}
                        offices={SAMPLE_OFFICES}
                        status="profile-updated"
                    />
                </React.Suspense>
            ),
        },
    ],
});

import * as React from 'react';

import { register } from '@/dev/fixtures';

// Dynamic lazy import prevents Vite from converting pages/error into an internal chunk
const ErrorPage = React.lazy(() => import('@/pages/error'));

register({
    id: 'page-error',
    title: 'Error — HTTP Status',
    states: [
        {
            label: '404 — Not Found',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <ErrorPage status={404} />
                </React.Suspense>
            ),
        },
        {
            label: '403 — You don’t have access',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <ErrorPage status={403} />
                </React.Suspense>
            ),
        },
        {
            label: '419 — Session Expired',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <ErrorPage status={419} />
                </React.Suspense>
            ),
        },
        {
            label: '500 — Internal Server Error',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <ErrorPage status={500} />
                </React.Suspense>
            ),
        },
        {
            label: '503 — Service Maintenance',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <ErrorPage status={503} />
                </React.Suspense>
            ),
        },
    ],
});

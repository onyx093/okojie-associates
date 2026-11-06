import * as React from 'react';

import { register } from '@/dev/fixtures';

// Dynamic lazy import prevents Vite from converting pages/settings/appearance into an internal chunk
const Appearance = React.lazy(() => import('@/pages/settings/appearance'));

register({
    id: 'page-settings-appearance',
    title: 'Settings — Appearance',
    states: [
        {
            label: 'Default State (System theme, defaults off)',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <Appearance compactTables={false} reduceMotion={false} />
                </React.Suspense>
            ),
        },
        {
            label: 'Compact Tables Only',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <Appearance compactTables={true} reduceMotion={false} />
                </React.Suspense>
            ),
        },
        {
            label: 'Reduced Motion Only',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <Appearance compactTables={false} reduceMotion={true} />
                </React.Suspense>
            ),
        },
        {
            label: 'Fully Customized (Compact tables and reduce motion enabled)',
            render: () => (
                <React.Suspense fallback={<div>Loading...</div>}>
                    <Appearance compactTables={true} reduceMotion={true} />
                </React.Suspense>
            ),
        },
    ],
});

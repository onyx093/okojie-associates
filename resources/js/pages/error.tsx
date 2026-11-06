import { Head, Link } from '@inertiajs/react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { SiteLayout } from '@/layouts/site-layout';
import { home, login } from '@/routes';

export interface ErrorPageProps {
    status: number;
}

interface ErrorConfig {
    title: string;
    description: string;
    primaryLabel: string;
    primaryHref?: string;
    isPrimaryReload?: boolean;
    secondaryLabel: string;
    secondaryHref: string;
}

const ERROR_CONFIGS: Record<number, ErrorConfig> = {
    404: {
        title: 'We can’t find that page',
        description:
            'The link may be old or mistyped. Your documents and return are safe.',
        primaryLabel: 'Back to home',
        primaryHref: home.url(),
        secondaryLabel: 'Client portal',
        secondaryHref: login.url(),
    },
    403: {
        title: 'You don’t have access to this page',
        description:
            'This page is only available to the right account. If you think this is a mistake, contact the office.',
        primaryLabel: 'Back to home',
        primaryHref: home.url(),
        secondaryLabel: 'Client portal',
        secondaryHref: login.url(),
    },
    419: {
        title: 'Your session expired',
        description:
            'For your security, we sign you out after a period of inactivity. Refresh the page and try again.',
        primaryLabel: 'Refresh page',
        isPrimaryReload: true,
        secondaryLabel: 'Back to home',
        secondaryHref: home.url(),
    },
    500: {
        title: 'Something went wrong on our end',
        description:
            'We’ve been notified and are looking into it. Please try again in a few minutes.',
        primaryLabel: 'Try again',
        isPrimaryReload: true,
        secondaryLabel: 'Back to home',
        secondaryHref: home.url(),
    },
    503: {
        title: 'We’ll be right back',
        description:
            'We’re doing scheduled maintenance on the portal. It should only take a few minutes.',
        primaryLabel: 'Refresh page',
        isPrimaryReload: true,
        secondaryLabel: 'Call the office',
        secondaryHref: 'tel:+12155550142',
    },
};

const DEFAULT_CONFIG: ErrorConfig = {
    title: 'An unexpected error occurred',
    description:
        'We encountered an unexpected condition. Please try navigating back or returning to the home page.',
    primaryLabel: 'Back to home',
    primaryHref: home.url(),
    secondaryLabel: 'Client portal',
    secondaryHref: login.url(),
};

export default function ErrorPage({ status }: ErrorPageProps) {
    const config = ERROR_CONFIGS[status] ?? DEFAULT_CONFIG;

    const handleReload = () => {
        if (typeof window !== 'undefined') {
            window.location.reload();
        }
    };

    return (
        <SiteLayout noFooter={true} ctaBand={false}>
            <Head title={`${status}: ${config.title} — Okojie Online`}>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <main
                id="main"
                className="relative z-10 flex min-h-[calc(100vh-220px)] flex-1 items-center justify-center px-5 py-12 text-center"
            >
                <div className="mx-auto max-w-xl">
                    <div
                        id="e-code"
                        aria-hidden="true"
                        className="font-sans text-[clamp(96px,17vw,200px)] leading-[0.9] font-medium tracking-[-0.06em] text-transparent opacity-90 select-none [-webkit-text-stroke:1.5px_var(--color-text-primary,currentColor)]"
                    >
                        {status}
                    </div>

                    <h1
                        id="e-title"
                        className="mt-4 text-[clamp(28px,4vw,44px)] font-semibold tracking-[-0.035em] text-balance text-foreground"
                    >
                        {config.title}
                    </h1>

                    <p
                        id="e-text"
                        className="mx-auto mt-3 max-w-[46ch] text-[16.5px] leading-relaxed text-pretty text-muted-foreground"
                    >
                        {config.description}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
                        {config.isPrimaryReload ? (
                            <Button
                                id="e-primary"
                                variant="primary"
                                size="lg"
                                className="h-11 rounded-btn px-5 text-[15px]"
                                onClick={handleReload}
                            >
                                {config.primaryLabel}
                            </Button>
                        ) : (
                            <Button
                                asChild
                                variant="primary"
                                size="lg"
                                className="h-11 rounded-btn px-5 text-[15px]"
                            >
                                <Link
                                    id="e-primary"
                                    href={config.primaryHref ?? home.url()}
                                >
                                    {config.primaryLabel}
                                </Link>
                            </Button>
                        )}

                        {config.secondaryHref.startsWith('tel:') ? (
                            <Button
                                asChild
                                variant="secondary"
                                size="lg"
                                className="h-11 rounded-btn px-5 text-[15px]"
                            >
                                <a id="e-secondary" href={config.secondaryHref}>
                                    {config.secondaryLabel}
                                </a>
                            </Button>
                        ) : (
                            <Button
                                asChild
                                variant="secondary"
                                size="lg"
                                className="h-11 rounded-btn px-5 text-[15px]"
                            >
                                <Link
                                    id="e-secondary"
                                    href={config.secondaryHref}
                                >
                                    {config.secondaryLabel}
                                </Link>
                            </Button>
                        )}
                    </div>

                    <p className="mt-7 text-sm text-muted-foreground">
                        Need help? Call{' '}
                        <a
                            href="tel:+12155550142"
                            className="font-medium text-foreground hover:underline"
                        >
                            (215) 555-0142
                        </a>
                    </p>
                </div>
            </main>
        </SiteLayout>
    );
}

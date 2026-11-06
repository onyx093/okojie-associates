import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import { DisplayPrefsProvider } from '@/hooks/use-display-prefs';
import AppShellLayout from '@/layouts/app-shell-layout';
import AuthScreenLayout from '@/layouts/auth-screen-layout';
import SettingsShellLayout from '@/layouts/settings-shell-layout';
import SiteLayout from '@/layouts/site-layout';

const appName = import.meta.env.VITE_APP_NAME || 'Okojie Online';

export const v2Layouts = {
    site: SiteLayout,
    auth: AuthScreenLayout,
    app: AppShellLayout,
    settings: SettingsShellLayout,
} as const;

void createInertiaApp({
    title: (title) =>
        title
            ? title.includes('Okojie')
                ? title
                : `${title} | ${appName}`
            : 'Okojie & Associates, Inc. — Okojie Online Tax Preparation',
    layout: () => null,
    strictMode: true,
    withApp(app, options) {
        const page = options?.page as
            | { props?: { auth?: { user?: { preferences?: any } } } }
            | undefined;
        const initialPreferences = page?.props?.auth?.user?.preferences;
        return (
            <TooltipProvider delayDuration={0}>
                <DisplayPrefsProvider initialPreferences={initialPreferences}>
                    {app}
                    <Toaster />
                </DisplayPrefsProvider>
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4F63E8',
    },
});

// This will set light / dark mode on load...
initializeTheme();

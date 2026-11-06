import { router, usePage } from '@inertiajs/react';
import * as React from 'react';
import { toast } from 'sonner';

import AppearanceController from '@/actions/App/Http/Controllers/Settings/AppearanceController';
import type { Auth, SharedData, UserPreferences } from '@/types';

export type DisplayPreferences = UserPreferences;

export interface DisplayPrefsContextValue {
    /** Whether compact tables are enabled by user account preference */
    compactTables: boolean;
    /** Whether motion is reduced (true if either user preference is enabled OR system prefers-reduced-motion is true) */
    reduceMotion: boolean;
    /** Explicit user account preference for compact tables */
    userCompactTables: boolean;
    /** Explicit user account preference for reduced motion */
    userReduceMotion: boolean;
    /** OS prefers-reduced-motion media query match */
    systemPrefersReducedMotion: boolean;
    /** Update compact tables setting with optimistic update and server patch */
    updateCompactTables: (enabled: boolean) => void;
    /** Update reduce motion setting with optimistic update and server patch */
    updateReduceMotion: (enabled: boolean) => void;
}

/**
 * Pure helper to compute effective display preferences from account settings and system media query.
 */
export function computeEffectivePreferences(
    userPrefs: Partial<DisplayPreferences> | null | undefined,
    systemReducedMotion: boolean,
): {
    compactTables: boolean;
    reduceMotion: boolean;
    userCompactTables: boolean;
    userReduceMotion: boolean;
} {
    const userCompactTables = Boolean(userPrefs?.compactTables);
    const userReduceMotion = Boolean(userPrefs?.reduceMotion);
    const reduceMotion = userReduceMotion || systemReducedMotion;

    return {
        compactTables: userCompactTables,
        reduceMotion,
        userCompactTables,
        userReduceMotion,
    };
}

/**
 * Helper to read initial user preferences directly from the root Inertia page element if present.
 */
export function getInitialPreferencesFromDOM():
    | Partial<DisplayPreferences>
    | undefined {
    if (typeof document === 'undefined') {
        return undefined;
    }
    const el = document.getElementById('app');
    if (!el) {
        return undefined;
    }
    const dataPage = el.getAttribute('data-page');
    if (!dataPage) {
        return undefined;
    }
    try {
        const parsed = JSON.parse(dataPage) as {
            props?: {
                auth?: { user?: { preferences?: Partial<DisplayPreferences> } };
            };
        };
        return parsed?.props?.auth?.user?.preferences;
    } catch {
        return undefined;
    }
}

const DisplayPrefsContext =
    React.createContext<DisplayPrefsContextValue | null>(null);

export interface DisplayPrefsProviderProps {
    children: React.ReactNode;
    initialPreferences?: Partial<DisplayPreferences>;
}

export function DisplayPrefsProvider({
    children,
    initialPreferences,
}: DisplayPrefsProviderProps) {
    let pagePropsUserPrefs: Partial<DisplayPreferences> | undefined;

    try {
        const page = usePage<SharedData & { auth?: Auth }>();
        pagePropsUserPrefs = page.props.auth?.user?.preferences;
    } catch {
        // Safe when rendered outside Inertia Page Context
    }

    const domPrefs = React.useMemo(() => getInitialPreferencesFromDOM(), []);
    const resolvedUserPrefs =
        initialPreferences ?? pagePropsUserPrefs ?? domPrefs;

    const [userCompactTables, setUserCompactTables] = React.useState<boolean>(
        Boolean(resolvedUserPrefs?.compactTables),
    );
    const [userReduceMotion, setUserReduceMotion] = React.useState<boolean>(
        Boolean(resolvedUserPrefs?.reduceMotion),
    );

    // Sync from server props if they update on navigation
    React.useEffect(() => {
        if (resolvedUserPrefs?.compactTables !== undefined) {
            setUserCompactTables(Boolean(resolvedUserPrefs.compactTables));
        }
    }, [resolvedUserPrefs?.compactTables]);

    React.useEffect(() => {
        if (resolvedUserPrefs?.reduceMotion !== undefined) {
            setUserReduceMotion(Boolean(resolvedUserPrefs.reduceMotion));
        }
    }, [resolvedUserPrefs?.reduceMotion]);

    // Keep state in sync across Inertia navigations and successful patches
    React.useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        const handlePageUpdate = (event: {
            detail: { page: { props: unknown } };
        }) => {
            const pageProps = event.detail.page.props as SharedData & {
                auth?: Auth;
            };
            const prefs = pageProps.auth?.user?.preferences;
            if (prefs) {
                if (prefs.compactTables !== undefined) {
                    setUserCompactTables(Boolean(prefs.compactTables));
                }
                if (prefs.reduceMotion !== undefined) {
                    setUserReduceMotion(Boolean(prefs.reduceMotion));
                }
            }
        };

        const unregisterNav = router.on('navigate', handlePageUpdate);
        const unregisterSuccess = router.on('success', handlePageUpdate);

        return () => {
            unregisterNav();
            unregisterSuccess();
        };
    }, []);

    // System prefers-reduced-motion listener
    const [systemPrefersReducedMotion, setSystemPrefersReducedMotion] =
        React.useState<boolean>(() => {
            if (typeof window === 'undefined' || !window.matchMedia) {
                return false;
            }
            return (
                window.matchMedia('(prefers-reduced-motion: reduce)')
                    ?.matches ?? false
            );
        });

    React.useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) {
            return;
        }

        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const listener = (event: MediaQueryListEvent) => {
            setSystemPrefersReducedMotion(event.matches);
        };

        media.addEventListener?.('change', listener);
        return () => {
            media.removeEventListener?.('change', listener);
        };
    }, []);

    const effectiveReduceMotion =
        userReduceMotion || systemPrefersReducedMotion;

    // Apply document datasets to documentElement
    React.useEffect(() => {
        if (typeof document === 'undefined') {
            return;
        }

        if (userCompactTables) {
            document.documentElement.dataset.compactTables = 'true';
        } else {
            delete document.documentElement.dataset.compactTables;
        }
    }, [userCompactTables]);

    React.useEffect(() => {
        if (typeof document === 'undefined') {
            return;
        }

        if (effectiveReduceMotion) {
            document.documentElement.dataset.reduceMotion = 'true';
        } else {
            delete document.documentElement.dataset.reduceMotion;
        }
    }, [effectiveReduceMotion]);

    const updateCompactTables = React.useCallback(
        (checked: boolean) => {
            const previous = userCompactTables;
            setUserCompactTables(checked);

            try {
                router
                    .optimistic((rawProps) => {
                        const props = (rawProps ?? {}) as Record<string, any>;
                        return {
                            ...props,
                            auth: {
                                ...props.auth,
                                user: {
                                    ...props.auth?.user,
                                    preferences: {
                                        ...props.auth?.user?.preferences,
                                        compactTables: checked,
                                    },
                                },
                            },
                        };
                    })
                    .patch(
                        AppearanceController.update.url(),
                        { compact_tables: checked },
                        {
                            preserveScroll: true,
                            onError: () => {
                                setUserCompactTables(previous);
                                toast.error(
                                    'Failed to update display preferences.',
                                );
                            },
                        },
                    );
            } catch {
                // Keep local state if router is unavailable in test environment
            }
        },
        [userCompactTables],
    );

    const updateReduceMotion = React.useCallback(
        (checked: boolean) => {
            const previous = userReduceMotion;
            setUserReduceMotion(checked);

            try {
                router
                    .optimistic((rawProps) => {
                        const props = (rawProps ?? {}) as Record<string, any>;
                        return {
                            ...props,
                            auth: {
                                ...props.auth,
                                user: {
                                    ...props.auth?.user,
                                    preferences: {
                                        ...props.auth?.user?.preferences,
                                        reduceMotion: checked,
                                    },
                                },
                            },
                        };
                    })
                    .patch(
                        AppearanceController.update.url(),
                        { reduce_motion: checked },
                        {
                            preserveScroll: true,
                            onError: () => {
                                setUserReduceMotion(previous);
                                toast.error(
                                    'Failed to update display preferences.',
                                );
                            },
                        },
                    );
            } catch {
                // Keep local state if router is unavailable in test environment
            }
        },
        [userReduceMotion],
    );

    const value: DisplayPrefsContextValue = React.useMemo(
        () => ({
            compactTables: userCompactTables,
            reduceMotion: effectiveReduceMotion,
            userCompactTables,
            userReduceMotion,
            systemPrefersReducedMotion,
            updateCompactTables,
            updateReduceMotion,
        }),
        [
            userCompactTables,
            effectiveReduceMotion,
            userReduceMotion,
            systemPrefersReducedMotion,
            updateCompactTables,
            updateReduceMotion,
        ],
    );

    return (
        <DisplayPrefsContext.Provider value={value}>
            {children}
        </DisplayPrefsContext.Provider>
    );
}

export function useDisplayPrefs(): DisplayPrefsContextValue {
    const context = React.useContext(DisplayPrefsContext);
    if (context) {
        return context;
    }

    // Direct fallback: if called inside an Inertia component that isn't wrapped by DisplayPrefsProvider
    try {
        const page = usePage<SharedData & { auth?: Auth }>();
        const userPrefs = page.props.auth?.user?.preferences;
        const systemPrefersReducedMotion =
            typeof window !== 'undefined' && window.matchMedia
                ? (window.matchMedia('(prefers-reduced-motion: reduce)')
                      ?.matches ?? false)
                : false;
        const effectiveReduceMotion =
            Boolean(userPrefs?.reduceMotion) || systemPrefersReducedMotion;

        return {
            compactTables: Boolean(userPrefs?.compactTables),
            reduceMotion: effectiveReduceMotion,
            userCompactTables: Boolean(userPrefs?.compactTables),
            userReduceMotion: Boolean(userPrefs?.reduceMotion),
            systemPrefersReducedMotion,
            updateCompactTables: () => {},
            updateReduceMotion: () => {},
        };
    } catch {
        return {
            compactTables: false,
            reduceMotion: false,
            userCompactTables: false,
            userReduceMotion: false,
            systemPrefersReducedMotion: false,
            updateCompactTables: () => {},
            updateReduceMotion: () => {},
        };
    }
}

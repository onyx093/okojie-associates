import { Head, router, usePage } from '@inertiajs/react';
import { Monitor, Moon, Sliders, Sun } from 'lucide-react';
import * as React from 'react';

import AppearanceController from '@/actions/App/Http/Controllers/Settings/AppearanceController';
import { Inner, Shell, ShellHead } from '@/components/primitives/shell';
import { Switch } from '@/components/ui/switch';
import {
    type Appearance as AppearanceMode,
    useAppearance,
} from '@/hooks/use-appearance';
import { SettingsShellLayout } from '@/layouts/settings-shell-layout';
import { cn } from '@/lib/utils';
import type { Auth, SharedData } from '@/types';

export interface AppearanceProps {
    compactTables?: boolean;
    reduceMotion?: boolean;
}

export default function Appearance(props: AppearanceProps) {
    const page = usePage<SharedData & { auth?: Auth }>();
    const user = page.props.auth?.user;

    const { appearance, updateAppearance } = useAppearance();

    const [compactTables, setCompactTables] = React.useState<boolean>(
        props.compactTables ?? Boolean(user?.preferences?.compactTables),
    );
    const [reduceMotion, setReduceMotion] = React.useState<boolean>(
        props.reduceMotion ?? Boolean(user?.preferences?.reduceMotion),
    );

    React.useEffect(() => {
        if (props.compactTables !== undefined) {
            setCompactTables(props.compactTables);
        } else if (user?.preferences?.compactTables !== undefined) {
            setCompactTables(Boolean(user.preferences.compactTables));
        }
    }, [props.compactTables, user?.preferences?.compactTables]);

    React.useEffect(() => {
        if (props.reduceMotion !== undefined) {
            setReduceMotion(props.reduceMotion);
        } else if (user?.preferences?.reduceMotion !== undefined) {
            setReduceMotion(Boolean(user.preferences.reduceMotion));
        }
    }, [props.reduceMotion, user?.preferences?.reduceMotion]);

    const handleCompactTablesChange = (checked: boolean) => {
        setCompactTables(checked);
        router.patch(
            AppearanceController.update.url(),
            { compact_tables: checked },
            {
                preserveScroll: true,
                onError: () => setCompactTables(!checked),
            },
        );
    };

    const handleReduceMotionChange = (checked: boolean) => {
        setReduceMotion(checked);
        router.patch(
            AppearanceController.update.url(),
            { reduce_motion: checked },
            {
                preserveScroll: true,
                onError: () => setReduceMotion(!checked),
            },
        );
    };

    const themes: {
        value: AppearanceMode;
        label: string;
        icon: typeof Sun;
    }[] = [
        { value: 'light', label: 'Light', icon: Sun },
        { value: 'dark', label: 'Dark', icon: Moon },
        { value: 'system', label: 'Match my system', icon: Monitor },
    ];

    return (
        <SettingsShellLayout activeTab="appearance">
            <Head title="Settings — Appearance" />

            <div className="flex flex-col gap-6">
                {/* ------------------------------------------------------------- */}
                {/* Theme Shell */}
                {/* ------------------------------------------------------------- */}
                <Shell aria-labelledby="ap-t">
                    <ShellHead>
                        <div className="flex items-center gap-2">
                            <Monitor
                                className="size-4 text-primary"
                                aria-hidden="true"
                            />
                            <h2
                                id="ap-t"
                                className="text-base font-semibold text-foreground"
                            >
                                Theme
                            </h2>
                        </div>
                    </ShellHead>
                    <Inner>
                        <p className="mb-4 text-[13.5px] text-muted-foreground">
                            Choose how Okojie looks on this device.
                        </p>

                        <fieldset>
                            <legend className="sr-only">Theme selection</legend>
                            <div className="grid grid-cols-3 gap-2.5 max-sm:grid-cols-1">
                                {themes.map((themeOpt) => {
                                    const isSelected =
                                        appearance === themeOpt.value;
                                    const Icon = themeOpt.icon;

                                    return (
                                        <label
                                            key={themeOpt.value}
                                            className="group relative grid cursor-pointer gap-2.5 outline-none"
                                        >
                                            <input
                                                type="radio"
                                                name="theme-choice"
                                                value={themeOpt.value}
                                                checked={isSelected}
                                                onChange={() =>
                                                    updateAppearance(
                                                        themeOpt.value,
                                                    )
                                                }
                                                className="sr-only"
                                            />

                                            {/* Preview Card */}
                                            <div
                                                className={cn(
                                                    'h-[108px] overflow-hidden rounded-xl border border-border-strong transition-all duration-150',
                                                    isSelected
                                                        ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                                                        : 'group-hover:border-primary/50',
                                                )}
                                            >
                                                {themeOpt.value === 'light' && (
                                                    <div className="grid h-full grid-cols-[30%_1fr]">
                                                        <div className="grid content-start gap-1.5 bg-[#EFF0F3] p-2.5 pt-2">
                                                            <span className="block h-1.5 rounded-full bg-[#D7D9E0]" />
                                                            <span className="block h-1.5 rounded-full bg-[#D7D9E0]" />
                                                            <span className="block h-1.5 rounded-full bg-[#D7D9E0]" />
                                                        </div>
                                                        <div className="grid content-start gap-2 bg-[#F5F6F8] p-3">
                                                            <span className="block h-1.5 w-3/5 rounded-full bg-[#D7D9E0]" />
                                                            <span className="block h-[30px] rounded-md bg-white shadow-[0_0_0_1px_rgba(16,19,40,0.06)]" />
                                                            <span className="block h-[30px] rounded-md bg-white shadow-[0_0_0_1px_rgba(16,19,40,0.06)]" />
                                                        </div>
                                                    </div>
                                                )}

                                                {themeOpt.value === 'dark' && (
                                                    <div className="grid h-full grid-cols-[30%_1fr]">
                                                        <div className="grid content-start gap-1.5 bg-[#151519] p-2.5 pt-2">
                                                            <span className="block h-1.5 rounded-full bg-[#2A2A31]" />
                                                            <span className="block h-1.5 rounded-full bg-[#2A2A31]" />
                                                            <span className="block h-1.5 rounded-full bg-[#2A2A31]" />
                                                        </div>
                                                        <div className="grid content-start gap-2 bg-[#0F0F12] p-3">
                                                            <span className="block h-1.5 w-3/5 rounded-full bg-[#2A2A31]" />
                                                            <span className="block h-[30px] rounded-md bg-[#1B1B20]" />
                                                            <span className="block h-[30px] rounded-md bg-[#1B1B20]" />
                                                        </div>
                                                    </div>
                                                )}

                                                {themeOpt.value ===
                                                    'system' && (
                                                    <div className="h-full w-full [background:linear-gradient(105deg,#F5F6F8_50%,#0F0F12_50%)]" />
                                                )}
                                            </div>

                                            {/* Label */}
                                            <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                                                <Icon className="size-4 text-muted-foreground" />
                                                {themeOpt.label}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        </fieldset>
                    </Inner>
                </Shell>

                {/* ------------------------------------------------------------- */}
                {/* Display Shell */}
                {/* ------------------------------------------------------------- */}
                <Shell aria-labelledby="dn-t">
                    <ShellHead>
                        <div className="flex items-center gap-2">
                            <Sliders
                                className="size-4 text-primary"
                                aria-hidden="true"
                            />
                            <h2
                                id="dn-t"
                                className="text-base font-semibold text-foreground"
                            >
                                Display
                            </h2>
                        </div>
                    </ShellHead>
                    <Inner>
                        <div className="divide-y divide-border">
                            {/* Compact Tables Row */}
                            <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                                <div>
                                    <b className="block text-sm font-medium text-foreground">
                                        Compact tables
                                    </b>
                                    <small className="block text-[13px] text-muted-foreground">
                                        Fit more clients and leads on screen.
                                    </small>
                                </div>
                                <Switch
                                    checked={compactTables}
                                    onCheckedChange={handleCompactTablesChange}
                                    aria-label="Compact tables"
                                    data-test="compact-tables-switch"
                                />
                            </div>

                            {/* Reduce Motion Row */}
                            <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                                <div>
                                    <b className="block text-sm font-medium text-foreground">
                                        Reduce motion
                                    </b>
                                    <small className="block text-[13px] text-muted-foreground">
                                        Turn off sliding and fading animations.
                                    </small>
                                </div>
                                <Switch
                                    checked={reduceMotion}
                                    onCheckedChange={handleReduceMotionChange}
                                    aria-label="Reduce motion"
                                    data-test="reduce-motion-switch"
                                />
                            </div>
                        </div>
                    </Inner>
                </Shell>
            </div>
        </SettingsShellLayout>
    );
}

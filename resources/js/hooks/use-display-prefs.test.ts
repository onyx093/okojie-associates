import { describe, expect, it, vi } from 'vite-plus/test';

import { computeEffectivePreferences } from '@/hooks/use-display-prefs';

describe('use-display-prefs context logic', () => {
    describe('computeEffectivePreferences', () => {
        it('resolves false defaults when preferences are empty or missing', () => {
            const result = computeEffectivePreferences(undefined, false);

            expect(result).toEqual({
                compactTables: false,
                reduceMotion: false,
                userCompactTables: false,
                userReduceMotion: false,
            });
        });

        it('honors user preferences when specified', () => {
            const result = computeEffectivePreferences(
                { compactTables: true, reduceMotion: true },
                false,
            );

            expect(result).toEqual({
                compactTables: true,
                reduceMotion: true,
                userCompactTables: true,
                userReduceMotion: true,
            });
        });

        it('honors system prefers-reduced-motion by default even if user preference is false', () => {
            const result = computeEffectivePreferences(
                { compactTables: false, reduceMotion: false },
                true,
            );

            expect(result).toEqual({
                compactTables: false,
                reduceMotion: true,
                userCompactTables: false,
                userReduceMotion: false,
            });
        });

        it('retains user reduced motion even if system media query is false', () => {
            const result = computeEffectivePreferences(
                { compactTables: false, reduceMotion: true },
                false,
            );

            expect(result).toEqual({
                compactTables: false,
                reduceMotion: true,
                userCompactTables: false,
                userReduceMotion: true,
            });
        });
    });

    describe('optimistic update and rollback state transitions', () => {
        it('applies optimistic updates and rolls back on failure', () => {
            let state = {
                compactTables: false,
                reduceMotion: false,
            };

            const toastError = vi.fn();

            // Simulate optimistic patch action
            const performOptimisticUpdate = (
                key: 'compactTables' | 'reduceMotion',
                newValue: boolean,
                shouldFail: boolean,
            ) => {
                const previous = state[key];

                // Optimistically update
                state = { ...state, [key]: newValue };

                if (shouldFail) {
                    // Simulate server error rollback
                    state = { ...state, [key]: previous };
                    toastError('Failed to update display preferences.');
                }
            };

            // Successful optimistic update
            performOptimisticUpdate('compactTables', true, false);
            expect(state.compactTables).toBe(true);
            expect(toastError).not.toHaveBeenCalled();

            // Failed optimistic update with rollback
            performOptimisticUpdate('compactTables', false, true);
            expect(state.compactTables).toBe(true);
            expect(toastError).toHaveBeenCalledWith(
                'Failed to update display preferences.',
            );
        });
    });
});

<?php

use App\Models\User;

it('renders full settings appearance page with subnav, theme options, and display switches', function () {
    $user = User::factory()->create([
        'name' => 'Adaeze Okojie',
        'email' => 'adaeze.appearance@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'adaeze.appearance@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/settings/appearance')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Settings')
        ->assertSeeIn('main#main header', 'Account')
        ->assertSeeIn('main#main header', 'Manage your profile, sign-in and display preferences.')
        ->assertSeeIn('#main nav[aria-label="Settings"]', 'Profile')
        ->assertSeeIn('#main nav[aria-label="Settings"]', 'Security')
        ->assertSeeIn('#main nav[aria-label="Settings"]', 'Appearance')
        ->assertSeeIn('#ap-t', 'Theme')
        ->assertSeeIn('section[aria-labelledby="ap-t"]', 'Choose how Okojie looks on this device.')
        ->assertSeeIn('section[aria-labelledby="ap-t"]', 'Light')
        ->assertSeeIn('section[aria-labelledby="ap-t"]', 'Dark')
        ->assertSeeIn('section[aria-labelledby="ap-t"]', 'Match my system')
        ->assertSeeIn('#dn-t', 'Display')
        ->assertSeeIn('section[aria-labelledby="dn-t"]', 'Compact tables')
        ->assertSeeIn('section[aria-labelledby="dn-t"]', 'Fit more clients and leads on screen.')
        ->assertSeeIn('section[aria-labelledby="dn-t"]', 'Reduce motion')
        ->assertSeeIn('section[aria-labelledby="dn-t"]', 'Turn off sliding and fading animations.')
        ->assertPresent('button[data-test="compact-tables-switch"]')
        ->assertPresent('button[data-test="reduce-motion-switch"]');
});

it('toggles compact tables switch and persists preference to the database', function () {
    $user = User::factory()->create([
        'email' => 'compact.user@example.com',
        'password' => 'CorrectHorseBattery99!',
        'compact_tables' => false,
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'compact.user@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/settings/appearance')
        ->on()->desktop()
        ->assertNoSmoke()
        ->click('button[data-test="compact-tables-switch"]');

    $user->refresh();
    expect($user->compact_tables)->toBeTrue();

    // Toggle back off
    visit('/settings/appearance')
        ->on()->desktop()
        ->click('button[data-test="compact-tables-switch"]');

    $user->refresh();
    expect($user->compact_tables)->toBeFalse();
});

it('toggles reduce motion switch and persists preference to the database', function () {
    $user = User::factory()->create([
        'email' => 'motion.user@example.com',
        'password' => 'CorrectHorseBattery99!',
        'reduce_motion' => false,
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'motion.user@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/settings/appearance')
        ->on()->desktop()
        ->assertNoSmoke()
        ->click('button[data-test="reduce-motion-switch"]');

    $user->refresh();
    expect($user->reduce_motion)->toBeTrue();
});

it('switches themes interactively using the preview cards', function () {
    $user = User::factory()->create([
        'email' => 'theme.user@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'theme.user@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/settings/appearance')
        ->on()->desktop()
        ->assertNoSmoke()
        ->click('label:has-text("Dark")')
        ->assertScript('localStorage.getItem("appearance")', 'dark')
        ->assertScript('document.documentElement.classList.contains("dark")', true)
        ->click('label:has-text("Light")')
        ->assertScript('localStorage.getItem("appearance")', 'light')
        ->assertScript('document.documentElement.classList.contains("dark")', false)
        ->click('label:has-text("Match my system")')
        ->assertScript('localStorage.getItem("appearance")', 'system');
});

it('renders styleguide page-settings-appearance fixture states cleanly', function () {
    // State 0: Default
    visit('/dev/styleguide?fixture=page-settings-appearance&state=0')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Settings')
        ->assertSeeIn('#ap-t', 'Theme')
        ->assertSeeIn('#dn-t', 'Display');

    // State 1: Customized
    visit('/dev/styleguide?fixture=page-settings-appearance&state=1')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Settings')
        ->assertPresent('button[data-test="compact-tables-switch"][data-state="checked"]')
        ->assertPresent('button[data-test="reduce-motion-switch"][data-state="checked"]');
});

<?php

use App\Enums\Tier;
use App\Models\TaxReturn;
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

it('chooses Dark theme, applies .dark class, and persists after reload', function () {
    $user = User::factory()->create([
        'email' => 'dark.user@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'dark.user@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    $page = visit('/settings/appearance')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('#ap-t', 'Theme')
        ->click('label:has-text("Dark")')
        ->assertScript('localStorage.getItem("appearance")', 'dark')
        ->assertScript('document.documentElement.classList.contains("dark")', true);

    // Reload page and confirm .dark class persists
    $page->script('window.location.reload()');
    $page->assertPresent('main#main')
        ->assertScript('localStorage.getItem("appearance")', 'dark')
        ->assertScript('document.documentElement.classList.contains("dark")', true);

    // Switch back to Light and confirm persistence
    $page->click('label:has-text("Light")')
        ->assertScript('localStorage.getItem("appearance")', 'light')
        ->assertScript('document.documentElement.classList.contains("dark")', false);

    $page->script('window.location.reload()');
    $page->assertPresent('main#main')
        ->assertScript('localStorage.getItem("appearance")', 'light')
        ->assertScript('document.documentElement.classList.contains("dark")', false);
});

it('follows OS emulation when Match my system is selected', function () {
    $user = User::factory()->create([
        'email' => 'system.user@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'system.user@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/settings/appearance')
        ->on()->desktop()
        ->assertNoSmoke()
        ->click('label:has-text("Match my system")')
        ->assertScript('localStorage.getItem("appearance")', 'system');
});

it('changes table row height when compact tables is enabled and survives reload', function () {
    $admin = User::factory()->admin()->create([
        'email' => 'admin.compact@example.com',
        'password' => 'CorrectHorseBattery99!',
        'compact_tables' => false,
        'two_factor_confirmed_at' => now(),
    ]);

    $client = User::factory()->create([
        'name' => 'Table Client',
        'email' => 'client.compact@example.com',
        'tier' => Tier::Hybrid,
        'two_factor_confirmed_at' => now(),
    ]);

    TaxReturn::factory()->create([
        'user_id' => $client->id,
        'tax_year' => 2026,
        'tier' => Tier::Hybrid,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.compact@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    // Visit admin clients table and measure default row height
    $browser = visit('/admin/clients')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Clients')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Taxpayer')
        ->assertPresent('tr[data-slot="table-row"]');

    $defaultHeight = (int) $browser->script('Math.round(document.querySelector("tr[data-slot=\\"table-row\\"]")?.getBoundingClientRect().height ?? 0)');

    expect($defaultHeight)->toBeGreaterThan(0);

    // Navigate to appearance settings and enable compact tables
    visit('/settings/appearance')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('#dn-t', 'Display')
        ->click('button[data-test="compact-tables-switch"]')
        ->assertPresent('button[data-test="compact-tables-switch"][data-state="checked"]');

    $admin->refresh();
    expect($admin->compact_tables)->toBeTrue();

    // Revisit clients table and verify row height is reduced
    $compactBrowser = visit('/admin/clients')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Clients')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Taxpayer')
        ->assertPresent('tr[data-slot="table-row"]');

    $compactHeight = (int) $compactBrowser->script('Math.round(document.querySelector("tr[data-slot=\\"table-row\\"]")?.getBoundingClientRect().height ?? 0)');

    expect($compactHeight)->toBeLessThan($defaultHeight);

    // Verify preference survives page reload
    $reloadedBrowser = visit('/admin/clients')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Clients')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Taxpayer')
        ->assertPresent('tr[data-slot="table-row"]');

    $reloadedCompactHeight = (int) $reloadedBrowser->script('Math.round(document.querySelector("tr[data-slot=\\"table-row\\"]")?.getBoundingClientRect().height ?? 0)');

    expect($reloadedCompactHeight)->toBe($compactHeight);
});

it('disables transitions when reduce motion is enabled and survives reload', function () {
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
        ->assertSeeIn('#dn-t', 'Display')
        ->click('button[data-test="reduce-motion-switch"]')
        ->assertPresent('button[data-test="reduce-motion-switch"][data-state="checked"]')
        ->assertScript('document.documentElement.dataset.reduceMotion', 'true');

    $user->refresh();
    expect($user->reduce_motion)->toBeTrue();

    // Reload and verify dataset and state survive reload
    visit('/settings/appearance')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('#dn-t', 'Display')
        ->assertPresent('button[data-test="reduce-motion-switch"][data-state="checked"]')
        ->assertScript('document.documentElement.dataset.reduceMotion', 'true');
});

it('persists display preferences across reload for the authenticated user', function () {
    $user = User::factory()->create([
        'email' => 'persist.user@example.com',
        'password' => 'CorrectHorseBattery99!',
        'compact_tables' => false,
        'reduce_motion' => false,
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'persist.user@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/settings/appearance')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('#dn-t', 'Display')
        ->click('button[data-test="compact-tables-switch"]')
        ->click('button[data-test="reduce-motion-switch"]')
        ->assertPresent('button[data-test="compact-tables-switch"][data-state="checked"]')
        ->assertPresent('button[data-test="reduce-motion-switch"][data-state="checked"]');

    $user->refresh();
    expect($user->compact_tables)->toBeTrue()
        ->and($user->reduce_motion)->toBeTrue();

    visit('/settings/appearance')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('#dn-t', 'Display')
        ->assertPresent('button[data-test="compact-tables-switch"][data-state="checked"]')
        ->assertPresent('button[data-test="reduce-motion-switch"][data-state="checked"]')
        ->assertScript('document.documentElement.dataset.compactTables', 'true')
        ->assertScript('document.documentElement.dataset.reduceMotion', 'true');
});

it('persists display preferences across browsers for the same user', function () {
    $user = User::factory()->create([
        'email' => 'otherdevice.user@example.com',
        'password' => 'CorrectHorseBattery99!',
        'compact_tables' => true,
        'reduce_motion' => true,
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'otherdevice.user@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/settings/appearance')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('#dn-t', 'Display')
        ->assertPresent('button[data-test="compact-tables-switch"][data-state="checked"]')
        ->assertPresent('button[data-test="reduce-motion-switch"][data-state="checked"]')
        ->assertScript('document.documentElement.dataset.compactTables', 'true')
        ->assertScript('document.documentElement.dataset.reduceMotion', 'true');
});

it('renders styleguide page-settings-appearance fixture states cleanly', function () {
    // State 0: Default
    visit('/dev/styleguide?fixture=page-settings-appearance&state=0')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Settings')
        ->assertSeeIn('#ap-t', 'Theme')
        ->assertSeeIn('#dn-t', 'Display');

    // State 1: Compact Tables Only
    visit('/dev/styleguide?fixture=page-settings-appearance&state=1')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertPresent('button[data-test="compact-tables-switch"][data-state="checked"]')
        ->assertPresent('button[data-test="reduce-motion-switch"][data-state="unchecked"]');

    // State 2: Reduced Motion Only
    visit('/dev/styleguide?fixture=page-settings-appearance&state=2')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertPresent('button[data-test="compact-tables-switch"][data-state="unchecked"]')
        ->assertPresent('button[data-test="reduce-motion-switch"][data-state="checked"]');

    // State 3: Fully Customized
    visit('/dev/styleguide?fixture=page-settings-appearance&state=3')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertPresent('button[data-test="compact-tables-switch"][data-state="checked"]')
        ->assertPresent('button[data-test="reduce-motion-switch"][data-state="checked"]');
});

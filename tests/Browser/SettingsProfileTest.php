<?php

use App\Models\User;

it('renders full settings profile page with subnav, form fields, and danger zone', function () {
    $user = User::factory()->create([
        'name' => 'Adaeze Okojie',
        'email' => 'adaeze.profile@example.com',
        'title' => 'Enrolled Agent',
        'office' => 'germantown-ave',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'adaeze.profile@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/settings/profile')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Settings')
        ->assertSeeIn('main#main header', 'Account')
        ->assertSeeIn('main#main header', 'Manage your profile, sign-in and display preferences.')
        ->assertSeeIn('#main nav[aria-label="Settings"]', 'Profile')
        ->assertSeeIn('#main nav[aria-label="Settings"]', 'Security')
        ->assertSeeIn('#main nav[aria-label="Settings"]', 'Appearance')
        ->assertSeeIn('section[aria-labelledby="pf-t"]', 'Profile')
        ->assertSeeIn('section[aria-labelledby="pf-t"]', 'Your name and email as clients and colleagues see them.')
        ->assertValue('#name', 'Adaeze Okojie')
        ->assertValue('#title', 'Enrolled Agent')
        ->assertValue('#email', 'adaeze.profile@example.com')
        ->assertSeeIn('#dz-t', 'Delete account')
        ->assertSeeIn('button[data-test="delete-user-button"]', 'Delete account');
});

it('updates profile information including title and office', function () {
    $user = User::factory()->create([
        'name' => 'Original Name',
        'email' => 'original.profile@example.com',
        'title' => 'Tax Associate',
        'office' => 'germantown-ave',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'original.profile@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/settings/profile')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#name', 'Adaeze Okojie CPA')
        ->fill('#title', 'Lead Tax Strategist')
        ->select('#office', 'w-chelten-ave')
        ->click('button:has-text("Save changes")')
        ->assertPathIs('/settings/profile')
        ->assertValue('#name', 'Adaeze Okojie CPA')
        ->assertValue('#title', 'Lead Tax Strategist');

    $user->refresh();
    expect($user->name)->toBe('Adaeze Okojie CPA');
    expect($user->title)->toBe('Lead Tax Strategist');
    expect($user->office)->toBe('w-chelten-ave');
});

it('opens delete account confirmation dialog and allows cancellation', function () {
    $user = User::factory()->create([
        'name' => 'Safe Keeper',
        'email' => 'safekeeper@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'safekeeper@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/settings/profile')
        ->on()->desktop()
        ->assertNoSmoke()
        ->click('button[data-test="delete-user-button"]')
        ->assertSee('Are you sure you want to delete your account?')
        ->assertSee('Once your account is deleted, all of its resources and data will be permanently deleted.')
        ->click('div[role="dialog"] button:has-text("Cancel")')
        ->assertPathIs('/settings/profile');

    expect($user->fresh())->not->toBeNull();
});

it('shows only name, email, and avatar for client users without title or office (D-09)', function () {
    $client = User::factory()->create([
        'name' => 'Regular Taxpayer',
        'email' => 'regular.client@example.com',
        'title' => null,
        'office' => null,
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'regular.client@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/settings/profile')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-labelledby="pf-t"]', 'Profile')
        ->assertValue('#name', 'Regular Taxpayer')
        ->assertValue('#email', 'regular.client@example.com')
        ->assertPresent('input[type="file"]')
        ->assertNotPresent('#title')
        ->assertNotPresent('#office');
});

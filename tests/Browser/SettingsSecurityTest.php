<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;

it('renders full settings security page with subnav, password section, two-factor section, and devices section', function () {
    $user = User::factory()->create([
        'name' => 'Adaeze Okojie',
        'email' => 'adaeze.security@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'adaeze.security@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/user/confirm-password')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Confirm password")');

    visit('/settings/security')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Settings')
        ->assertSeeIn('main#main header', 'Account')
        ->assertSeeIn('main#main header', 'Manage your profile, sign-in and display preferences.')
        ->assertSeeIn('#main nav[aria-label="Settings"]', 'Profile')
        ->assertSeeIn('#main nav[aria-label="Settings"]', 'Security')
        ->assertSeeIn('#main nav[aria-label="Settings"]', 'Appearance')
        ->assertSeeIn('#pw-t', 'Update password')
        ->assertSeeIn('section[aria-labelledby="pw-t"]', 'Use a long, random password: at least 12 characters.')
        ->assertPresent('#current_password')
        ->assertPresent('#password')
        ->assertPresent('#password_confirmation')
        ->assertSeeIn('button[data-test="update-password-button"]', 'Update password')
        ->assertSeeIn('section[aria-labelledby="mfa-t"]', 'Two-factor authentication')
        ->assertSeeIn('section[aria-labelledby="mfa-t"]', 'Authenticator app')
        ->assertSeeIn('section[aria-labelledby="mfa-t"]', 'Passkeys')
        ->assertSeeIn('section[aria-labelledby="ss-t"]', 'Signed-in devices');
});

it('shows validation error when updating password with incorrect current password', function () {
    $user = User::factory()->create([
        'name' => 'Kelechi Okojie',
        'email' => 'kelechi.pw@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'kelechi.pw@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/user/confirm-password')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Confirm password")');

    visit('/settings/security')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#current_password', 'WrongPassword123!')
        ->fill('#password', 'SuperSecret999!')
        ->fill('#password_confirmation', 'SuperSecret999!')
        ->click('button[data-test="update-password-button"]')
        ->assertSee('The password is incorrect.');
});

it('opens sign out others confirmation modal dialog and allows cancellation', function () {
    $user = User::factory()->create([
        'name' => 'Multi Device User',
        'email' => 'multidevice@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    // Insert a second session so "Sign out others" is enabled
    DB::table('sessions')->insert([
        'id' => str_repeat('z', 40),
        'user_id' => $user->id,
        'ip_address' => '198.51.100.25',
        'user_agent' => 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_3 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
        'payload' => base64_encode(serialize([])),
        'last_activity' => time() - 3600,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'multidevice@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/user/confirm-password')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Confirm password")');

    visit('/settings/security')
        ->on()->desktop()
        ->assertNoSmoke()
        ->click('section[aria-labelledby="ss-t"] button:has-text("Sign out others")')
        ->assertSee('Sign out of other devices')
        ->assertSee('Please enter your password to sign out of all other active browser sessions across your devices.')
        ->assertPresent('#signout_current_password')
        ->click('div[role="dialog"] button:has-text("Cancel")')
        ->assertPathIs('/settings/security');
});

it('renders styleguide page-settings-security fixture states cleanly', function () {
    // State 0: Full Security (2FA On, Passkeys, Multiple Sessions)
    visit('/dev/styleguide?fixture=page-settings-security&state=0')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Settings')
        ->assertSeeIn('section[aria-labelledby="mfa-t"]', 'Two-factor authentication')
        ->assertSeeIn('section[aria-labelledby="mfa-t"] span[data-slot="badge"]', 'On')
        ->assertSeeIn('section[aria-labelledby="mfa-t"]', 'MacBook Pro (Touch ID)')
        ->assertSeeIn('section[aria-labelledby="mfa-t"]', 'YubiKey 5C NFC')
        ->assertSeeIn('section[aria-labelledby="ss-t"]', 'Signed-in devices')
        ->assertSeeIn('section[aria-labelledby="ss-t"]', 'Chrome on macOS')
        ->assertSeeIn('section[aria-labelledby="ss-t"]', 'Safari on iPhone')
        ->assertSeeIn('section[aria-labelledby="ss-t"]', 'Active now');

    // State 1: Minimal Security (2FA Off, No Passkeys, Current Device Only)
    visit('/dev/styleguide?fixture=page-settings-security&state=1')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-labelledby="mfa-t"] span[data-slot="badge"]', 'Off')
        ->assertSeeIn('section[aria-labelledby="mfa-t"]', 'Set up');

    // State 3: Features Disabled (Password & Current Session Only)
    visit('/dev/styleguide?fixture=page-settings-security&state=3')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('#pw-t', 'Update password')
        ->assertMissing('section[aria-labelledby="mfa-t"]')
        ->assertSeeIn('section[aria-labelledby="ss-t"]', 'Signed-in devices');
});

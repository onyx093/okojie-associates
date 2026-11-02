<?php

use App\Enums\ReferralStatus;
use App\Enums\Tier;
use App\Models\Referral;
use App\Models\User;

it('renders full admin referrals directory with totals metrics, status tabs, and rows', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Adaeze Okojie',
        'email' => 'admin.referrals@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $referrer1 = User::factory()->create([
        'name' => 'Denise Robinson',
        'email' => 'denise.robinson@example.com',
        'tier' => Tier::Hybrid,
        'two_factor_confirmed_at' => now(),
    ]);

    $friend1 = User::factory()->create([
        'name' => 'Marcus Thompson',
        'email' => 'marcus.t@example.com',
        'tier' => Tier::PremiumRemote,
        'two_factor_confirmed_at' => now(),
    ]);

    // Filed referral with reward (visible on default 'Ready to reward' tab)
    Referral::factory()->create([
        'referrer_id' => $referrer1->id,
        'friend_user_id' => $friend1->id,
        'friend_name' => 'Marcus Thompson',
        'friend_email' => 'marcus.t@example.com',
        'status' => ReferralStatus::Filed,
        'reward_cents' => 5000,
    ]);

    $referrer2 = User::factory()->create([
        'name' => 'Alicia Morgan',
        'email' => 'alicia.m@example.com',
        'two_factor_confirmed_at' => now(),
    ]);

    // Signed up referral (not filed yet)
    Referral::factory()->create([
        'referrer_id' => $referrer2->id,
        'friend_user_id' => null,
        'friend_name' => 'Sofia Lopez',
        'friend_email' => 'sofia.lopez@example.com',
        'status' => ReferralStatus::SignedUp,
        'reward_cents' => null,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.referrals@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/referrals')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Referrals')
        ->assertSeeIn('main#main header', 'Workspace')
        ->assertSeeIn('main#main header', 'Every client referral and its reward.')
        ->assertSeeIn('section[aria-label="Referral totals"]', 'Invites sent')
        ->assertSeeIn('section[aria-label="Referral totals"]', 'Signed up')
        ->assertSeeIn('section[aria-label="Referral totals"]', 'Filed')
        ->assertSeeIn('section[aria-label="Referral totals"]', 'Rewards paid')
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'All referrals')
        ->assertSeeIn('nav[aria-label="Filter navigation"]', 'Ready to reward')
        ->assertSeeIn('nav[aria-label="Filter navigation"]', 'All')
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'Denise Robinson')
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'Marcus Thompson')
        ->assertSeeIn('section[aria-labelledby="ref-title"]', '$50.00')
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'Mark rewarded')
        ->assertDontSee('Sofia Lopez');
});

it('switches between status tabs on referrals page', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Tab Switcher',
        'email' => 'admin.tabswitch@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $referrer = User::factory()->create([
        'name' => 'Brian Nguyen',
        'email' => 'brian.nguyen@example.com',
        'two_factor_confirmed_at' => now(),
    ]);

    // 1 filed referral
    Referral::factory()->create([
        'referrer_id' => $referrer->id,
        'friend_name' => 'Kwame Asante',
        'friend_email' => 'kwame.asante@example.com',
        'status' => ReferralStatus::Filed,
        'reward_cents' => 2500,
    ]);

    // 1 sent invitation
    Referral::factory()->create([
        'referrer_id' => $referrer->id,
        'friend_name' => 'Emeka Obi',
        'friend_email' => 'emeka.obi@example.com',
        'status' => ReferralStatus::Sent,
        'reward_cents' => null,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.tabswitch@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/referrals')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'Kwame Asante')
        ->assertDontSee('Emeka Obi')
        ->click('a:has-text("All")')
        ->assertPathIs('/admin/referrals')
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'Kwame Asante')
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'Emeka Obi');
});

it('opens reward confirmation dialog and marks referral as rewarded', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Reward Payer',
        'email' => 'admin.rewardpayer@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $referrer = User::factory()->create([
        'name' => 'Denise Robinson',
        'email' => 'denise.robinson@example.com',
        'two_factor_confirmed_at' => now(),
    ]);

    $friend = User::factory()->create([
        'name' => 'Marcus Thompson',
        'email' => 'marcus.t@example.com',
        'tier' => Tier::PremiumRemote,
        'two_factor_confirmed_at' => now(),
    ]);

    $referral = Referral::factory()->create([
        'referrer_id' => $referrer->id,
        'friend_user_id' => $friend->id,
        'friend_name' => 'Marcus Thompson',
        'friend_email' => 'marcus.t@example.com',
        'status' => ReferralStatus::Filed,
        'reward_cents' => 5000,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.rewardpayer@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/referrals')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'Marcus Thompson')
        ->click('button:has-text("Mark rewarded")')
        ->assertSee('Mark as rewarded?')
        ->assertSee('This records a $50.00 payout to Denise Robinson, based on their friend’s tier. Send the reward before you confirm.')
        ->click('div[role="dialog"] button:has-text("Mark as rewarded")');

    $referral->refresh();
    expect($referral->status)->toBe(ReferralStatus::Rewarded);
    expect($referral->reward_cents)->toBe(5000);

    visit('/admin/referrals?status=all')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'Marcus Thompson')
        ->assertSeeIn('section[aria-labelledby="ref-title"] td:last-child', 'Rewarded');
});

it('renders clean empty state when there are no referrals recorded', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Zero Referrals',
        'email' => 'admin.zerorefs@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.zerorefs@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/referrals')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-label="Referral totals"]', 'Invites sent')
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'No referrals recorded yet')
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'When clients share their link or send invites from their portal, referrals appear here.');
});

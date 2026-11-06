<?php

use App\Enums\InvoiceStatus;
use App\Enums\ReturnStatus;
use App\Enums\Role;
use App\Enums\Tier;
use App\Models\Invoice;
use App\Models\TaxReturn;
use App\Models\User;

it('renders admin clients directory with metrics, scopes, and full client rows', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Staff',
        'email' => 'admin.clients@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $preparer = User::factory()->preparer()->create([
        'name' => 'Adaeze Okojie',
        'email' => 'adaeze@example.com',
        'two_factor_confirmed_at' => now(),
    ]);

    $client = User::factory()->create([
        'name' => 'Denise Robinson',
        'email' => 'denise.robinson@example.com',
        'phone' => '267-555-0118',
        'tier' => Tier::Hybrid,
        'two_factor_confirmed_at' => now(),
    ]);

    $taxReturn = TaxReturn::factory()->create([
        'user_id' => $client->id,
        'tax_year' => 2026,
        'tier' => Tier::Hybrid,
        'status' => ReturnStatus::ReadyForReview,
        'preparer_id' => $preparer->id,
    ]);

    Invoice::factory()->create([
        'tax_return_id' => $taxReturn->id,
        'amount_cents' => 27500,
        'status' => InvoiceStatus::Open,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.clients@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/clients')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Clients')
        ->assertSeeIn('main#main header', 'Workspace')
        ->assertSee('filing season')
        ->assertSeeIn('main#main header', 'Export')
        ->assertSeeIn('main#main header', 'Invite a client')
        ->assertSeeIn('section[aria-label="Season at a glance"]', 'In preparation')
        ->assertSeeIn('section[aria-label="Season at a glance"]', 'Waiting on signature')
        ->assertSeeIn('section[aria-label="Season at a glance"]', 'Unpaid invoices')
        ->assertSeeIn('section[aria-label="Season at a glance"]', 'E-filed')
        ->assertSeeIn('#tbl-title', 'All clients')
        ->assertSeeIn('section[aria-labelledby="tbl-title"]', 'Assigned to me')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Taxpayer')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Tier')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Return status')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Preparer')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Invoice')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Denise Robinson')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'denise.robinson@example.com')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Hybrid')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Ready for review')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Adaeze Okojie')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', '$275.00')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Open')
        ->click('a:has-text("Denise Robinson")')
        ->assertPathIs("/admin/clients/{$client->id}");
});

it('switches scopes between assigned to me and all clients', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Scoper',
        'email' => 'admin.scope@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $clientAssigned = User::factory()->create([
        'name' => 'Assigned Person',
        'email' => 'assigned@example.com',
        'tier' => Tier::Hybrid,
        'two_factor_confirmed_at' => now(),
    ]);
    TaxReturn::factory()->create([
        'user_id' => $clientAssigned->id,
        'tax_year' => 2026,
        'preparer_id' => $admin->id,
        'status' => ReturnStatus::InPreparation,
    ]);

    $clientUnassigned = User::factory()->create([
        'name' => 'Other Person',
        'email' => 'other@example.com',
        'tier' => Tier::UploadAndGo,
        'two_factor_confirmed_at' => now(),
    ]);
    TaxReturn::factory()->create([
        'user_id' => $clientUnassigned->id,
        'tax_year' => 2026,
        'preparer_id' => null,
        'status' => ReturnStatus::IntakeReceived,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.scope@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/clients')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Assigned Person')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Other Person')
        ->click('a:has-text("Assigned to me")')
        ->assertQueryStringHas('scope', 'mine')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Assigned Person')
        ->assertDontSeeIn('section[aria-labelledby="tbl-title"] table', 'Other Person')
        ->click('a:has-text("All clients")')
        ->assertQueryStringHas('scope', 'all')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Assigned Person')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Other Person');
});

it('searches and filters clients with clear filters button', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Filterer',
        'email' => 'admin.filter@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $clientA = User::factory()->create([
        'name' => 'Denise Robinson',
        'email' => 'denise@example.com',
        'tier' => Tier::Hybrid,
        'two_factor_confirmed_at' => now(),
    ]);
    TaxReturn::factory()->create([
        'user_id' => $clientA->id,
        'tax_year' => 2026,
        'status' => ReturnStatus::ReadyForReview,
    ]);

    $clientB = User::factory()->create([
        'name' => 'Marcus Thompson',
        'email' => 'marcus@example.com',
        'tier' => Tier::UploadAndGo,
        'two_factor_confirmed_at' => now(),
    ]);
    TaxReturn::factory()->create([
        'user_id' => $clientB->id,
        'tax_year' => 2026,
        'status' => ReturnStatus::EFiled,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.filter@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/clients')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('input[placeholder="Search name, email or phone"]', 'Marcus')
        ->wait(500)
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Marcus Thompson')
        ->assertDontSeeIn('section[aria-labelledby="tbl-title"] table', 'Denise Robinson')
        ->click('button:has-text("Clear filters")')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Denise Robinson')
        ->assertSeeIn('section[aria-labelledby="tbl-title"] table', 'Marcus Thompson');
});

it('opens invite client dialog and sends invitation successfully', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Inviter',
        'email' => 'admin.inviter@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.inviter@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/clients')
        ->on()->desktop()
        ->assertNoSmoke()
        ->click('main#main header button:has-text("Invite a client")')
        ->assertSeeIn('[data-slot="dialog-content"]', 'Invite a client')
        ->fill('#invite-name', 'Brand New Taxpayer')
        ->fill('#invite-email', 'brand.new@example.com')
        ->select('#invite-tier', 'premium_remote')
        ->click('button[type="submit"]:has-text("Send invitation")')
        ->assertPathBeginsWith('/admin/clients/')
        ->assertSee('Invitation sent to Brand New Taxpayer');

    $invited = User::where('email', 'brand.new@example.com')->first();
    expect($invited)->not->toBeNull()
        ->and($invited->role)->toBe(Role::Client)
        ->and($invited->tier)->toBe(Tier::PremiumRemote);
});

it('renders empty directory and empty search states cleanly', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Empty',
        'email' => 'admin.empty@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.empty@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/clients')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSee('No clients yet')
        ->assertSee('Convert a lead or invite a client, and their return will show up here.')
        ->assertPresent('button:has-text("Invite a client")')
        ->assertPresent('a:has-text("Review leads")');
});

it('renders styleguide admin clients fixture states cleanly', function () {
    // State 0: Data state
    visit('/dev/styleguide?fixture=page-admin-clients&state=0')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Clients')
        ->assertSee('Denise Robinson')
        ->assertSee('Marcus Thompson')
        ->assertSee('$3,480')
        ->assertSee('E-filed');

    // State 1: Filtered / empty search
    visit('/dev/styleguide?fixture=page-admin-clients&state=1')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSee('No matching clients')
        ->assertSee('Clear filters');

    // State 2: Completely empty
    visit('/dev/styleguide?fixture=page-admin-clients&state=2')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSee('No clients yet')
        ->assertSee('Review leads');

    // State 3: Zero metrics
    visit('/dev/styleguide?fixture=page-admin-clients&state=3')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSee('No data yet');
});

it('has no serious or critical accessibility issues on the admin clients directory page', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Staff A11y',
        'email' => 'admin.a11y@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    visit('/login')
        ->on()->desktop()
        ->fill('#email', 'admin.a11y@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/clients')
        ->on()->desktop()
        ->assertNoAccessibilityIssues(1);
});

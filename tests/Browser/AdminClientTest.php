<?php

use App\Enums\ApptFormat;
use App\Enums\ApptStatus;
use App\Enums\InvoiceStatus;
use App\Enums\ReturnStatus;
use App\Enums\Tier;
use App\Models\Appointment;
use App\Models\Document;
use App\Models\Invoice;
use App\Models\Message;
use App\Models\Referral;
use App\Models\TaxReturn;
use App\Models\User;

it('renders full admin client detail workspace', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Adaeze Okojie',
        'email' => 'adaeze@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $client = User::factory()->create([
        'name' => 'Denise Robinson',
        'email' => 'denise.robinson@example.com',
        'phone' => '267-555-0118',
        'tier' => Tier::Hybrid,
        'referral_code' => 'DENISE-R',
        'two_factor_confirmed_at' => now(),
    ]);

    $taxReturn = TaxReturn::factory()->create([
        'user_id' => $client->id,
        'tax_year' => 2026,
        'tier' => Tier::Hybrid,
        'status' => ReturnStatus::ReadyForReview,
        'preparer_id' => $admin->id,
        'return_summary' => [
            'federal' => [
                'result' => 'refund',
                'amount_cents' => 241800,
            ],
            'state' => [
                'code' => 'PA',
                'result' => 'refund',
                'amount_cents' => 34000,
            ],
            'bank_last4' => '1234',
            'filing_status' => 'single',
            'filing_method' => 'e-file',
            'forms' => [
                ['name' => 'Form 1040', 'pages' => 2, 'document_id' => null],
            ],
        ],
    ]);

    Invoice::factory()->create([
        'tax_return_id' => $taxReturn->id,
        'amount_cents' => 27500,
        'status' => InvoiceStatus::Open,
    ]);

    Document::factory()->create([
        'user_id' => $client->id,
        'filename' => 'W2_Temple.pdf',
        'scan_status' => 'clean',
    ]);

    Appointment::factory()->create([
        'user_id' => $client->id,
        'topic' => 'Question about 1098-T',
        'format' => ApptFormat::Phone,
        'status' => ApptStatus::Requested,
    ]);

    Message::create([
        'from_user_id' => $admin->id,
        'to_user_id' => $client->id,
        'body' => 'I have reviewed your 1098-T and started your return.',
    ]);

    Referral::factory()->create([
        'referrer_id' => $client->id,
        'friend_name' => 'Marcus Robinson',
        'friend_email' => 'marcus@example.com',
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'adaeze@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit("/admin/clients/{$client->id}")
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Denise Robinson')
        ->assertSeeIn('main#main', 'All clients')
        ->assertSeeIn('main#main header', 'Hybrid')
        ->assertSeeIn('main#main header', 'denise.robinson@example.com')
        ->assertSeeIn('main#main header', '267-555-0118')
        ->assertSeeIn('section[aria-labelledby="stage-title"]', '2026 return')
        ->assertSeeIn('section[aria-labelledby="stage-title"] [data-slot="shell-head"]', 'Ready for review')
        ->assertSeeIn('section[aria-labelledby="stage-title"]', 'Mark as e-signed')
        ->assertSeeIn('section[aria-labelledby="stage-title"]', 'Move back')
        ->assertSeeIn('section[aria-labelledby="summary-title"]', 'Prepared return summary')
        ->assertSeeIn('section[aria-labelledby="docs-title"]', 'Uploaded documents')
        ->assertSeeIn('section[aria-labelledby="docs-title"] table', 'W2_Temple.pdf')
        ->assertSeeIn('section[aria-labelledby="msg-title"]', 'Messages to client')
        ->assertSeeIn('section[aria-labelledby="msg-title"]', 'I have reviewed your 1098-T')
        ->assertSeeIn('section[aria-labelledby="inv-title"]', 'Invoice')
        ->assertSeeIn('section[aria-labelledby="inv-title"]', '$275.00')
        ->assertSeeIn('section[aria-labelledby="appt-title"]', 'Appointments')
        ->assertSeeIn('section[aria-labelledby="appt-title"]', 'Question about 1098-T')
        ->assertSeeIn('section[aria-labelledby="hist-title"]', 'Status history')
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'Referrals')
        ->assertSeeIn('section[aria-labelledby="ref-title"]', 'DENISE-R');
});

it('displays special outside-portal copy when advancing to e-signed', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Advancer',
        'email' => 'admin.advance@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $client = User::factory()->create([
        'name' => 'Denise Robinson',
        'email' => 'denise.advance@example.com',
        'tier' => Tier::Hybrid,
        'two_factor_confirmed_at' => now(),
    ]);

    $taxReturn = TaxReturn::factory()->create([
        'user_id' => $client->id,
        'tax_year' => 2026,
        'status' => ReturnStatus::ReadyForReview,
        'preparer_id' => $admin->id,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.advance@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit("/admin/clients/{$client->id}")
        ->on()->desktop()
        ->assertNoSmoke()
        ->click('button:has-text("Mark as e-signed")')
        ->assertSee('Only do this if Denise Robinson signed Form 8879 outside the portal. The client will be notified.')
        ->click('div[role="alertdialog"] button:has-text("Mark as e-signed")')
        ->assertPathIs("/admin/clients/{$client->id}")
        ->assertSeeIn('section[aria-labelledby="stage-title"] [data-slot="shell-head"]', 'E-signed');
});

it('requires a mandatory reason when moving back a return', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Reverser',
        'email' => 'admin.reverse@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $client = User::factory()->create([
        'name' => 'Client To Reverse',
        'email' => 'client.reverse@example.com',
        'two_factor_confirmed_at' => now(),
    ]);

    $taxReturn = TaxReturn::factory()->create([
        'user_id' => $client->id,
        'tax_year' => 2026,
        'status' => ReturnStatus::ReadyForReview,
        'preparer_id' => $admin->id,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.reverse@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit("/admin/clients/{$client->id}")
        ->on()->desktop()
        ->assertNoSmoke()
        ->click('button:has-text("Move back")')
        ->assertSee('Move back to In preparation?')
        ->assertSee('A reason is required and is kept in the history.')
        ->fill('#reason', 'Missing 1098-T page 2, rechecking education credit.')
        ->click('div[role="alertdialog"] button:has-text("Move back")')
        ->assertPathIs("/admin/clients/{$client->id}")
        ->assertSeeIn('section[aria-labelledby="stage-title"]', 'In preparation')
        ->assertSeeIn('section[aria-labelledby="hist-title"]', 'Missing 1098-T page 2, rechecking education credit.');
});

it('updates fee amount and marks invoice paid offline', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Invoicer',
        'email' => 'admin.invoice@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $client = User::factory()->create([
        'name' => 'Invoiced Client',
        'email' => 'invoiced.client@example.com',
        'two_factor_confirmed_at' => now(),
    ]);

    $taxReturn = TaxReturn::factory()->create([
        'user_id' => $client->id,
        'tax_year' => 2026,
        'status' => ReturnStatus::InPreparation,
        'preparer_id' => $admin->id,
    ]);

    Invoice::factory()->create([
        'tax_return_id' => $taxReturn->id,
        'amount_cents' => 22500,
        'status' => InvoiceStatus::Open,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.invoice@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit("/admin/clients/{$client->id}")
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-labelledby="inv-title"]', '$225.00')
        ->fill('#fee', '320.00')
        ->click('button:has-text("Update fee")')
        ->assertPathIs("/admin/clients/{$client->id}")
        ->assertSeeIn('section[aria-labelledby="inv-title"]', '$320.00')
        ->click('button:has-text("Mark paid offline")')
        ->assertSee('Mark this invoice as paid?')
        ->click('div[role="alertdialog"] button:has-text("Mark as paid")')
        ->assertPathIs("/admin/clients/{$client->id}")
        ->assertSeeIn('section[aria-labelledby="inv-title"]', 'Paid offline');
});

it('confirms an appointment with scheduled time and join URL', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Scheduler',
        'email' => 'admin.scheduler@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $client = User::factory()->create([
        'name' => 'Appt Client',
        'email' => 'appt.client@example.com',
        'two_factor_confirmed_at' => now(),
    ]);

    TaxReturn::factory()->create([
        'user_id' => $client->id,
        'preparer_id' => $admin->id,
    ]);

    Appointment::factory()->create([
        'user_id' => $client->id,
        'topic' => 'Review call',
        'format' => ApptFormat::Video,
        'status' => ApptStatus::Requested,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.scheduler@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit("/admin/clients/{$client->id}")
        ->on()->desktop()
        ->assertNoSmoke()
        ->click('section[aria-labelledby="appt-title"] button:has-text("Confirm")')
        ->assertSee('Confirm appointment')
        ->fill('input[type="url"]', 'https://meet.google.com/abc-defg-hij')
        ->click('div[role="alertdialog"] button:has-text("Confirm appointment")')
        ->assertPathIs("/admin/clients/{$client->id}")
        ->assertSeeIn('section[aria-labelledby="appt-title"]', 'Confirmed')
        ->assertSeeIn('section[aria-labelledby="appt-title"]', 'Join call');
});

it('disables download button for infected documents', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Scanner',
        'email' => 'admin.scanner@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $client = User::factory()->create([
        'name' => 'Infected Document Client',
        'email' => 'infected.client@example.com',
        'two_factor_confirmed_at' => now(),
    ]);

    TaxReturn::factory()->create([
        'user_id' => $client->id,
        'preparer_id' => $admin->id,
    ]);

    Document::factory()->create([
        'user_id' => $client->id,
        'filename' => 'receipts_bundle.zip',
        'scan_status' => 'infected',
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.scanner@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit("/admin/clients/{$client->id}")
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-labelledby="docs-title"] table', 'receipts_bundle.zip')
        ->assertSeeIn('section[aria-labelledby="docs-title"] table', 'Infected')
        ->assertPresent('button[aria-label="Blocked"][disabled]');
});

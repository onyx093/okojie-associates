<?php

use App\Enums\LeadKind;
use App\Enums\LeadStatus;
use App\Enums\Role;
use App\Enums\Tier;
use App\Models\Lead;
use App\Models\User;

it('renders full admin leads directory with status tabs, rows, and export link', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Adaeze Okojie',
        'email' => 'admin.leads@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $quoteLead = Lead::factory()->create([
        'kind' => LeadKind::Quote,
        'name' => 'Kwame Asante',
        'email' => 'kwame.asante@example.com',
        'phone' => '(215) 555-0190',
        'tier_interest' => Tier::PremiumRemote->value,
        'situation' => 'Self-employed photographer, rental property in Delaware.',
        'ref_code' => 'DENISE-R',
        'status' => LeadStatus::New,
        'notes' => null,
    ]);

    $consultLead = Lead::factory()->create([
        'kind' => LeadKind::Consult,
        'name' => 'Grace Mensah',
        'email' => 'grace.mensah@example.com',
        'phone' => '(410) 555-0133',
        'preferred_date' => now()->addDays(5),
        'status' => LeadStatus::New,
        'notes' => 'Called once, left voicemail.',
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.leads@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/leads')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Leads')
        ->assertSeeIn('main#main header', 'Workspace')
        ->assertSeeIn('main#main header', 'Export CSV')
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'Inquiries')
        ->assertSeeIn('nav[aria-label="Filter navigation"]', 'New')
        ->assertSeeIn('nav[aria-label="Filter navigation"]', 'Contacted')
        ->assertSeeIn('nav[aria-label="Filter navigation"]', 'Converted')
        ->assertSeeIn('nav[aria-label="Filter navigation"]', 'Closed')
        ->assertSeeIn('nav[aria-label="Filter navigation"]', 'All')
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'Kwame Asante')
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'kwame.asante@example.com')
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'Quote request')
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'Premium Remote')
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'Grace Mensah')
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'Consultation')
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'Called once, left voicemail.');
});

it('filters leads by status tab', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Tab Filter',
        'email' => 'admin.tabs@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $newLead = Lead::factory()->create([
        'name' => 'New Lead Person',
        'email' => 'new.lead@example.com',
        'status' => LeadStatus::New,
    ]);

    $contactedLead = Lead::factory()->create([
        'name' => 'Contacted Lead Person',
        'email' => 'contacted.lead@example.com',
        'status' => LeadStatus::Contacted,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.tabs@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/leads?status=new')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'New Lead Person')
        ->assertDontSee('Contacted Lead Person')
        ->click('a:has-text("Contacted")')
        ->assertPathIs('/admin/leads')
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'Contacted Lead Person')
        ->assertDontSee('New Lead Person');
});

it('updates internal notes on a lead', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Notes',
        'email' => 'admin.notes@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $lead = Lead::factory()->create([
        'name' => 'Daniel Park',
        'email' => 'daniel.park@example.com',
        'status' => LeadStatus::New,
        'notes' => null,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.notes@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/leads')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'Daniel Park')
        ->click('button:has-text("Add note")')
        ->assertSee('Lead Notes: Daniel Park')
        ->fill('#lead-notes', 'Needs assistance with 1098-T scholarship reporting.')
        ->click('div[role="dialog"] button:has-text("Save Notes")')
        ->assertPathIs('/admin/leads')
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'Needs assistance with 1098-T scholarship reporting.');
});

it('marks a lead as contacted', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Contacted',
        'email' => 'admin.contacted@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $lead = Lead::factory()->create([
        'name' => 'Ruth Adeyemi',
        'email' => 'ruth.adeyemi@example.com',
        'status' => LeadStatus::New,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.contacted@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/leads')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'Ruth Adeyemi')
        ->click('button:has-text("Contacted")')
        ->assertPathIs('/admin/leads')
        ->assertSeeIn('span[data-slot="badge"]', 'Contacted');
});

it('converts a lead to client using decision D-12 copy and preparer assignment', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Lead Converter Staff',
        'email' => 'admin.converter@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    $preparer = User::factory()->preparer()->create([
        'name' => 'Kofi Boateng',
        'email' => 'kofi.boateng@example.com',
        'two_factor_confirmed_at' => now(),
    ]);

    $lead = Lead::factory()->create([
        'name' => 'Prospective Taxpayer',
        'email' => 'convertible.prospect@example.com',
        'phone' => '215-555-0199',
        'status' => LeadStatus::New,
    ]);

    $currentYear = date('Y');

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.converter@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/leads')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('section[aria-labelledby="leads-title"]', 'Prospective Taxpayer')
        ->click('button:has-text("Convert")')
        ->assertSee('Convert to a client?')
        ->assertSee("This creates a client account and a {$currentYear} return for Prospective Taxpayer and emails them an invitation to set up their portal.")
        ->select('#assign-preparer', (string) $preparer->id)
        ->click('div[role="dialog"] button:has-text("Convert to client")');

    $convertedUser = User::where('email', 'convertible.prospect@example.com')->first();
    expect($convertedUser)->not->toBeNull();
    expect($convertedUser->role)->toBe(Role::Client);

    visit("/admin/clients/{$convertedUser->id}")
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('main#main h1', 'Prospective Taxpayer');
});

it('shows no new leads empty state and navigates to all leads', function () {
    $admin = User::factory()->admin()->create([
        'name' => 'Admin Empty Lead',
        'email' => 'admin.emptyleads@example.com',
        'password' => 'CorrectHorseBattery99!',
        'two_factor_confirmed_at' => now(),
    ]);

    // Create a converted lead, but 0 new leads
    Lead::factory()->create([
        'name' => 'Already Converted',
        'email' => 'already.converted@example.com',
        'status' => LeadStatus::Converted,
    ]);

    visit('/login')
        ->on()->desktop()
        ->assertNoSmoke()
        ->fill('#email', 'admin.emptyleads@example.com')
        ->fill('#password', 'CorrectHorseBattery99!')
        ->click('button[type="submit"]:has-text("Sign in")');

    visit('/admin/leads?status=new')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSee('No new leads')
        ->assertSee('Quote requests and consultation bookings from the website land here.')
        ->click('button:has-text("Show all leads")')
        ->assertPathIs('/admin/leads')
        ->assertSee('Already Converted');
});

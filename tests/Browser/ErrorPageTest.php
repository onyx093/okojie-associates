<?php

it('renders 404 error page with outlined code, copy, CTAs, and phone link', function () {
    visit('/dev/styleguide?fixture=page-error&state=0')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('#e-code', '404')
        ->assertSeeIn('#e-title', 'We can’t find that page')
        ->assertSeeIn('#e-text', 'The link may be old or mistyped. Your documents and return are safe.')
        ->assertSeeIn('#e-primary', 'Back to home')
        ->assertSeeIn('#e-secondary', 'Client portal')
        ->assertSeeIn('main#main', '(215) 555-0142')
        ->assertScript('document.querySelector("a[href=\'tel:+12155550142\']") !== null', true);
});

it('renders 403 access restricted error page', function () {
    visit('/dev/styleguide?fixture=page-error&state=1')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('#e-code', '403')
        ->assertSeeIn('#e-title', 'You don’t have access to this page')
        ->assertSeeIn('#e-text', 'This page is only available to the right account.')
        ->assertSeeIn('#e-primary', 'Back to home')
        ->assertSeeIn('#e-secondary', 'Client portal');
});

it('renders 419 session expired error page with refresh button', function () {
    visit('/dev/styleguide?fixture=page-error&state=2')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('#e-code', '419')
        ->assertSeeIn('#e-title', 'Your session expired')
        ->assertSeeIn('#e-text', 'For your security, we sign you out after a period of inactivity.')
        ->assertSeeIn('#e-primary', 'Refresh page')
        ->assertSeeIn('#e-secondary', 'Back to home');
});

it('renders 500 and 503 maintenance error states cleanly', function () {
    // 500 Server Error
    visit('/dev/styleguide?fixture=page-error&state=3')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('#e-code', '500')
        ->assertSeeIn('#e-title', 'Something went wrong on our end')
        ->assertSeeIn('#e-primary', 'Try again');

    // 503 Maintenance
    visit('/dev/styleguide?fixture=page-error&state=4')
        ->on()->desktop()
        ->assertNoSmoke()
        ->assertSeeIn('#e-code', '503')
        ->assertSeeIn('#e-title', 'We’ll be right back')
        ->assertSeeIn('#e-text', 'We’re doing scheduled maintenance on the portal.')
        ->assertSeeIn('#e-secondary', 'Call the office');
});

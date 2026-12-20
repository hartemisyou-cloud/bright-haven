create table public.policies (
  slug text primary key,
  title text not null,
  summary text not null default '',
  body text not null,
  version integer not null default 1,
  position integer not null default 0,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  constraint policies_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint policies_version_check check (version >= 1)
);
create table public.policy_versions (
  slug text not null references public.policies(slug) on delete cascade,
  version integer not null,
  title text not null,
  body text not null,
  published_at timestamptz not null default now(),
  published_by uuid,
  primary key (slug, version)
);
grant select on public.policies, public.policy_versions to anon, authenticated;
grant all on public.policies, public.policy_versions to service_role;
alter table public.policies enable row level security;
alter table public.policy_versions enable row level security;
create policy "Anyone reads policies" on public.policies for select to anon, authenticated using (true);
create policy "Anyone reads policy versions" on public.policy_versions for select to anon, authenticated using (true);

insert into public.policies (slug, title, summary, position, body) values
('terms-of-service', 'Terms of Service', 'The rules for using this website and your account.', 1, $p$
## Who we are

Rookfold Press is the name of this online bookshop. It is operated by {{legal_name}}, registered at {{registered_address}}, registration number {{registration_number}}. You can reach us at {{support_email}} or through the [Contact Us](/contact) page.

## What these terms cover

These terms cover your use of this website and of your account. When you buy something, the [Terms of Sale](/policies/terms-of-sale) also apply. How we handle personal data is described in the [Privacy Policy](/policies/privacy).

## Your account

- You need an account to buy and to download. Browsing the catalogue and keeping a bag do not need one.
- Give an email address you can read. Order confirmations and password resets are sent to it.
- Keep your password to yourself. An account is for one person. Tell us if you think someone else has used yours.
- You can ask us to close your account at any time through [Contact Us](/contact). The Privacy Policy explains what we must keep afterwards.

## Acceptable use

- Do not try to reach files, orders or accounts that are not yours.
- Do not share your download links or your account with other people.
- Do not copy the catalogue or the site in bulk by automated means, and do not interfere with how the site works.
- Do not use a payment method you are not authorised to use.

We may suspend an account that is used in these ways. If we do, we will tell you why, and titles you paid for remain yours to use under their licence unless the law allows us to end it.

## Content

Everything on this site, including the books, their covers and the text of these pages, is protected by copyright. What you may do with a book you buy is set out in the [Copyright & Licensing Policy](/policies/copyright-licensing).

## Availability

We work to keep the site and your library available, but we cannot promise that they will never be interrupted. If you cannot reach a title you have paid for, contact us and we will restore your access.

## Changes to these terms

We may update these terms. The version number and date at the top of this page show which text is current. For a purchase, the terms in force on the day you bought apply.

## Liability

Nothing in these terms excludes or limits any liability that cannot be excluded or limited by law, and nothing in them takes away rights you have as a consumer under the mandatory law of the country where you live.

## Law and disputes

Governing law and courts: {{governing_law}}. If you are a consumer, you keep the protection of the mandatory rules of the country where you live, and you may bring proceedings there wherever the law gives you that right.

## Complaints

Tell us through [Contact Us](/contact) and choose "Complaint". You will receive a reference number, and we will answer in writing.
$p$),
('terms-of-sale', 'Terms of Sale', 'What you buy, what you pay, and your rights when you order.', 2, $p$
## The seller

Sales are made by {{legal_name}}, {{registered_address}}, registration number {{registration_number}}, tax number {{tax_number}}. Contact: {{support_email}} or the [Contact Us](/contact) page.

## What we sell

We sell digital books only: workbooks and writing workshops supplied as PDF and EPUB files, and kits, which are sets of several of those books sold together. Nothing physical is sent to you.

The titles in Fiction & Writing are writing workshops. Their exercises come with review notes rather than a single correct answer.

## Price

- Every title has one fixed price in US dollars, shown on its page. There are no editions, variants or quantities.
- There is no shipping charge, because nothing is shipped.
- We do not add tax, duties or fees at checkout. The total shown before you pay is the total we charge.
- You are always charged in US dollars. Your bank or card issuer may charge you for currency conversion or for a foreign transaction. Those charges are set by them, not by us.

## Who can buy

- You must be old enough to enter into a contract where you live.
- We sell only to customers whose billing country is on our list of eligible countries. The current list is: {{eligible_countries}}.
- We do not sell to customers in Brazil, and we do not accept cards issued in Brazil.
- You choose your country before you pay. The country of the billing address you give on the payment page must be the same country. If it is different, or is not on the list, we cancel the card authorisation and you are not charged.

## How an order works

- You add titles to your bag and sign in.
- At checkout you choose your country and give the two confirmations described under "Right of withdrawal" below.
- You pay on a secure page hosted by Stripe. At that moment your card is authorised: the amount is reserved, not yet taken.
- We then check the order: the amount, the currency, the billing country and that it belongs to your account. If everything is in order we take the payment. If not, we release the authorisation and nothing is charged. A released authorisation can take some days to disappear from your statement, depending on your bank.
- The contract between us is made when we confirm the payment. The order then shows as Paid, the titles appear in [My Library](/library), and we send a confirmation to your email address with the order details and the confirmations you gave.

You can hold one licence for each title on an account. You cannot buy a title you already own, and a bag cannot contain a kit together with a book that is inside it.

## Delivery

Delivery is described in the [Digital Delivery Policy](/policies/digital-delivery).

## Right of withdrawal

If you are a consumer living in the European Union or the United Kingdom, you normally have 14 days from the day the contract is made to withdraw from a purchase without giving a reason.

Our books are digital content that is not supplied on a physical medium. For that reason, before you pay we ask you for two separate confirmations, neither of which is ticked in advance:

- that you expressly ask us to make the books available immediately, before the withdrawal period has ended; and
- that you acknowledge that you lose the right of withdrawal once you start downloading a file from the order.

We record both confirmations, the version of the text you were shown, and the date and time of your first download from the order.

Making a book available in your library does not by itself end your right. Until you first download a file from an order, you can withdraw within the 14 days and we refund the order in full.

To withdraw, use the [Withdraw from contract here](/withdraw) page, or send us any other clear statement of your decision. We confirm receipt by email with the date and a reference number. We refund within 14 days of receiving your notice, to the payment method you used, without any fee.

If you live elsewhere, any cancellation rights the law of your country gives you still apply.

## Faulty or missing content

Digital content must be as described, complete and usable. If a file is damaged, incomplete, cannot be opened in standard PDF or EPUB software, or does not match its description, tell us. We will repair or replace it. If that is not possible within a reasonable time, you are entitled to a price reduction or a refund. See the [Refund & Cancellation Policy](/policies/refunds). These rights exist in addition to the right of withdrawal and are not lost by downloading.

## When we cancel an order

We may cancel an order and refund anything paid if the payment fails our checks, if the billing country is not eligible, if we have good reason to suspect fraud, or if a price was shown that was obviously a mistake. We will tell you by email.

## Liability

Nothing in these terms excludes or limits any liability that cannot be excluded or limited by law, and nothing in them takes away rights you have as a consumer under the mandatory law of the country where you live.

## Law and disputes

Governing law and courts: {{governing_law}}. If you are a consumer, you keep the protection of the mandatory rules of the country where you live.
$p$),
('privacy', 'Privacy Policy', 'What personal data we hold, why, for how long, and your rights.', 3, $p$
## Who is responsible

The controller of your personal data is {{legal_name}}, {{registered_address}}. For privacy questions write to {{privacy_email}}, or use [Contact Us](/contact) and choose "Privacy".

## What we collect and why

**Account.** Your email address, the name you choose to give, and a password. The password is stored only in hashed form by our sign-in service; we cannot read it. We use these to sign you in, to show you your orders and library, and to send account emails such as confirmations and password resets.

**Bag.** The titles you put in your bag. If you are signed in they are saved with your account. If you are not, they are saved only in your browser on your device.

**Orders.** The titles bought, prices, date, order number, the country you chose, the billing country and the country of the card as reported by our payment provider, the status of the payment and of any refund, and the references that link the order to the payment. We use these to perform the contract, to prevent fraud and to keep the records the law requires of a seller.

**Confirmations at checkout.** The exact wording of the two confirmations you gave about immediate delivery and the right of withdrawal, the version of that wording, and the date and time. We keep these as evidence of what was agreed.

**Downloads.** The date and time of each download, the title and the format, and the date and time of the first download from each order. We use this to deliver your books, to answer access problems and to establish whether a right of withdrawal still applies.

**Messages.** What you send through the contact and withdrawal forms: your name, email address, order number if you give one, and your message. We use it to answer you and to keep a record of your request.

**Payment events.** A minimal log of notifications from our payment provider: the type of event, its time and the order it relates to. We do not store your card number, expiry date or security code. They are entered on the payment provider's page and never reach us.

We do not use advertising or analytics trackers, and we do not sell personal data.

## Legal bases

Where the GDPR or the UK GDPR applies, we rely on: performance of a contract (account, orders, delivery, support); legal obligation (transaction and tax records, consumer-law evidence); and legitimate interests (preventing fraud and misuse, keeping the service secure).

## Who receives your data

- **Stripe** processes payments and receives your payment details, billing address and email address directly from you on its own page.
- **Resend** delivers the emails we send you and receives your email address and the content of those emails.
- **Our hosting and database provider** stores the site, your account and your orders on our behalf.
- **Google Fonts** serves the typefaces used on this site. Your browser requests them from Google, which therefore sees your IP address.

These providers may process data outside your country. Where the law requires safeguards for such transfers, they apply the safeguards described in their own terms. We disclose data to authorities only where the law obliges us to.

## Storage on your device

We use your browser's storage to keep you signed in and, if you are not signed in, to remember your bag. This is necessary for the site to work. We set no advertising or analytics cookies.

## How long we keep it

- Account details: for as long as your account exists. You can ask us to close it.
- Order, payment, refund and confirmation records: for as long as your account exists and, after that, for the period the law requires a seller to keep transaction records.
- Download records: for as long as the related order record is kept.
- Messages: for as long as needed to deal with your request and to keep a record of it.
- Payment event log: for as long as the related order record is kept.

We do not yet run automatic deletion on a fixed timetable. Deletion is carried out on request, subject to the records we are legally required to keep.

## Your rights

Depending on where you live, you have the right to ask for access to your data, for a copy of it, for corrections, for erasure, for restriction of processing, and to object to processing based on legitimate interests. To use any of these rights, write to {{privacy_email}} or use [Contact Us](/contact). You also have the right to complain to the data protection authority of the country where you live.

## Changes

If we change this policy, the version number and date at the top of the page change with it.
$p$),
('refunds', 'Refund & Cancellation Policy', 'Cancelling, withdrawing, faulty files, duplicate charges and how refunds are paid.', 4, $p$
## Before you are charged

You can leave the payment page at any time without paying. An unpaid checkout expires by itself. If your card was authorised but we do not accept the order, the authorisation is released and nothing is charged.

## Withdrawing within 14 days (EU and UK consumers)

If you are a consumer living in the European Union or the United Kingdom, you can withdraw from a purchase within 14 days of the contract without giving a reason, as long as you have not yet started downloading a file from that order. This is explained in the [Terms of Sale](/policies/terms-of-sale).

- Use the [Withdraw from contract here](/withdraw) page, or tell us in any other clear way.
- We confirm receipt by email with the date and a reference number.
- We refund the full amount within 14 days of your notice, to the payment method you used, without any fee.
- Access to the refunded titles is then removed from your library.

If you have already downloaded a file from the order, the right of withdrawal for that order has ended, in line with the confirmations you gave at checkout. Your rights for faulty content, below, are not affected.

## Faulty, incomplete or wrongly described content

If a file is damaged, incomplete, cannot be opened in standard PDF or EPUB software, or does not match its description, contact us through [Contact Us](/contact) and choose "Faulty or missing content". Tell us the title, the format and what goes wrong.

- First we repair or replace the file, at no cost to you.
- If we cannot do that within a reasonable time, or it would cause you significant inconvenience, you may ask for a price reduction or a refund of that title.

These rights apply whether or not you have downloaded the file.

## Charged twice

If you see more than one charge for the same order, contact us and choose "Charged twice". Give the order number and the dates and amounts of the charges. Once we have confirmed the duplicate, we refund it in full.

A reserved amount that later disappears is an authorisation that was released, not a charge.

## Kits

A kit is sold as one item. If one book in a kit is faulty, we repair or replace that book. If a refund is due for part of a kit, access to the refunded books is removed and the others remain yours.

## How refunds are paid

Refunds go back to the payment method used for the order, in US dollars, through our payment provider. How long the money takes to appear depends on your bank or card issuer. We do not charge for refunds. Exchange-rate differences and fees applied by your bank are outside our control.

## Other reasons

For any other request to cancel or be refunded, contact us and explain. We look at each request individually.

## Disputes with your bank

You are free to raise a dispute with your card issuer. We ask you to contact us first, because we can usually resolve the matter faster.

## Your statutory rights

Nothing in this policy refuses a refund or remedy that the law of your country gives you. Where that law gives you more than this policy does, the law applies.
$p$),
('digital-delivery', 'Digital Delivery Policy', 'How and when your books reach you, and what you need to read them.', 5, $p$
## What is delivered

Each title is delivered as two files: a PDF and an EPUB. A kit delivers the PDF and the EPUB of every book in it. Nothing is posted and there is no shipping charge.

## When

Delivery is immediate once we have confirmed your payment. It does not depend on you returning to this site after paying. If the payment is still being checked, the order shows as "Awaiting payment" and nothing is delivered yet.

## Where

Your books appear in [My Library](/library) in your account. You must be signed in to open it. We also send a confirmation email with a link to your library. The email does not contain the files.

## Downloading

- Each time you press a download button we check that your licence is active and that the order is paid, and then create a private link for that file.
- The link works once and expires after a few minutes. If it has expired, press the button again.
- You can download each file again whenever you need to, for as long as your account and licence exist.

## What you need

- An internet connection to download.
- For the PDF: any standard PDF reader. The PDF has fixed pages and is the format to use for printing.
- For the EPUB: an app or device that opens EPUB files. The EPUB is reflowable, so the text adapts to your screen. Layout-heavy pages such as grids may look different from the PDF.

We cannot test every device and app. If a file does not open in standard software, see "Faulty, incomplete or wrongly described content" in the [Refund & Cancellation Policy](/policies/refunds).

## Corrections

If we correct a file after you bought it, the corrected file replaces the old one in your library. You do not pay again.

## If something goes wrong

If a title you paid for is missing from your library, or a download fails, contact us through [Contact Us](/contact) and choose "Access to my books". Give your order number. We will restore your access.

## The right of withdrawal

Having a book available in your library does not by itself affect a right of withdrawal. What matters is your first download from the order. See the [Terms of Sale](/policies/terms-of-sale).
$p$),
('payment-security', 'Payment & Security Policy', 'How you pay, what we see, and how your account and files are protected.', 6, $p$
## How you pay

Payment is made on a page hosted by Stripe, our payment provider. You are sent there from our checkout and returned afterwards.

- Accepted: payment cards and, where your device and country support them, Apple Pay, Google Pay and Link.
- Currency: US dollars only. Automatic conversion into another currency on the payment page is switched off, so the amount you see is the amount charged in US dollars.
- A billing address is always required.
- There are no subscriptions and no stored recurring payments. Each order is a single payment.

## What we see

We never see or store your card number, expiry date or security code. They are entered on Stripe's page. From Stripe we receive confirmation of the payment, the amount and currency, the country of your billing address and, where provided, the country where the card was issued.

## Authorisation and capture

When you pay, your card is first authorised: the amount is reserved. We then check the order and only after that take the payment. If the checks fail, the authorisation is released and nothing is charged. A released authorisation can remain visible on your statement for some days, depending on your bank.

## Countries

We accept payment only where the billing country is on our list of eligible countries: {{eligible_countries}}. Payments with a billing address in Brazil or with a card issued in Brazil are not accepted.

## Charged twice

See "Charged twice" in the [Refund & Cancellation Policy](/policies/refunds).

## Security of your account

- You must sign in to buy and to download.
- Passwords are stored only in hashed form by our sign-in service.
- Each customer can read only their own orders, library and requests.
- Book files are stored privately. They are released only through a private, short-lived link created for a signed-in customer whose licence has been checked.

No system is perfectly secure. If you believe your account has been used by someone else, reset your password and tell us through [Contact Us](/contact).

## Fraud prevention

We may refuse or cancel an order where the payment details do not match the order or where we have good reason to suspect misuse. If that happens after payment, the payment is refunded.
$p$),
('copyright-licensing', 'Copyright & Licensing Policy', 'What you may and may not do with a book you buy.', 7, $p$
## Ownership

The books sold here, together with their text, puzzles, exercises, covers and artwork, are protected by copyright and are owned by or licensed to {{legal_name}}. Buying a book gives you a licence to use it. It does not transfer ownership of the content.

## Your licence

For each title you buy, you receive one personal licence. It is non-exclusive and cannot be transferred. It lets you:

- download the PDF and the EPUB to devices that you yourself use;
- read and work through the book as often as you like;
- print pages, or the whole book, for your own individual use.

## What the licence does not allow

- Sharing the files, your download links or your account with other people.
- Printing or copying for other people, for a class, a group or an organisation.
- Reselling, renting, lending or giving away the files or printed copies.
- Posting the content, or substantial parts of it, online or in any public place.
- Removing copyright notices, or presenting the content as your own.

If you want to use a title with a class, a group or an organisation, or for any commercial purpose, ask us first through [Contact Us](/contact).

## Your own writing

Anything you write yourself in response to an exercise or workshop prompt is yours.

## Kits

A kit gives you one personal licence for each book in it, on the same terms.

## How long the licence lasts

The licence continues for as long as you comply with it. If an order is refunded, the licence for the refunded titles ends and access to them is removed.

## Exceptions the law gives you

Nothing in this policy limits uses that copyright law allows without permission in the country where you live, such as quotation.

## Reporting infringement

If you believe content on this site infringes your rights, or you find our books shared without permission, tell us through [Contact Us](/contact) and choose "Complaint". Say what the content is and where it appears.
$p$),
('contact', 'Contact Us', 'How to reach us about an order, access, a charge or a complaint.', 8, $p$
## How to reach us

Use the form on this page. Each message receives a reference number, and we answer by email at the address you give.

- Email: {{support_email}}
- Post: {{legal_name}}, {{registered_address}}

## What to tell us

- **Access to my books**: a title is missing from your library or a download fails. Give your order number.
- **Charged twice**: give your order number and the dates and amounts of the charges.
- **Faulty or missing content**: give the title, the format (PDF or EPUB) and what goes wrong.
- **Cancellation or refund**: tell us the order and the reason.
- **Privacy**: a request about your personal data.
- **Complaint**: anything you are unhappy with. We answer in writing.

To withdraw from a purchase within 14 days, use the [Withdraw from contract here](/withdraw) page.

## Before you write

Many questions are answered in the [FAQ](/faq) and in the [Digital Delivery Policy](/policies/digital-delivery).
$p$),
('about', 'About Us', 'Who Rookfold Press is and what it publishes.', 9, $p$
## What we publish

Rookfold Press publishes books you work through with a pencil in hand: puzzle workbooks and writing workshops, in five subjects.

- Mystery & Deduction
- Business & Numbers
- Travel & Maps
- Fiction & Writing
- Patterns & Codes

Each workbook contains 120 activities. The Fiction & Writing titles are writing workshops: their exercises come with review notes rather than a single correct answer. Kits bring several books together.

## How the books are sold

Every title is digital and is supplied as a PDF and an EPUB under one personal licence. See the [Digital Delivery Policy](/policies/digital-delivery) and the [Copyright & Licensing Policy](/policies/copyright-licensing).

## In our own words

{{about}}

## The company

- Operated by: {{legal_name}}
- Trading as: {{trading_name}}
- Registered address: {{registered_address}}
- Registration number: {{registration_number}}
- Tax number: {{tax_number}}
- Contact: {{support_email}}
$p$),
('faq', 'FAQ', 'Short answers to common questions.', 10, $p$
## Can I buy a book now?

Only if the title shows as available and checkout is open. While a title shows "Preview", sales for it are not open. You can keep it in your bag, and nothing is charged.

## What do I get when I buy?

The PDF and the EPUB of the title, under one personal licence. A kit gives you both files for every book in it.

## Do I need an account?

Yes, to buy and to download. Your books are kept in [My Library](/library) in your account.

## How are the books delivered?

Digitally, as soon as your payment is confirmed. Nothing is posted. See the [Digital Delivery Policy](/policies/digital-delivery).

## Which countries can buy?

Only billing addresses in these countries: {{eligible_countries}}. We do not sell to Brazil.

## What currency do I pay in?

US dollars. Your bank may apply its own conversion rate or fee.

## Is tax or shipping added?

No. The total shown before you pay is the total we charge, and there is no shipping.

## Can I print the book?

Yes, for your own individual use. Use the PDF for printing. See the [Copyright & Licensing Policy](/policies/copyright-licensing).

## Will the EPUB work on my reader?

The EPUB opens in apps and devices that support the EPUB format. Pages with grids or diagrams are best used in the PDF.

## Do the books have answers?

That depends on the title. The Fiction & Writing titles are writing workshops with review notes, not a single correct answer. For every title, the description, contents and excerpt on its page show what it contains.

## Can I change my mind?

If you are a consumer in the EU or the UK, you can withdraw within 14 days as long as you have not started downloading from that order. Use the [Withdraw from contract here](/withdraw) page. See the [Refund & Cancellation Policy](/policies/refunds) for everything else, including faulty files.

## I was charged twice. What do I do?

Contact us through [Contact Us](/contact) and choose "Charged twice". A confirmed duplicate is refunded in full.

## I paid but the book is not in my library.

Check the order in [My Account](/account). If it shows as Paid and the title is missing, contact us and choose "Access to my books".

## I bought a book. Can I buy a kit that contains it?

Not on the same account: one licence per title. Contact us if you would like us to look at your case.

## Can I use a book with my class or team?

The licence is personal. Ask us first through [Contact Us](/contact).
$p$);

insert into public.policy_versions (slug, version, title, body, published_at)
select slug, version, title, body, updated_at from public.policies;
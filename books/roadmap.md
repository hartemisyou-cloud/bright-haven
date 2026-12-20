# Roadmap

Built and waiting on the owner (see `docs/PAYMENTS-SETUP.md`):

- Stripe test keys and webhook secret, Resend key and sender, public site address: none are set, so checkout is closed and emails stay queued.
- Company details, support email, governing law, tax treatment and the list of eligible countries: all unconfirmed in `/admin` → Company.
- An admin account: nobody has the admin role yet.
- Switching sales on per product in `/admin` → Products.

Not built:

- Going live with Stripe (live keys are refused by code on purpose).
- A schedule that retries the email queue (needs a published address).
- Granting a licence by hand from `/admin`.
- Automatic deletion of old records on a timetable (the Privacy Policy says so).

Not yet tested with real services: a Stripe test payment end to end, wallets, Stripe refunds, real Resend delivery.

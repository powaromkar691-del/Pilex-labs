# WhatsApp reminders

A website that businesses subscribe to. Each business keeps its customers, installments and birthdays here, and customers get the right WhatsApp message on the right day, in Marathi, Hindi or English.

There are two ways to send:

- **Tap to send:** the app shows today's messages. You tap one, WhatsApp opens with the text ready, and you press send. Free, and needs no approval from Meta.
- **Automatic:** the server sends by itself through the official WhatsApp Business Platform. The business connects its own number and pays Meta for its messages.

Why build it, who to sell it to and what it costs: see [RESEARCH.md](RESEARCH.md).

## How it works

```
 Owner and staff ──> Website ──> Supabase database  (each business sees only its own rows)
                                      │
        every 15 minutes ──> reminders function ──> WhatsApp ──> customer
                                      │                              │
                                      └──── whatsapp function <──────┘  delivered, read, replies, STOP

 Owner pays ──> Razorpay ──> razorpay function ──> adds paid days
```

- The same message can't be saved twice, so it can't be sent twice.
- Just before sending, the server reads payments and STOP requests again. Someone who has just paid is left alone.
- If WhatsApp gives no answer, the message is marked "unsure" and is not sent again by itself.
- When a subscription ends, the business can still read and download its data, but not change or send.

## See it on your computer first

You need [Node.js](https://nodejs.org) 22 or newer. Open a terminal in this folder:

```bash
npm ci
npm run preview
```

Open http://127.0.0.1:4173. This is the demo: made-up people, and nothing is saved. The build also makes `dist/demo.html`, one file you can show to a client.

## Set it up for real

Do the steps in this order. Steps 1 to 6 give you a working tap-to-send product. The rest can wait for Meta and Razorpay.

Keep every secret in a password manager. Never put one in this folder, in GitHub or in a chat.

### 1. Make a new Supabase project

Go to [supabase.com](https://supabase.com/dashboard), then New project. **Do not use the project of your existing website.** This one holds other people's customers, so keep it apart.

Choose the Mumbai region and save the database password. The free plan is fine for testing. Move to Pro before the first paying client: the free plan pauses when it is quiet, and has no daily backups.

Your **project ref** is the 20 letters in the project's address. Below it is written as `YOUR_REF`.

### 2. Create the tables

```bash
npx supabase@3.8.0 login
npx supabase@3.8.0 link --project-ref YOUR_REF
npx supabase@3.8.0 db push --remote
```

The last command shows what it will do and asks. Answer `y`.

**Don't run `config push`.** The settings file here is for testing on your own computer and would point login emails at it.

### 3. Set the login rules and emails

In Supabase, under Authentication:

1. **URL Configuration:** set the Site URL to your website's address, such as `https://reminders.example.com`, and add the same address with `/` at the end to the Redirect URLs. You get the address in step 6, so come back then if you don't have it yet.
2. **Email sign-in:** keep "Confirm email" on, and set the shortest password to 10 characters.
3. **Multi-factor:** allow authenticator apps (TOTP).
4. **SMTP settings:** add your own email sender. Supabase's built-in one sends [2 emails an hour, only to your own team](https://supabase.com/docs/guides/auth/auth-smtp), so nobody else could sign up. [Brevo](https://www.brevo.com/free-smtp-server) and [Resend](https://resend.com/docs/knowledge-base/what-is-resend-pricing) have free plans.

Then switch on two-step login for your own Supabase account. Whoever gets into it can read everything.

### 4. Make the secrets

Create a file called `secrets.env` **outside this folder**:

```
APP_ORIGIN=https://reminders.example.com
CRON_SECRET=
TOKEN_KEY=
META_VERIFY_TOKEN=
META_APP_ID=
META_APP_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

| Secret | What it is | How to get it |
|---|---|---|
| `APP_ORIGIN` | Your website's exact address, with no `/` at the end | Step 6 |
| `CRON_SECRET` | Lets only your timer start the sending | Run `openssl rand -hex 32` |
| `TOKEN_KEY` | Encrypts your clients' WhatsApp keys | Run `openssl rand -base64 32` |
| `META_VERIFY_TOKEN` | Meta repeats it once, to prove the address is yours | Run `openssl rand -hex 32` |
| `META_APP_ID`, `META_APP_SECRET` | Your Meta app | Step 8 |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Your Razorpay account | Step 7 |
| `RAZORPAY_WEBHOOK_SECRET` | Proves that a payment message is from Razorpay | Run `openssl rand -hex 32` |

On Windows, run `openssl` in Git Bash.

**Save `TOKEN_KEY` in your password manager.** If you lose it, every client has to connect WhatsApp again.

Delete the lines you can't fill in yet, then send the file to Supabase:

```bash
npx supabase@3.8.0 secrets set --env-file ../secrets.env
```

Run it again whenever you add or change a line.

### 5. Publish the functions and start the timer

```bash
npx supabase@3.8.0 functions deploy --no-verify-jwt --use-api
```

`--no-verify-jwt` is right here. Meta, Razorpay and the timer have no login, so each function checks its caller itself.

Then open `supabase/cron.sql`, change the two values at the top, and paste the whole file into Supabase's SQL Editor. **Don't save the real secret in the file.** After 15 minutes, run this. You should see `200`:

```sql
select created, status_code, content from net._http_response order by created desc limit 5;
```

### 6. Put the website online

Any static host works. On Render: New, Static Site, then choose this repository.

| Setting | Value |
|---|---|
| Root Directory | `whatsapp-reminders` |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `dist` |

Add these environment variables. All four are public by design, so they are safe in a website:

| Name | Value |
|---|---|
| `SUPABASE_URL` | `https://YOUR_REF.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase, Project Settings, API Keys. It starts with `sb_publishable_` |
| `META_APP_ID` | From step 8. Leave out for now |
| `META_CONFIG_ID` | From step 9. Leave out for now |

Add these headers for the path `/*`:

| Header | Value |
|---|---|
| `X-Frame-Options` | `DENY` |
| `Content-Security-Policy` | `frame-ancestors 'none'` |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` |
| `X-Content-Type-Options` | `nosniff` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` |

Now put the real address into step 3 and into `APP_ORIGIN`, and send the secrets again.

**Check it:** sign up with your own email, make a business, add yourself as a customer, and send one message by tapping. This version works without Meta.

**Before you take money or a client's customer list,** finish the papers in `legal/`: terms, privacy policy, refunds, the data agreement and a permission form for customers. They are drafts with blanks marked `[FILL IN]`. Have a lawyer check them, then put the terms, privacy, refunds and data deletion pages on your website. The app doesn't show them by itself.

### 7. Take payments with Razorpay

Start in Razorpay's **Test Mode**. When it works, repeat with live keys, because test plans and live plans are separate.

1. **API keys:** under Account & Settings, make a key. Put both parts in `secrets.env`.
2. **Plans:** under Subscriptions, make one plan of ₹499 every month and one of ₹4,990 every year.
3. **Connect the plans:** copy each plan's ID (it starts with `plan_`) and run this in Supabase's SQL Editor:

   ```sql
   update public.price_plans set razorpay_plan_id = 'plan_MONTHLY_ID' where id = 'monthly';
   update public.price_plans set razorpay_plan_id = 'plan_YEARLY_ID' where id = 'yearly';
   ```

   A plan without an ID can't be bought.
4. **Webhook:** under Account & Settings, Webhooks, add `https://YOUR_REF.supabase.co/functions/v1/razorpay`. Use your `RAZORPAY_WEBHOOK_SECRET`, and choose every event that starts with `subscription.`
5. Send the secrets again (step 4).

**Check it:** buy a plan in Test Mode. The new date appears under Settings, Subscription only after Razorpay's message arrives.

### 8. Make the Meta app and connect your own number

This proves automatic sending before you ask Meta for approval.

1. On [developers.facebook.com](https://developers.facebook.com), create a business app and add WhatsApp. The App ID and App Secret are under App settings, Basic. Send them to Supabase (step 4).
2. **Webhook:** in the app, open WhatsApp, Configuration. The callback URL is `https://YOUR_REF.supabase.co/functions/v1/whatsapp`, and the verify token is your `META_VERIFY_TOKEN`.
3. Subscribe to these five fields: `messages`, `user_preferences`, `message_template_status_update`, `template_category_update`, `account_update`.
4. **Permanent token:** in Meta Business Settings, open System users and add one. Give it full control of your app and your WhatsApp account. Generate a token for this app with `whatsapp_business_messaging` and `whatsapp_business_management`, and no end date. The app refuses a token that stops within two days.
5. Add a payment method in WhatsApp Manager, and check that the account is billed in rupees. Topping up by UPI makes the account prepaid, and [that can't be changed later](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/prepaid-billing/).
6. In our app, open Settings, WhatsApp, then **I have a token**. Enter the token, the WhatsApp account ID and the phone number ID. Meta shows both IDs under WhatsApp, API Setup.
7. On the same screen, send the messages for approval. When WhatsApp has approved them, switch on automatic sending.

### 9. Let clients connect by themselves

1. **Business verification:** in Meta Business Settings, Security Centre. Use your GST certificate, or Udyam with a bank statement in exactly the same name.
2. **Login settings:** add Facebook Login for Business to the app. Under Settings, switch on Login with the JavaScript SDK, and add your website to the allowed domains and to the redirect addresses.
3. **Configuration:** make one from the WhatsApp Embedded Signup template, with only the WhatsApp account and the two permissions from step 8. Its ID is `META_CONFIG_ID`.
   **Look at the token's end date.** Meta's template is named for a 60-day token. Choose "never" if Meta offers it. With 60 days, each client has to connect again before then, or automatic sending stops.
4. **App Review:** ask for the same two permissions. Meta wants [two short videos](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers): one of sending a message, one of creating a template.
5. Put the addresses of your privacy policy and data deletion page into the app's Basic settings, then make the app **Live**. Add `META_APP_ID` and `META_CONFIG_ID` to the website's settings and build it again.

You are then a **Tech Provider**. Each client connects their own number and pays Meta directly. Meta no longer asks for [Access Verification](https://developers.facebook.com/blog/post/2026/10/09/retiring-access-verification-for-tech-provider-apps/).

Before a client connects a number they already use on their phone, tell them: broadcast lists on that phone stop working, and they must keep using the WhatsApp Business app.

## Daily running

**Your client:** opens Today, records payments the same day, and reads replies. A payment nobody recorded is the main reason a parent gets a wrong reminder.

**You, once a week,** in Supabase's SQL Editor:

```sql
-- Clients whose automatic sending has stopped, and why
select b.name, c.problem from public.connections c join public.businesses b on b.id = c.business_id where c.problem is not null;

-- Messages of the last 7 days
select b.name, m.status, count(*) from public.messages m join public.businesses b on b.id = m.business_id
where m.day > current_date - 7 group by 1, 2 order by 1, 2;

-- Subscriptions that end within 7 days
select b.name, s.status, s.paid_until from public.subscriptions s join public.businesses b on b.id = s.business_id
where s.paid_until between current_date and current_date + 7 order by s.paid_until;
```

Errors are in Supabase under Edge Functions, Logs.

**To stop all automatic sending at once:** `select cron.unschedule('send-reminders');`. To start it again, run `cron.sql`.

### Give a client free months

Every new owner gets 14 free days. To give more, find the client and move the date:

```sql
select b.id, b.name, s.paid_until from public.businesses b join public.subscriptions s on s.business_id = b.id order by b.name;

update public.subscriptions set paid_until = greatest(paid_until, current_date) + interval '2 months'
where business_id = 'PASTE-THE-ID';
```

Always keep the `where` line, or every client gets free months. This doesn't stop Razorpay from charging a client who already pays. For them, refund a payment in Razorpay instead.

### Change your prices

A Razorpay plan can't be edited, so make a new one, then:

```sql
update public.price_plans set price = 599, razorpay_plan_id = 'plan_NEW_ID' where id = 'monthly';
```

Change both in the same line, or the app shows one price and Razorpay takes another. Clients who already pay stay on their old price.

### Backups

- **Supabase Pro** makes a backup every day and [keeps 7](https://supabase.com/pricing). Restore under Database, Backups.
- **Your own copy, once a month:** `npx supabase@3.8.0 db dump --remote --data-only --use-copy -f ../backup.sql`. It holds names and phone numbers, so keep it encrypted and delete old ones.
- A backup is only useful with the same `TOKEN_KEY`.
- Each owner can download their own data under Settings, Your data.

Try one restore into an empty test project before you have clients.

## If a secret leaks

Change it first, and find out how it happened after.

| What leaked | What to do |
|---|---|
| Supabase login or `sb_secret_` key | **The worst one.** Change the password, sign out other sessions, and replace the key under Project Settings, API Keys |
| A client's WhatsApp token | The client removes our app in Meta Business Settings, then connects again. A token you made by hand: delete it under System users |
| `META_APP_SECRET` | Reset it under App settings, Basic, and send the new one to Supabase straight away. Until then, delivery reports are refused |
| `TOKEN_KEY` | Useless without the database. If both leaked, treat every WhatsApp token as leaked. After changing it, every client must connect again |
| `CRON_SECRET` | Make a new one, send it to Supabase, and run `cron.sql` with the new value |
| Razorpay key or webhook secret | Make a new one in Razorpay, then send it to Supabase |
| A client's password | They change it and switch on two-step login, under Settings, Security |

Send new secrets with the command from step 4. The publishable key, the Meta App ID and the configuration ID are not secrets.

If customer data may have been seen, tell the affected clients the same day and ask a lawyer what else you must report.

## Tests

```bash
node --test tests/engine.test.mjs
```

This checks the reminder rules, amounts, dates and wording, and needs nothing else.

The other tests use a complete Supabase on your computer, with stand-ins for WhatsApp and Razorpay. They need [Docker](https://docs.docker.com/get-docker/), and a file `supabase/functions/.env` with test values:

```bash
npx supabase@3.8.0 start
node --test "tests/*.test.mjs"
```

## What has not been tested

Nothing here has touched a real Meta or Razorpay account yet. The tests use stand-ins written from the public documents, so a real account may answer differently. Check each of these with your own number before a client depends on it:

- Connecting through Meta's window, with a new number and with a number already on the WhatsApp Business app
- How long the token from that window lasts
- Meta approving the ready-made messages, and keeping the fee messages in the cheaper "utility" group
- Real delivery reports, replies, STOP, and customers who hide their number
- Real prices and billing in rupees
- A real Razorpay payment, a renewal, a failed payment and a cancellation
- `cron.sql`, email sending and the website on real hosting
- Many businesses sending at the same moment
- The Hindi and Marathi wording, read by people who speak them every day

The papers in `legal/` have not been checked by a lawyer either, and the website doesn't show them yet.

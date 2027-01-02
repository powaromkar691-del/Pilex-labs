# Should you build and sell this?

**Yes, but start small, and start with coaching classes.** The messages cost your client very little, WhatsApp officially allows them, and six paying clients cover your running costs. The hard parts are Meta's approval, cheap competitors, and clients who forget to record payments.

Written on 31 December 2026. Meta's own pages could not be opened from my workspace, so where I link to Meta I read its text through search results, not the full page. Prices from blogs are marked. My own opinions are marked **Judgment**.

## Five facts that shape the product

1. **Fee messages are cheap, birthday messages are not.** Meta treats payment reminders as "utility" ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-library/)) and birthday greetings as "marketing" ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization)). Marketing costs 7.5 times as much. Receipts should count as utility too, but I found no Meta page that says so.
2. **A client can keep their normal number.** Numbers from India can use the WhatsApp Business app and automatic sending together ([Meta, May 2025](https://developers.facebook.com/documentation/business-messaging/whatsapp/changelog)). What they type in the app stays free ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/)).
3. **The client pays Meta, not you.** Each client adds their own payment method, and no automatic reminder goes out until they do ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-customers-as-a-tech-provider)). You carry no message bill.
4. **Indian accounts must be billed in rupees.** From 1 January 2027 Meta stops delivering for eligible Indian accounts that are not in INR ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)). Check this first if a client already has an API account.
5. **WhatsApp bans debt collection,** with or without a licence ([WhatsApp policy](https://business.whatsapp.com/policy)).

## Who to sell to

| Order | Business | Why |
|---|---|---|
| First | Coaching classes, about 50 to 500 students, with installments | Late fees are a real money problem, and messages are cheap |
| Second | Cake shops with saved birthdays | Easy to explain, but the benefit is less proven |
| Later | Gyms, music and dance classes, tuition, service contracts | Same installments and renewal dates |
| **Never** | Loan apps, private lenders, recovery agents | Payday loans, person-to-person lending and debt collection are banned |

A class reminding parents about its own fees is not a recovery agent. That is my reading, but Meta's own library has ready messages called [payment due and payment overdue](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-library/). Keep the wording polite and never threaten.

## What a client pays WhatsApp

Rates for India: **₹0.8631** per marketing message and **₹0.115** per utility message, plus 18% GST. [Two](https://productgrowth.in/tools/compare/whatsapp-business-api-pricing-india/) [independent pages](https://whautomate.com/whatsapp-business-api-pricing-india) agree on these, but I could not open Meta's own rate file. Meta says the rupee rates for India [do not change on 1 January 2027](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing).

**Coaching class, 200 students, one installment each month**

| Message | Count | Cost |
|---|---|---|
| Before the date and on the date | 200 × 2 = 400 | |
| Receipts | 200 | |
| Late follow-ups | 60 students × 2 = 120 | |
| Admission follow-ups | 20 people × 3 = 60 | |
| Utility total | 780 × ₹0.115 | ₹89.70 |
| Birthdays | about 17 × ₹0.8631 | ₹14.39 |
| With 18% GST | ₹104.09 × 1.18 | **₹123 a month** |

If Meta decided all of these were marketing, the same month would cost about **₹811**. That is why fee messages must never contain an offer.

**Cake shop, 500 customers, 800 saved dates, 2 messages for each date**

800 × 2 = 1,600 a year. 1,600 × ₹0.8631 = ₹1,381. With GST ₹1,630 a year, or **₹136 a month**.

If the shop earns ₹150 on a cake (my assumption), it needs 5 extra orders a month to cover WhatsApp and a ₹499 subscription.

Also:
- Since 1 October 2026, replies to customers are free for the first 1,000 a month per number, then charged ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/non-template-messages)). Meta's [sales page](https://whatsappbusiness.com/products/platform-pricing/) still says all replies are free, but it looks out of date.
- Clients can top up by UPI, but [that choice cannot be changed later](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/prepaid-billing/). A saved card gives a bill instead.

## Competitors

| Product | Price before GST | What is missing for this job |
|---|---|---|
| [AiSensy](https://m.aisensy.com/blog/aisensy-basic-vs-pro-plan-which-ones-best-for-you/) | Basic ₹1,500, Pro ₹3,200 a month | Birthday automation only in Pro. Built for campaigns, not installments |
| [Interakt](https://productgrowth.in/tools/engagement/interakt/) | WhatsApp from ₹3,499 a quarter, or ₹2,799 a month for Growth | Same: a general marketing tool |
| [Wati](https://richautomate.in/blog/whatsapp-api-pricing-comparison-india-2026) | From ₹2,999 a month (sources differ) | Same, and the highest starting price here |
| [FeeAlert](https://www.feealert.in/blog/best-fee-collection-app-for-tutors-india) | Free to 20 students, ₹299 to 50, ₹599 to 200, ₹999 unlimited (its pages disagree) | **Your closest rival.** Automatic WhatsApp fee reminders. Education only |
| [TutorPe](https://www.tutorpe.in/features/fee-management) | Free to start | The teacher sends each reminder from their own phone |
| [Vyapar](https://billingbazaar.in/vyapar-price/) | About ₹4,399 a year (reseller) | Billing software. Its [guide](https://vyaparapp.in/guides/how-to-send-payment-reminders-in-vyapar) shows reminders sent by hand |
| [Khatabook](https://khatabook.com/help/en-us/category/X1ic1BAAAGYIa-h4/) | Free basic app | Simple credit book, [automatic by SMS](https://khatabook.com/blog/khatabook-app-features/), WhatsApp by hand (old page) |

I read public pages only and did not test these products.

**Judgment:** you will not win on features. You can win with Marathi messages, setup done in person, one tool for many kinds of business, and the trust of clients who already bought a website from you.

## What to charge

**Judgment:** ₹499 a month or ₹4,990 a year (two months free), plus a one-time setup of ₹2,000 to ₹3,000.

- It is a third of AiSensy Basic, and between FeeAlert's ₹299 and ₹599.
- The setup fee pays for your time: adding the customer list and connecting WhatsApp.
- Say clearly that WhatsApp's own charges are separate. Never offer "unlimited messages".
- Test the price with three clients before you publish it.

## Your own costs

| Cost | Per month |
|---|---|
| Supabase Pro, [$25](https://supabase.com/pricing) at about [₹93.8](https://www.investing.com/currencies/usd-inr-historical-data) | ₹2,345 |
| Tax on it, if 18% applies | ₹422 |
| Domain, about ₹1,000 a year (estimate) | ₹83 |
| Login emails, [Brevo free plan, 300 a day](https://www.brevo.com/free-smtp-server), and free website hosting | ₹0 |
| **Total** | **₹2,850** |

Razorpay takes about ₹17.60 from each ₹499, using 2% plus 0.99% plus GST ([Razorpay blog](https://razorpay.com/blog/razorpay-payment-gateway-pricing-explained/)). Its [price page](https://razorpay.com/pricing.md) says 0.9% for cards, and "on request" for UPI. Ask before you rely on it.

- **6 monthly clients** cover the costs (₹2,850 ÷ ₹481), or 8 if they all pay yearly.
- 25 clients leave about ₹9,200 a month, and 50 leave about ₹21,200, before tax and your time.
- Supabase's free plan is fine for testing only. It [pauses when quiet](https://supabase.com/docs/guides/platform/free-project-pausing.md), and daily backups come with Pro.
- Supabase's built-in email sends only [2 an hour](https://supabase.com/docs/guides/auth/auth-smtp), so set up your own email sender before the first client.

## Papers and approvals you need

| What | What it takes | How long |
|---|---|---|
| Meta business verification | GST certificate, or [Udyam plus a bank statement or bill](https://www.squarebox.ai/guides/whatsapp-business-api-gst-documents-india) in the same name (vendor guide) | 1 to 5 working days, by vendor guides |
| Meta App Review | [Two short videos](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers): sending a message, and creating a template | Meta says about [24 hours](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/app-review.md). A consultant reports [about 14 days](https://www.saurabhdhar.com/blog/meta-tech-provider-access-verification-retired-2026) |
| Access Verification | Nothing. Meta [removed this step](https://developers.facebook.com/blog/post/2026/10/09/retiring-access-verification-for-tech-provider-apps/) on 9 October 2026 | |
| Razorpay | PAN, address proof, bank account, and [two business papers](https://razorpay.com/docs/payments/business-types-kyc-documents) such as Udyam and Shop Act | Not confirmed |
| GST registration | Needed above [₹20 lakh a year](https://cleartax.in/s/gst-registration-limits-increased) for services. That counts your website income too | Ask an accountant |

Your client does not need verification to start. A new account can message [250 different people a day](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits.md), and verification is one way to reach 2,000. You can add [10 new clients a week](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/overview) at first, then 200.

When a client shares one number between the app and automatic sending, [broadcast lists stop working](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users/) and groups do not sync. The app must be opened [at least every 13 days](https://docs.360dialog.com/partner/waba-management/phone-number-and-hosting/using-whatsapp-app-and-cloud-api-simultaneously). Tell them before connecting.

## Privacy law

The main duties of India's data protection law start in [May 2027](https://www.legal500.com/firms/237811-saga-legal/c-india/news-and-developments/the-privacy-timer-starts-now-analysing-the-dpdp-rules-and-its-18-month-countdown). A plan to move this earlier was [not notified as of 9 December 2026](https://dpdprules.org/blog/dpdp-18-months-to-12-months-proposal).

- **Your client** decides why the data is used, so they carry the main duty. **You** process it for them, which needs a [written contract](https://chambers.com/articles/data-processing-agreement-under-dpdp-act-2023-key-clauses-for-business-compliance). Have a lawyer write one short agreement and reuse it.
- The rules ask for encryption, access control, and logs kept for [one year](https://www.dpdpa.com/dpdparules/rule6.html). The top fine for weak security is ₹250 crore.
- **Coaching classes:** save the parent as the customer, not the child. A student under 18 needs a parent's provable permission. Schools have a narrow exception, but [it is not settled](https://juriseagle.com/insights/dpdp-children-data-educational-institutions) whether coaching classes get it.
- **SMS sender rules (TRAI):** they did [not cover WhatsApp](https://inc42.com/?p=501276) in 2025. A 2026 draft [touched messaging apps](https://www.medianama.com/2026/04/223-otts-trai-spam-protection-draft-rules-regulatory-overreach-iamai/), and the final rules came on [18 September 2026](https://www.trai.gov.in/sites/default/files/2026-09/PR_No119of2026.pdf). [One vendor](https://zian.ai/is-whatsapp-marketing-legal-india/) reads them as still leaving WhatsApp out. I could not confirm this in the rules themselves.

## Does reminding people work?

**Payments: probably, a little.** In Uganda, SMS reminders made borrowers [7 to 9% more likely](https://www.nber.org/papers/w17020) to pay on time. In the Philippines they [did not help on average](https://www.nber.org/papers/w17952), except when the message named a person the borrower knew. These were loans and SMS. I found no good study on coaching fees.

**Birthdays: not proven.** One UK bakery says 33% of past customers [ordered again](https://sample-98799.pages.dev/case-study/uk-bakery-grew-repeat-purchases-bulk-whatsapp-offers), but the company selling the tool wrote that. Don't promise numbers. Measure your first shop and use that.

## Biggest risks

| Risk | What the product does |
|---|---|
| Staff forget to record a payment, and a parent who paid gets a reminder | The on-the-day message says to ignore it if already paid. Train staff on this first |
| WhatsApp limits the number | Official sending only, permission needed for every person, STOP respected, daily limit |
| Meta moves a fee message to marketing | No offers in fee messages. Shows the category Meta gave |
| Wishes are not delivered, because Meta [limits marketing per person](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits/) | Shown as failed, and can be sent by hand |
| Meta approval is slow | Tap-to-send works from day one without any approval |
| The same message goes twice | The database refuses a second copy |
| Someone steals data | Each business is walled off in the database, WhatsApp keys are encrypted, two-step login |
| A client's WhatsApp link may end after 60 days, because Meta's ready-made setup is [named for a 60-day token](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/implementation/) | The app shows that it stopped, and the client connects again. Choose "never" if Meta offers it |
| Meta raises prices | The client pays Meta directly, so your price is safe |

Tap-to-send is free, but not unlimited. WhatsApp has been testing a monthly cap on [messages nobody answers](https://techcrunch.com/2025/10/17/whatsapp-will-curb-the-number-of-messages-people-and-businesses-can-send-without-a-response), and has not published the number. Broadcasts in the WhatsApp Business app have a [free quota](https://faq.whatsapp.com/1356785542323967/) too, which blogs put at [about 35 a month](https://www.go4whatsup.com/guides/whatsapp-broadcast/). Use tap-to-send for small lists.

## Your first 30 days

| Days | Do this |
|---|---|
| 1 to 3 | Start Meta verification and Razorpay papers. Ask a lawyer for the client agreement |
| 1 to 7 | Put the app online with tap-to-send. Use it with one friendly coaching class, free |
| 8 to 14 | Read every message with the owner, in Marathi. Fix the wording. Count how many payments staff forget to record |
| 10 to 20 | Record the two videos and send App Review. Meanwhile connect your own number with a token and test automatic sending |
| 15 to 25 | Add a second class and one cake shop. Ask all three to pay ₹499 |
| 26 to 30 | Decide. If two of three pay, open it to more. If not, ask why before building anything else |

Watch one number: how many fees were paid within 3 days of the due date, before and after. It will sell the product better than any feature list.

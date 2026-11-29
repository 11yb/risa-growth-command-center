# CampusFest Delhi NCR — Growth Command Center

**RISA Labs Growth APM Assignment · Challenge A: Attendee Growth**  
Prepared by **Yash Baheti · Roll NO : 23155126 · Mining Engineering · IIT (BHU), Varanasi**

A deployable web demo with an attendee analytics dashboard, editable growth-bet budgets, campaign performance, task management, and an embedded data-grounded growth copilot.

> **Data note:** The supplied workbook describes a fictional/synthetic CampusFest 2025 event. This repository contains only anonymized aggregate metrics and campaign-level totals. It does not contain the original attendee workbook or person-level records.

## 1. What is included

- **Analytics dashboard:** source funnel, historical KPIs, unique verified external attendees, registration conversion, show-up rate, marketing spend, cost per attendee, channel efficiency, target progress and budget mix.
- **Campaign management:** historical performance by campaign, editable next-edition growth-bet budgets, add/delete growth bets, and a directional what-if model that recalculates expected attendees and cost per attendee.
- **Task management:** create tasks, set owner/due/priority, filter by status, update status, mark complete and delete. Changes survive refresh in the same browser.
- **Embedded Growth Copilot:** answers campaign/funnel/budget questions from the current workspace snapshot, can run what-if calculations, admits when the data cannot answer, and proposes tasks. The user must click **Confirm & create task** before a suggested task is saved.
- **Optional Gemini integration:** server-side Gemini API endpoint. Set `GEMINI_API_KEY` as an environment variable; the key is never placed in browser code. Without the key, the local data-grounded analytics copilot remains available.
- **Optional Supabase sync:** SQL schema and optional browser configuration for syncing the workspace's planning state across sessions/devices. Local browser storage works without Supabase.

## 2. Quick start (local demo)

Requirements: Node.js 18 or later. No `npm install` is required; this project uses Node's built-in HTTP server and browser JavaScript.

1. Extract this project folder.
2. Open a terminal in the project folder.
3. Run:

   ```bash
   node server.js
   ```

4. Open **http://localhost:3000** in Chrome or Edge.
5. Try the Campaigns, Tasks & execution, and AI growth analyst tabs. Edit a budget, refresh the page, and verify that the change remains.

### Enable Gemini for natural-language responses (optional)

1. Create an API key in Google AI Studio.
2. Set it in the terminal before starting the server. On Windows PowerShell:

   ```powershell
   $env:GEMINI_API_KEY="PASTE_YOUR_KEY_HERE"
   node server.js
   ```

3. Optional model override:

   ```powershell
   $env:GEMINI_MODEL="gemini-3.8-flash"
   ```

The default server-side model is `gemini-3.8-flash`. Do not paste the key into `app.js`, `index.html`, a screenshot, or GitHub. The app falls back to the local data-grounded copilot if the API is unavailable.

## 3. GitHub upload

Create an empty repository on GitHub, for example `risa-growth-command-center`.

### Option A — Git command line

Open PowerShell in the extracted project folder and run (replace the URL with your new repository URL):

```powershell
git init
git add .
git commit -m "Build RISA attendee growth command center"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/risa-growth-command-center.git
git push -u origin main
```

### Option B — GitHub website

1. Open the new empty repository.
2. Choose **Add file → Upload files**.
3. Upload the *contents* of this project folder (including `api`, `data`, `lib`, and `supabase`), not the source Excel workbook.
4. Commit the upload.

The `.gitignore` excludes `.env` and spreadsheet files. Keep it that way. The raw attendee dataset includes names and should not be uploaded publicly.

## 4. Deploy to Vercel

1. Sign in to Vercel and choose **Add New → Project**.
2. Import the GitHub repository.
3. Vercel should detect the static frontend and the `/api/chat.js` serverless function. No build command is required; use the repository root as the project root.
4. In **Project Settings → Environment Variables**, add `GEMINI_API_KEY` with your private AI Studio key. Optionally add `GEMINI_MODEL=gemini-3.8-flash`.
5. Redeploy after adding environment variables.
6. Open the Vercel deployment URL and test the dashboard and copilot.

Without a Gemini key, the local rule-based analytics copilot still works. It is data-grounded but is not an LLM response. Add the key to enable Gemini-generated responses. API errors are handled by falling back to the local copilot.

## 5. Optional Supabase persistence

By default, campaigns/tasks are saved to `localStorage` in the browser. This persists across refreshes in that browser, but it is not shared across devices.

To enable shared demo-state persistence:

1. Create a Supabase project.
2. Open the Supabase SQL editor and run [`supabase/schema.sql`](supabase/schema.sql).
3. Copy `supabase-config.js` and fill its `url` and `anonKey` using the Supabase **Project URL** and **anon/public key**.
4. Deploy the updated files. The app will display `CLOUD SYNCED` when the table is connected; otherwise it displays `LOCAL SAVE`.

**Security warning:** The included SQL uses permissive anonymous policies for a single-user, non-sensitive assignment demo. The table contains budgets and task-planning state only, not attendee PII. Do not use these policies for a production/team application. A production version should add Supabase Auth, user-scoped rows, restrictive RLS policies and audit logging. Never use a Supabase `service_role` key in the browser.

## 6. Data sources and methodology

Primary source: `Attendee Dataset.xlsx`, supplied with the assignment. The workbook's `Read me` sheet says the event and all people/campaign activity are synthetic. The app was seeded from aggregated calculations after joining by stable IDs.

| Metric | Recomputed source result | Method |
|---|---:|---|
| External people identified | 3,625 | Distinct `person_id` where `person_type = external` |
| Registration records | 2,840 | Distinct `registration_id` |
| Latest registration status | 2,540 confirmed; 183 cancelled; 88 waitlisted; 29 interested | Latest `effective_at` row per `registration_id` |
| Unique verified external attendees | 2,050 | Distinct external `person_id` with an admitted + verified check-in |
| Attributed registrations | 2,800 | Registrations joined to campaign IDs |
| Unattributed registrations | 40 | Registration records without a campaign attribution |
| Campaign-attributed attendees | 1,925 | Distinct admitted + verified external people by campaign ID |
| Unattributed attendees | 125 | Unique admitted + verified external attendees without a campaign ID |
| Marketing spend | ₹2,74,000 | Sum of `marketing_spend_inr` in Daily Marketing |
| Impressions | 10,32,918 | Sum of platform impression events |
| Reported reach | 6,68,711 | Sum of reported platform reach; not globally unique |
| Landing sessions | 24,736 | Sum of landing-page sessions |
| Registration starts | 5,574 | Sum of registration starts |

### Historical campaign table

| Campaign | Spend | Attributed registrations | Attributed attendees | Show rate | Cost / attendee |
|---|---:|---:|---:|---:|---:|
| Campus Ambassadors | ₹42,000 | 520 | 390 | 75.0% | ₹107.69 |
| Paid Social | ₹93,000 | 680 | 340 | 50.0% | ₹273.53 |
| Creator Partners | ₹59,000 | 350 | 175 | 50.0% | ₹337.14 |
| College Partnerships | ₹31,000 | 450 | 385 | 85.6% | ₹80.52 |
| Student Referrals | ₹19,000 | 350 | 275 | 78.6% | ₹69.09 |
| Organic Search | ₹14,000 | 250 | 195 | 78.0% | ₹71.79 |
| Community Groups | ₹16,000 | 200 | 165 | 82.5% | ₹96.97 |

Campaign-attributed registration totals and attendee totals intentionally do not equal the overall totals: 40 registrations and 125 attendees had no campaign attribution. They remain unattributed rather than being force-assigned to a channel.

### Funnel calculations

- Identified-to-registration conversion = 2,840 ÷ 3,625 = **78.3%**.
- Registration-to-attendance conversion = 2,050 ÷ 2,840 = **72.2%**.
- Historical cost per verified external attendee = ₹2,74,000 ÷ 2,050 = **₹133.66** (displayed as ₹134).
- Historical cost per registration = ₹2,74,000 ÷ 2,840 = **₹96.48** (displayed as approximately ₹96–₹98 depending on attribution basis).

### Proposed next-edition planning bridge

The app carries the submitted deck's base budget and contribution assumptions:

| Growth lever | Budget | Modelled attendance contribution |
|---|---:|---:|
| Referral engine | ₹49,000 | +269 |
| Society partnerships | ₹1,02,000 | +397 |
| Show-up programme | ₹20,000 | +107 |
| Ambassadors 2.0 | ₹64,000 | +114 |
| Paid/creator retrenchment with capped retargeting test | ₹15,000 | −464 |
| Always-on organic | ₹18,000 | +30 |
| Contingency reserve | ₹32,000 | 0 |
| **Total** | **₹3,00,000** | **+453 net** |

Modelled base attendees = 2,050 historical attendees + 453 net contribution = **2,503**. The paid/creator row is a net reduction relative to the 2025 paid/creator acquisition mix; it is not a positive retargeting contribution. The retained ₹15,000 is a capped retargeting test.

The app's budget what-if scales the submitted positive-bet contributions linearly with budget and uses the simple paid-retargeting relation shown in the code. This is an explicit planning assumption only; the historical attribution is observational and does not establish incremental causal ROI. Validate using pilots and holdouts.

## 7. Important limitations and caveats

- The source event is synthetic; this is an assignment simulation, not a real event's verified business performance.
- `reported_reach` and landing sessions are summed platform events, not unique people.
- Campaign attribution is observational, not proof of incrementality.
- 125 verified external attendees and 40 registrations have no campaign attribution; they are shown separately.
- The next-edition targets (2,503 base; 2,801 stretch) and growth-bet contributions are planning projections from the submitted strategy, not historical facts.
- The strategy slide's rounded funnel percentages can create a 1–2 attendee arithmetic discrepancy against the slide's displayed model totals. The app preserves the strategy bridge total of 2,503; when presenting live, explain the bridge and avoid presenting rounded percentages as exact counts.
- Local browser storage is per browser/device. Add Supabase for shared persistence.
- Gemini is optional and requires the user to configure a server-side API key. Do not claim Gemini is active unless the key is configured and the copilot responds successfully.
- The demo does not include a production user login, role-based permissions, audit logs or a live registration/check-in integration.

## 8. Project structure

```text
risa-growth-command-center/
├── index.html
├── styles.css
├── app.js
├── server.js
├── package.json
├── .env.example
├── .gitignore
├── supabase-config.js
├── api/
│   └── chat.js
├── data/
│   └── seed-data.js
├── lib/
│   └── gemini.js
└── supabase/
    └── schema.sql
```

## 9. Testing checklist

- [ ] Open the app and confirm baseline KPIs show 2,050 attendees, 2,840 registrations and ₹2.74L spend.
- [ ] Compare historical campaign spends, registrations, attributed attendees and show rates to this README.
- [ ] Change a growth-bet budget. Confirm total budget, projected attendees and cost per attendee recalculate.
- [ ] Add a growth bet. Refresh the page and confirm it remains.
- [ ] Create a task, cycle its status, refresh and confirm it remains.
- [ ] Ask the copilot for the lowest cost per attendee and check that Student Referrals is identified.
- [ ] Ask a question not supported by the data and confirm the copilot says it cannot answer.
- [ ] Ask the copilot to propose a task; verify it is not saved until **Confirm & create task** is clicked.
- [ ] If Supabase is configured, confirm `CLOUD SYNCED` appears and check the `workspace_state` row.
- [ ] If Gemini is configured, confirm the API response is live; otherwise describe the local copilot accurately.

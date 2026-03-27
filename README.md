# InvoiceAI — AI-Powered Invoice & Proposal Generator

A complete SaaS web application for freelancers and small businesses to generate professional invoices and proposals using AI.

## Tech Stack

- **Frontend:** React + Vite + Tailwind CSS
- **Backend:** Node.js + Express (REST API)
- **Database & Auth:** Supabase
- **AI:** Claude API (claude-sonnet-4-20250514)
- **PDF Generation:** @react-pdf/renderer
- **Payments:** Stripe

---

## 1. Install Commands

### Frontend

```bash
cd frontend
npm install
```

### Backend

```bash
cd backend
npm install
```

---

## 2. Supabase Setup

### Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your **Project URL** and **anon public key** from Settings > API
Password: p2p2t#$rKW3+Rf2
Project URL: https://yzfjbxprtmandehfeigx.supabase.co
Publishable Key: sb_publishable_XdNNmDrEhUPhc7D1e-1sjA_JNicKDLr

### Run this SQL in the Supabase SQL Editor

```sql
-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT DEFAULT '',
  business_name TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  address TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  brand_color TEXT DEFAULT '#6C63FF',
  payment_details TEXT DEFAULT '',
  plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'agency')),
  plan_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Invoices table
CREATE TABLE public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  client_name TEXT NOT NULL,
  client_email TEXT DEFAULT '',
  invoice_data JSONB NOT NULL DEFAULT '{}',
  amount NUMERIC(12,2) DEFAULT 0,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'unpaid')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Proposals table
CREATE TABLE public.proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  client_name TEXT NOT NULL,
  project_title TEXT DEFAULT '',
  proposal_data JSONB NOT NULL DEFAULT '{}',
  budget TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_invoices_user_id ON public.invoices(user_id);
CREATE INDEX idx_invoices_created_at ON public.invoices(created_at);
CREATE INDEX idx_proposals_user_id ON public.proposals(user_id);
CREATE INDEX idx_proposals_created_at ON public.proposals(created_at);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users can only access their own data
CREATE POLICY "Users can view own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view own invoices"
  ON public.invoices FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own invoices"
  ON public.invoices FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own invoices"
  ON public.invoices FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own proposals"
  ON public.proposals FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own proposals"
  ON public.proposals FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own proposals"
  ON public.proposals FOR UPDATE
  USING (auth.uid() = user_id);

-- Storage bucket for logos (run in SQL editor)
INSERT INTO storage.buckets (id, name, public) VALUES ('assets', 'assets', true);

-- Storage policy: allow authenticated users to upload to their folder
CREATE POLICY "Users can upload logos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'assets' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their logos"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'assets' AND auth.role() = 'authenticated');

CREATE POLICY "Public can read assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'assets');
```

### Additional Tables (Team, API Keys, Support)

After the initial setup, also run the SQL in `supabase_new_tables.sql` to create:
- **team_members** — Team member invites and roles (Agency plan)
- **api_keys** — API key management with hashed keys (Agency plan)
- **support_tickets** — Support ticket system with plan-based priority
- **ticket_replies** — Threaded replies on support tickets

---

## 3. API Keys Setup

### Anthropic (Claude AI)

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an account and add billing
3. Go to **API Keys** and create a new key
4. Copy the key — it starts with `sk-ant-`

### Supabase

1. In your Supabase project dashboard, go to **Settings > API**
2. Copy the **Project URL** (e.g., `https://xxxxx.supabase.co`)
3. Copy the **anon public** key (safe for frontend)

### Stripe

1. Go to [dashboard.stripe.com](https://dashboard.stripe.com)
2. Create an account
3. Go to **Developers > API Keys**
4. Copy the **Publishable key** (starts with `pk_`) — for frontend
5. Copy the **Secret key** (starts with `sk_`) — for backend
6. For webhooks:
   - Go to **Developers > Webhooks**
   - Add endpoint: `https://your-backend-url/api/stripe/webhook`
   - Select events: `checkout.session.completed`, `customer.subscription.deleted`
   - Copy the **Webhook signing secret** (starts with `whsec_`)
7. Create Products & Prices in Stripe:
   - Create a product called "InvoiceAI Pro" with monthly price $19/mo
   - Create a product called "InvoiceAI Agency" with monthly price $39/mo
   - Copy each price ID (starts with `price_`) and update them in `backend/routes/stripe.js` in the `PRICE_MAP` object

---

## 4. Environment Variables

### Frontend — `frontend/.env`

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_STRIPE_PUBLIC_KEY=pk_test_xxxxxxxx
```

### Backend — `backend/.env`

```env
ANTHROPIC_API_KEY=sk-ant-xxxxxxxx
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
STRIPE_SECRET_KEY=sk_test_xxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxx
JWT_SECRET=any_random_string_here
PORT=3001
```

---

## 5. Run Locally

### Start the backend

```bash
cd backend
npm run dev
```

Backend runs at `http://localhost:3001`

### Start the frontend

```bash
cd frontend
npm run dev
```

Frontend runs at `http://localhost:5173`

The Vite dev server proxies `/api` requests to the backend automatically.

---

## 6. Deploy to Vercel

### Frontend (Vercel)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import the `frontend` folder
3. Set Framework Preset to **Vite**
4. Set Root Directory to `frontend`
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_STRIPE_PUBLIC_KEY`
6. Deploy

### Backend (Vercel Serverless or Railway/Render)

Since the backend is a standard Express server, the easiest options are:

**Option A — Railway.app:**
1. Go to [railway.app](https://railway.app)
2. New Project > Deploy from GitHub
3. Select the `backend` folder
4. Add environment variables from the `.env` file
5. Railway auto-detects Node.js and deploys

**Option B — Render.com:**
1. Go to [render.com](https://render.com)
2. New > Web Service > Connect GitHub repo
3. Set Root Directory to `backend`
4. Set Build Command: `npm install`
5. Set Start Command: `npm start`
6. Add environment variables

**After deploying the backend**, update the frontend's `vite.config.js` to point the proxy to your deployed backend URL, or update `frontend/src/lib/api.js` to use the full backend URL:

```js
const api = axios.create({
  baseURL: 'https://your-backend-url.railway.app/api',
});
```

---

## Project Structure

```
invoiceai/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── InvoicePreview.jsx
│   │   │   ├── ProposalPreview.jsx
│   │   │   ├── PDFDocument.jsx
│   │   │   └── PlanBadge.jsx
│   │   ├── lib/
│   │   │   ├── supabase.js
│   │   │   ├── stripe.js
│   │   │   └── api.js
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── CreateInvoice.jsx
│   │   │   ├── CreateProposal.jsx
│   │   │   ├── Settings.jsx
│   │   │   └── Pricing.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── backend/
│   ├── middleware/
│   │   ├── auth.js
│   │   └── planLimit.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── invoice.js
│   │   ├── proposal.js
│   │   └── stripe.js
│   ├── server.js
│   ├── package.json
│   └── .env
├── .gitignore
└── README.md
```

---

## Plan Limits

| Feature | Free | Pro ($19/mo) | Agency ($39/mo) |
|---------|------|-------------|-----------------|
| Invoices/month | 3 | Unlimited | Unlimited |
| Proposals/month | 3 | Unlimited | Unlimited |
| PDF exports | ✓ | ✓ | ✓ |
| Custom branding | ✗ | ✓ | ✓ |
| Logo on PDFs | ✗ | ✓ | ✓ |
| Multiple users | ✗ | ✗ | ✓ |

---

## License

MIT

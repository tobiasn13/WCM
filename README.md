# Wedding Client Management (WCM)

A comprehensive wedding client management system built with Next.js, Supabase, and shadcn/ui.

## Features

### Vendor Dashboard
- 📊 **Dashboard** - Overview with revenue charts, upcoming schedules, and business insights
- 👥 **Clients** - Manage wedding clients with payments, items/services, todos, and notes
- 📋 **Quotations** - Create and manage price quotations
- 🏷️ **Pricelist** - Manage your service packages
- 📅 **Calendar** - View scheduled events
- 📈 **Reports** - Financial reports (P&L)
- ⚙️ **Profile** - Vendor profile settings

### Admin Panel
- 📊 **Dashboard** - System overview with stats
- 👔 **Vendors** - Manage all vendor accounts
- 👥 **All Clients** - View all clients across all vendors

### Authentication
- ✉️ Email/Password login and signup
- 🔐 Google OAuth login
- 🛡️ Protected routes with middleware

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **UI Components**: shadcn/ui
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js 18+
- Supabase account

### 1. Clone and Install

```bash
cd wcm-app
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key
3. Create `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Set up Database

1. Go to your Supabase Dashboard → SQL Editor
2. Copy and run the contents of `supabase/schema.sql`
3. This will create all tables, indexes, and RLS policies

### 4. Set up Google OAuth (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create OAuth 2.0 credentials
3. Add authorized redirect URI: `https://YOUR_PROJECT.supabase.co/auth/v1/callback`
4. Go to Supabase Dashboard → Authentication → Providers → Google
5. Enable and add your Client ID and Secret

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── admin/          # Admin panel pages
│   ├── dashboard/      # Vendor dashboard pages
│   ├── login/          # Login page
│   ├── signup/         # Signup page
│   └── auth/callback/  # OAuth callback
├── components/
│   ├── ui/             # shadcn/ui components
│   ├── sidebar.tsx     # Dashboard sidebar
│   └── admin-sidebar.tsx
└── lib/
    ├── supabase/       # Supabase clients
    ├── actions/        # Server actions
    ├── types.ts        # TypeScript types
    └── helpers.ts      # Utility functions
```

## Making Yourself Admin

After signing up, run this SQL in Supabase SQL Editor:

```sql
UPDATE profiles SET role = 'ADMIN' WHERE email = 'your@email.com';
```

Then access `/admin` to view the admin panel.

## License

MIT

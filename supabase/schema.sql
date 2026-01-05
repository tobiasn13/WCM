-- WCM Database Schema for Supabase
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum types (Safely create)
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('VENDOR', 'ADMIN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE event_category AS ENUM ('Wedding', 'Engagement', 'PreWedding', 'Corporate', 'Birthday', 'Other');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    role user_role DEFAULT 'VENDOR',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vendor Profile
CREATE TABLE IF NOT EXISTS public.vendor_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT,
    logo TEXT,
    bank_name TEXT,
    bank_account TEXT,
    account_holder TEXT,
    owner_name TEXT,
    owner_address TEXT,
    invoice_format TEXT DEFAULT 'INV/{YYYY}/{ID}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clients
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT,
    date TIMESTAMPTZ NOT NULL,
    time TEXT,
    location TEXT,
    category event_category DEFAULT 'Wedding',
    package_price INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Tentative',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payments
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL,
    note TEXT,
    date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Client Items (services/packages per client)
CREATE TABLE IF NOT EXISTS public.client_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price INTEGER DEFAULT 0,
    qty INTEGER DEFAULT 1,
    discount INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Client Todos
CREATE TABLE IF NOT EXISTS public.client_todos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    date TIMESTAMPTZ,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Client Notes
CREATE TABLE IF NOT EXISTS public.client_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cost Structure
CREATE TABLE IF NOT EXISTS public.cost_structures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    fee INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Packages (Pricelist)
CREATE TABLE IF NOT EXISTS public.packages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price INTEGER DEFAULT 0,
    description TEXT,
    category event_category DEFAULT 'Wedding',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quotations
CREATE TABLE IF NOT EXISTS public.quotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    client_name TEXT NOT NULL,
    phone TEXT,
    event_date TIMESTAMPTZ,
    event_time TEXT,
    location TEXT,
    total_amount INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quotation Items
CREATE TABLE IF NOT EXISTS public.quotation_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quotation_id UUID NOT NULL REFERENCES public.quotations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price INTEGER DEFAULT 0,
    qty INTEGER DEFAULT 1,
    discount INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON public.clients(user_id);
CREATE INDEX IF NOT EXISTS idx_clients_date ON public.clients(date);
CREATE INDEX IF NOT EXISTS idx_payments_client_id ON public.payments(client_id);
CREATE INDEX IF NOT EXISTS idx_client_items_client_id ON public.client_items(client_id);
CREATE INDEX IF NOT EXISTS idx_client_todos_client_id ON public.client_todos(client_id);
CREATE INDEX IF NOT EXISTS idx_client_notes_client_id ON public.client_notes(client_id);
CREATE INDEX IF NOT EXISTS idx_packages_user_id ON public.packages(user_id);
CREATE INDEX IF NOT EXISTS idx_quotations_user_id ON public.quotations(user_id);
CREATE INDEX IF NOT EXISTS idx_quotation_items_quotation_id ON public.quotation_items(quotation_id);

-- RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cost_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_items ENABLE ROW LEVEL SECURITY;

-- Helper Function to avoid Recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Policies (Drop first)
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can manage own vendor profile" ON public.vendor_profiles;
DROP POLICY IF EXISTS "Users can manage own clients" ON public.clients;
DROP POLICY IF EXISTS "Admins can view all clients" ON public.clients;
DROP POLICY IF EXISTS "Users can manage payments for own clients" ON public.payments;
DROP POLICY IF EXISTS "Users can manage items for own clients" ON public.client_items;
DROP POLICY IF EXISTS "Users can manage todos for own clients" ON public.client_todos;
DROP POLICY IF EXISTS "Users can manage notes for own clients" ON public.client_notes;
DROP POLICY IF EXISTS "Users can manage cost structures for own clients" ON public.cost_structures;
DROP POLICY IF EXISTS "Users can manage own packages" ON public.packages;
DROP POLICY IF EXISTS "Users can manage own quotations" ON public.quotations;
DROP POLICY IF EXISTS "Users can manage items for own quotations" ON public.quotation_items;

-- Create Policies (Using is_admin() where validation is needed across tables)
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT USING (is_admin());

CREATE POLICY "Users can manage own vendor profile" ON public.vendor_profiles FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own clients" ON public.clients FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all clients" ON public.clients FOR SELECT USING (is_admin());

CREATE POLICY "Users can manage payments for own clients" ON public.payments FOR ALL USING (
    EXISTS (SELECT 1 FROM public.clients WHERE id = client_id AND user_id = auth.uid())
);

CREATE POLICY "Users can manage items for own clients" ON public.client_items FOR ALL USING (
    EXISTS (SELECT 1 FROM public.clients WHERE id = client_id AND user_id = auth.uid())
);

CREATE POLICY "Users can manage todos for own clients" ON public.client_todos FOR ALL USING (
    EXISTS (SELECT 1 FROM public.clients WHERE id = client_id AND user_id = auth.uid())
);

CREATE POLICY "Users can manage notes for own clients" ON public.client_notes FOR ALL USING (
    EXISTS (SELECT 1 FROM public.clients WHERE id = client_id AND user_id = auth.uid())
);

CREATE POLICY "Users can manage cost structures for own clients" ON public.cost_structures FOR ALL USING (
    EXISTS (SELECT 1 FROM public.clients WHERE id = client_id AND user_id = auth.uid())
);

CREATE POLICY "Users can manage own packages" ON public.packages FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own quotations" ON public.quotations FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage items for own quotations" ON public.quotation_items FOR ALL USING (
    EXISTS (SELECT 1 FROM public.quotations WHERE id = quotation_id AND user_id = auth.uid())
);

-- Functions & Triggers
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, role)
    VALUES (NEW.id, NEW.email, 'VENDOR');
    
    INSERT INTO public.vendor_profiles (user_id)
    VALUES (NEW.id);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at_profiles ON public.profiles;
DROP TRIGGER IF EXISTS set_updated_at_vendor_profiles ON public.vendor_profiles;
DROP TRIGGER IF EXISTS set_updated_at_clients ON public.clients;
DROP TRIGGER IF EXISTS set_updated_at_packages ON public.packages;
DROP TRIGGER IF EXISTS set_updated_at_quotations ON public.quotations;

CREATE TRIGGER set_updated_at_profiles BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_vendor_profiles BEFORE UPDATE ON public.vendor_profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_clients BEFORE UPDATE ON public.clients FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_packages BEFORE UPDATE ON public.packages FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER set_updated_at_quotations BEFORE UPDATE ON public.quotations FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


-- Storage Bucket for Avatars/Logos
INSERT INTO storage.buckets (id, name, public) 
VALUES ('vendor-assets', 'vendor-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Auth Upload" ON storage.objects;
DROP POLICY IF EXISTS "Auth Update" ON storage.objects;

CREATE POLICY "Public Access" 
ON storage.objects FOR SELECT 
USING ( bucket_id = 'vendor-assets' );

CREATE POLICY "Auth Upload" 
ON storage.objects FOR INSERT 
WITH CHECK ( bucket_id = 'vendor-assets' AND auth.role() = 'authenticated' );

CREATE POLICY "Auth Update"
ON storage.objects FOR UPDATE
USING ( bucket_id = 'vendor-assets' AND auth.role() = 'authenticated' );

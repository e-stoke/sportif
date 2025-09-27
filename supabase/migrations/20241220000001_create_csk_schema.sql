-- CSK Reception Management System Database Schema

-- Create enum types
CREATE TYPE membership_type AS ENUM ('Daily', 'Monthly', '3 Months', '6 Months', 'Yearly');
CREATE TYPE member_status AS ENUM ('Active', 'Expired', 'Guest');
CREATE TYPE sign_in_method AS ENUM ('OTP', 'Fingerprint', 'Card', 'Face Recognition');
CREATE TYPE court_type AS ENUM ('Tennis', 'Squash', 'Gymnasium');
CREATE TYPE booking_status AS ENUM ('Booked', 'Completed', 'Cancelled');
CREATE TYPE access_result AS ENUM ('Granted', 'Denied');
CREATE TYPE user_role AS ENUM ('Admin', 'Receptionist', 'Member');

-- Add role column to existing users table
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS role user_role DEFAULT 'Member';

-- Members table
CREATE TABLE IF NOT EXISTS public.members (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    company_name text,
    membership_type membership_type NOT NULL,
    membership_start_date date NOT NULL,
    membership_expiry_date date NOT NULL,
    status member_status NOT NULL DEFAULT 'Active',
    fingerprint_id text,
    card_id text,
    otp_code text,
    email text NOT NULL,
    phone_number text NOT NULL,
    user_id uuid REFERENCES auth.users(id),
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- Attendance log table
CREATE TABLE IF NOT EXISTS public.attendance_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id uuid NOT NULL REFERENCES public.members(id),
    attendance_date date NOT NULL DEFAULT CURRENT_DATE,
    sign_in_method sign_in_method NOT NULL,
    receptionist_override boolean DEFAULT false,
    receptionist_id uuid REFERENCES auth.users(id),
    notes text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- Court bookings table
CREATE TABLE IF NOT EXISTS public.court_bookings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id uuid NOT NULL REFERENCES public.members(id),
    court_type court_type NOT NULL,
    booking_date date NOT NULL,
    start_time time NOT NULL,
    end_time time NOT NULL,
    status booking_status NOT NULL DEFAULT 'Booked',
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- Access control log table
CREATE TABLE IF NOT EXISTS public.access_control_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    card_id text,
    fingerprint_id text,
    member_id uuid REFERENCES public.members(id),
    attempt_datetime timestamp with time zone DEFAULT timezone('utc'::text, now()),
    result access_result NOT NULL,
    denial_reason text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_members_email ON public.members(email);
CREATE INDEX IF NOT EXISTS idx_members_card_id ON public.members(card_id);
CREATE INDEX IF NOT EXISTS idx_members_fingerprint_id ON public.members(fingerprint_id);
CREATE INDEX IF NOT EXISTS idx_members_status ON public.members(status);
CREATE INDEX IF NOT EXISTS idx_attendance_log_member_id ON public.attendance_log(member_id);
CREATE INDEX IF NOT EXISTS idx_attendance_log_date ON public.attendance_log(attendance_date);
CREATE INDEX IF NOT EXISTS idx_court_bookings_member_id ON public.court_bookings(member_id);
CREATE INDEX IF NOT EXISTS idx_court_bookings_date ON public.court_bookings(booking_date);
CREATE INDEX IF NOT EXISTS idx_access_control_member_id ON public.access_control_log(member_id);

-- Enable realtime for all tables
alter publication supabase_realtime add table members;
alter publication supabase_realtime add table attendance_log;
alter publication supabase_realtime add table court_bookings;
alter publication supabase_realtime add table access_control_log;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add updated_at triggers
CREATE TRIGGER update_members_updated_at BEFORE UPDATE ON public.members
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_court_bookings_updated_at BEFORE UPDATE ON public.court_bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data for testing
INSERT INTO public.members (name, company_name, membership_type, membership_start_date, membership_expiry_date, status, email, phone_number, card_id, otp_code) VALUES
('John Doe', 'Tech Corp', 'Monthly', '2024-12-01', '2025-01-01', 'Active', 'john.doe@example.com', '+250788123456', 'CARD001', '123456'),
('Jane Smith', 'Business Ltd', 'Yearly', '2024-01-01', '2025-01-01', 'Active', 'jane.smith@example.com', '+250788654321', 'CARD002', '654321'),
('Bob Wilson', NULL, 'Daily', '2024-12-20', '2024-12-21', 'Active', 'bob.wilson@example.com', '+250788111222', 'CARD003', '111222'),
('Alice Brown', 'StartupXYZ', '6 Months', '2024-07-01', '2025-01-01', 'Active', 'alice.brown@example.com', '+250788333444', 'CARD004', '333444'),
('Mike Johnson', NULL, 'Monthly', '2024-11-01', '2024-12-01', 'Expired', 'mike.johnson@example.com', '+250788555666', 'CARD005', '555666')
ON CONFLICT DO NOTHING;
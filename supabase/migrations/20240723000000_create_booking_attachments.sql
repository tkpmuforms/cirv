
-- Create the storage bucket for booking attachments if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('booking-attachments', 'booking-attachments', false)
ON CONFLICT (id) DO NOTHING;

-- Set up security policies for the bucket
CREATE POLICY "Allow authenticated users to view booking attachments" 
ON storage.objects FOR SELECT 
USING (auth.role() = 'authenticated');

-- Create booking_attachments table to track uploaded files
CREATE TABLE IF NOT EXISTS public.booking_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  filename text,
  path text NOT NULL,
  content_type text,
  size_bytes bigint,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  uploader_id uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Add policies to allow access to the booking_attachments table
CREATE POLICY "Users can view attachments for their bookings" 
ON public.booking_attachments FOR SELECT 
TO authenticated 
USING (
  -- The user is either the booking owner or the car owner
  EXISTS (
    SELECT 1 FROM bookings b
    JOIN cars c ON b.car_id = c.id
    WHERE b.id = booking_id 
    AND (b.profile_id = auth.uid() OR c.profile_id = auth.uid())
  )
);

CREATE POLICY "Users can add attachments to their bookings" 
ON public.booking_attachments FOR INSERT 
TO authenticated 
WITH CHECK (
  -- The user is either the booking owner or the car owner
  EXISTS (
    SELECT 1 FROM bookings b
    JOIN cars c ON b.car_id = c.id
    WHERE b.id = booking_id 
    AND (b.profile_id = auth.uid() OR c.profile_id = auth.uid())
  )
);

-- Create function to set uploader_id automatically
CREATE OR REPLACE FUNCTION public.set_attachment_uploader_id()
RETURNS trigger AS $$
BEGIN
  NEW.uploader_id := auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to set uploader_id
CREATE TRIGGER set_attachment_uploader_id
BEFORE INSERT ON public.booking_attachments
FOR EACH ROW
EXECUTE FUNCTION public.set_attachment_uploader_id();

-- Add index for performance
CREATE INDEX idx_booking_attachments_booking_id ON public.booking_attachments(booking_id);

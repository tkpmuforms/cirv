
import { supabase } from "@/lib/supabase";

interface BookingAttachment {
  id: string;
  booking_id: string;
  file_path: string;
  file_name: string;
  content_type: string;
  created_at: string;
  label?: string;
}

export async function fetchBookingAttachments(bookingId: string): Promise<BookingAttachment[]> {
  const { data, error } = await supabase
    .from('booking_attachments')
    .select('*')
    .eq('booking_id', bookingId);
    
  if (error) {
    console.error('Error fetching booking attachments:', error);
    return [];
  }
  
  return data as BookingAttachment[];
}

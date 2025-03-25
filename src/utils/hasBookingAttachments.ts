
import { supabase } from "@/lib/supabase";

export async function hasBookingAttachments(bookingId: string): Promise<boolean> {
  if (!bookingId) return false;
  
  try {
    // List files from the storage bucket with the booking ID as the path prefix
    const { data, error } = await supabase
      .storage
      .from('booking-attachments')
      .list(bookingId);
      
    if (error) throw error;
    
    // Return true if there are any files
    return data && data.length > 0;
  } catch (error) {
    console.error('Error checking for booking attachments:', error);
    return false;
  }
}

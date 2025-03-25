
import { supabase } from "@/lib/supabase";

export async function hasBookingAttachments(bookingId: string): Promise<boolean> {
  if (!bookingId) return false;
  
  try {
    // Use the correct path: dev/checking/<booking_id>
    const storagePath = `dev/checking/${bookingId}`;
    
    // List files from the storage bucket with the correct path
    const { data, error } = await supabase
      .storage
      .from('booking-attachments')
      .list(storagePath);
      
    if (error) throw error;
    
    // Return true if there are any files
    return data && data.length > 0;
  } catch (error) {
    console.error('Error checking for booking attachments:', error);
    return false;
  }
}

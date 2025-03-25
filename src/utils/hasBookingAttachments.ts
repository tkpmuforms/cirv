
import { supabase } from "@/lib/supabase";

export async function hasBookingAttachments(bookingId: string): Promise<boolean> {
  if (!bookingId) return false;
  
  try {
    const { count, error } = await supabase
      .from('booking_attachments')
      .select('id', { count: 'exact', head: true })
      .eq('booking_id', bookingId);
      
    if (error) throw error;
    
    return (count || 0) > 0;
  } catch (error) {
    console.error('Error checking for booking attachments:', error);
    return false;
  }
}

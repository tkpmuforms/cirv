
import { supabase } from "@/lib/supabase";

export const fetchBookingAttachments = async (bookingId: string) => {
  try {
    const { data, error } = await supabase
      .from('booking_attachments')
      .select('count')
      .eq('booking_id', bookingId);
      
    if (error) throw error;
    
    return data?.length > 0;
  } catch (error) {
    console.error("Error checking booking attachments:", error);
    return false;
  }
};

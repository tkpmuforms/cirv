
import { supabase } from "@/lib/supabase";

export async function fetchBookingAttachments(bookingId: string) {
  try {
    // Get attachments from the booking_attachments table
    const { data, error } = await supabase
      .from('booking_attachments')
      .select('*')
      .eq('booking_id', bookingId);
    
    if (error) {
      console.error('Error fetching attachments:', error);
      throw error;
    }
    
    if (!data || data.length === 0) {
      return [];
    }
    
    // Get public URLs for each attachment
    const attachmentsWithUrls = await Promise.all(
      data.map(async (attachment) => {
        if (attachment.file_path) {
          const { data: publicUrlData } = supabase.storage
            .from('attachments')
            .getPublicUrl(attachment.file_path);
          
          return {
            ...attachment,
            url: publicUrlData.publicUrl
          };
        }
        return attachment;
      })
    );
    
    return attachmentsWithUrls;
  } catch (error) {
    console.error('Error in fetchBookingAttachments:', error);
    throw error;
  }
}

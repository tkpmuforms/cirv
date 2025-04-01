
import { supabase } from "@/lib/supabase";
import { v4 as uuidv4 } from "uuid";

export interface BookingAttachment {
  id: string;
  file_path: string;
  file_name: string;
  label?: string;
  type?: 'check-in' | 'check-out';
  content_type?: string;
  url?: string;
}

export const fetchBookingAttachments = async (bookingId: string): Promise<BookingAttachment[]> => {
  try {
    // Check for check-in files
    const { data: checkInData, error: checkInError } = await supabase.storage
      .from('cirv')
      .list(`dev/checkins/${bookingId}`);
    
    if (checkInError && checkInError.message !== 'The resource was not found') {
      console.error('Error fetching check-in attachments:', checkInError);
    }
    
    // Check for check-out files
    const { data: checkOutData, error: checkOutError } = await supabase.storage
      .from('cirv')
      .list(`dev/checkouts/${bookingId}`);
    
    if (checkOutError && checkOutError.message !== 'The resource was not found') {
      console.error('Error fetching check-out attachments:', checkOutError);
    }
    
    const attachments: BookingAttachment[] = [];
    
    // Process check-in attachments
    if (checkInData) {
      const checkInAttachments = checkInData.map(file => {
        const filePathParts = file.name.split('-');
        const label = filePathParts.length > 1 ? filePathParts.slice(0, -1).join('-') : file.name;
        
        return {
          id: uuidv4(),
          file_path: `dev/checkins/${bookingId}/${file.name}`,
          file_name: file.name,
          label: label,
          type: 'check-in' as const,
          content_type: file.metadata?.mimetype || 'image/jpeg',
          url: supabase.storage.from('cirv').getPublicUrl(`dev/checkins/${bookingId}/${file.name}`).data.publicUrl
        };
      });
      
      attachments.push(...checkInAttachments);
    }
    
    // Process check-out attachments
    if (checkOutData) {
      const checkOutAttachments = checkOutData.map(file => {
        const filePathParts = file.name.split('-');
        const label = filePathParts.length > 1 ? filePathParts.slice(0, -1).join('-') : file.name;
        
        return {
          id: uuidv4(),
          file_path: `dev/checkouts/${bookingId}/${file.name}`,
          file_name: file.name,
          label: label,
          type: 'check-out' as const,
          content_type: file.metadata?.mimetype || 'image/jpeg',
          url: supabase.storage.from('cirv').getPublicUrl(`dev/checkouts/${bookingId}/${file.name}`).data.publicUrl
        };
      });
      
      attachments.push(...checkOutAttachments);
    }
    
    return attachments;
  } catch (error) {
    console.error('Error fetching attachments:', error);
    return [];
  }
};

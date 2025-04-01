
import { supabase } from "@/lib/supabase";

export interface BookingAttachment {
  id: string;
  file_path: string;
  file_name: string;
  url: string;
  label: string;
  content_type: string;
  type?: 'check-in' | 'check-out';
}

export async function fetchBookingAttachments(bookingId: string): Promise<BookingAttachment[]> {
  try {
    // Get all files from the attachments storage bucket in the booking's folder
    const { data: storageData, error: storageError } = await supabase.storage
      .from('attachments')
      .list(`booking-attachments/${bookingId}`, {
        sortBy: { column: 'name', order: 'asc' }
      });
    
    if (storageError) {
      console.error('Error fetching attachments from storage:', storageError);
      throw storageError;
    }
    
    if (!storageData || storageData.length === 0) {
      return [];
    }
    
    // Process each file and get its public URL
    const attachments: BookingAttachment[] = await Promise.all(
      storageData.map(async (file) => {
        const filePath = `booking-attachments/${bookingId}/${file.name}`;
        const { data: publicUrlData } = supabase.storage
          .from('attachments')
          .getPublicUrl(filePath);
        
        // Extract label and type (check-in or check-out) from the file name
        const fileNameParts = file.name.split('-');
        const type = fileNameParts[0] === 'check' && fileNameParts[1] ? 
          (fileNameParts[1] === 'in' ? 'check-in' : 'check-out') as 'check-in' | 'check-out' : undefined;
        
        // The label would be like "check-in-front" -> "front"
        let label = '';
        if (type) {
          label = fileNameParts.slice(2, fileNameParts.length - 1).join('-');
        } else {
          label = fileNameParts.slice(0, fileNameParts.length - 1).join('-');
        }
        
        // Extract ID from the UUID part of the file name
        const fileNameWithoutExt = file.name.split('.')[0];
        const idPart = fileNameWithoutExt.split('-').pop() || '';
        
        return {
          id: idPart,
          file_path: filePath,
          file_name: file.name,
          url: publicUrlData.publicUrl,
          label: label || file.name,
          content_type: file.metadata?.mimetype || 'image/jpeg',
          type
        };
      })
    );
    
    return attachments;
  } catch (error) {
    console.error('Error in fetchBookingAttachments:', error);
    throw error;
  }
}

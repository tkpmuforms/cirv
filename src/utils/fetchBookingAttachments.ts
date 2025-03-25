
import { supabase } from "@/lib/supabase";

interface BookingAttachment {
  id: string;
  booking_id: string;
  file_path: string;
  file_name: string;
  content_type: string;
  created_at: string;
  label?: string;
  url?: string;
}

export async function fetchBookingAttachments(bookingId: string): Promise<BookingAttachment[]> {
  try {
    // The correct path is dev/checkins/<booking_id>
    const storagePath = `dev/checkins/${bookingId}`;
    
    // List files from the storage bucket with the correct path
    const { data: files, error } = await supabase
      .storage
      .from('cirv')
      .list(storagePath);
      
    if (error) throw error;
    
    if (!files || files.length === 0) return [];
    
    // Transform the storage file objects into BookingAttachment objects
    const attachments: BookingAttachment[] = await Promise.all(files.map(async file => {
      // Create a path that includes the correct storage path
      const filePath = `${storagePath}/${file.name}`;
      
      // Determine the content type based on file extension
      const extension = file.name.split('.').pop()?.toLowerCase();
      let contentType = 'application/octet-stream';
      
      if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')) {
        contentType = `image/${extension}`;
      } else if (extension === 'pdf') {
        contentType = 'application/pdf';
      } else if (['doc', 'docx'].includes(extension || '')) {
        contentType = 'application/msword';
      }
      
      // Get a fresh public URL with a cache-busting query parameter
      const timestamp = new Date().getTime();
      const { data: urlData } = await supabase
        .storage
        .from('cirv')
        .getPublicUrl(filePath, {
          download: false
        });
      
      // Add cache-busting parameter to URL
      let publicUrl = urlData?.publicUrl || '';
      if (publicUrl) {
        publicUrl = `${publicUrl}?t=${timestamp}`;
      }
      
      // Extract a potential label from the filename (if it has format: "label-filename.ext")
      let label: string | undefined;
      const nameParts = file.name.split('-');
      if (nameParts.length > 1) {
        label = nameParts[0];
      }
      
      return {
        id: file.id || file.name, // Use file ID if available, otherwise use name
        booking_id: bookingId,
        file_path: filePath,
        file_name: file.name,
        content_type: contentType,
        created_at: file.created_at || new Date().toISOString(),
        label: label,
        url: publicUrl
      };
    }));
    
    return attachments;
  } catch (error) {
    console.error('Error fetching booking attachments:', error);
    return [];
  }
}

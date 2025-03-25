
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { fetchBookingAttachments } from "@/utils/fetchBookingAttachments";
import { ImagePreview } from "@/components/ui/image-preview";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface AttachmentsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookingId: string;
}

interface Attachment {
  id: string;
  file_path: string;
  file_name: string;
  content_type: string;
  label?: string;
  url?: string;
}

export function AttachmentsModal({
  open,
  onOpenChange,
  bookingId,
}: AttachmentsModalProps) {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open) {
      loadAttachments();
    }
  }, [open, bookingId]);

  const loadAttachments = async () => {
    setLoading(true);
    try {
      const data = await fetchBookingAttachments(bookingId);
      
      // Process each attachment to get its public URL
      const processedAttachments = await Promise.all(
        data.map(async (attachment) => {
          // Get public URL for the file
          const { data: urlData } = await supabase
            .storage
            .from('booking-attachments')
            .getPublicUrl(attachment.file_path);

          return {
            ...attachment,
            url: urlData?.publicUrl || '',
          };
        })
      );
      
      setAttachments(processedAttachments);
    } catch (error) {
      console.error("Error loading attachments:", error);
    } finally {
      setLoading(false);
    }
  };

  // Group attachments by label/type
  const imageAttachments = attachments.filter(att => 
    att.content_type?.startsWith('image/')
  );
  
  const documentAttachments = attachments.filter(att => 
    !att.content_type?.startsWith('image/')
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md md:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Booking Attachments</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : attachments.length === 0 ? (
          <div className="text-center p-8 text-gray-500">
            No attachments found for this booking.
          </div>
        ) : (
          <Tabs defaultValue="images" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="images">
                Images ({imageAttachments.length})
              </TabsTrigger>
              <TabsTrigger value="documents">
                Documents ({documentAttachments.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="images">
              <ScrollArea className="max-h-[60vh]">
                <div className="grid grid-cols-2 gap-4 p-4">
                  {imageAttachments.map((attachment) => (
                    <div key={attachment.id} className="relative">
                      <ImagePreview
                        src={attachment.url || ''}
                        alt={attachment.file_name}
                        className="w-full h-48 object-cover rounded-md"
                      />
                      <div className="absolute bottom-2 left-2">
                        <Badge variant="secondary" className="shadow-md">
                          {attachment.label || attachment.file_name}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="documents">
              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-2 p-4">
                  {documentAttachments.map((attachment) => (
                    <div 
                      key={attachment.id}
                      className="flex items-center justify-between p-3 border rounded-md"
                    >
                      <span>{attachment.label || attachment.file_name}</span>
                      <a 
                        href={attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-sm"
                      >
                        Download
                      </a>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}

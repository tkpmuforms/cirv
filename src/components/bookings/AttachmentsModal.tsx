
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
  type?: string;
}

export function AttachmentsModal({
  open,
  onOpenChange,
  bookingId,
}: AttachmentsModalProps) {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("checkin");

  useEffect(() => {
    if (open) {
      loadAttachments();
    }
  }, [open, bookingId]);

  const loadAttachments = async () => {
    setLoading(true);
    try {
      const data = await fetchBookingAttachments(bookingId);
      setAttachments(data);
    } catch (error) {
      console.error("Error loading attachments:", error);
    } finally {
      setLoading(false);
    }
  };

  // Group attachments by type (check-in vs check-out) and format (image vs document)
  const checkInImages = attachments.filter(att => 
    att.content_type?.startsWith('image/') && 
    (att.type === 'check-in' || att.label?.startsWith('check-in'))
  );
  
  const checkOutImages = attachments.filter(att => 
    att.content_type?.startsWith('image/') && 
    (att.type === 'check-out' || att.label?.startsWith('check-out'))
  );
  
  const documents = attachments.filter(att => 
    !att.content_type?.startsWith('image/')
  );

  // Function to format labels for display
  const formatLabel = (label: string | undefined) => {
    if (!label) return "Attachment";
    
    // Remove check-in/check-out prefix
    let formatted = label
      .replace('check-in-', '')
      .replace('check-out-', '');
    
    // Capitalize first letter and replace dashes with spaces
    return formatted
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md md:max-w-2xl bg-white">
        <DialogHeader>
          <DialogTitle>Trip Attachments</DialogTitle>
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
          <Tabs 
            defaultValue={checkInImages.length > 0 ? "checkin" : "checkout"} 
            className="w-full"
            value={activeTab}
            onValueChange={setActiveTab}
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="checkin" disabled={checkInImages.length === 0}>
                Check-in ({checkInImages.length})
              </TabsTrigger>
              <TabsTrigger value="checkout" disabled={checkOutImages.length === 0}>
                Check-out ({checkOutImages.length})
              </TabsTrigger>
              <TabsTrigger value="documents" disabled={documents.length === 0}>
                Documents ({documents.length})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="checkin">
              <ScrollArea className="flex flex-col h-[60vh] max-h-[60vh]">
                <div className="flex-1 overflow-y-auto grid grid-cols-2 gap-4 p-4">
                  {checkInImages.map((attachment) => (
                    <div key={attachment.id} className="relative">
                      <ImagePreview
                        src={attachment.url || ''}
                        alt={formatLabel(attachment.label)}
                        className="w-full h-48 object-cover rounded-md"
                      />
                      <div className="absolute bottom-2 left-2">
                        <Badge variant="secondary" className="shadow-md">
                          {formatLabel(attachment.label)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="checkout">
              <ScrollArea className="flex flex-col h-[60vh] max-h-[60vh]">
                <div className="flex-1 overflow-y-auto grid grid-cols-2 gap-4 p-4">
                  {checkOutImages.map((attachment) => (
                    <div key={attachment.id} className="relative">
                      <ImagePreview
                        src={attachment.url || ''}
                        alt={formatLabel(attachment.label)}
                        className="w-full h-48 object-cover rounded-md"
                      />
                      <div className="absolute bottom-2 left-2">
                        <Badge variant="secondary" className="shadow-md">
                          {formatLabel(attachment.label)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="documents">
              <ScrollArea className="flex flex-col h-[60vh] max-h-[60vh]">
                <div className="flex-1 overflow-y-auto grid grid-cols-2 gap-4 p-4">
                  {documents.map((attachment) => (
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


import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Send, User, Paperclip, File } from "lucide-react";
import { format } from "date-fns";
import { useChat } from "@/hooks/useChat";
import { useAuth } from "@/contexts/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { ImagePreview } from "@/components/ui/image-preview";
import { supabase } from "@/lib/supabase";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface AttachmentFile {
  id: string;
  name: string;
  url: string;
  created_at: string;
  type: string;
}

interface ChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookingId: string;
  otherParty: {
    id: string;
    name: string;
    avatar?: string;
  };
  title?: string;
  hasAttachments?: boolean;
}

export const ChatDialog = ({ 
  open, 
  onOpenChange, 
  bookingId, 
  otherParty,
  title,
  hasAttachments = false
}: ChatDialogProps) => {
  const { user } = useAuth();
  const { messages, loading, sendMessage, markAsRead } = useChat(bookingId, otherParty.id);
  const [newMessage, setNewMessage] = useState("");
  const [attachments, setAttachments] = useState<AttachmentFile[]>([]);
  const [activeTab, setActiveTab] = useState<string>("chat");
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when new messages are added
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  // Mark messages as read when dialog opens
  useEffect(() => {
    if (open) {
      markAsRead();
    }
  }, [open, markAsRead]);

  // Fetch attachments if dialog is open and attachments tab is selected
  useEffect(() => {
    const fetchAttachments = async () => {
      if (open && activeTab === "attachments" && bookingId) {
        try {
          const { data, error } = await supabase
            .from('booking_attachments')
            .select('*')
            .eq('booking_id', bookingId);
            
          if (error) throw error;
          
          // Generate signed URLs for each attachment
          if (data) {
            const filesWithUrls = await Promise.all(
              data.map(async (file) => {
                const { data: urlData } = await supabase
                  .storage
                  .from('booking-attachments')
                  .createSignedUrl(file.path, 3600);
                  
                return {
                  id: file.id,
                  name: file.filename || 'Attachment',
                  url: urlData?.signedUrl || '',
                  created_at: file.created_at,
                  type: file.content_type || 'application/octet-stream'
                };
              })
            );
            
            setAttachments(filesWithUrls);
          }
        } catch (error) {
          console.error("Error fetching attachments:", error);
        }
      }
    };
    
    fetchAttachments();
  }, [open, activeTab, bookingId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() && user) {
      const success = await sendMessage(newMessage);
      if (success) {
        setNewMessage("");
      }
    }
  };

  const formatMessageTime = (timestamp: string) => {
    return format(new Date(timestamp), 'MMM dd, h:mm a');
  };

  const isImage = (type: string) => {
    return type.startsWith('image/');
  };

  const isPdf = (type: string) => {
    return type === 'application/pdf';
  };

  const handleDownload = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getFileIcon = (type: string) => {
    if (isPdf(type)) {
      return <File className="h-5 w-5 text-red-600" />;
    }
    return <File className="h-5 w-5 text-blue-600" />;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] h-[80vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-2">
          <DialogTitle>{title || "Chat"}</DialogTitle>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="mx-6">
            <TabsTrigger value="chat" className="flex-1">Chat</TabsTrigger>
            {hasAttachments && (
              <TabsTrigger value="attachments" className="flex-1">
                <Paperclip className="h-4 w-4 mr-2" />
                Attachments
              </TabsTrigger>
            )}
          </TabsList>
          
          <TabsContent value="chat" className="flex-1 flex flex-col m-0 p-0">
            <ScrollArea className="flex-1 p-6" ref={scrollAreaRef as any}>
              {loading ? (
                <div className="flex justify-center p-4">
                  <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center text-gray-500 my-8">
                  <p>No messages yet. Start the conversation!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((message) => {
                    const isSentByMe = message.sender_id === user?.id;
                    
                    return (
                      <div
                        key={message.id}
                        className={`flex ${isSentByMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`flex ${isSentByMe ? 'flex-row-reverse' : 'flex-row'} items-start gap-2 max-w-[80%]`}>
                          {!isSentByMe && (
                            <Avatar className="h-8 w-8 mt-1">
                              <AvatarImage src={otherParty.avatar} alt={otherParty.name} />
                              <AvatarFallback>
                                <User className="h-4 w-4" />
                              </AvatarFallback>
                            </Avatar>
                          )}
                          <div>
                            <div
                              className={`
                                rounded-lg px-4 py-2 text-sm
                                ${isSentByMe ? 'bg-primary text-primary-foreground' : 'bg-muted'}
                              `}
                            >
                              {message.message}
                            </div>
                            <div
                              className={`text-xs text-gray-500 mt-1 
                                ${isSentByMe ? 'text-right' : 'text-left'}`}
                            >
                              {formatMessageTime(message.created_at)}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
            
            <form onSubmit={handleSendMessage} className="border-t p-4">
              <div className="flex items-center gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1"
                />
                <Button type="submit" size="icon" disabled={!newMessage.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </TabsContent>
          
          {hasAttachments && (
            <TabsContent value="attachments" className="m-0 p-6 flex-1 overflow-auto">
              {attachments.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <Paperclip className="h-8 w-8 mb-2" />
                  <p>No attachments found.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>File</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {attachments.map((file) => (
                        <TableRow key={file.id}>
                          <TableCell className="flex items-center gap-2">
                            {isImage(file.type) ? (
                              <div className="h-10 w-10 overflow-hidden rounded">
                                <ImagePreview 
                                  src={file.url} 
                                  alt={file.name} 
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            ) : (
                              getFileIcon(file.type)
                            )}
                            <span className="text-sm truncate max-w-[200px]">{file.name}</span>
                          </TableCell>
                          <TableCell>{format(new Date(file.created_at), 'MMM dd, yyyy')}</TableCell>
                          <TableCell>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleDownload(file.url, file.name)}
                            >
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  
                  {attachments.filter(file => isImage(file.type)).length > 0 && (
                    <Card className="mt-6">
                      <CardContent className="p-4">
                        <h3 className="text-sm font-medium mb-3">Image Previews</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {attachments
                            .filter(file => isImage(file.type))
                            .map(image => (
                              <div key={image.id} className="aspect-square rounded overflow-hidden">
                                <ImagePreview 
                                  src={image.url} 
                                  alt={image.name} 
                                  className="h-full w-full object-cover cursor-pointer"
                                  onClick={() => window.open(image.url, '_blank')}
                                />
                              </div>
                            ))
                          }
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </TabsContent>
          )}
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

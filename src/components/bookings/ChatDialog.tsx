
import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useChat } from "@/hooks/useChat";
import { format } from "date-fns";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send, User } from "lucide-react";

interface ChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookingId: string;
  otherParty: {
    id: string;
    name?: string;
    avatar?: string;
  };
  title: string;
}

export function ChatDialog({
  open,
  onOpenChange,
  bookingId,
  otherParty,
}: ChatDialogProps) {
  const { user } = useAuth();
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, loading, sendMessage, markAsRead } = useChat(
    bookingId,
    otherParty.id
  );
  const isMobile = useIsMobile();

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Mark messages as read when dialog opens
  useEffect(() => {
    if (open) {
      markAsRead();
    }
  }, [open, markAsRead]);

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    
    const success = await sendMessage(newMessage);
    if (success) {
      setNewMessage("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {open && (
        <div
          className={`fixed z-50 ${
            isMobile
              ? "bottom-0 left-1/2 -translate-x-1/2 w-[95%] max-w-md"
              : "bottom-6 right-6 w-full max-w-md"
          }`}
        >
          <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-white rounded-t-lg rounded-b-none sm:rounded-lg shadow-lg border border-gray-200 m-0 p-0 max-h-[80vh] h-[500px] flex flex-col">
              <DialogHeader className="px-4 py-3 border-b">
                <DialogTitle className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={otherParty.avatar} />
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <span>{otherParty.name || "User"}</span>
                </DialogTitle>
              </DialogHeader>
              
              <div className="flex flex-col flex-1 overflow-hidden">
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.length === 0 && !loading ? (
                    <div className="text-center text-gray-500 my-6">
                      No messages yet. Start the conversation!
                    </div>
                  ) : loading ? (
                    <div className="text-center text-gray-500 my-6">Loading messages...</div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${
                          msg.sender_id === user?.id ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-3 ${
                            msg.sender_id === user?.id
                              ? "bg-primary text-white"
                              : "bg-gray-100"
                          }`}
                        >
                          <p className="break-words">{msg.message}</p>
                          <p
                            className={`text-xs mt-1 ${
                              msg.sender_id === user?.id
                                ? "text-gray-200"
                                : "text-gray-500"
                            }`}
                          >
                            {format(new Date(msg.created_at), "MMM d, h:mm a")}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>
                
                <div className="border-t p-3">
                  <div className="flex gap-2">
                    <Textarea
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Type your message..."
                      className="min-h-[60px] resize-none"
                    />
                    <Button
                      type="button"
                      onClick={handleSend}
                      disabled={!newMessage.trim()}
                      className="self-end"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </>
  );
}

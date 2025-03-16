
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface ChatMessage {
  id: string;
  booking_id: string;
  sender_id: string;
  recipient_id: string;
  message: string;
  read: boolean;
  created_at: string;
}

export const useChat = (bookingId: string, recipientId: string) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch messages for this booking
  useEffect(() => {
    const fetchMessages = async () => {
      if (!user || !bookingId) return;
      
      setLoading(true);
      try {
        // Fetch all messages for this booking regardless of sender/recipient
        const { data, error } = await supabase
          .from("chat_messages")
          .select("*")
          .eq("booking_id", bookingId)
          .order("created_at", { ascending: true });

        if (error) throw error;
        
        console.log("Fetched chat messages:", data);
        setMessages(data as ChatMessage[]);
      } catch (error) {
        console.error("Error fetching messages:", error);
        toast.error("Failed to load messages");
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [bookingId, user]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!user || !bookingId) return;

    console.log("Setting up real-time chat subscription for booking:", bookingId);
    
    const channel = supabase
      .channel(`chat_messages_${bookingId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `booking_id=eq.${bookingId}`
        },
        (payload) => {
          console.log("Received new message:", payload.new);
          const newMessage = payload.new as ChatMessage;
          setMessages((prev) => [...prev, newMessage]);
        }
      )
      .subscribe();

    return () => {
      console.log("Cleaning up chat subscription");
      supabase.removeChannel(channel);
    };
  }, [bookingId, user]);

  // Send a message
  const sendMessage = async (messageText: string) => {
    if (!user || !messageText.trim() || !recipientId) {
      console.log("Cannot send message:", { user, messageText, recipientId });
      return false;
    }
    
    try {
      console.log("Sending message:", {
        booking_id: bookingId,
        sender_id: user.id,
        recipient_id: recipientId,
        message: messageText.trim()
      });
      
      const { error, data } = await supabase
        .from("chat_messages")
        .insert([
          {
            booking_id: bookingId,
            sender_id: user.id,
            recipient_id: recipientId,
            message: messageText.trim(),
          },
        ])
        .select();

      if (error) {
        console.error("Error sending message:", error);
        throw error;
      }
      
      console.log("Message sent successfully:", data);
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
      return false;
    }
    
    return true;
  };

  // Mark messages as read
  const markAsRead = async () => {
    if (!user || !bookingId) return;
    
    try {
      console.log("Marking messages as read for user:", user.id);
      
      const { error } = await supabase
        .from("chat_messages")
        .update({ read: true })
        .eq("recipient_id", user.id)
        .eq("booking_id", bookingId)
        .eq("read", false);

      if (error) throw error;
    } catch (error) {
      console.error("Error marking messages as read:", error);
    }
  };

  return {
    messages,
    loading,
    sendMessage,
    markAsRead,
  };
};

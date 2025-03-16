
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface UnreadMessagesIndicatorProps {
  tabType?: 'trips' | 'rentals';
}

export const UnreadMessagesIndicator = ({ tabType = 'trips' }: UnreadMessagesIndicatorProps) => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    // Initial fetch of unread messages
    const fetchUnreadCount = async () => {
      try {
        console.log(`Fetching unread count for ${tabType} tab, user: ${user.id}`);
        
        // For 'trips' tab, get messages where the user is the renter
        // For 'rentals' tab, get messages related to the user's cars (as the owner)
        let query = supabase
          .from("chat_messages")
          .select("*", { count: "exact", head: true })
          .eq("recipient_id", user.id)
          .eq("read", false);
        
        const { count, error } = await query;

        if (error) {
          console.error("Error fetching unread count:", error);
          return;
        }

        console.log(`Unread count for ${tabType}: ${count}`);
        setUnreadCount(count || 0);
      } catch (err) {
        console.error("Error in fetching unread count:", err);
      }
    };

    fetchUnreadCount();

    // Subscribe to new messages
    const channel = supabase
      .channel(`chat_unread_counter_${tabType}_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `recipient_id=eq.${user.id}`
        },
        (payload) => {
          console.log("New message received:", payload.new);
          setUnreadCount((prev) => prev + 1);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chat_messages',
          filter: `recipient_id=eq.${user.id}`
        },
        (payload) => {
          // If a message was marked as read
          if (payload.old.read === false && payload.new.read === true) {
            console.log("Message marked as read:", payload.new);
            setUnreadCount((prev) => Math.max(0, prev - 1));
          }
        }
      )
      .subscribe();

    console.log(`Subscribed to chat changes for ${tabType}`);

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, tabType]);

  if (unreadCount === 0) return null;

  return (
    <Badge variant="destructive" className="ml-1 px-1.5 py-0">
      <MessageSquare className="h-3 w-3 mr-0.5" />
      {unreadCount}
    </Badge>
  );
};

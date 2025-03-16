
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface UnreadMessagesIndicatorProps {
  tabType?: 'trips' | 'rentals';
}

// Define types for the booking data structure
interface BookingData {
  profile_id: string;
  cars: {
    profile_id: string;
  };
}

export const UnreadMessagesIndicator = ({ tabType = 'trips' }: UnreadMessagesIndicatorProps) => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    // Initial fetch of unread messages
    const fetchUnreadCount = async () => {
      try {
        let query = supabase
          .from("chat_messages")
          .select("*, bookings!inner(car_id, profile_id, cars!inner(profile_id))", { count: "exact", head: false });
          
        // For 'trips' tab, get messages from car owners to the user as renter
        if (tabType === 'trips') {
          query = query
            .eq("recipient_id", user.id)
            .eq("read", false)
            .eq("bookings.profile_id", user.id); // User is the renter
        } 
        // For 'rentals' tab, get messages from renters to the user as car owner
        else if (tabType === 'rentals') {
          query = query
            .eq("recipient_id", user.id)
            .eq("read", false)
            .eq("bookings.cars.profile_id", user.id); // User is the car owner
        }

        const { count, error, data } = await query;
        
        if (error) {
          console.error("Error fetching unread count:", error);
          return;
        }
        
        console.log(`Unread messages for ${tabType}:`, count, data);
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
        async (payload) => {
          // Check if the message is related to the correct tab type
          const messageData = payload.new;
          const { data, error } = await supabase
            .from("bookings")
            .select("profile_id, cars!inner(profile_id)")
            .eq("id", messageData.booking_id)
            .single();

          if (error) {
            console.error("Error checking booking data for message:", error);
            return;
          }

          // Now data is properly typed as a single object, not an array
          const bookingData = data as unknown as BookingData;

          // For trips tab, only count messages where user is the renter (from car owner)
          if (tabType === 'trips' && bookingData.profile_id === user.id) {
            setUnreadCount((prev) => prev + 1);
          } 
          // For rentals tab, only count messages where user is the car owner (from renter)
          else if (tabType === 'rentals' && bookingData.cars.profile_id === user.id) {
            setUnreadCount((prev) => prev + 1);
          }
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
        async (payload) => {
          // If a message was marked as read
          if (payload.old.read === false && payload.new.read === true) {
            // Check if the message is related to the correct tab type
            const messageData = payload.new;
            const { data, error } = await supabase
              .from("bookings")
              .select("profile_id, cars!inner(profile_id)")
              .eq("id", messageData.booking_id)
              .single();

            if (error) {
              console.error("Error checking booking data for marked-read message:", error);
              return;
            }

            // Now data is properly typed as a single object, not an array
            const bookingData = data as unknown as BookingData;

            // For trips tab, only count messages where user is the renter
            if (tabType === 'trips' && bookingData.profile_id === user.id) {
              setUnreadCount((prev) => Math.max(0, prev - 1));
            } 
            // For rentals tab, only count messages where user is the car owner
            else if (tabType === 'rentals' && bookingData.cars.profile_id === user.id) {
              setUnreadCount((prev) => Math.max(0, prev - 1));
            }
          }
        }
      )
      .subscribe();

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

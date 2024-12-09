import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bookmark, Home, Plane } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { BookingsList } from "@/components/bookings/BookingsList";
import { WishlistGrid } from "@/components/WishlistGrid";
import { toast } from "sonner";

const MyBookings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Please login to view your bookings");
        navigate("/login", { state: { from: "/bookings" } });
      }
    };
    checkAuth();
  }, [navigate]);

  const { data: bookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ["bookings", user?.id],
    queryFn: async () => {
      if (!user) return null;
      console.log("Fetching bookings for user:", user.id);
      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          cars (
            name,
            make,
            model,
            year,
            city,
            state
          )
        `)
        .eq("profile_id", user.id);

      if (error) {
        console.error("Error fetching bookings:", error);
        throw error;
      }
      console.log("Fetched bookings:", data);
      return data;
    },
    enabled: !!user
  });

  const { data: hostedBookings, isLoading: hostedLoading } = useQuery({
    queryKey: ["hosted-bookings", user?.id],
    queryFn: async () => {
      if (!user) return null;
      console.log("Fetching hosted bookings for user:", user.id);
      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          cars (
            name,
            make,
            model,
            year,
            city,
            state
          )
        `)
        .eq("cars.profile_id", user.id);

      if (error) {
        console.error("Error fetching hosted bookings:", error);
        throw error;
      }
      console.log("Fetched hosted bookings:", data);
      return data;
    },
    enabled: !!user
  });

  if (!user) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Bookings</h1>
      
      <Tabs defaultValue="trips" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger 
            value="trips" 
            className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white transition-colors"
          >
            <Plane className="h-4 w-4" />
            Trips
          </TabsTrigger>
          <TabsTrigger 
            value="hosting" 
            className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white transition-colors"
          >
            <Home className="h-4 w-4" />
            Hosting
          </TabsTrigger>
          <TabsTrigger 
            value="wishlist" 
            className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white transition-colors"
          >
            <Bookmark className="h-4 w-4" />
            Wishlist
          </TabsTrigger>
        </TabsList>

        <TabsContent value="trips">
          <BookingsList 
            bookings={bookings || []}
            isLoading={bookingsLoading}
            emptyMessage="You haven't booked any trips yet."
          />
        </TabsContent>

        <TabsContent value="hosting">
          <BookingsList 
            bookings={hostedBookings || []}
            isLoading={hostedLoading}
            emptyMessage="You don't have any bookings for your cars yet."
          />
        </TabsContent>

        <TabsContent value="wishlist">
          <WishlistGrid />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MyBookings;
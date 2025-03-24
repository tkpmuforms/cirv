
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
import { UnreadMessagesIndicator } from "@/components/bookings/UnreadMessagesIndicator";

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

  const { data: bookings, isLoading: bookingsLoading, refetch } = useQuery({
    queryKey: ["bookings", user?.id],
    queryFn: async () => {
      if (!user) return null;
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
            state,
            odometer,
            address,
            vin,
            license_plate,
            profile_id,
            profiles (
              id,
              display_name,
              avatar_url,
              identity_verified,
              phone_number
            )
          ),
          profiles (
            id,
            display_name,
            avatar_url
          )
        `)
        .eq("profile_id", user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user
  });

  const { data: hostedBookings, isLoading: hostedLoading } = useQuery({
    queryKey: ["hosted-bookings", user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      // First get the cars owned by the user
      const { data: userCars, error: carsError } = await supabase
        .from("cars")
        .select("id")
        .eq("profile_id", user.id);

      if (carsError) throw carsError;
      
      if (!userCars?.length) return [];

      // Then get bookings for those cars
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
            state,
            zipcode,
            odometer,
            vin,
            profile_id,
            profiles (
              id,
              display_name,
              avatar_url
            )
          ),
          profiles (
            id,
            display_name,
            avatar_url
          )
        `)
        .in("car_id", userCars.map(car => car.id))
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user
  });

  if (!user) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Rides</h1>
      
      <Tabs defaultValue="trips" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger 
            value="trips" 
            className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white transition-colors"
          >
            <Plane className="h-4 w-4" />
            My Trips
            <UnreadMessagesIndicator tabType="trips" />
          </TabsTrigger>
          <TabsTrigger 
            value="hosting" 
            className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-white transition-colors"
          >
            <Home className="h-4 w-4" />
            My Rentals
            <UnreadMessagesIndicator tabType="rentals" />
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
            refetch={refetch}
          />
        </TabsContent>

        <TabsContent value="hosting">
          <BookingsList 
            bookings={hostedBookings || []}
            isLoading={hostedLoading}
            emptyMessage="You don't have any bookings for your cars yet."
            refetch={refetch}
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

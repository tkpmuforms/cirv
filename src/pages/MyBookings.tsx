import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bookmark, Home, Plane } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WishlistGrid } from "@/components/WishlistGrid";

const MyBookings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    // Only redirect if we're certain the user is not authenticated
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/login");
      }
    };
    checkAuth();
  }, [navigate]);

  const { data: bookings, isLoading: bookingsLoading } = useQuery({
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
            state
          )
        `)
        .eq("profile_id", user.id);

      if (error) throw error;
      return data;
    },
    enabled: !!user
  });

  const { data: hostedBookings, isLoading: hostedLoading } = useQuery({
    queryKey: ["hosted-bookings", user?.id],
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
            state
          )
        `)
        .eq("cars.profile_id", user.id);

      if (error) throw error;
      return data;
    },
    enabled: !!user
  });

  // Only show loading state when queries are actually loading
  if (bookingsLoading || hostedLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const renderBookingCard = (booking: any) => (
    <Card key={booking.id} className="mb-4">
      <CardHeader>
        <CardTitle className="text-lg">
          {booking.cars.year} {booking.cars.make} {booking.cars.model}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-sm text-gray-600">
            {booking.cars.city}, {booking.cars.state}
          </p>
          <p className="text-sm">
            {new Date(booking.start_date).toLocaleDateString()} -{" "}
            {new Date(booking.end_date).toLocaleDateString()}
          </p>
          <p className="text-sm font-medium">
            Status: <span className="capitalize">{booking.status}</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );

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

        <TabsContent value="trips" className="space-y-4">
          {bookings && bookings.length > 0 ? (
            bookings.map(renderBookingCard)
          ) : (
            <p className="text-center text-gray-500 py-8">
              You haven't booked any trips yet.
            </p>
          )}
        </TabsContent>

        <TabsContent value="hosting" className="space-y-4">
          {hostedBookings && hostedBookings.length > 0 ? (
            hostedBookings.map(renderBookingCard)
          ) : (
            <p className="text-center text-gray-500 py-8">
              You don't have any bookings for your cars yet.
            </p>
          )}
        </TabsContent>

        <TabsContent value="wishlist" className="space-y-4">
          <WishlistGrid />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MyBookings;
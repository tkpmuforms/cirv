import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bookmark, Home, Plane, Calendar, Eye, Edit } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { WishlistGrid } from "@/components/WishlistGrid";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

interface Car {
  name: string;
  make: string;
  model: string;
  year: number;
  city: string;
  state: string;
}

interface Booking {
  id: string;
  start_date: string;
  end_date: string;
  status: string;
  created_at: string;
  cars: Car;
}

const MyBookings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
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
      return data as Booking[];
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
      return data as Booking[];
    },
    enabled: !!user
  });

  if (bookingsLoading || hostedLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const renderBookingCard = (booking: Booking) => {
    if (!booking.cars) {
      console.warn("Booking without car details:", booking);
      return null;
    }

    return (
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
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4" />
              Trip dates: {new Date(booking.start_date).toLocaleDateString()} - {new Date(booking.end_date).toLocaleDateString()}
            </div>
            <p className="text-sm font-medium">
              Status: <span className="capitalize">{booking.status}</span>
            </p>
            <p className="text-sm text-gray-600">
              <Calendar className="h-4 w-4 inline-block mr-2" />
              Reserved on: {format(new Date(booking.created_at), 'MMM dd, yyyy')}
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            className="flex items-center gap-2"
            onClick={() => navigate(`/bookings/${booking.id}`)}
          >
            <Eye className="h-4 w-4" /> View Details
          </Button>
          {booking.status === 'pending' && (
            <Button 
              variant="outline" 
              size="sm"
              className="flex items-center gap-2"
              onClick={() => navigate(`/bookings/${booking.id}/edit`)}
            >
              <Edit className="h-4 w-4" /> Edit
            </Button>
          )}
        </CardFooter>
      </Card>
    );
  };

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
            bookings.map((booking) => renderBookingCard(booking))
          ) : (
            <p className="text-center text-gray-500 py-8">
              You haven't booked any trips yet.
            </p>
          )}
        </TabsContent>

        <TabsContent value="hosting" className="space-y-4">
          {hostedBookings && hostedBookings.length > 0 ? (
            hostedBookings.map((booking) => renderBookingCard(booking))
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
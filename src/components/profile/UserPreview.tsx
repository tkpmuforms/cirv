
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { format } from "date-fns";
import { User, BadgeCheck, CarFront, Share } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useParams, useLocation } from "react-router-dom";
import { Card as CarCard } from "@/components/Card";
import { getCarImages } from "@/utils/imageUtils";
import { shareContent } from "@/utils/shareUtils";
import { getAppUrl } from "@/utils/urlUtils";
import { Car } from "@/types/car";

export const UserPreview = () => {
  const { id } = useParams();
  const location = useLocation();

  const { data: profile } = useQuery({
    queryKey: ['profile', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          about,
          identity_verified,
          avatar_url,
          display_name
        `)
        .eq('id', id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: bookings } = useQuery({
    queryKey: ['bookings', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id
        `)
        .eq('profile_id', id)
        .in('status', ['confirmed', 'confirming-insurance'])
      
      if (error) throw error;
      return data;
    },
  });

  const { data: userData } = useQuery({
    queryKey: ['user', id],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('get-user-by-id', {
        body: { userId: id }
      });
      
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: userCars } = useQuery({
    queryKey: ['user-cars', id],
    queryFn: async () => {
      const { data: carsData, error } = await supabase
        .from('cars')
        .select(`
          *,
          bookings (
            id,
            total_credits,
            status
          ),
          car_availability (
            id,
            start_date,
            end_date
          )
        `)
        .eq('profile_id', id)
        .eq('published', true)
        .order('created_at', { ascending: false });
      
      if (error) throw error;

      // Process cars with availability and images
      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);

          // Calculate confirmed bookings count
          const confirmedBookings = car.bookings ? 
            car.bookings.filter(booking => ['confirmed', 'confirming-insurance'].includes(booking.status)).length : 0;

          // Create a proper Car object with all required properties
          const carObject: Car = {
            ...car,
            image: mainImageUrl,
            images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
            confirmedBookings,
            availability: car.car_availability as any,
            name: `${car.year} ${car.make} ${car.model}`,
            profiles: { identity_verified: false } // Add required profiles property
          };

          return carObject;
        })
      );

      return processedCars;
    },
    enabled: !!id,
  });

  const handleShare = async () => {
    const appUrl = getAppUrl();
    const currentPath = location.pathname;
    const shareUrl = `${appUrl}${currentPath}`;
    const displayName = profile?.display_name || 'User';
    
    await shareContent({
      title: `${displayName}'s Profile on Cirvspot`,
      text: `Check out ${displayName}'s profile on Cirvspot`,
      url: shareUrl
    });
  };

  if (!profile || !userData) return null;

  return (
    <div className="container max-w-6xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={profile.avatar_url} alt={profile?.display_name} />
                  <AvatarFallback>
                    <User className="h-8 w-8" />
                  </AvatarFallback>
                </Avatar>
                {profile.identity_verified && (
                  <div className="absolute -bottom-1 -right-1">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger>
                          <BadgeCheck className="h-5 w-5 text-primary-accent fill-white" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Verified User</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                )}
              </div>
              <div>
                <CardTitle className="text-2xl">{profile.display_name || 'User'}</CardTitle>
                <p className="text-sm text-gray-500">{bookings?.length || 0} trips . Joined {format(new Date(userData.joined), 'MMM, yyyy')}</p>
              </div>
            </div>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={handleShare}
              className="flex items-center gap-2"
            >
              <Share className="h-4 w-4" />
              <span className="hidden sm:inline">Share</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {profile.about && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 break-words whitespace-pre-wrap max-w-full">{profile?.about}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="border-b pb-4">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <CarFront className="h-6 w-6" />
            Garage
          </h2>
        </div>
        
        {userCars && userCars.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userCars.map((car, index) => (
              <CarCard key={car.id} car={car} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-600">This user hasn't listed any cars yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

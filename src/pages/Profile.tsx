
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getCarImages } from "@/utils/imageUtils";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileInfo } from "@/components/profile/ProfileInfo";
import { ProfileGarage } from "@/components/profile/ProfileGarage";
import { Car, CarAvailability } from "@/types/car";

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);

  const { data: profile, refetch } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  const { data: userCarsData } = useQuery({
    queryKey: ['user-cars', user?.id],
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
        .eq('profile_id', user?.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;

      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);
          const confirmedBookings = car.bookings ? 
            car.bookings.filter(booking => ['confirmed', 'confirming-insurance'].includes(booking.status)).length : 0;

          // Transform car_availability to CarAvailability[]
          const availability = car.car_availability 
            ? car.car_availability.map((avail: any) => ({
                ...avail,
                car_id: car.id,
                created_at: avail.created_at || new Date().toISOString(),
                updated_at: avail.updated_at || new Date().toISOString()
              } as CarAvailability))
            : [];

          return {
            ...car,
            image: mainImageUrl,
            images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
            confirmedBookings,
            availability,
            profiles: { identity_verified: false } // Add required profiles property
          };
        })
      );

      return processedCars;
    },
    enabled: !!user,
  });
  
  // Convert userCarsData to properly typed Car[]
  const userCars: Car[] = userCarsData || [];
  
  const [formData, setFormData] = useState({
    display_name: profile?.display_name || '',
    about: profile?.about || '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        display_name: profile.display_name || '',
        about: profile.about || '',
      });
    }
  }, [profile]);

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="container max-w-6xl mx-auto p-6 space-y-8">
      <ProfileHeader />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-8">
        <ProfileInfo
          profile={profile}
          formData={formData}
          setFormData={setFormData}
          refetch={refetch}
        />
        <ProfileGarage userCars={userCars} />
      </div>
    </div>
  );
};

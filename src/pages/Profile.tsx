import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { Card } from "@/components/Card";
import { Car } from "@/types/car";
import { CarFront, Eye } from "lucide-react";
import { getCarImages } from "@/utils/imageUtils";
import { Button } from "@/components/ui/button";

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
  });

  const { data: userCars } = useQuery({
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

      // Process cars with availability and images
      const processedCars = await Promise.all(
        carsData.map(async (car) => {
          const { mainImageUrl, additionalImageUrls } = await getCarImages(supabase, car.id);

          // Calculate confirmed bookings count
          const confirmedBookings = car.bookings ? 
            car.bookings.filter(booking => ['confirmed', 'confirming-insurance'].includes(booking.status)).length : 0;

          return {
            ...car,
            image: mainImageUrl,
            images: additionalImageUrls.length > 0 ? additionalImageUrls : undefined,
            confirmedBookings,
            availability: car.car_availability
          };
        })
      );

      return processedCars;
    },
    enabled: !!user,
  });

  const { data: bookings } = useQuery({
    queryKey: ['bookings', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id
        `)
        .eq('profile_id', user?.id)
        .in('status', ['confirmed', 'confirming-insurance'])
      
      if (error) throw error;
      return data;
    },
  });
  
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

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      
      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select an image to upload.');
      }

      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const filePath = `${user?.id}/avatar.${fileExt}`;

      if (file.size > 2 * 1024 * 1024) {
        throw new Error('File size must be less than 2MB');
      }

      const { error: uploadError } = await supabase.storage
        .from('profiles')
        .upload(filePath, file, {
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('profiles')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user?.id);

      if (updateError) {
        throw updateError;
      }

      await refetch();
      toast.success('Avatar updated successfully');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {      
      if (profile?.avatar_url === "") {
        toast.error('A profile picture is required');
        return;
      }
      
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: formData.display_name,
          about: formData.about,
        })
        .eq('id', user?.id);

      if (error) throw error;
      
      await refetch();
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div className="container max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={() => navigate(`/profile/${user.id}`)}
          className="mb-4"
        >
          <Eye className="mr-2 h-4 w-4" />
          Preview Profile
        </Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-8">
        <div className="space-y-6">
          <ProfileAvatar
            avatarUrl={profile?.avatar_url}
            isVerified={profile?.identity_verified}
            uploading={uploading}
            onAvatarUpload={handleAvatarUpload}
          />

          <ProfileForm
            confirmedBookings={bookings?.length || 0}
            joined={user.created_at}
            hasAvatar={!!profile?.avatar_url}
            displayName={formData.display_name}
            about={formData.about}
            avatarUrl={profile?.avatar_url}
            identityVerified={profile?.identity_verified}
            onDisplayNameChange={(value) => setFormData(prev => ({ ...prev, display_name: value }))}
            onAboutChange={(value) => setFormData(prev => ({ ...prev, about: value }))}
            onSubmit={handleUpdateProfile}
            uploading={uploading}
          />
        </div>

        <div className="space-y-6">
          <div className="border-b pb-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <CarFront className="h-6 w-6" />
              My Garage
            </h2>
          </div>
          
          {userCars && userCars.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userCars.map((car: Car, index: number) => (
                <Card key={car.id} car={car} index={index} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <p className="text-gray-600">You haven't listed any cars yet</p>
              <button 
                onClick={() => navigate('/list-car')}
                className="mt-4 text-primary-accent hover:underline"
              >
                List your first car
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
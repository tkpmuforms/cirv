
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileForm } from "./ProfileForm";
import { Profile } from "@/types/profile";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

interface ProfileInfoProps {
  profile: Profile | null;
  uploading?: boolean; // Added this prop
  formData: {
    display_name: string;
    about: string;
  };
  setFormData: (data: { display_name: string; about: string; }) => void;
  refetch: () => void;
}

export const ProfileInfo = ({ 
  profile, 
  formData, 
  setFormData,
  refetch,
  uploading: externalUploading // Renamed to avoid conflict with internal state
}: ProfileInfoProps) => {
  const [uploading, setUploading] = useState(externalUploading || false);
  
  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      if (!event.target.files || event.target.files.length === 0) {
        throw new Error('You must select an image to upload.');
      }

      if (!profile?.id) {
        throw new Error('No profile ID found');
      }

      setUploading(true);
      
      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const filePath = `${profile.id}/avatar.${fileExt}`;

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
        .eq('id', profile.id);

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
      if (!profile?.id) {
        toast.error('No profile ID found');
        return;
      }

      if (profile.avatar_url === "") {
        toast.error('A profile picture is required');
        return;
      }
      
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: formData.display_name,
          about: formData.about,
        })
        .eq('id', profile.id);

      if (error) throw error;
      
      await refetch();
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const { data: bookings } = useQuery({
    queryKey: ['bookings', profile?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id
        `)
        .eq('profile_id', profile?.id)
        .in('status', ['confirmed', 'confirming-insurance'])
      
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="space-y-6">
      <ProfileAvatar
        avatarUrl={profile?.avatar_url}
        isVerified={profile?.identity_verified}
        uploading={uploading}
        onAvatarUpload={handleAvatarUpload}
      />

      <ProfileForm
        confirmedBookings={bookings?.length || 0}
        joined={profile?.created_at || new Date().toISOString()}
        hasAvatar={!!profile?.avatar_url}
        displayName={formData.display_name}
        about={formData.about}
        avatarUrl={profile?.avatar_url}
        identityVerified={profile?.identity_verified}
        uploading={uploading}
        onDisplayNameChange={(value) => setFormData({ ...formData, display_name: value })}
        onAboutChange={(value) => setFormData({ ...formData, about: value })}
        onSubmit={handleUpdateProfile}
      />
    </div>
  );
};

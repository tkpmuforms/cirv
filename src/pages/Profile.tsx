import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { ProfileForm } from "@/components/profile/ProfileForm";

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

  const [formData, setFormData] = useState({
    display_name: profile?.display_name || '',
    phone_number: profile?.phone_number || '',
    about: profile?.about || '',
  });

  // Update form data when profile is loaded or changes
  useEffect(() => {
    if (profile) {
      setFormData({
        display_name: profile.display_name || '',
        phone_number: profile.phone_number || '',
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
          phone_number: formData.phone_number,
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
    <div className="container max-w-2xl mx-auto p-6 space-y-8">
      <h1 className="text-3xl font-bold text-center mb-8">Profile</h1>
      
      <div className="space-y-6">
        <ProfileAvatar
          avatarUrl={profile?.avatar_url}
          isVerified={profile?.identity_verified}
          uploading={uploading}
          onAvatarUpload={handleAvatarUpload}
        />

        <ProfileForm
          hasAvatar={!!profile?.avatar_url}
          email={user.email}
          displayName={formData.display_name}
          phoneNumber={formData.phone_number}
          about={formData.about}
          avatarUrl={profile?.avatar_url}
          onDisplayNameChange={(value) => setFormData(prev => ({ ...prev, display_name: value }))}
          onPhoneNumberChange={(value) => setFormData(prev => ({ ...prev, phone_number: value }))}
          onAboutChange={(value) => setFormData(prev => ({ ...prev, about: value }))}
          onSubmit={handleUpdateProfile}
          uploading={uploading}
        />
      </div>
    </div>
  );
}
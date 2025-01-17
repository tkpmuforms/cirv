import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { format } from "date-fns";
import { User, Car, CreditCard, Mail, Phone } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useParams } from "react-router-dom";

export const UserPreview = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const { data: profile } = useQuery({
    queryKey: ['profile', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          *,
          cars (
            id
          )
        `)
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!id,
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

  if (!profile || !userData) return null;
  
  const isOwnProfile = user?.id === profile.id;

  return (
    <div className="container max-w-2xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={profile.avatar_url} alt={profile.display_name} />
                <AvatarFallback>
                  <User className="h-8 w-8" />
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-2xl">{profile.display_name || 'User'}</CardTitle>
                <p className="text-sm text-gray-500">Member since {format(new Date(userData.joined), 'MMM, yyyy')}</p>
              </div>
            </div>
            {profile.identity_verified && (
              <Badge variant="secondary" className="h-fit">
                Verified User
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {profile.about && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">{profile.about}</p>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {isOwnProfile && (
              <div className="flex items-center space-x-3">
                <CreditCard className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm font-medium">Credit Balance</p>
                  <p className="text-sm text-gray-600">{profile.credit_balance?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") || 0}</p>
                </div>
              </div>
            )}

            {isOwnProfile && (
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm font-medium">Email</p>
                  <p className="text-sm text-gray-600">{userData.email}</p>
                </div>
              </div>
            )}

            {profile.phone_number && isOwnProfile && (
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="text-sm font-medium">Phone</p>
                  <p className="text-sm text-gray-600">{profile.phone_number}</p>
                </div>
              </div>
            )}

            <div className="flex items-center space-x-3">
              <Car className="h-5 w-5 text-gray-500" />
              <div>
                <p className="text-sm font-medium">Listed Cars</p>
                <p className="text-sm text-gray-600">{profile.cars?.length || 0} cars</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
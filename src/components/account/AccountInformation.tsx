import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";
import { format } from "date-fns";

export const AccountInformation = () => {
  const { user } = useAuth();
  const [phoneNumber, setPhoneNumber] = useState("");

  const { data: profile, refetch } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
    meta: {
      onSuccess: (data: any) => {
        setPhoneNumber(data?.phone_number || "");
      }
    }
  });

  const handleUpdateAccount = async () => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          phone_number: phoneNumber,
        })
        .eq('id', user?.id);

      if (error) throw error;
      
      await refetch();
      toast.success('Account information updated successfully');
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto p-6 space-y-8">
      <h1 className="text-3xl font-bold text-center mb-8">Account Information</h1>
      
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
            <Label htmlFor="credits">Credit Balance: {profile?.credit_balance?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</Label>
          </div>
          <div className="space-y-2">
            <Label htmlFor="credits">Member since: {format(new Date(user.created_at), 'MMM dd, yyyy')|| 0}</Label>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={user?.email}
              disabled
              className="bg-gray-50"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              value={phoneNumber || profile?.phone_number}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Enter your phone number"
            />
          </div>
        </div>

        <Button 
          className="w-full"
          onClick={handleUpdateAccount}
        >
          Update Account
        </Button>
      </div>
    </div>
  );
};
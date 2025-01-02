import { useState } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

<<<<<<< HEAD
export const usePlaid = () => {
  const [token, setToken] = useState<string | null>(null);
=======
export const usePlaid = (userId?: string) => {
>>>>>>> 504ce1095ce305b859a4f002681d660a32f51d47
  const [isVerifying, setIsVerifying] = useState(false);

  const { open, ready } = usePlaidLink({
    token: null, // We'll get this from the server when needed
    onSuccess: async (public_token, metadata) => {
      try {
        const { error } = await supabase.functions.invoke('verify-identity', {
          body: { 
            public_token,
            metadata,
            user_id: userId
          }
        });

        if (error) throw error;
        
        toast.success('Identity verification initiated successfully');
        setIsVerifying(false);
      } catch (error) {
        console.error('Error in Plaid verification:', error);
        toast.error('Failed to verify identity. Please try again.');
        setIsVerifying(false);
      }
<<<<<<< HEAD

      const response = await fetch('https://scwmxhzygffpvzcfnrnk.supabase.co/functions/v1/verify-identity', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ publicToken })
      });

      if (!response.ok) {
        throw new Error('Failed to verify identity');
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      // Immediately update the profile in the database
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          identity_verified: true,
          plaid_identity_status: 'verified',
          plaid_identity_verified_at: new Date().toISOString()
        })
        .eq('id', session.user.id);

      if (updateError) throw updateError;

      // Invalidate the profile query to trigger a refresh
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      
      toast.success('Identity verified successfully!');
    } catch (error) {
      console.error('Error verifying identity:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to verify identity. Please try again.');
    } finally {
      setIsVerifying(false);
      setToken(null);
    }
  }, [queryClient]);

  const { open } = usePlaidLink({
    token,
    onSuccess,
=======
    },
>>>>>>> 504ce1095ce305b859a4f002681d660a32f51d47
    onExit: () => {
      setIsVerifying(false);
    },
  });

  const startVerification = async () => {
    if (!userId) {
      toast.error('User must be logged in to verify identity');
      return;
    }

    setIsVerifying(true);
    try {
      // Get link token from your server
      const { data, error } = await supabase.functions.invoke('create-link-token', {
        body: { user_id: userId }
      });

      if (error) throw error;
      
      if (data?.link_token) {
        open();
      } else {
        throw new Error('No link token received');
      }
    } catch (error) {
      console.error('Error starting verification:', error);
      toast.error('Failed to start verification. Please try again.');
      setIsVerifying(false);
    }
  };

  return {
    startVerification,
    ready,
    isVerifying
  };
};
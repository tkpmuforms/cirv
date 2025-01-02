import { useState } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export const usePlaid = (userId?: string) => {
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
    },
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
import { useCallback, useState } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

export const usePlaid = (userId: string) => {
  const [token, setToken] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const queryClient = useQueryClient();

  const onSuccess = useCallback(async (publicToken: string) => {
    try {
      setIsVerifying(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast.error('You must be logged in to verify your identity');
        return;
      }

      const response = await fetch('https://scwmxhzygffpvzcfnrnk.supabase.co/functions/v1/verify-identity', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ publicToken, userId })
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
    onExit: () => {
      setToken(null);
      setIsVerifying(false);
      toast.error('Identity verification cancelled');
    },
  });

  const startVerification = useCallback(async () => {
    try {
      setIsVerifying(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast.error('You must be logged in to verify your identity');
        return;
      }

      const response = await fetch('https://scwmxhzygffpvzcfnrnk.supabase.co/functions/v1/verify-identity', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to start verification');
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      if (data.link_token) {
        setToken(data.link_token);
        open(); // Directly call open when we have the token
      } else {
        throw new Error('No link token received');
      }
    } catch (error) {
      console.error('Error starting verification:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to start verification. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  }, [open]);

  return {
    startVerification,
    ready: true, // Always allow the button to be clickable
    isVerifying
  };
};
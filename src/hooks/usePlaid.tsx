import { useCallback, useState } from 'react';
import { usePlaidLink } from 'react-plaid-link';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export const usePlaid = () => {
  const [token, setToken] = useState<string | null>(null);

  const onSuccess = useCallback(async (publicToken: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error('You must be logged in to verify your identity');
        return;
      }

      const { error } = await supabase.functions.invoke('verify-identity', {
        body: { publicToken }
      });

      if (error) throw error;

      await supabase
        .from('profiles')
        .update({ 
          identity_verified: true,
          plaid_identity_status: 'verified',
          plaid_identity_verified_at: new Date().toISOString()
        })
        .eq('id', user.id);

      toast.success('Identity verified successfully!');
    } catch (error) {
      console.error('Error verifying identity:', error);
      toast.error('Failed to verify identity. Please try again.');
    }
  }, []);

  const config = {
    token,
    onSuccess,
    onExit: () => {
      toast.error('Identity verification cancelled');
    },
  };

  const { open, ready } = usePlaidLink(config);

  const startVerification = useCallback(async () => {
    try {
      const { data: { link_token }, error } = await supabase.functions.invoke('create-link-token');
      
      if (error) throw error;
      
      if (link_token) {
        setToken(link_token);
        open();
      }
    } catch (error) {
      console.error('Error starting verification:', error);
      toast.error('Failed to start verification. Please try again.');
    }
  }, [open]);

  return {
    startVerification,
    ready: !!token
  };
};
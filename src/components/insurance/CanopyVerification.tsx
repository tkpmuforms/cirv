import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Shield } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

interface CanopyVerificationProps {
  onSuccess?: () => void;
  onError?: () => void;
}

export const CanopyVerification = ({ onSuccess, onError }: CanopyVerificationProps) => {
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerifyInsurance = async () => {
    setIsVerifying(true);
    
    try {
      // @ts-ignore - Canopy SDK types are not available
      const canopy = window.CanopyConnect.create({
        publicAlias: 'https://app.usecanopy.com/c/cirv-verify-insurance',
        onSuccess: async (result: any) => {
          console.log('Verification successful:', result);
          setIsVerifying(false);
          toast.success('Insurance verification successful');
          
          const { error } = await supabase.functions.invoke('handle-insurance-verification', {
            body: { status: 'success' }
          });
          
          if (error) {
            console.error('Error updating verification status:', error);
            toast.error('Failed to update verification status');
            onError?.();
          } else {
            onSuccess?.();
          }
        },
        onError: (error: any) => {
          console.error('Verification failed:', error);
          setIsVerifying(false);
          toast.error('Insurance verification failed');
          onError?.();
        },
        onClose: () => {
          console.log('Verification window closed');
          setIsVerifying(false);
        }
      });

      return () => {
        canopy.destroy();
      };
    } catch (error) {
      console.error('Error initializing Canopy:', error);
      setIsVerifying(false);
      toast.error('Failed to start insurance verification');
      onError?.();
    }
  };

  return (
    <Button 
      onClick={handleVerifyInsurance}
      disabled={isVerifying}
      className="hover:bg-white/90 hover:text-gray-900 my-3 font-small text-white text-sm sm:text-base whitespace-nowrap right-1 border border-gray-200 rounded-md bg-primary disabled:opacity-50" 
      variant="outline"
    >
      <Shield className="mr-2 h-4 w-4" />
      {isVerifying ? 'Verifying...' : 'Verify Insurance'}
    </Button>
  );
};
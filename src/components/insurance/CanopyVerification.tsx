import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Shield } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

interface CanopyVerificationProps {
  onAuthenticationSuccess?: () => void;
  onExit?: () => void;
  onDestroy?: () => void;
  publicAlias: string;
  bookingId: string;
}

export const CanopyVerificationBase = ({ onAuthenticationSuccess, onExit, onDestroy, publicAlias, bookingId }: CanopyVerificationProps) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [handler, setHandler] = useState(null);

  useEffect(() => {
    if (!publicAlias) {
      return;
    }

    // @ts-ignore - Canopy SDK types are not available
    const canopyHandler = window.CanopyConnect.create({
      publicAlias,
      pullMetaData: { bookingId },
      onAuthenticationSuccess: async (result: any) => {
        console.log('Verification successful:', result);
        setIsVerifying(false);
        toast.success('Insurance verification successful');
        
        const { error } = await supabase.functions.invoke('handle-insurance-verification', {
          body: { bookingId, result }
        });
        
        if (error) {
          console.error('Error updating verification status:', error);
          toast.error('Failed to verifiy your insurance, try again later.');
          onExit?.();
        } else {
          onAuthenticationSuccess?.();
        }
      },
      onDestroy: () => {
        console.error('Insurance verification modal destroyed.');
        setIsVerifying(false);
        onDestroy?.();
      },
      onExit: (err) => {
        if (err) {
          toast.error('Verification failed to complete.');
          console.error('Verification exited:', err);
        }

        setIsVerifying(false);
        onExit?.();
      }
    });
    
    setHandler(canopyHandler);
    
    return () => {
      setHandler(null);
      canopyHandler.destroy();
    };
  }, [publicAlias, bookingId]);

  return (
    <div>
      <Button 
      onClick={() => { setIsVerifying(true); return handler.open();}}
      disabled={isVerifying}
      className="canopy-connect-embed hover:bg-white/90 hover:text-gray-900 my-3 font-small text-white text-sm sm:text-base whitespace-nowrap right-1 border border-gray-200 rounded-md bg-primary disabled:opacity-50" 
      variant="outline"
    >
      <Shield className="mr-2 h-4 w-4" />
      {isVerifying ? 'Verifying...' : 'Verify Insurance'}
    </Button>
    </div>
  );
};

export const CanopyVerification = ({ bookingId }) => {
  return (
    <div>
      <CanopyVerificationBase publicAlias='cirv-verify-insurance' bookingId={bookingId} />
    </div>
  );
};

import { toast } from "sonner";
import { getAppUrl } from "./urlUtils";

interface ShareOptions {
  title: string;
  text: string;
  url: string;
}

export const shareContent = async (options: ShareOptions) => {
  // Check if the Web Share API is available (primarily on mobile)
  if (navigator.share && window.navigator.canShare?.(options)) {
    try {
      await navigator.share(options);
      return true;
    } catch (error) {
      // User cancelled or share failed
      if ((error as Error).name !== 'AbortError') {
        console.error('Error sharing:', error);
        toast.error("Couldn't share content");
      }
      return false;
    }
  } else {
    // Fallback for desktop browsers
    try {
      await navigator.clipboard.writeText(options.url);
      toast.success("Link copied to clipboard!");
      return true;
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      toast.error("Couldn't copy to clipboard");
      return false;
    }
  }
};

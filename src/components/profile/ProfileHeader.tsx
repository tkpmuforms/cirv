
import { Button } from "@/components/ui/button";
import { Eye, Share } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { shareContent } from "@/utils/shareUtils";
import { getAppUrl } from "@/utils/urlUtils";

export const ProfileHeader = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleShare = async () => {
    if (!user) return;
    
    const appUrl = getAppUrl();
    const shareUrl = `${appUrl}/profile/${user.id}`;
    
    await shareContent({
      title: "My Profile on Cirvspot",
      text: "Check out my profile on Cirvspot",
      url: shareUrl
    });
  };

  return (
    <div className="flex justify-end gap-2">
      <Button
        variant="outline"
        onClick={handleShare}
        className="mb-4"
      >
        <Share className="mr-2 h-4 w-4" />
        Share Profile
      </Button>
      <Button
        variant="outline"
        onClick={() => window.open(`/profile/${user?.id}`, "_blank", "noopener,noreferrer")}
        className="mb-4"
      >
        <Eye className="mr-2 h-4 w-4" />
        Preview Profile
      </Button>
    </div>
  );
};

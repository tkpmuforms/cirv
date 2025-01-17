import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export const ProfileHeader = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="flex justify-end">
      <Button
        variant="outline"
        onClick={() => navigate(`/profile/${user?.id}`)}
        className="mb-4"
      >
        <Eye className="mr-2 h-4 w-4" />
        Preview Profile
      </Button>
    </div>
  );
};
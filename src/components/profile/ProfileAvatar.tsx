import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, User, BadgeCheck } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ProfileAvatarProps {
  avatarUrl?: string | null;
  isVerified?: boolean;
  uploading: boolean;
  onAvatarUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ProfileAvatar = ({
  avatarUrl,
  isVerified,
  uploading,
  onAvatarUpload,
}: ProfileAvatarProps) => {
  const showVerifiedBadge = isVerified && avatarUrl;

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative">
        <Avatar className="w-32 h-32">
          <AvatarImage src={avatarUrl || undefined} />
          <AvatarFallback>
            <User className="w-12 h-12" />
          </AvatarFallback>
        </Avatar>
        {showVerifiedBadge && (
          <div className="absolute -bottom-2 -right-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <BadgeCheck className="h-8 w-8 text-primary-accent fill-white" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Verified User</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )}
        <label 
          className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-full cursor-pointer hover:bg-primary/90 transition-colors"
          htmlFor="avatar-upload"
        >
          <Camera className="w-5 h-5" />
        </label>
        <input
          type="file"
          id="avatar-upload"
          accept="image/*"
          className="hidden"
          onChange={onAvatarUpload}
          disabled={uploading}
        />
      </div>
      <p className="text-sm text-gray-500">
        Click the camera icon to update your profile picture
      </p>
    </div>
  );
};
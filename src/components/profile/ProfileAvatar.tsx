
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, Loader2, User } from "lucide-react";

interface ProfileAvatarProps {
  avatarUrl?: string | null;
  isVerified?: boolean;
  uploading: boolean;
  onAvatarUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ProfileAvatar = ({
  avatarUrl,
  uploading,
  onAvatarUpload,
}: ProfileAvatarProps) => {

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative">
        <Avatar className="w-32 h-32">
          <AvatarImage src={avatarUrl || undefined} />
          <AvatarFallback>
            <User className="w-12 h-12" />
          </AvatarFallback>
        </Avatar>
        
        {uploading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-full">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          </div>
        ) : (
          <label 
            className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-full cursor-pointer hover:bg-primary/90 transition-colors"
            htmlFor="avatar-upload"
          >
            <Camera className="w-5 h-5" />
          </label>
        )}
        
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
      
      {uploading && (
        <p className="text-sm text-primary font-medium">
          Uploading your profile picture...
        </p>
      )}
    </div>
  );
};

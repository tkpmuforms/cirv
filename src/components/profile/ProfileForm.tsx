import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface ProfileFormProps {
  displayName: string;
  about?: string;
  avatarUrl?: string | null;
  uploading: boolean;
  hasAvatar: boolean;
  identityVerified?: boolean;
  joined: string;
  confirmedBookings: number;
  onDisplayNameChange: (value: string) => void;
  onAboutChange: (value: string) => void;
  onSubmit: () => void;
}

export const ProfileForm = ({
  confirmedBookings,
  joined,
  hasAvatar,
  displayName,
  about,
  uploading,
  identityVerified,
  onDisplayNameChange,
  onAboutChange,
  onSubmit,
}: ProfileFormProps) => {
  const remainingChars = 300 - (about?.length || 0);
  const isNearLimit = remainingChars <= 10;

  const handleSubmit = () => {
    const errors: string[] = [];
    
    if (!displayName.trim()) {
      errors.push("Display name is required");
    }
    
    if (!about?.trim()) {
      errors.push("Please tell us about yourself");
    } else if (about.trim().length < 300) {
      errors.push("Please write at least 300 characters about yourself");
    }
    
    if (errors.length > 0) {
      const errorMessage = errors.join(", ");
      toast.error(errorMessage);
      return;
    }

    onSubmit();
  };

  return (
    <div className="space-y-6">
      {
        !hasAvatar && (
          <Alert className="bg-blue-50 text-blue-800 border-blue-200">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              A complete profile with a photo helps build trust in the community. Hosts are more likely to accept bookings from users with verified profiles.
            </AlertDescription>
          </Alert>
        )
      }
      <Label htmlFor="joined"> {confirmedBookings || 0} trips . Joined {format(new Date(joined), 'MMM, yyyy')|| 0}</Label>

      <div className="space-y-2">
        <Label htmlFor="display_name" className="flex items-center">
          Name <span className="text-red-500 ml-1">*</span>
        </Label>
        <Input
          id="display_name"
          value={displayName}
          onChange={(e) => onDisplayNameChange(e.target.value)}
          placeholder="Enter your display name"
          className={!displayName.trim() ? "border-red-300" : ""}
          disabled={identityVerified}
        />
        {identityVerified && (
          <p className="text-sm text-gray-500">Display name cannot be changed after identity verification</p>
        )}
        {!displayName.trim() && (
          <p className="text-sm text-red-500">Display name is required</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="about" className="flex items-center">
          About Me <span className="text-red-500 ml-1">*</span>
        </Label>
        <Textarea
          id="about"
          value={about}
          onChange={(e) => onAboutChange(e.target.value)}
          placeholder="Tell the community about yourself e.g (hobbies, food lover, travel plans)"
          maxLength={300}
          className={`resize-none h-32 ${!about?.trim() || (about.trim().length < 300) ? "border-red-300" : ""}`}
        />
        <div className="flex justify-between items-center">
          {!about?.trim() ? (
            <p className="text-sm text-red-500">Please tell us about yourself</p>
          ) : about.trim().length < 300 ? (
            <p className="text-sm text-red-500">Please write at least 300 characters</p>
          ) : (
            <div /> // Empty div to maintain spacing
          )}
          <p className={`text-sm ${isNearLimit ? 'text-red-500 font-medium' : 'text-gray-500'}`}>
            {remainingChars}
          </p>
        </div>
      </div>

      <Button 
        className="w-full"
        onClick={handleSubmit}
        disabled={uploading}
      >
        Update Profile
      </Button>
    </div>
  );
};
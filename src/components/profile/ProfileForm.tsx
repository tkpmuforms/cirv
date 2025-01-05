import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface ProfileFormProps {
  email?: string;
  displayName: string;
  phoneNumber: string;
  about?: string;
  avatarUrl?: string | null;
  onDisplayNameChange: (value: string) => void;
  onPhoneNumberChange: (value: string) => void;
  onAboutChange: (value: string) => void;
  onSubmit: () => void;
}

const capitalizeFirstLetter = (str: string) => {
  if (!str) return '';
  return str.toLowerCase().split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export const ProfileForm = ({
  email,
  displayName,
  phoneNumber,
  about,
  avatarUrl,
  onDisplayNameChange,
  onPhoneNumberChange,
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
    
    if (!phoneNumber.trim()) {
      errors.push("Phone number is required");
    }
    
    if (!about?.trim()) {
      errors.push("Please tell us about yourself");
    } else if (about.trim().length < 300) {
      errors.push("Please write at least 300 characters about yourself");
    }

    // Only check for avatar if it's not already uploaded
    if (!avatarUrl?.trim()) {
      errors.push("Please upload a profile picture");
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
      <Alert className="bg-blue-50 text-blue-800 border-blue-200">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          A complete profile with a photo helps build trust in the community. Hosts are more likely to accept bookings from users with verified profiles.
        </AlertDescription>
      </Alert>

      <div className="space-y-2">
        <Label htmlFor="display_name" className="flex items-center">
          Display Name <span className="text-red-500 ml-1">*</span>
        </Label>
        <Input
          id="display_name"
          value={capitalizeFirstLetter(displayName)}
          onChange={(e) => onDisplayNameChange(e.target.value)}
          placeholder="Enter your display name"
          className={!displayName.trim() ? "border-red-300" : ""}
        />
        {!displayName.trim() && (
          <p className="text-sm text-red-500">Display name is required</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            disabled
            className="bg-gray-50"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone" className="flex items-center">
            Phone Number <span className="text-red-500 ml-1">*</span>
          </Label>
          <Input
            id="phone"
            type="tel"
            value={phoneNumber}
            onChange={(e) => onPhoneNumberChange(e.target.value)}
            placeholder="Enter your phone number"
            className={!phoneNumber.trim() ? "border-red-300" : ""}
          />
          {!phoneNumber.trim() && (
            <p className="text-sm text-red-500">Phone number is required</p>
          )}
        </div>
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
      >
        Update Profile
      </Button>
    </div>
  );
};
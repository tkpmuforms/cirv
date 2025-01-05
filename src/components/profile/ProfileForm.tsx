import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

interface ProfileFormProps {
  email?: string;
  displayName: string;
  phoneNumber: string;
  about?: string;
  onDisplayNameChange: (value: string) => void;
  onPhoneNumberChange: (value: string) => void;
  onAboutChange: (value: string) => void;
  onSubmit: () => void;
}

const capitalizeFirstLetter = (str: string) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const ProfileForm = ({
  email,
  displayName,
  phoneNumber,
  about,
  onDisplayNameChange,
  onPhoneNumberChange,
  onAboutChange,
  onSubmit,
}: ProfileFormProps) => {
  const remainingChars = 300 - (about?.length || 0);
  const isNearLimit = remainingChars <= 10;

  return (
    <div className="space-y-6">
      <Alert className="bg-blue-50 text-blue-800 border-blue-200">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          A complete profile with a photo helps build trust in the community. Hosts are more likely to accept bookings from users with verified profiles.
        </AlertDescription>
      </Alert>

      <div className="space-y-2">
        <Label htmlFor="display_name">Display Name</Label>
        <Input
          id="display_name"
          value={capitalizeFirstLetter(displayName)}
          onChange={(e) => onDisplayNameChange(e.target.value)}
          placeholder="Enter your display name"
        />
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
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            type="tel"
            value={phoneNumber}
            onChange={(e) => onPhoneNumberChange(e.target.value)}
            placeholder="Enter your phone number"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="about">About Me</Label>
        <Textarea
          id="about"
          value={about}
          onChange={(e) => onAboutChange(e.target.value)}
          placeholder="Tell the community about yourself (max 300 characters)"
          maxLength={300}
          className="resize-none h-32"
        />
        <p className={`text-sm text-right ${isNearLimit ? 'text-red-500 font-medium' : 'text-gray-500'}`}>
          {about?.length || 0}/300
        </p>
      </div>

      <Button 
        className="w-full"
        onClick={onSubmit}
      >
        Update Profile
      </Button>
    </div>
  );
};
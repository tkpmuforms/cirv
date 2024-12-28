import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface ProfileFormProps {
  email?: string;
  displayName: string;
  phoneNumber: string;
  onDisplayNameChange: (value: string) => void;
  onPhoneNumberChange: (value: string) => void;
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
  onDisplayNameChange,
  onPhoneNumberChange,
  onSubmit,
}: ProfileFormProps) => {
  return (
    <div className="space-y-4">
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
        <Label htmlFor="display_name">Display Name</Label>
        <Input
          id="display_name"
          value={ displayName.includes('user') ? '' : capitalizeFirstLetter(displayName)}
          onChange={(e) => onDisplayNameChange(e.target.value)}
          placeholder="Enter your display name"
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

      <Button 
        className="w-full"
        onClick={onSubmit}
      >
        Update Profile
      </Button>
    </div>
  );
};
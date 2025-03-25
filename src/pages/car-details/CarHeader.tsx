
import { Car } from "@/types/car";
import { BadgeCheck, Plane } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { formatName } from "@/utils/formatName";
import { useAuth } from "@/contexts/AuthContext";

interface CarHeaderProps {
  car: Car;
  isOwner: boolean;
}

export const CarHeader = ({ car, isOwner }: CarHeaderProps) => {
  const { user } = useAuth();
  const tripText = car.confirmedBookings && car.confirmedBookings > 0 
    ? `${car.confirmedBookings} ${car.confirmedBookings === 1 ? 'trip' : 'trips'}`
    : "No trips";

  const ownerName = car.ownerDisplayName || 'Owner';
  const avatarUrl = car.ownerAvatarUrl;
  
  // Format the owner name based on whether it's the user's own data
  const displayName = formatName(ownerName, isOwner || user?.id === car.profile_id);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-3xl font-bold mb-2">{car.name}</h1>
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <Plane className="h-4 w-4" />
            {tripText}
          </p>
          <div className="flex items-center space-x-2">
            {!isOwner && (
              <div className="relative">
              <Avatar>
                <AvatarImage src={avatarUrl} />
                <AvatarFallback>
                  {displayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {car?.profiles?.identity_verified && (
                <div className="absolute -bottom-1 -right-1">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <BadgeCheck className="h-5 w-5 text-primary-accent fill-white" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Verified User</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              )}
            </div>
            )}
            <div>
              <p className="text-sm font-medium">{isOwner ? '' : displayName}</p>
              <p className="text-xs text-gray-500">{isOwner ? "Your car" : 'Owner'}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-primary/70">
          {car.city}, {car.state}
        </p>
      </div>
    </div>
  );
};

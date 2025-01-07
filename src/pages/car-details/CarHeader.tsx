import { Car } from "@/types/car";
import { BadgeCheck, Plane } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface CarHeaderProps {
  car: Car;
  isOwner: boolean;
}

export const CarHeader = ({ car, isOwner }: CarHeaderProps) => {
  const tripText = car.confirmedBookings && car.confirmedBookings > 0 
    ? `${car.confirmedBookings} ${car.confirmedBookings === 1 ? 'trip' : 'trips'}`
    : "No trips";

  const ownerName = car.ownerDisplayName || 'Owner';
  const avatarUrl = car.ownerAvatarUrl;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-3xl font-bold mb-2">{car.name}</h1>
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <Plane className="h-4 w-4" />
            {tripText}
          </p>
          <div className="flex flex-col items-end space-y-1">
            {!isOwner && (
              <>
                <div className="relative">
                  <Avatar>
                    <AvatarImage src={avatarUrl} />
                    <AvatarFallback>
                      {ownerName.charAt(0).toUpperCase()}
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
                <span className="text-sm font-medium text-muted-foreground">
                  {ownerName}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-primary/70">
          {car.city}, {car.state}
        </p>
        <div className="text-right">
          <p className="text-lg font-semibold">{car.credits} credits/day</p>
        </div>
      </div>
    </div>
  );
};
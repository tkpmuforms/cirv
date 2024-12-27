import { Car } from "@/types/car";
import { Plane, UserCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={avatarUrl} />
              <AvatarFallback>
                <UserCircle className="h-5 w-5 text-muted-foreground" />
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-muted-foreground">
              {isOwner ? "Your car" : ownerName}
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-primary/70">
          {car.city}, {car.state}
        </p>
        <div className="text-right">
          <p className="text-lg font-semibold">{car.credits} credits/day</p>
          {isOwner && (
            <span className="text-sm text-muted-foreground">Your car</span>
          )}
        </div>
      </div>
    </div>
  );
};
import React from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { User } from "lucide-react";
import { Card as CardUI } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

interface CardProps {
  car: {
    id: string;
    name: string;
    profile_id: string;
    image?: string;
    city: string;
    state: string;
    credits: number;
    confirmedBookings?: number;
    totalCredits?: number;
    hasAvailability?: boolean;
    availability?: Array<{
      start_date: string;
      end_date: string;
    }>;
  };
  onAction?: () => void;
  actionLabel?: string;
  isOwner?: boolean;
}

export const Card = ({ car, onAction, actionLabel, isOwner }: CardProps) => {
  const { data: ownerProfile } = useQuery({
    queryKey: ['profile', car.profile_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('avatar_url, display_name')
        .eq('id', car.profile_id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching owner profile:', error);
        return null;
      }

      return data;
    },
    enabled: !!car.profile_id,
  });

  const getUpcomingAvailability = () => {
    if (!car.availability || car.availability.length === 0) return null;
    
    const now = new Date();
    const validPeriods = car.availability
      .filter(period => new Date(period.end_date) > now)
      .sort((a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime());

    if (validPeriods.length === 0) return null;

    const nextPeriod = validPeriods[0];
    return {
      start: format(new Date(nextPeriod.start_date), 'MMM d'),
      end: format(new Date(nextPeriod.end_date), 'MMM d'),
    };
  };

  const carName = `${car.name}`;
  const location = `${car.city}, ${car.state}`;
  const tripCount = car.confirmedBookings !== undefined
    ? `${car.confirmedBookings} ${car.confirmedBookings === 1 ? 'trip' : 'trips'}`
    : "No trips";
  const upcomingAvailability = getUpcomingAvailability();
  const ownerName = ownerProfile?.display_name || "Car Owner";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="h-full"
    >
      <CardUI className="overflow-hidden h-full flex flex-col">
        <div className="relative aspect-[4/3]">
          <img
            src={car.image || "/placeholder.svg"}
            alt={carName}
            className="object-cover w-full h-full"
          />
        </div>
        <div className="p-4 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={ownerProfile?.avatar_url} alt={ownerName} />
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-xl font-semibold">{carName}</h3>
                <p className="text-sm text-muted-foreground">{ownerName}</p>
              </div>
            </div>
            {isOwner && !car.hasAvailability && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Badge variant="destructive">No availability set</Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Add availability to start receiving bookings</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
          <p className="text-muted-foreground text-sm mb-4">{location}</p>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary">{tripCount}</Badge>
            {car.totalCredits !== undefined && (
              <Badge variant="secondary">{car.totalCredits} credits earned</Badge>
            )}
          </div>
          {upcomingAvailability && (
            <p className="text-sm text-muted-foreground mb-4">
              Available {upcomingAvailability.start} - {upcomingAvailability.end}
            </p>
          )}
          <div className="mt-auto pt-4 flex items-center justify-between">
            <p className="font-semibold">{car.credits} credits / day</p>
            {onAction && actionLabel && (
              <Button onClick={onAction} size="sm">
                {actionLabel}
              </Button>
            )}
          </div>
        </div>
      </CardUI>
    </motion.div>
  );
};
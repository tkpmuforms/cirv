import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { CarAvailability } from "@/types/car";

interface AvailabilityListProps {
  availabilityRanges: CarAvailability[];
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export const AvailabilityList = ({ availabilityRanges, onDelete, isLoading }: AvailabilityListProps) => {
  if (availabilityRanges.length === 0) {
    return (
      <div className="text-sm text-gray-500 italic">
        No availability dates set
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {availabilityRanges.map((range) => (
        <div
          key={range.id}
          className="flex items-center justify-between p-2 bg-gray-50 rounded-md"
        >
          <div className="space-y-1">
            <div className="text-sm">
              <span className="font-medium">
                {format(new Date(range.start_date), "PPP")}
              </span>
              {" to "}
              <span className="font-medium">
                {format(new Date(range.end_date), "PPP")}
              </span>
            </div>
            <div className="text-xs text-gray-500">
              Last updated: {format(new Date(range.updated_at), "PPP 'at' p")}
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onDelete(range.id)}
            disabled={isLoading}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
};
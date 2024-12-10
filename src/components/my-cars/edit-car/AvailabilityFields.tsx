import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface AvailabilityFieldsProps {
  availableFrom: string | null;
  availableTo: string | null;
  onFromChange: (date: Date | undefined) => void;
  onToChange: (date: Date | undefined) => void;
}

export const AvailabilityFields = ({
  availableFrom,
  availableTo,
  onFromChange,
  onToChange,
}: AvailabilityFieldsProps) => {
  return (
    <>
      <div className="space-y-2">
        <Label>Available From</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !availableFrom && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {availableFrom ? (
                format(new Date(availableFrom), "PPP")
              ) : (
                <span>Pick a date</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={availableFrom ? new Date(availableFrom) : undefined}
              onSelect={onFromChange}
              disabled={(date) =>
                date < new Date() || (availableTo ? date > new Date(availableTo) : false)
              }
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>
      <div className="space-y-2">
        <Label>Available To</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !availableTo && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {availableTo ? (
                format(new Date(availableTo), "PPP")
              ) : (
                <span>Pick a date</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={availableTo ? new Date(availableTo) : undefined}
              onSelect={onToChange}
              disabled={(date) =>
                date < new Date() || (availableFrom ? date < new Date(availableFrom) : false)
              }
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>
    </>
  );
};
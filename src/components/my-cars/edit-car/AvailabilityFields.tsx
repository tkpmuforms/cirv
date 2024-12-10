import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface AvailabilityFieldsProps {
  available_from: string | null;
  available_to: string | null;
  onFromChange: (date: Date | undefined) => void;
  onToChange: (date: Date | undefined) => void;
}

export const AvailabilityFields = ({
  available_from,
  available_to,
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
                !available_from && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {available_from ? (
                format(new Date(available_from), "PPP")
              ) : (
                <span>Pick a date</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={available_from ? new Date(available_from) : undefined}
              onSelect={onFromChange}
              disabled={(date) =>
                date < new Date() || (available_to ? date > new Date(available_to) : false)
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
                !available_to && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {available_to ? (
                format(new Date(available_to), "PPP")
              ) : (
                <span>Pick a date</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={available_to ? new Date(available_to) : undefined}
              onSelect={onToChange}
              disabled={(date) =>
                date < new Date() || (available_from ? date < new Date(available_from) : false)
              }
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>
    </>
  );
};
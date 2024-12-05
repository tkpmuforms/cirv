import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { validateCarDetails, calculateDailyCredits } from "@/utils/carValuation";
import { toast } from "sonner";

export const CarListingForm = () => {
  const [vin, setVin] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const carDetails = await validateCarDetails(vin);
      if (carDetails) {
        const dailyCredits = calculateDailyCredits(carDetails);
        toast.success(`Your car can earn ${dailyCredits} credits per day!`);
      }
    } catch (error) {
      toast.error("Failed to validate car details");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="vin" className="block text-sm font-medium text-gray-700">
          Vehicle Identification Number (VIN)
        </label>
        <Input
          id="vin"
          value={vin}
          onChange={(e) => setVin(e.target.value)}
          placeholder="Enter your car's VIN"
          className="mt-1"
        />
      </div>
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Validating..." : "List Your Car"}
      </Button>
    </form>
  );
};
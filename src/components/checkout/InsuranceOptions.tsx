import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface InsuranceOptionsProps {
  insuranceOption: "own" | "coverage" | null;
  insuranceCost: number;
  onInsuranceOptionChange: (option: "own" | "coverage") => void;
}

export const InsuranceOptions = ({
  insuranceOption,
  insuranceCost,
  onInsuranceOptionChange,
}: InsuranceOptionsProps) => {
  return (
    <div className="space-y-4 mb-6">
      <h3 className="text-lg font-semibold">Insurance Options</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <Button
            type="button"
            variant={insuranceOption === "own" ? "default" : "outline"}
            className="w-full"
            onClick={() => onInsuranceOptionChange("own")}
          >
            Use Own Insurance
          </Button>
        </Card>
        <Card className="p-4">
          <Button
            type="button"
            variant={insuranceOption === "coverage" ? "default" : "outline"}
            className="w-full"
            onClick={() => onInsuranceOptionChange("coverage")}
          >
            Add Coverage (+${insuranceCost})
          </Button>
        </Card>
      </div>
    </div>
  );
};
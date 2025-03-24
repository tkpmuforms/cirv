
import { UseFormReturn } from "react-hook-form";
import { BasicFields } from "./fields/BasicFields";
import { SpecificationFields } from "./fields/SpecificationFields";
import { ColorFields } from "./fields/ColorFields";
import { LocationFields } from "./fields/LocationFields";

interface CarDetailsFieldsProps {
  form: UseFormReturn<any>;
  initialData: {
    vin: string;
    make?: string;
    model?: string;
    year?: number;
    bodyStyle?: string;
    fuelType?: string;
    seats?: number;
    transmission?: string;
    exteriorColor?: string;
    interiorColor?: string;
    city?: string;
    state?: string;
    licensePlate?: string;
  };
}

export const CarDetailsFields = ({ form, initialData }: CarDetailsFieldsProps) => {
  return (
    <div className="space-y-4">
      <BasicFields form={form} initialData={initialData} />
      <SpecificationFields form={form} initialData={initialData} />
      <ColorFields form={form} />
      <LocationFields form={form} />
    </div>
  );
};

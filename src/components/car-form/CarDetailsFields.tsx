import { UseFormReturn } from "react-hook-form";
import { BasicFields } from "./fields/BasicFields";
import { SpecificationFields } from "./fields/SpecificationFields";
import { ColorFields } from "./fields/ColorFields";
import { LocationFields } from "./fields/LocationFields";
import { useEffect } from "react";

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
  };
  editableFields?: string[];
}

export const CarDetailsFields = ({ form, initialData, editableFields }: CarDetailsFieldsProps) => {
  useEffect(() => {
    if (initialData) {
      form.reset({
        make: initialData.make || "",
        model: initialData.model || "",
        year: initialData.year || undefined,
        bodyStyle: initialData.bodyStyle || "",
        fuelType: initialData.fuelType || "",
        seats: initialData.seats || undefined,
        transmission: initialData.transmission || "",
        exteriorColor: initialData.exteriorColor || "",
        interiorColor: initialData.interiorColor || "",
        city: initialData.city || "",
        state: initialData.state || "",
      });
    }
  }, [initialData, form]);

  return (
    <div className="space-y-4">
      <BasicFields 
        form={form} 
        initialData={initialData} 
        disabled={!!editableFields} 
      />
      <SpecificationFields 
        form={form} 
        initialData={initialData} 
        disabled={!!editableFields} 
      />
      <ColorFields 
        form={form} 
        disabled={editableFields ? !editableFields.includes('exteriorColor') && !editableFields.includes('interiorColor') : false} 
      />
      <LocationFields 
        form={form} 
        disabled={editableFields ? !editableFields.includes('city') && !editableFields.includes('state') : false} 
      />
    </div>
  );
};
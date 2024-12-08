interface NHTSAResponse {
  Count: number;
  Message: string;
  SearchCriteria: string;
  Results: Array<{
    Make?: string;
    Model?: string;
    ModelYear?: string;
    BodyClass?: string;
    FuelTypePrimary?: string;
    TransmissionStyle?: string;
    ErrorCode?: string;
    ErrorText?: string;
    [key: string]: any;
  }>;
}

interface ValidationResult {
  isValid: boolean;
  carDetails?: {
    make: string;
    model: string;
    year: number;
    bodyStyle?: string;
    fuelType?: string;
    transmission?: string;
  };
  error?: string;
}

export const validateVIN = async (vin: string): Promise<ValidationResult> => {
  try {
    const response = await fetch(
      `https://vpic.nhtsa.dot.gov/api/vehicles/decodevin/${vin}?format=json`
    );
    const data: NHTSAResponse = await response.json();

    // Check if VIN is valid based on the specified criteria
    const isValidResponse = 
      data.Count > 1 && 
      data.Message.includes("Results returned successfully") && 
      data.SearchCriteria === `VIN:${vin}`;

    if (!isValidResponse) {
      return {
        isValid: false,
        error: "Invalid VIN or API response",
      };
    }

    // Check for specific error codes in the results
    if (data.Results[0]?.ErrorCode !== "0") {
      return {
        isValid: false,
        error: data.Results[0]?.ErrorText || "Invalid VIN",
      };
    }

    const make = data.Results[0]?.Make;
    const model = data.Results[0]?.Model;
    const year = parseInt(data.Results[0]?.ModelYear || "");
    const bodyStyle = data.Results[0]?.BodyClass;
    const fuelType = data.Results[0]?.FuelTypePrimary;
    const transmission = data.Results[0]?.TransmissionStyle;

    if (!make || !model || !year) {
      return {
        isValid: false,
        error: "Could not retrieve complete vehicle information",
      };
    }

    return {
      isValid: true,
      carDetails: {
        make,
        model,
        year,
        bodyStyle,
        fuelType,
        transmission,
      },
    };
  } catch (error) {
    console.error('VIN Validation Error:', error);
    return {
      isValid: false,
      error: "Failed to validate VIN",
    };
  }
};
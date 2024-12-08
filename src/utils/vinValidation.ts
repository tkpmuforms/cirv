interface NHTSAResponse {
  Count: number;
  Message: string;
  Results: Array<{
    Make?: string;
    Model?: string;
    ModelYear?: string;
    VehicleType?: string;
    ErrorCode?: string;
    ErrorText?: string;
    [key: string]: any;
  }>;
}

export const validateVIN = async (vin: string): Promise<{
  isValid: boolean;
  carDetails?: {
    make: string;
    model: string;
    year: number;
  };
  error?: string;
}> => {
  try {
    const response = await fetch(
      `https://vpic.nhtsa.dot.gov/api/vehicles/decodevin/${vin}?format=json`
    );
    const data: NHTSAResponse = await response.json();

    if (data.Results[0]?.ErrorCode !== "0") {
      return {
        isValid: false,
        error: data.Results[0]?.ErrorText || "Invalid VIN",
      };
    }

    const make = data.Results[0]?.Make;
    const model = data.Results[0]?.Model;
    const year = parseInt(data.Results[0]?.ModelYear || "");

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
      },
    };
  } catch (error) {
    return {
      isValid: false,
      error: "Failed to validate VIN",
    };
  }
};
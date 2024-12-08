interface NHTSAResponse {
  Count: number;
  Message: string;
  SearchCriteria: string;
  Results: Array<{
    Value?: string;
    VariableId?: number;
    [key: string]: any;
  }>;
}

interface ValidationResult {
  isValid: boolean;
  carDetails?: {
    make?: string;
    model?: string;
    year?: number;
    bodyStyle?: string;
    fuelType?: string;
    seats?: number;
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

    // Extract values using the specified VariableId mappings
    const carDetails: ValidationResult['carDetails'] = {};
    
    data.Results.forEach(result => {
      switch(result.VariableId) {
        case 26:
          carDetails.make = result.Value || undefined;
          break;
        case 28:
          carDetails.model = result.Value || undefined;
          break;
        case 29:
          carDetails.year = result.Value ? parseInt(result.Value) : undefined;
          break;
        case 5:
          carDetails.bodyStyle = result.Value || undefined;
          break;
        case 24:
          carDetails.fuelType = result.Value || undefined;
          break;
        case 33:
          carDetails.seats = result.Value ? parseInt(result.Value) : undefined;
          break;
        case 37:
          // Transform CVT to Automatic, otherwise use the original value
          carDetails.transmission = result.Value ? 
            (result.Value.toUpperCase().includes('CVT') ? 'Automatic' : result.Value) 
            : undefined;
          break;
      }
    });

    // Check if required fields are present
    if (!carDetails.make || !carDetails.model || !carDetails.year) {
      return {
        isValid: false,
        error: "Could not retrieve required vehicle information (make, model, or year)",
      };
    }

    return {
      isValid: true,
      carDetails,
    };
  } catch (error) {
    console.error('VIN Validation Error:', error);
    return {
      isValid: false,
      error: "Failed to validate VIN",
    };
  }
};
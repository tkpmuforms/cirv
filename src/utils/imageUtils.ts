import { SupabaseClient } from "@supabase/supabase-js";

export async function getCarImages(supabase: SupabaseClient, carId: string) {
  try {
    // Get the main image URL
    const { data: mainImageData } = await supabase
      .storage
      .from('cirv')
      .getPublicUrl(`dev/${carId}/main.jpg`);

    let mainImageUrl = '/placeholder.svg';
    
    if (mainImageData) {
      // Test if the image exists by making a HEAD request
      const response = await fetch(mainImageData.publicUrl, { method: 'HEAD' });
      if (response.ok) {
        mainImageUrl = mainImageData.publicUrl;
      }
    }

    // Get additional images
    const validExtensions = ['jpg', 'jpeg', 'png', 'webp'];
    const additionalImageUrls: string[] = [];
    
    for (let i = 0; i < 5; i++) {
      // Try each extension for each numbered additional image
      for (const ext of validExtensions) {
        const { data } = await supabase
          .storage
          .from('cirv')
          .getPublicUrl(`dev/${carId}/additional-${i}.${ext}`);
          
        if (data?.publicUrl) {
          // Test if the image exists
          const response = await fetch(data.publicUrl, { method: 'HEAD' });
          if (response.ok) {
            additionalImageUrls.push(data.publicUrl);
            break; // Found a valid extension for this number, move to next number
          }
        }
      }
    }

    return { mainImageUrl, additionalImageUrls };
  } catch (error) {
    console.error(`Error processing images for car ${carId}:`, error);
    return { mainImageUrl: '/placeholder.svg', additionalImageUrls: [] };
  }
}
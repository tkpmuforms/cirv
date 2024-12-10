import { SupabaseClient } from '@supabase/supabase-js';

export async function getCarImages(supabase: SupabaseClient, carId: string) {
  let mainImageUrl = '/placeholder.svg';
  let additionalImageUrls: string[] = [];

  try {
    // Get the main image URL
    const { data: mainImageData, error: mainError } = await supabase
      .storage
      .from('cirv')
      .getPublicUrl(`dev/${carId}/main.jpg`);

    if (!mainError && mainImageData) {
      // Test if the image exists by making a HEAD request
      const response = await fetch(mainImageData.publicUrl, { method: 'HEAD' });
      if (response.ok) {
        mainImageUrl = mainImageData.publicUrl;
      }
    }

    // Directly get public URLs for up to 5 additional images
    const validExtensions = ['jpg', 'jpeg', 'png', 'webp'];
    
    for (let i = 0; i < 5; i++) {
      // Try each extension for each numbered additional image
      for (const ext of validExtensions) {
        const { data, error } = await supabase
          .storage
          .from('cirv')
          .getPublicUrl(`dev/${carId}/additional-${i}.${ext}`);
          
        if (!error && data?.publicUrl) {
          // Test if the image exists
          const response = await fetch(data.publicUrl, { method: 'HEAD' });
          if (response.ok) {
            additionalImageUrls.push(data.publicUrl);
            break; // Found a valid extension for this number, move to next number
          }
        }
      }
    }
  } catch (error) {
    console.error(`Error processing images for car ${carId}:`, error);
  }

  return { mainImageUrl, additionalImageUrls };
}
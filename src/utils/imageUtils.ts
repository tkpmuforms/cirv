import { SupabaseClient } from '@supabase/supabase-js';

export async function getCarImages(supabase: SupabaseClient, carId: number) {
  let mainImageUrl = '';
  let additionalImageUrls: string[] = [];

  try {
    // Get the main image URL
    const { data: mainImageData } = await supabase
      .storage
      .from('cirv')
      .getPublicUrl(`dev/${carId}/main.jpg`);

    if (mainImageData) {
      mainImageUrl = mainImageData.publicUrl;
    }

    // Directly get public URLs for up to 5 additional images
    const validExtensions = ['jpg', 'jpeg', 'png', 'webp'];
    
    for (let i = 1; i <= 5; i++) {
      // Try each extension for each numbered additional image
      for (const ext of validExtensions) {
        const { data } = await supabase
          .storage
          .from('cirv')
          .getPublicUrl(`dev/${carId}/additional-${i}.${ext}`);
          
        if (data?.publicUrl) {
          additionalImageUrls.push(data.publicUrl);
          break; // Found a valid extension for this number, move to next number
        }
      }
    }

    console.log('Processed additional image URLs:', additionalImageUrls); // Debug log
  } catch (error) {
    console.error(`Error processing images for car ${carId}:`, error);
  }

  return { mainImageUrl, additionalImageUrls };
}
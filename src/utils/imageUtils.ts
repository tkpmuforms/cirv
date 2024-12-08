import { SupabaseClient } from '@supabase/supabase-js';

const PLACEHOLDER_IMAGE = '/placeholder.svg';

export async function getCarImages(supabase: SupabaseClient, carId: string | number) {
  let mainImageUrl = PLACEHOLDER_IMAGE;
  let additionalImageUrls: string[] = [];

  try {
    // Get public URL for the main image
    const { data: mainImageData } = await supabase
      .storage
      .from('cirv')
      .getPublicUrl(`dev/${carId}/main.jpg`);

    if (mainImageData?.publicUrl) {
      mainImageUrl = mainImageData.publicUrl;
    }

    // Get the list of additional images
    const { data: additionalImages, error: listError } = await supabase
      .storage
      .from('cirv')
      .list(`dev/${carId}/additional`);

    console.log('Additional images for car', carId, ':', additionalImages); // Debug log
    
    if (listError) {
      console.error('Error listing additional images:', listError);
      return { mainImageUrl, additionalImageUrls };
    }

    // Get public URLs for additional images
    if (additionalImages && additionalImages.length > 0) {
      additionalImageUrls = additionalImages
        .filter(file => file.name.match(/\.(jpg|jpeg|png|webp)$/i))
        .map(file => {
          const { data } = supabase
            .storage
            .from('cirv')
            .getPublicUrl(`dev/${carId}/additional/${file.name}`);
          return data?.publicUrl || null;
        })
        .filter(Boolean) as string[];
    }

    console.log('Processed additional image URLs:', additionalImageUrls); // Debug log
  } catch (error) {
    console.error(`Error processing images for car ${carId}:`, error);
  }

  return {
    mainImageUrl,
    additionalImageUrls
  };
}
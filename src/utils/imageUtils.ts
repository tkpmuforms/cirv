import { SupabaseClient } from '@supabase/supabase-js';

const PLACEHOLDER_IMAGE = '/placeholder.svg';

export async function getCarImages(supabase: SupabaseClient, carId: string | number) {
  let mainImageUrl = PLACEHOLDER_IMAGE;
  let additionalImageUrls: string[] = [];

  try {
    // Generate the main image path without the duplicate cars/ prefix
    const mainImagePath = `dev/cars/${carId}/main.jpg`;
    
    // Get signed URL for the main image
    const { data: mainImageData } = await supabase
      .storage
      .from('cars')
      .createSignedUrl(mainImagePath, 3600); // 1 hour expiration

    if (mainImageData?.signedUrl) {
      mainImageUrl = mainImageData.signedUrl;
    }

    // Get the list of additional images
    const { data: additionalImages } = await supabase
      .storage
      .from('cars')
      .list(`dev/cars/${carId}/additional`);

    // Get signed URLs for additional images
    if (additionalImages && additionalImages.length > 0) {
      const signedUrls = await Promise.all(
        additionalImages
          .filter(file => file.name.match(/\.(jpg|jpeg|png|webp)$/i))
          .map(async (file) => {
            try {
              const { data: signedUrl } = await supabase
                .storage
                .from('cars')
                .createSignedUrl(`dev/cars/${carId}/additional/${file.name}`, 3600);
              return signedUrl?.signedUrl || null;
            } catch (error) {
              console.error(`Error getting signed URL for additional image ${file.name}:`, error);
              return null;
            }
          })
      );
      additionalImageUrls = signedUrls.filter(Boolean) as string[];
    }
  } catch (error) {
    console.error(`Error processing images for car ${carId}:`, error);
  }

  return {
    mainImageUrl,
    additionalImageUrls
  };
}
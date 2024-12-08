import { SupabaseClient } from '@supabase/supabase-js';

const PLACEHOLDER_IMAGE = '/placeholder.svg';

export async function getCarImages(supabase: SupabaseClient, carId: string | number) {
  let mainImageUrl = PLACEHOLDER_IMAGE;
  let additionalImageUrls: string[] = [];

  try {
    // Correct path structure for main image (without 'dev' prefix as it's part of the bucket structure)
    const mainImagePath = `${carId}/main.jpg`;
    
    // Get signed URL for the main image
    const { data: mainImageData } = await supabase
      .storage
      .from('cirv')
      .createSignedUrl(mainImagePath, 3600); // 1 hour expiration

    if (mainImageData?.signedUrl) {
      mainImageUrl = mainImageData.signedUrl;
    }

    // Get the list of additional images with correct path
    const { data: additionalImages } = await supabase
      .storage
      .from('cirv')
      .list(`${carId}/additional`);

    // Get signed URLs for additional images
    if (additionalImages && additionalImages.length > 0) {
      const signedUrls = await Promise.all(
        additionalImages
          .filter(file => file.name.match(/\.(jpg|jpeg|png|webp)$/i))
          .map(async (file) => {
            try {
              const { data: signedUrl } = await supabase
                .storage
                .from('cirv')
                .createSignedUrl(`${carId}/additional/${file.name}`, 3600);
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
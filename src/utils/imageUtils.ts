import { SupabaseClient } from '@supabase/supabase-js';

export const getCarImages = async (supabase: SupabaseClient, carId: string) => {
  const { data: mainImage, error: mainError } = await supabase
    .storage
    .from('cirv')
    .list(`cars/${carId}/main`);

  const { data: additionalImages, error: additionalError } = await supabase
    .storage
    .from('cirv')
    .list(`cars/${carId}/additional`);

  if (mainError || additionalError) {
    console.error('Error fetching images:', { mainError, additionalError });
    return null;
  }

  const mainImageUrl = mainImage && mainImage.length > 0
    ? supabase.storage.from('cirv').getPublicUrl(`cars/${carId}/main/${mainImage[0].name}`).data.publicUrl
    : '';

  const additionalImageUrls = additionalImages
    ? additionalImages.map(img => 
        supabase.storage.from('cirv').getPublicUrl(`cars/${carId}/additional/${img.name}`).data.publicUrl
      )
    : [];

  return {
    mainImageUrl,
    additionalImageUrls
  };
};
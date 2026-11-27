import { PRODUCT_IMAGES_BUCKET, supabase } from '../config/supabase';

export interface UploadedImage {
  imageUrl: string;
  imagePath: string;
}

/**
 * Uploads a local image URI to Supabase Storage under the user's folder
 * and returns both the storage path and public/accessible URL.
 */
export async function uploadProductImage(
  userId: string,
  productId: string,
  localUri: string
): Promise<UploadedImage> {
  const response = await fetch(localUri);
  const arrayBuffer = await response.arrayBuffer();

  const extension = localUri.split('.').pop()?.toLowerCase() || 'jpg';
  const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(extension) ? extension : 'jpg';
  const contentType = safeExt === 'png' ? 'image/png' : safeExt === 'webp' ? 'image/webp' : 'image/jpeg';
  const imagePath = `${userId}/${productId}_${Date.now()}.${safeExt}`;

  const { error: uploadError } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(imagePath, arrayBuffer, {
      contentType,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Image upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .getPublicUrl(imagePath);

  return {
    imageUrl: data.publicUrl,
    imagePath,
  };
}

/**
 * Removes an image from Supabase Storage if a path is present.
 */
export async function deleteProductImage(imagePath?: string | null): Promise<void> {
  if (!imagePath) return;
  const { error } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .remove([imagePath]);
  if (error) {
    console.warn('Failed to remove product image from Supabase:', error.message);
  }
}

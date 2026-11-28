import { File } from 'expo-file-system';
import { PRODUCT_IMAGES_BUCKET, supabase } from '../config/supabase';

export interface UploadedImage {
  imageUrl: string;
  imagePath: string;
}

const DEFAULT_SIGNED_URL_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

/**
 * Uploads a local image URI to the private Supabase Storage bucket under the
 * user's folder and returns both the storage path and a signed URL.
 */
export async function uploadProductImage(
  userId: string,
  productId: string,
  localUri: string
): Promise<UploadedImage> {
  const file = new File(localUri);
  const arrayBuffer = await file.arrayBuffer();
  if (arrayBuffer.byteLength === 0) {
    throw new Error('Selected image file is empty.');
  }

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

  const { data: signedData, error: signError } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .createSignedUrl(imagePath, DEFAULT_SIGNED_URL_TTL_SECONDS);

  if (signError || !signedData?.signedUrl) {
    throw new Error(`Failed to generate signed image URL: ${signError?.message ?? 'Unknown error'}`);
  }

  return {
    imageUrl: signedData.signedUrl,
    imagePath,
  };
}

/**
 * Generates fresh signed URLs for a batch of private storage paths.
 */
export async function getSignedImageUrls(
  paths: string[],
  expiresInSeconds = DEFAULT_SIGNED_URL_TTL_SECONDS
): Promise<Record<string, string>> {
  const uniquePaths = Array.from(new Set(paths.filter(Boolean)));
  if (uniquePaths.length === 0) return {};

  const { data, error } = await supabase.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .createSignedUrls(uniquePaths, expiresInSeconds);

  if (error || !data) {
    console.warn('Failed to refresh signed URLs:', error?.message);
    return {};
  }

  const map: Record<string, string> = {};
  for (const entry of data) {
    if (entry.path && entry.signedUrl) {
      map[entry.path] = entry.signedUrl;
    }
  }
  return map;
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

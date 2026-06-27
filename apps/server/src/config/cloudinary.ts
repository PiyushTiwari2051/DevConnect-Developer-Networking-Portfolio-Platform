import { v2 as cloudinary } from 'cloudinary';
import { env } from './env';

const isCloudinaryConfigured = !!(
  env.CLOUDINARY_CLOUD_NAME &&
  env.CLOUDINARY_API_KEY &&
  env.CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
} else {
  console.warn('[Cloudinary] Missing configuration. Falling back to local disk storage serving.');
}

export async function uploadImage(localPath: string, folder: string): Promise<string> {
  if (isCloudinaryConfigured) {
    try {
      const result = await cloudinary.uploader.upload(localPath, {
        folder: `devconnect/${folder}`,
      });
      return result.secure_url;
    } catch (error) {
      console.error('[Cloudinary] Upload failed, falling back to local file path:', error);
    }
  }
  // Return local static URL hosted by our Express server
  const filename = localPath.split(/[\\/]/).pop();
  return `http://localhost:${env.PORT}/uploads/${filename}`;
}

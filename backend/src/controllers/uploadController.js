import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import mongoose from 'mongoose';
import { Media } from '../models/Media.js';

function configureCloudinary() {
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    return true;
  }
  return false;
}

function buildMediaUrl(req, mediaId) {
  const host = req.headers['x-forwarded-host'] || req.get('host') || '';
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';

  // For local/Docker internal hosts, use relative path so Next.js/Nginx proxy serves it cleanly
  const isInternalOrLocal =
    !host ||
    host.startsWith('localhost') ||
    host.startsWith('127.0.0.1') ||
    host.startsWith('backend');

  if (isInternalOrLocal && !process.env.VERCEL) {
    return `/api/upload/${mediaId}`;
  }

  return `${proto}://${host}/api/upload/${mediaId}`;
}

export const uploadImages = async (req, res) => {
  try {
    const files = req.files;

    if (!files || files.length === 0) {
      res.status(400).json({ success: false, message: 'No image files uploaded.' });
      return;
    }

    const uploadedUrls = [];
    const hasCloudinary = configureCloudinary();

    for (const file of files) {
      if (hasCloudinary) {
        try {
          const result = await cloudinary.uploader.upload(file.path, {
            folder: 'pakproperty/properties',
            transformation: [{ width: 1200, height: 800, crop: 'limit', quality: 'auto' }],
          });
          if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
          uploadedUrls.push({ url: result.secure_url, caption: file.originalname });
          continue;
        } catch (cloudErr) {
          console.warn('Cloudinary upload failed, falling back to MongoDB media storage:', cloudErr.message);
        }
      }

      // Persistent fallback: store image buffer in MongoDB Media collection
      // Works across Vercel Serverless cold starts, Docker restarts, and multi-instance deployments
      const fileBuffer = fs.readFileSync(file.path);
      const mediaDoc = await Media.create({
        filename: file.originalname || file.filename,
        contentType: file.mimetype || 'image/jpeg',
        data: fileBuffer,
        size: fileBuffer.length,
        uploadedBy: req.user?.id,
      });

      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }

      uploadedUrls.push({
        url: buildMediaUrl(req, mediaDoc._id.toString()),
        caption: file.originalname,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Images uploaded successfully!',
      data: uploadedUrls,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ success: false, message: error.message || 'Image upload failed.' });
  }
};

export const getMediaById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(404).json({ success: false, message: 'Image not found.' });
      return;
    }

    const media = await Media.findById(id).lean();
    if (!media || !media.data) {
      res.status(404).json({ success: false, message: 'Image not found.' });
      return;
    }

    const buffer = Buffer.isBuffer(media.data)
      ? media.data
      : Buffer.from(media.data.buffer || media.data);

    res.setHeader('Content-Type', media.contentType || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.status(200).send(buffer);
  } catch (error) {
    console.error('Media fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to load image.' });
  }
};

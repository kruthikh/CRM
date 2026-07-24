const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Generic storage factory
const createStorage = (folder, allowedFormats = ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx']) => {
  return new CloudinaryStorage({
    cloudinary,
    params: {
      folder: `crm/${folder}`,
      allowed_formats: allowedFormats,
      resource_type: 'auto',
    },
  });
};

// Upload helpers
const uploadProfilePhoto = multer({ storage: createStorage('profile-photos', ['jpg', 'jpeg', 'png', 'webp']), limits: { fileSize: 5 * 1024 * 1024 } });
const uploadResume = multer({ storage: createStorage('resumes', ['pdf', 'doc', 'docx']), limits: { fileSize: 10 * 1024 * 1024 } });
const uploadDocument = multer({ storage: createStorage('documents', ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png']), limits: { fileSize: 20 * 1024 * 1024 } });
const uploadCSV = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const deleteFile = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'auto' });
  } catch (err) {
    console.error('Cloudinary delete error:', err.message);
  }
};

module.exports = { cloudinary, uploadProfilePhoto, uploadResume, uploadDocument, uploadCSV, deleteFile };

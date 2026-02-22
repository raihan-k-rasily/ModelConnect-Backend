const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const { Readable } = require('stream');

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Use memory storage with multer, upload to cloudinary manually
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// Helper to upload buffer to cloudinary
const uploadToCloudinary = (buffer, folder = 'modelconnect/portfolio') => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder, allowed_formats: ['jpg', 'png', 'jpeg', 'webp'], transformation: [{ width: 1200, quality: 'auto', fetch_format: 'auto' }] },
            (error, result) => error ? reject(error) : resolve(result)
        );
        Readable.from(buffer).pipe(stream);
    });
};

module.exports = { upload, uploadToCloudinary, cloudinary };

import multer from 'multer';

// Memory storage to buffer file for Cloudinary upload stream
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: { fileSize: 1024 * 1024 * 5 }, // 5 MB limit
    fileFilter(req, file, cb) {
        if (!file.originalname.match(/\.(jpg|jpeg|png|webp)$/)) {
            return cb(new Error('Please upload an image file (jpg, jpeg, png, webp)'));
        }
        cb(undefined, true);
    }
});

export default upload;

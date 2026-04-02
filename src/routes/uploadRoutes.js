import express from 'express';
const router = express.Router();
import upload from '../middleware/uploadMiddleware.js';
import imagekit from '../utils/imagekit.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

router.post('/', protect, authorize('admin', 'super_admin'), upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send('No file uploaded.');
        }

        const b64 = Buffer.from(req.file.buffer).toString('base64');
        
        const result = await imagekit.upload({
            file: b64,
            fileName: req.file.originalname || `img_${Date.now()}`,
            folder: 'kartiko/products'
        });

        res.json({
            public_id: result.fileId,
            url: result.url
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Something went wrong during upload.');
    }
});

export default router;

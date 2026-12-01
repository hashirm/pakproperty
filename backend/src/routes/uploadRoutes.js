import { Router } from 'express';
import { upload } from '../middleware/upload.js';
import { uploadImages, getMediaById } from '../controllers/uploadController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/:id', getMediaById);
router.post('/', authenticate, upload.array('images', 10), uploadImages);

export default router;

import { Router } from 'express';
import {
  createInquiry,
  getMyInquiries,
  updateInquiryStatus,
  getUnreadInquiryCount,
  markInquiriesRead,
} from '../controllers/inquiryController.js';
import { authenticate, optionalAuthenticate } from '../middleware/auth.js';

const router = Router();

router.post('/', optionalAuthenticate, createInquiry);
router.get('/my-inquiries', authenticate, getMyInquiries);
router.get('/unread-count', authenticate, getUnreadInquiryCount);
router.patch('/mark-read', authenticate, markInquiriesRead);
router.patch('/:id/status', authenticate, updateInquiryStatus);

export default router;

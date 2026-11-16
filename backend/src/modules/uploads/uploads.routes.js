import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.js';
import { requireRole } from '../../middlewares/requireRole.js';
import { upload, assertUploadedImages } from '../../middlewares/upload.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiError } from '../../utils/ApiError.js';

const router = Router();
router.use(authenticate, requireRole('admin'));

router.post(
  '/',
  (req, res, next) => {
    upload.array('files', 10)(req, res, (err) => {
      if (err) {
        if (err instanceof ApiError) return next(err);
        return next(new ApiError(400, err.message || 'Upload thất bại'));
      }
      next();
    });
  },
  asyncHandler(async (req, res) => {
    const files = req.files || [];
    if (!files.length) throw new ApiError(400, 'Chưa chọn file ảnh');
    assertUploadedImages(files);
    const urls = files.map((f) => `/uploads/${f.filename}`);
    res.status(201).json({
      success: true,
      data: urls.length === 1 ? { url: urls[0], urls } : { urls },
    });
  }),
);

export default router;

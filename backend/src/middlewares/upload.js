import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { ApiError } from '../utils/ApiError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const uploadsDir = path.join(__dirname, '../../uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/** Chỉ map MIME → đuôi an toàn; bỏ qua extension gốc của client */
const MIME_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const ALLOWED = new Set(Object.keys(MIME_EXT));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = MIME_EXT[file.mimetype] || '.bin';
    const safe = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, safe);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      return cb(new ApiError(400, 'Chỉ chấp nhận ảnh JPG, PNG, WEBP, GIF'));
    }
    // Chặn tên gốc có đuôi nguy hiểm dù MIME giả image/*
    const origExt = path.extname(file.originalname || '').toLowerCase();
    if (origExt && !['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(origExt)) {
      return cb(new ApiError(400, 'Đuôi file không hợp lệ — chỉ ảnh'));
    }
    cb(null, true);
  },
});

const matchesMagic = (buf, mime) => {
  if (!buf || buf.length < 12) return false;
  if (mime === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mime === 'image/gif') {
    return buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38;
  }
  if (mime === 'image/webp') {
    return (
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WEBP'
    );
  }
  return false;
};

/** Sau multer: đọc magic bytes, xóa file giả ảnh */
export const assertUploadedImages = (files = []) => {
  for (const file of files) {
    const fd = fs.openSync(file.path, 'r');
    const buf = Buffer.alloc(16);
    try {
      fs.readSync(fd, buf, 0, 16, 0);
    } finally {
      fs.closeSync(fd);
    }
    if (!matchesMagic(buf, file.mimetype)) {
      for (const f of files) {
        try {
          fs.unlinkSync(f.path);
        } catch {
          /* ignore */
        }
      }
      throw new ApiError(400, 'Nội dung file không phải ảnh hợp lệ');
    }
  }
};

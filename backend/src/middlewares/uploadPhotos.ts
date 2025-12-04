import multer from 'multer';

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export const uploadPhotos = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: 8 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      return cb(new Error('INVALID_MIMETYPE'));
    }
    cb(null, true);
  },
}).array('photos', 8);

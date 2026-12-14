import multer from 'multer';
import { existsSync } from 'fs';
import { resolve, extname } from 'path';

const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp']);

const uploadDir = existsSync('/app/storage') ? '/app/storage' : resolve('./storage');

const storage = multer.diskStorage({
  destination: (_request, _file, callback) => {
    callback(null, uploadDir);
  },
  filename: (_request, file, callback) => {
    callback(null, `${Date.now()}-${file.originalname}`);
  },
});

const fileFilter = (_request, file, callback) => {
  const ext = extname(file.originalname).replace('.', '').toLowerCase();
  const isAllowed = ALLOWED_EXTENSIONS.has(ext);

  if (!isAllowed) {
    callback(new Error(`Extensão inválida: .${ext}. Permitidas: ${[...ALLOWED_EXTENSIONS].join(', ')}.`));
    return;
  }

  callback(null, true);
};

const UploadMiddleware = multer({ storage, fileFilter });

export default UploadMiddleware;

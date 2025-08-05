import express from 'express';
import multer from 'multer';
import {
  getPosts,
  createPost,
  updatePost,
  deletePost,
  generateAIContent,
  generateTextContent,
  publishPost,
  schedulePost,
  uploadImage,
  getMarketingStats
} from '../controllers/marketingController';
import path from 'path';

const router = express.Router();

// Configuração do multer para upload de imagens
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Apenas imagens são permitidas'));
    }
  }
});

// Rotas de posts
router.get('/posts', getPosts);
router.post('/posts', createPost);
router.put('/posts/:id', updatePost);
router.delete('/posts/:id', deletePost);

// Rotas de IA
router.post('/ai/generate', generateAIContent);
router.post('/ai/generate-text', generateTextContent);

// Rotas de publicação
router.post('/posts/:id/publish', publishPost);
router.post('/posts/:id/schedule', schedulePost);

// Upload de imagem
router.post('/upload-image', upload.single('image'), uploadImage);

// Estatísticas
router.get('/stats', getMarketingStats);

export default router; 
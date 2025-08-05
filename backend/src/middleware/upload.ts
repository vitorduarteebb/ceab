import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Configurar diretório de upload
const uploadDir = process.env.UPLOAD_PATH || './uploads';

// Criar diretório se não existir
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configurar storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Gerar nome único para o arquivo
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// Filtrar tipos de arquivo permitidos
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Permitir apenas imagens
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Apenas arquivos de imagem são permitidos'));
  }
};

// Configurar multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'), // 10MB padrão
    files: 1 // Máximo 1 arquivo por vez
  }
});

// Middleware para upload de imagem única
export const uploadImage = upload.single('image');

// Middleware para validar arquivo enviado
export const validateUpload = (req: any, res: any, next: any) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Nenhum arquivo enviado' });
  }

  // Verificar se o arquivo é uma imagem
  if (!req.file.mimetype.startsWith('image/')) {
    return res.status(400).json({ error: 'Apenas arquivos de imagem são permitidos' });
  }

  // Verificar tamanho do arquivo
  const maxSize = parseInt(process.env.MAX_FILE_SIZE || '10485760');
  if (req.file.size > maxSize) {
    return res.status(400).json({ 
      error: `Arquivo muito grande. Tamanho máximo: ${Math.round(maxSize / 1024 / 1024)}MB` 
    });
  }

  next();
};

// Função para remover arquivo
export const removeFile = (filename: string) => {
  const filePath = path.join(uploadDir, filename);
  
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    return true;
  }
  
  return false;
};

// Função para obter URL do arquivo
export const getFileUrl = (filename: string) => {
  if (!filename) return null;
  
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  return `${baseUrl}/uploads/${filename}`;
};

export default upload; 
// routes/file.js
import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { verificarToken, verificarAdmin } from '../middlewares/auth.js';

const router = express.Router();

const pastaUploads = path.resolve('uploads');
if (!fs.existsSync(pastaUploads)) {
  fs.mkdirSync(pastaUploads);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, pastaUploads),
  filename: (req, file, cb) => {
    const nomeFinal = Date.now() + '-' + file.originalname;
    cb(null, nomeFinal);
  }
});
const upload = multer({ storage });

// POST /file/upload  (protegido por token)
router.post('/upload', verificarToken, (req, res) => {
  upload.array('files')(req, res, (err) => {
    if (err) {
      console.error('Erro no upload (multer):', err);
      return res.status(500).json({ mensagem: 'Erro no upload de arquivos.' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ mensagem: 'Nenhum arquivo recebido.' });
    }

    res.json({
      mensagem: 'Upload realizado com sucesso!',
      userId: req.userId,
      arquivos: req.files.map(file => ({
        nomeOriginal: file.originalname,
        nomeFinal: file.filename
      }))
    });
  });
});

// DELETE /file/:filename  (protegido: token + admin)
router.delete('/:filename', verificarToken, verificarAdmin, (req, res) => {
  const { filename } = req.params;

  // Proteção contra Directory Traversal: resolver o caminho absoluto
  const absolutePath = path.join(pastaUploads, filename);

  // Garantir que o arquivo esteja dentro da pasta uploads
  if (!absolutePath.startsWith(pastaUploads + path.sep) && absolutePath !== pastaUploads) {
    return res.status(400).json({ mensagem: 'Caminho inválido.' });
  }

  fs.access(absolutePath, fs.constants.F_OK, (err) => {
    if (err) {
      return res.status(404).json({ mensagem: 'Arquivo não encontrado.' });
    }

    fs.unlink(absolutePath, (unlinkErr) => {
      if (unlinkErr) {
        console.error('Erro ao deletar arquivo:', unlinkErr);
        return res.status(500).json({ mensagem: 'Erro ao deletar arquivo.' });
      }

      res.json({ mensagem: 'Arquivo deletado com sucesso.' });
    });
  });
});

export default router;

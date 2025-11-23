// middlewares/auth.js
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'chave_secreta_fallback';

export function verificarToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ mensagem: 'Token não fornecido.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ mensagem: 'Token inválido ou expirado.' });
    }

    // Anexa ID e role ao req
    req.userId = decoded.userId;
    req.userRole = decoded.userRole;
    next();
  });
}

export function verificarAdmin(req, res, next) {
  // requer que verificarToken já tenha anexado req.userRole
  if (!req.userRole) {
    return res.status(403).json({ mensagem: 'Função do usuário não encontrada.' });
  }
  if (req.userRole !== 'admin') {
    return res.status(403).json({ mensagem: 'Acesso negado. Admins somente.' });
  }
  next();
}

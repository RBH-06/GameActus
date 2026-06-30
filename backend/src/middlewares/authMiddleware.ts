import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  // 1. On récupère le token dans le header "Authorization" (Format attendu : "Bearer le_token_ici")
  const authHeader = req.header('Authorization');
  const token = authHeader?.split(' ')[1];

  // 2. Si pas de token, on bloque à la porte
  if (!token) {
    res.status(401).json({ message: "Accès refusé. Vous devez être connecté." });
    return;
  }

  try {
    // 3. On vérifie que le token est valide et qu'il n'a pas été falsifié
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string);
    console.log("Contenu du token décodé :", decoded);
    
    // 4. On attache les infos de l'utilisateur (comme son ID) à la requête
    (req as any).user = decoded;
    
    // 5. Tout est bon, on laisse passer l'utilisateur vers la route (le contrôleur addReview)
    next();
  } catch (error) {
    res.status(401).json({ message: "Token invalide ou expiré. Veuillez vous reconnecter." });
  }
};
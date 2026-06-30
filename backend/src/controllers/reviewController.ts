import { Request, Response } from 'express';
import db from '../config/db'; 

export const addReview = async (req: Request, res: Response): Promise<any> => {
  try {
    const { gameId, game, rating, comment, reviewText } = req.body;
    
    const userPayload = (req as any).user;
    const userId = userPayload?.id || userPayload?.userId; 
    
    const actualGameId = gameId || game?.id;
    const actualComment = comment || reviewText;
    const gameTitle = game?.name || `Jeu #${actualGameId}`; // On récupère le nom pour l'insérer si besoin

    if (!userId) {
      return res.status(401).json({ message: "Authentification requise." });
    }

    if (!actualGameId) {
      return res.status(400).json({ message: "L'identifiant du jeu est manquant." });
    }

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "La note doit être comprise entre 1 et 5." });
    }

    const cleanGameId = parseInt(String(actualGameId), 10);
    if (isNaN(cleanGameId)) {
      return res.status(400).json({ message: "L'identifiant du jeu doit être un nombre valide." });
    }

    
    // INSERT IGNORE ou ON DUPLICATE KEY permet d'éviter les erreurs si le jeu y est déjà
    await db.query(
      'INSERT INTO games (id, title) VALUES (?, ?) ON DUPLICATE KEY UPDATE title = title',
      [cleanGameId, gameTitle]
    );

    // Maintenant que le jeu existe obligatoirement, la clé étrangère est contente !
    const [result]: any = await db.query(
      'INSERT INTO user_reviews (game_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [cleanGameId, userId, rating, actualComment || '']
    );

    const [rows]: any = await db.query(
      `SELECT r.*, u.username 
       FROM user_reviews r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.id = ?`,
      [result.insertId]
    );

    return res.status(201).json(rows[0]);
  } catch (error: any) {
    console.error("❌ Erreur SQL lors de l'insertion :", error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: "Vous avez déjà publié un avis sur ce jeu." });
    }
    return res.status(500).json({ message: "Erreur serveur lors de la publication de l'avis.", error: error.message });
  }
};

// (Garde ta fonction getGameReviews inchangée en dessous)
export const getGameReviews = async (req: Request, res: Response): Promise<any> => {
  try {
    const { gameId } = req.params;
    const cleanGameId = parseInt(String(gameId), 10);
    const [reviews]: any = await db.query(
      `SELECT r.id, r.rating, r.comment, r.created_at, u.username 
       FROM user_reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.game_id = ?
       ORDER BY r.created_at DESC`,
      [cleanGameId] 
    );
    return res.status(200).json(reviews);
  } catch (error) {
    return res.status(500).json({ message: "Impossible de charger les avis.", error });
  }
};
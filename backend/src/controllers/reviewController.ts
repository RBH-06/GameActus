import { Request, Response } from 'express';
import db from '../config/db'; 

export const addReview = async (req: Request, res: Response): Promise<any> => {
  try {
    // 1. Extraction des données
    const { 
      gameId, 
      game_id, 
      game, 
      title, 
      gameTitle, 
      rating, 
      comment, 
      reviewText 
    } = req.body;
    
    const userPayload = (req as any).user;
    const userId = userPayload?.id || userPayload?.userId; 
    
    const rawGameId = gameId || game_id || game?.id;
    const actualComment = comment || reviewText;
    const actualTitle = game?.name || game?.title || title || gameTitle || `Jeu #${rawGameId}`;

    // 2. Validations
    if (!userId) {
      return res.status(401).json({ message: "Authentification requise." });
    }

    if (!rawGameId) {
      return res.status(400).json({ message: "L'identifiant du jeu est manquant." });
    }

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "La note doit être comprise entre 1 et 5." });
    }

    const cleanGameId = parseInt(String(rawGameId), 10);
    if (isNaN(cleanGameId)) {
      return res.status(400).json({ message: "L'identifiant du jeu doit être un nombre valide." });
    }

    // 3. Insérer le jeu dans 'games' s'il n'y est pas encore
    // (INSERT IGNORE évite les erreurs ER_DUP_ENTRY si le jeu existe déjà)
    await db.query(
      'INSERT IGNORE INTO games (id, title) VALUES (?, ?)',
      [cleanGameId, actualTitle]
    );

    // 4. Insérer l'avis dans la table 'reviews'
    const [result]: any = await db.query(
      'INSERT INTO reviews (game_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [cleanGameId, String(userId), rating, actualComment || '']
    );

    // 5. Récupérer l'avis créé avec conversion de type pour la jointure
    const [rows]: any = await db.query(
      `SELECT r.*, COALESCE(u.username, 'Membre') AS username 
       FROM reviews r 
       LEFT JOIN users u ON CAST(r.user_id AS CHAR) = CAST(u.id AS CHAR)
       WHERE r.id = ?`,
      [result.insertId]
    );

    return res.status(201).json(rows[0] || { message: "Avis ajouté avec succès !" });

  } catch (error: any) {
    console.error("❌ Erreur SQL complète lors de addReview :", error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: "Vous avez déjà publié un avis sur ce jeu." });
    }

    return res.status(500).json({ 
      message: "Erreur serveur lors de la publication de l'avis.", 
      error: error.message 
    });
  }
};

export const getGameReviews = async (req: Request, res: Response): Promise<any> => {
  try {
    const { gameId } = req.params;
    const cleanGameId = parseInt(String(gameId), 10);

    if (isNaN(cleanGameId)) {
      return res.status(400).json({ message: "ID de jeu invalide." });
    }

    // Récupération sécurisée des avis avec LEFT JOIN
    const [reviews]: any = await db.query(
      `SELECT r.id, r.rating, r.comment, r.created_at, COALESCE(u.username, 'Membre') AS username 
       FROM reviews r
       LEFT JOIN users u ON CAST(r.user_id AS CHAR) = CAST(u.id AS CHAR)
       WHERE r.game_id = ?
       ORDER BY r.created_at DESC`,
      [cleanGameId] 
    );

    return res.status(200).json(reviews);
  } catch (error: any) {
    console.error("❌ Erreur SQL dans getGameReviews :", error);
    return res.status(500).json({ message: "Impossible de charger les avis.", error: error.message });
  }
};
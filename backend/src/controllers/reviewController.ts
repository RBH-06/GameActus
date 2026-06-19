import { Request, Response } from 'express';
import db from '../config/db'; // Ta connexion à la base 'ga'

// 1. Publier un avis (Sécurisé par JWT)
export const addReview = async (req: Request, res: Response): Promise<any> => {
  try {
    const { gameId, rating, comment } = req.body;
    const userId = (req as any).user?.id; // L'UUID extrait du token par ton middleware

    if (!userId) {
      return res.status(401).json({ message: "Authentification requise." });
    }

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "La note doit être comprise entre 1 et 5." });
    }

    // Sécurisation du gameId
    const cleanGameId = parseInt(String(gameId), 10);

    // Insertion de l'avis dans l'IHM SQL
    const [result]: any = await db.query(
      'INSERT INTO user_reviews (game_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
      [cleanGameId, userId, rating, comment]
    );

    // Récupération immédiate de l'avis avec le pseudo de l'auteur pour l'affichage dynamique
    const [rows]: any = await db.query(
      `SELECT r.*, u.username 
       FROM user_reviews r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.id = ?`,
      [result.insertId]
    );

    return res.status(201).json(rows[0]);
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: "Vous avez déjà publié un avis sur ce jeu." });
    }
    return res.status(500).json({ message: "Erreur serveur lors de la publication de l'avis.", error });
  }
};

// 2. Récupérer tous les avis d'un jeu (Public)
export const getGameReviews = async (req: Request, res: Response): Promise<any> => {
  try {
    const { gameId } = req.params;

    // On convertit proprement AVANT d'exécuter la requête
    const cleanGameId = parseInt(String(gameId), 10);

    const [reviews]: any = await db.query(
      `SELECT r.id, r.rating, r.comment, r.created_at, u.username 
       FROM user_reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.game_id = ?
       ORDER BY r.created_at DESC`,
      [cleanGameId] // 👈 La variable est passée ici, bien à sa place !
    );

    return res.status(200).json(reviews);
  } catch (error) {
    return res.status(500).json({ message: "Impossible de charger les avis.", error });
  }
};
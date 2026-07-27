
import { Router, Request, Response } from 'express';
import axios from 'axios';
import 'dotenv/config';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<any> => {
  try {
    // Récupération de la clé RAWG depuis le fichier .env
    const apiKey = process.env.RAWG_API_KEY;

    if (!apiKey) {
      console.error(" ERREUR : La clé RAWG_API_KEY n'est pas définie dans le fichier .env");
      return res.status(500).json({ error: "Configuration serveur incomplète (Clé API manquante)." });
    }

    // Appel à l'API RAWG pour récupérer 40 jeux populaires
    const url = `https://api.rawg.io/api/games?key=${apiKey}&page_size=40`;
    console.log("📡 Récupération du catalogue de jeux depuis RAWG...");

    const response = await axios.get(url);
    const rawGames = response.data.results;

    // Traduction simple des genres anglais vers le français pour l'affichage
    const genreTranslations: { [key: string]: string } = {
      'Racing': 'Course',
      'Action': 'Action',
      'RPG': 'RPG',
      'Adventure': 'Aventure',
      'Shooter': 'Tir',
      'Sports': 'Sport',
      'Puzzle': 'Réflexion',
      'Strategy': 'Stratégie',
      'Simulation': 'Simulation',
      'Indie': 'Indépendant'
    };

    // Formatage des données pour le frontend
    const formattedGames = rawGames.map((game: any) => {
      const rawGenre = game.genres && game.genres.length > 0 ? game.genres[0].name : 'Autre';
      const translatedGenre = genreTranslations[rawGenre] || rawGenre;

      return {
        id: game.id,
        title: game.name,
        genre: translatedGenre, // Ex: "Course", "RPG"
        image_url: game.background_image || 'https://via.placeholder.com/400x200?text=SANS+IMAGE'
      };
    });

    return res.status(200).json(formattedGames);

  } catch (error: any) {
    console.error("Erreur Axios (RAWG API) :", error.message);
    return res.status(500).json({ error: "Impossible de récupérer les jeux." });
  }
});

export default router;
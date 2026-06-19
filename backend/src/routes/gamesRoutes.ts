import express from 'express';
import { addReview, getGameReviews } from '../controllers/reviewController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = express.Router();

// ==========================================
// 1. ROUTES POUR LES AVIS (REVIEWS)
// ==========================================

// Récupérer les avis d'un jeu (Accessible par tout le monde)
router.get('/:gameId/reviews', getGameReviews);

// Ajouter un avis (Seulement pour les utilisateurs connectés)
router.post('/reviews', authMiddleware, addReview);


// ==========================================
// 2. ROUTE EXISTANTE : LISTE & RECHERCHE DE JEUX (RAWG)
// ==========================================
router.get('/', async (req, res) => {
  try {
    const RAWG_API_KEY = process.env.RAWG_API_KEY; 
    const searchQuery = req.query.search; 
    
    if (!RAWG_API_KEY) {
      return res.status(500).json({ error: "Clé API RAWG manquante dans le fichier .env" });
    }

    let apiUrl = `https://api.rawg.io/api/games?key=${RAWG_API_KEY}&page_size=10`;

    if (searchQuery) {
      apiUrl += `&search=${encodeURIComponent(String(searchQuery))}`;
    } else {
      apiUrl += `&ordering=-added`;
    }

    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error(`Erreur de l'API RAWG : ${response.status}`);
    }

    const data = await response.json();
    res.status(200).json(data);

  } catch (error) {
    console.error("Erreur sur la route GET /api/games :", error);
    res.status(500).json({ error: "Impossible de récupérer la liste des jeux" });
  }
});


// ==========================================
// 3. ROUTE EXISTANTE : DÉTAILS D'UN JEU (RAWG)
// ==========================================
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const RAWG_API_KEY = process.env.RAWG_API_KEY;

    if (!RAWG_API_KEY) {
      return res.status(500).json({ error: "Clé API RAWG manquante dans le fichier .env" });
    }

    const response = await fetch(`https://api.rawg.io/api/games/${id}?key=${RAWG_API_KEY}`);
    
    if (!response.ok) {
      throw new Error(`Erreur de l'API RAWG : ${response.status}`);
    }

    const data = await response.json();
    res.status(200).json(data);

  } catch (error) {
    console.error(`Erreur sur la route GET /api/games/${req.params.id} :`, error);
    res.status(500).json({ error: "Impossible de récupérer les détails de ce jeu" });
  }
});

export default router;
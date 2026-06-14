import express from 'express';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const RAWG_API_KEY = process.env.RAWG_API_KEY; 
    
    // 👈 NOUVEAU : On récupère le paramètre "search" de l'URL s'il existe
    const searchQuery = req.query.search; 
    
    if (!RAWG_API_KEY) {
      return res.status(500).json({ error: "Clé API RAWG manquante dans le fichier .env" });
    }

    // 👈 NOUVEAU : On construit l'URL de base
    let apiUrl = `https://api.rawg.io/api/games?key=${RAWG_API_KEY}&page_size=10`;

    // 👈 NOUVEAU : Si on fait une recherche, on ajoute le mot à l'URL
    if (searchQuery) {
      // On ajoute la recherche
      apiUrl += `&search=${encodeURIComponent(String(searchQuery))}`;
    } else {
      // Si aucune recherche, on garde ton comportement par défaut (les tendances)
      apiUrl += `&ordering=-added`;
    }

    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error(`Erreur de l'API RAWG : ${response.status}`);
    }

    const data = await response.json();
    
    // On renvoie les données au frontend
    res.status(200).json(data);

  } catch (error) {
    console.error("Erreur sur la route GET /api/games :", error);
    res.status(500).json({ error: "Impossible de récupérer la liste des jeux" });
  }
});

// ==========================================
// 2. ROUTE EXISTANTE : DÉTAILS D'UN JEU
// ==========================================
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const RAWG_API_KEY = process.env.RAWG_API_KEY;

    if (!RAWG_API_KEY) {
      return res.status(500).json({ error: "Clé API RAWG manquante dans le fichier .env" });
    }

    // On récupère les détails d'un jeu précis via son ID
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
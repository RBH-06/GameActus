import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';
import authRoutes from './routes/authRoutes';
import newsRoutes from './routes/newsRoutes'; 
import pool from './config/db'; 
import { getGameReviews, addReview } from './controllers/reviewController'; 
import { authMiddleware } from './middlewares/authMiddleware'; 

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/news', newsRoutes); 

app.get('/', (req: Request, res: Response) => {
    res.json({ message: 'Bienvenue sur l\'API de mon projet Gaming ! 🎮' });
});

// =====================================================================
// ROUTE : Obtenir la liste des jeux (Catalogue + Recommandations)
// =====================================================================
app.get('/api/games', async (req: Request, res: Response): Promise<any> => {
    try {
        const RAWG_KEY = process.env.RAWG_API_KEY;
        if (!RAWG_KEY) return res.status(500).json({ error: "Clé RAWG manquante." });

        const requestedGenre = req.query.genre as string;

        // Dictionnaire de correspondance FR -> Slug RAWG
        const rawgGenreSlugs: { [key: string]: string } = {
          'Course': 'racing',
          'Action': 'action',
          'RPG': 'role-playing-games-rpg',
          'Aventure': 'adventure',
          'Tir': 'shooter',
          'Sport': 'sports',
          'Réflexion': 'puzzle',
          'Stratégie': 'strategy',
          'Combat': 'fighting'
        };

        const genreTranslations: { [key: string]: string } = {
          'Racing': 'Course', 'Action': 'Action', 'RPG': 'RPG',
          'Adventure': 'Aventure', 'Shooter': 'Tir', 'Sports': 'Sport',
          'Puzzle': 'Réflexion', 'Strategy': 'Stratégie', 'Fighting': 'Combat'
        };

        // URLs de base (Page 1 + Page 2)
        let urlPage1 = `https://api.rawg.io/api/games?key=${RAWG_KEY}&page_size=40&page=1`;
        let urlPage2 = `https://api.rawg.io/api/games?key=${RAWG_KEY}&page_size=40&page=2`;

        // Si l'utilisateur a sélectionné un genre spécifique
        if (requestedGenre && requestedGenre !== 'Tous' && rawgGenreSlugs[requestedGenre]) {
          const slug = rawgGenreSlugs[requestedGenre];
          urlPage1 += `&genres=${slug}`;
          urlPage2 += `&genres=${slug}`;
        }

        // On lance 2 appels en parallèle pour récupérer 80 jeux d'un coup !
        const [res1, res2] = await Promise.all([
          axios.get(urlPage1).catch(() => ({ data: { results: [] } })),
          axios.get(urlPage2).catch(() => ({ data: { results: [] } }))
        ]);

        const rawGames = [...(res1.data.results || []), ...(res2.data.results || [])];

        const formattedGames = rawGames.map((game: any) => {
          const rawGenre = game.genres && game.genres.length > 0 ? game.genres[0].name : 'Autre';
          const translatedGenre = genreTranslations[rawGenre] || rawGenre;

          return {
            id: game.id,
            title: game.name,
            genre: requestedGenre && requestedGenre !== 'Tous' ? requestedGenre : translatedGenre,
            image_url: game.background_image || 'https://via.placeholder.com/400x200?text=SANS+IMAGE',
            release_date: game.released // <-- Ajouté pour transmettre la date au frontend
          };
        });

        return res.json(formattedGames);

    } catch (error: any) {
        console.error("❌ Erreur RAWG liste jeux :", error.message);
        return res.status(500).json({ error: "Impossible de récupérer la liste des jeux." });
    }
});

// =====================================================================
// ROUTE DE RECHERCHE : Recherche de jeux sur RAWG
// =====================================================================
app.get('/api/games/search', async (req: Request, res: Response): Promise<any> => {
    try {
        const q = req.query.q; 
        const RAWG_KEY = process.env.RAWG_API_KEY;
        if (!RAWG_KEY) return res.status(500).json({ error: "Clé RAWG manquante." });
        if (!q) return res.json([]); 

        const url = `https://api.rawg.io/api/games?search=${q}&key=${RAWG_KEY}&language=fr`;
        const response = await axios.get(url);
        return res.json(response.data.results);
    } catch (error: any) {
        console.error("❌ Erreur lors de la recherche RAWG :", error.message);
        return res.status(500).json({ error: "Impossible d'effectuer la recherche." });
    }
});

// =====================================================================
// ROUTE : Obtenir les détails d'un jeu spécifique
// =====================================================================
app.get('/api/games/:id', async (req: Request, res: Response): Promise<any> => {
    try {
        const { id } = req.params; 
        const RAWG_KEY = process.env.RAWG_API_KEY;
        if (!RAWG_KEY) return res.status(500).json({ error: "Clé RAWG manquante." });

        const url = `https://api.rawg.io/api/games/${id}?key=${RAWG_KEY}`;
        const response = await axios.get(url);
        return res.json(response.data);
    } catch (error: any) {
        console.error(`❌ Erreur RAWG pour le jeu ${req.params.id} :`, error.message);
        return res.status(500).json({ error: "Impossible de récupérer les détails du jeu." });
    }
});

// =====================================================================
// ROUTE : Obtenir les vidéos (bandes-annonces) d'un jeu spécifique
// =====================================================================
app.get('/api/games/:id/movies', async (req: Request, res: Response): Promise<any> => {
    try {
        const { id } = req.params; 
        const RAWG_KEY = process.env.RAWG_API_KEY;
        if (!RAWG_KEY) return res.status(500).json({ error: "Clé RAWG manquante." });

        const url = `https://api.rawg.io/api/games/${id}/movies?key=${RAWG_KEY}`;
        const response = await axios.get(url);
        return res.json(response.data);
    } catch (error: any) {
        console.error(`❌ Erreur RAWG (Vidéos) pour le jeu ${req.params.id} :`, error.message);
        return res.status(500).json({ error: "Impossible de récupérer les vidéos du jeu." });
    }
});

// =====================================================================
// ASSIGNATION DES ROUTES VERS TON CONTROLLER PROPRE
// =====================================================================
app.get('/api/games/:gameId/reviews', getGameReviews); 
app.post('/api/games/reviews', authMiddleware, addReview); 

// =====================================================================
// LANCEMENT DU SERVEUR ET CONNEXION BDD
// =====================================================================
async function startServer() {
    try {
        await pool.query('SELECT 1');
        console.log('Connexion à la base de données MySQL réussie !');
        
        app.listen(PORT, () => {
            console.log(`Serveur démarré sur http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Impossible de se connecter à la base de données MySQL :');
        console.error(error);
        process.exit(1); 
    }
}

startServer();
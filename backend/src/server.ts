import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';
import authRoutes from './routes/authRoutes';
import newsRoutes from './routes/newsRoutes'; 
import pool from './config/db'; 

dotenv.config();

const app = express();
// 👻 Esquive du processus fantôme : on passe sur le port 5000
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/news', newsRoutes); 

app.get('/', (req: Request, res: Response) => {
    res.json({ message: 'Bienvenue sur l\'API de mon projet Gaming ! 🎮' });
});

// =====================================================================
// 🔥 NOUVELLE ROUTE : Obtenir la liste des jeux (tendances/à la une)
// =====================================================================
app.get('/api/games', async (req: Request, res: Response): Promise<any> => {
    try {
        const RAWG_KEY = process.env.RAWG_API_KEY;

        if (!RAWG_KEY) {
            return res.status(500).json({ error: "Clé RAWG manquante." });
        }

        // 1. Calculer la date d'aujourd'hui (ex: "2026-06-13")
        const today = new Date().toISOString().split('T')[0];
        
        // 2. Calculer la date dans un an
        const futureDate = new Date();
        futureDate.setFullYear(futureDate.getFullYear() + 1);
        const nextYear = futureDate.toISOString().split('T')[0];

        // 3. Demander les jeux à venir, triés par "hype" (ordering=-added)
        const url = `https://api.rawg.io/api/games?key=${RAWG_KEY}&dates=${today},${nextYear}&ordering=-added&page_size=10`;
        
        console.log(`📡 RAWG: Récupération des jeux attendus (du ${today} au ${nextYear})...`);
        const response = await axios.get(url);
        
        // On renvoie les résultats au frontend
        return res.json(response.data);

    } catch (error: any) {
        console.error("❌ Erreur RAWG liste jeux :", error.message);
        return res.status(500).json({ error: "Impossible de récupérer la liste des jeux." });
    }
});

// =====================================================================
// 🔍 ROUTE DE RECHERCHE : Recherche de jeux sur RAWG
// ⚠️ Elle DOIT être avant la route /:id !
// =====================================================================
app.get('/api/games/search', async (req: Request, res: Response): Promise<any> => {
    try {
        const q = req.query.q; // On récupère le texte tapé dans l'URL (?q=...)
        const RAWG_KEY = process.env.RAWG_API_KEY;

        if (!RAWG_KEY) {
            return res.status(500).json({ error: "Clé RAWG manquante." });
        }
        if (!q) {
            return res.json([]); // Si on cherche du vide, on renvoie un tableau vide
        }

        console.log(`📡 RAWG: Recherche en cours pour : "${q}"...`);
        const url = `https://api.rawg.io/api/games?search=${q}&key=${RAWG_KEY}&language=fr`;
        const response = await axios.get(url);
        
        // RAWG renvoie les infos dans un tableau "results"
        return res.json(response.data.results);

    } catch (error: any) {
        console.error("❌ Erreur lors de la recherche RAWG :", error.message);
        return res.status(500).json({ error: "Impossible d'effectuer la recherche." });
    }
});


app.get('/api/games/:id', async (req: Request, res: Response): Promise<any> => {
    try {
        const { id } = req.params; // On récupère l'ID dans l'URL
        const RAWG_KEY = process.env.RAWG_API_KEY;

        if (!RAWG_KEY) {
            return res.status(500).json({ error: "Clé RAWG manquante." });
        }

        // 🔗 URL pour les détails d'un jeu
        const url = `https://api.rawg.io/api/games/${id}?key=${RAWG_KEY}`;
        
        console.log(`📡 RAWG: Récupération des détails pour le jeu ID: ${id}...`);

        const response = await axios.get(url);
        
        // On renvoie les données du jeu
        return res.json(response.data);

    } catch (error: any) {
        console.error(`❌ Erreur RAWG pour le jeu ${req.params.id} :`, error.message);
        return res.status(500).json({ error: "Impossible de récupérer les détails du jeu." });
    }
});

// =====================================================================
// 🚀 LANCEMENT DU SERVEUR ET CONNEXION BDD
// =====================================================================
async function startServer() {
    try {
        // On tente une requête ultra simple pour vérifier la connexion
        await pool.query('SELECT 1');
        console.log('✅ Connexion à la base de données MySQL réussie !');
        
        // Si c'est bon, on lance le serveur Express
        app.listen(PORT, () => {
            console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('❌ Impossible de se connecter à la base de données MySQL :');
        console.error(error);
        process.exit(1); // On arrête le script car l'API ne peut pas fonctionner sans BDD
    }
}

startServer();
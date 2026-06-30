import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db';
import { v4 as uuidv4 } from 'uuid'; 

export const register = async (req: Request, res: Response) => {
    // 1. On récupère les infos envoyées par le frontend
    const { username, email, password } = req.body;

    try {
        // 2. On définit la complexité du hachage
        const saltRounds = 10;
        
        // 3. On hache le mot de passe !
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // On génère l'UUID unique pour ce nouvel utilisateur
        const userId = uuidv4();

        // On insère l'ID généré en plus des autres infos
        const query = 'INSERT INTO users (id, username, email, password_hash) VALUES (?, ?, ?, ?)';
        
        // On exécute la requête avec le userId en premier paramètre
        await pool.query(query, [userId, username, email, hashedPassword]);

        // 6. On fabrique le fameux bracelet VIP (JWT)
        const token = jwt.sign(
            { userId: userId }, 
            process.env.JWT_SECRET as string, // La clé secrète de ton fichier .env
            { expiresIn: '24h' } // Le token expire dans 24 heures
        );

        // 7. On renvoie le message de succès ET le token au frontend
        res.status(201).json({ 
            message: 'Utilisateur créé avec succès ! ',
            token: token 
        });

    } catch (error) {
        console.error('Erreur lors de la création du compte :', error);
        res.status(500).json({ error: 'Erreur lors de la création du compte' });
    }
};

export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    try {
        // 1. On cherche l'utilisateur dans la base de données via son email
        const query = 'SELECT * FROM users WHERE email = ?';
        const [rows]: any = await pool.query(query, [email]);
        const user = rows[0]; // On prend le premier résultat

        // 2. Si aucun utilisateur n'est trouvé, on bloque l'accès
        if (!user) {
            return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
        }

        // 3. On compare le mot de passe tapé (en clair) avec celui de la BDD (haché)
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);

        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
        }

        // 4. Les identifiants sont bons ! On fabrique le JWT
        const token = jwt.sign(
            { userId: user.id }, // L'ID ici est déjà l'UUID stocké en BDD
            process.env.JWT_SECRET as string, 
            { expiresIn: '24h' }
        );

        // 5. On envoie la confirmation et le token au frontend
        res.status(200).json({ 
            message: 'Connexion réussie !', 
            token: token 
        });

    } catch (error) {
        console.error('Erreur lors de la connexion :', error);
        res.status(500).json({ error: 'Erreur lors de la connexion' });
    }
};
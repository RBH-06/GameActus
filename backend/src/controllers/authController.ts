import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db';

export const register = async (req: Request, res: Response) => {
    // 1. On récupère les infos envoyées par le frontend
    const { username, email, password } = req.body;

    try {
        // 2. On définit la complexité du hachage
        const saltRounds = 10;
        
        // 3. On hache le mot de passe !
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // 4. On insère le mot de passe HACHÉ dans la base de données
        const query = 'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)';
        
        // On récupère le résultat de l'insertion pour avoir l'ID du nouvel utilisateur
        const [result]: any = await pool.query(query, [username, email, hashedPassword]);
        const newUserId = result.insertId; // C'est l'ID généré par MySQL (Auto Increment)

        // 5. On fabrique le fameux bracelet VIP (JWT)
        const token = jwt.sign(
            { userId: newUserId }, // On glisse l'ID de l'utilisateur dans le token
            process.env.JWT_SECRET as string, // La clé secrète de ton fichier .env
            { expiresIn: '24h' } // Le token expire dans 24 heures
        );

        // 6. On renvoie le message de succès ET le token au frontend
        res.status(201).json({ 
            message: 'Utilisateur créé avec succès ! 🎉',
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
        const isPasswordValid = await bcrypt.compare(password, user.password_hash); // ⚠️ Adapte 'password_hash' selon le nom de ta colonne

        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
        }

        // 4. Les identifiants sont bons ! On fabrique le JWT
        const token = jwt.sign(
            { userId: user.id }, 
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
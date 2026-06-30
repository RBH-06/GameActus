'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

// 1. On définit la forme d'un Utilisateur
export interface User {
  id: number;
  username: string; 
  email?: string;
}

// 2. On met à jour la forme de nos données pour inclure "user"
interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (token: string, userData: User) => void;
  logout: () => void;
}

// 3. On crée le contexte avec des valeurs par défaut
const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: null,
  login: () => {},
  logout: () => {},
});

// 4. On crée le composant "Fournisseur"
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  // Vérifier si l'utilisateur est déjà connecté au chargement de la page
 useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser && storedUser !== 'undefined') {
      try {
        setIsAuthenticated(true);
        setUser(JSON.parse(storedUser)); 
      } catch (error) {
        console.error("Erreur de lecture de l'utilisateur dans le localStorage :", error);
        // Si les données sont corrompues, on nettoie pour éviter de bloquer l'app
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setUser(null);
      }
    } else {
      // Nettoyage au cas où "undefined" traîne
      if (storedUser === 'undefined') localStorage.removeItem('user');
    }
  }, []);

  // Fonction pour se connecter
  const login = (token: string, userData: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData)); // On sauvegarde le joueur !
    setIsAuthenticated(true);
    setUser(userData);
  };

  // Fonction pour se déconnecter
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// 5. Un petit Hook personnalisé
export const useAuth = () => useContext(AuthContext);
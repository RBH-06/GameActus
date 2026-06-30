import type { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import { ThemeContextProvider } from '@/theme/ThemeContextProvider'; 
import { AuthProvider } from '@/components/AuthContext';
export const metadata: Metadata = {
  title: 'GameActus',
  description: 'Le comparateur et actualité gaming',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>
        <ThemeContextProvider>
          {/*On ajoute le AuthProvider ici */}
          <AuthProvider>
            <Navbar />
            {children}
          </AuthProvider>
        </ThemeContextProvider>
      </body>
    </html>
  );
}
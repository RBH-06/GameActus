import type { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import { ThemeContextProvider } from '@/theme/ThemeContextProvider'; 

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
          <Navbar />
          {children}
        </ThemeContextProvider>
      </body>
    </html>
  );
}
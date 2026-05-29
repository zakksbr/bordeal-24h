import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
// On importe la Navbar ici !
import Navbar from "./our-components/Navbar/Navbar";
import { ClerkProvider } from "@clerk/nextjs";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bordeal - Petites Annonces", // Petit bonus : on met le vrai nom de votre site
  description: "La meilleure plateforme de petites annonces",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr" // Pensez à changer la langue en "fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <ClerkProvider>
        <body className="min-h-full flex flex-col bg-gray-50">
          {/* La Navbar sera visible partout */}
          <Navbar />

          {/* 'children' représente le contenu spécifique de chaque page (Accueil, Profil, etc.) */}
          <div className="flex-grow">{children}</div>
        </body>
      </ClerkProvider>
    </html>
  );
}

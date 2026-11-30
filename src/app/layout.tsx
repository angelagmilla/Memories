import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Memories · Diario de Viajes y Álbum Scrapbook",
  description:
    "Aplicación de diario y álbum de recuerdos con estética scrapbook vintage y cronología por día, diseñada para móvil, tablet y web.",
  icons: {
    icon: "/images/memories-logo.png",
    apple: "/images/memories-logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F3EADC",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    // suppressHydrationWarning en html/body evita falsos avisos por atributos inyectados por extensiones del navegador
    <html lang="es" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

import Menu from "./components/Menu";
import { AuthProvider } from "./components/AuthProvider";

export const metadata: Metadata = {
  title: "Adopt Me Trocas",
  description: "Anúncios e trocas de pets do Adopt Me! (Roblox)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        {/* o AuthProvider guarda quem está logado; o Menu aparece em todas as páginas */}
        <AuthProvider>
          <Menu />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}

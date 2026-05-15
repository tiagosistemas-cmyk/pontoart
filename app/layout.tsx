import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ponto Art – Gestão de Pedidos",
  description: "Sistema de controle de pedidos e clientes – Cavalcante Serralheria",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}

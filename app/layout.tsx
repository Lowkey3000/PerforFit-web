import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "PerforFit AI — Entrena con IA Local",
  description: "Planes de entrenamiento adaptativos con Llama 3.1 corriendo en tu propia máquina. Sin cloud, sin límites.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#090909]">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
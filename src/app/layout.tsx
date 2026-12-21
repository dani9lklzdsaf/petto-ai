import type { Metadata, Viewport } from "next";
import "./globals.css";
import ConditionalShell from "@/components/layout/ConditionalShell";
import SessionProvider from "@/components/providers/SessionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

export const metadata: Metadata = {
  title: {
    default: "Petto — Saúde Inteligente para Animais",
    template: "%s | Petto",
  },
  description:
    "Uma plataforma completa de saúde digital para o seu pet. Acompanhe registros médicos, analise sintomas com IA, conecte-se a organizações de bem-estar animal e encontre pets disponíveis para adoção.",
  keywords: ["saúde animal", "bem-estar animal", "veterinário", "cuidados com pets", "adoção"],
  authors: [{ name: "Petto" }],
  openGraph: {
    title: "Petto — Saúde Inteligente para Animais",
    description: "Porque eles não conseguem te dizer o que está errado.",
    type: "website",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Petto — Saúde Inteligente para Animais",
    description: "Porque eles não conseguem te dizer o que está errado.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0D9488",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Barlow:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
        {/* Prevent flash-of-wrong-theme */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('petto-theme');if(t==='dark'){document.documentElement.classList.add('dark')}}catch(e){}})()`,
          }}
        />
      </head>
      <body className="antialiased">
        <ThemeProvider>
          <SessionProvider>
            <ConditionalShell>{children}</ConditionalShell>
          </SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

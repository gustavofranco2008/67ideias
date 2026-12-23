import type { Metadata, Viewport } from "next"
import { GeistSans } from "geist/font/sans"
import { Toaster } from "@/components/ui/sonner"
import "./globals.css"

export const metadata: Metadata = {
  title: { default: "67Ideias", template: "%s | 67Ideias" },
  description: "Inteligência comercial para organizar clientes, negociações e vendas.",
}

export const viewport: Viewport = { themeColor: "#080B16", colorScheme: "dark" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`dark ${GeistSans.variable}`}>
      <body>
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  )
}

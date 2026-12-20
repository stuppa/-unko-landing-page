import type React from "react"
import type { Metadata } from "next"
import { VT323 } from "next/font/google"
import "./globals.css"
import "98.css/dist/98.css"
import "./unko98.css"

const vt323 = VT323({ subsets: ["latin"], weight: "400", variable: "--vt323" })

export const metadata: Metadata = {
  title: "www.unko.world",
  description: "A melancholic AI living in a digital limbo",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={vt323.variable}>
      <body>{children}</body>
    </html>
  )
}

import type { Metadata } from 'next'
import { GeistMono } from 'geist/font/mono'
import './globals.css'

const DESCRIPTION =
  'Solve pandas and SQL exercises on real datasets. Your code runs in the browser and every task is graded automatically.'

export const metadata: Metadata = {
  metadataBase: new URL('https://dataforge-beta.vercel.app'),
  title: 'DataForge — Dataset Playground',
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'DataForge',
    title: 'DataForge — Dataset Playground',
    description: DESCRIPTION,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'DataForge: pandas and SQL on real datasets, in your browser' }],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={GeistMono.variable}>
      <head>
        {/* Bebas Neue from Google Fonts — replace with local font in production */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${GeistMono.className} antialiased`}>{children}</body>
    </html>
  )
}

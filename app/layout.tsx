import "./globals.css"
import type { Metadata } from "next"
import { Geist, IBM_Plex_Mono, Inter_Tight, Playfair_Display } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import HeaderWrapper from "./components/HeaderWrapper"
import { AudioProvider } from "./context/AudioContext"
import BackgroundWrapper from "./components/BackgroundWrapper"
import { LoadingProvider } from "./context/LoadingContext"
import LoadingManager from "@/components/LoadingManager"
import { HeaderVisibilityProvider } from "./context/HeaderVisibilityContext"
import { ViewTransitions } from "next-view-transitions"
import RouteClassManager from "./components/RouteClassManager"
import CardRevealController from "./components/CardRevealController"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" })
const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
})
const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
  display: "swap",
})
const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
})

const logoIconPath = "/site-logo.png?v=9"
const appleTouchIconPath = "/apple-touch-icon.png?v=9"

export const metadata: Metadata = {
  title: "creeper & co",
  description:
    "A culture-tech creative company turning quiet ambition into visible brand impact.",
  manifest: "/manifest.webmanifest?v=9",
  icons: {
    icon: [
      { url: "/site-logo.png?v=9", type: "image/png" },
      { url: "/icon-192.png?v=9", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png?v=9", sizes: "512x512", type: "image/png" },
    ],
    shortcut: logoIconPath,
    apple: [
      { url: appleTouchIconPath, sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "creeper & co",
    statusBarStyle: "black-translucent",
  },
  generator: 'v0.dev'
}

function RootLayoutContent({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransitions>
    <LoadingProvider>
      <RouteClassManager />
      <LoadingManager />
      <CardRevealController />
      <AudioProvider>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <HeaderVisibilityProvider>
            <HeaderWrapper />
            <BackgroundWrapper>
              <main className="overflow-x-hidden w-full max-w-full">{children}</main>
            </BackgroundWrapper>
          </HeaderVisibilityProvider>
        </ThemeProvider>
      </AudioProvider>
    </LoadingProvider>
    </ViewTransitions>
  )
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body
        className={`${geist.className} ${geist.variable} ${interTight.variable} ${playfairDisplay.variable} ${ibmPlexMono.variable} min-h-screen`}
        suppressHydrationWarning
      >
        <RootLayoutContent>{children}</RootLayoutContent>
      </body>
    </html>
  )
}

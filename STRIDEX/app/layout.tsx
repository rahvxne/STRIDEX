import "./globals.css";

export const metadata = {
  title: "STRIDEX — Do More.",
  description: "Explore the world on foot. Plan your training, log your runs and track your progress with STRIDEX.",
  icons: {icon: "/favicon.svg", apple: [{url: "/icon-180.png", sizes: "180x180", type: "image/png"}]},
  appleWebApp: {capable: true, title: "STRIDEX", statusBarStyle: "black"}
};
export const viewport = {width:"device-width",initialScale:1,themeColor:"#040404"};

export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en">
    <head>
      <link rel="manifest" href="/manifest.webmanifest" crossOrigin="use-credentials"/>
      <meta name="mobile-web-app-capable" content="yes"/>
    </head>
    <body>{children}</body>
  </html>
}

import localFont from 'next/font/local';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthPromptProvider } from '@/features/auth/context/AuthPromptContext';
import { PushNotificationBridge } from '@/features/notifications/components/PushNotificationBridge';
import { Toaster } from 'sonner';

const dmSans = localFont({
  src: '../fonts/dm-sans-latin.woff2',
  weight: '100 1000',
  style: 'normal',
  variable: '--font-inter',
  display: 'swap',
});

const playfairDisplay = localFont({
  src: [
    {
      path: '../fonts/playfair-display-latin.woff2',
      weight: '400 900',
      style: 'normal',
    },
    {
      path: '../fonts/playfair-display-italic-latin.woff2',
      weight: '400 900',
      style: 'italic',
    },
  ],
  variable: '--font-playfair',
  display: 'swap',
});

const ibmPlexMono = localFont({
  src: [
    {
      path: '../fonts/ibm-plex-mono-400-latin.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../fonts/ibm-plex-mono-500-latin.woff2',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../fonts/ibm-plex-mono-600-latin.woff2',
      weight: '600',
      style: 'normal',
    },
  ],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const siteUrl = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || undefined;

export const metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: {
    default: 'ShareAPlate — Share Food. Spread Hope. Build Community.',
    template: '%s | ShareAPlate',
  },
  description:
    'ShareAPlate connects surplus food with people who need it—bringing together donors, volunteers, NGOs, and local communities to reduce food waste and fight hunger.',
  icons: {
    icon: '/icons/plate-mark.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'ShareAPlate',
    title: 'ShareAPlate — Share Food. Spread Hope. Build Community.',
    description:
      'Connect surplus food with nearby households, reduce food waste, and strengthen local communities through safe, dignity-first sharing.',
    images: [
      {
        url: '/images/hero-serving-community.jpg',
        width: 1200,
        height: 630,
        alt: 'ShareAPlate community volunteers serving warm meals to neighbors',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ShareAPlate — Share Food. Spread Hope. Build Community.',
    description:
      'Connect surplus food with nearby households, reduce food waste, and build stronger communities.',
    images: ['/images/hero-serving-community.jpg'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'ShareAPlate',
      description:
        'A community-driven food-sharing platform connecting surplus food donors with people who need it.',
      email: 'hello@shareaplate.org',
      ...(siteUrl ? { url: siteUrl } : {}),
    },
    {
      '@type': 'WebApplication',
      name: 'ShareAPlate',
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Web',
      description:
        'Discover nearby surplus food, share extra meals responsibly, coordinate safe pickups, and track community waste-reduction impact.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSans.variable} ${playfairDisplay.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-background text-foreground font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider>
          <AuthProvider>
            <AuthPromptProvider>
              <PushNotificationBridge />
              {children}
              <Toaster position="bottom-right" richColors />
            </AuthPromptProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

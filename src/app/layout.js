import { Inter, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthPromptProvider } from '@/features/auth/context/AuthPromptContext';
import { PushNotificationBridge } from '@/features/notifications/components/PushNotificationBridge';
import { Toaster } from 'sonner';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata = {
  title: 'ShareAPlate — Good food deserves another chance',
  description:
    'Share surplus food, reduce food waste, and help people in your community.',
  icons: {
    icon: '/icons/plate-mark.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-background text-foreground font-sans antialiased">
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

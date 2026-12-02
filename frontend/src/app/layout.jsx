import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SupportChatbot } from '@/components/chat/SupportChatbot';
import { Toaster } from 'sonner';

export const metadata = {
  title: 'LandMarkPK | Pakistan’s Premier Real Estate Marketplace',
  description:
    'Search verified houses, plots, flats, and commercial properties for sale and rent across Islamabad, Lahore, Karachi, Rawalpindi, and all major cities in Pakistan.',
  keywords: [
    'real estate pakistan',
    'zameen',
    'houses for sale in islamabad',
    'dha lahore plots',
    'flats in clifton karachi',
    'property in bahria town',
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <SupportChatbot />
          <Toaster position="top-right" richColors />
        </AuthProvider>
      </body>
    </html>
  );
}

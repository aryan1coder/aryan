import type { Metadata, Viewport } from 'next';
import { Anton, Cinzel, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import { CONTACT_INFO, PROFILE } from '@/data/portfolio';
import './globals.css';

const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-anton',
  display: 'swap',
});

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-cinzel',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#040814',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(PROFILE.seo.siteUrl),
  title: PROFILE.seo.title,
  description: PROFILE.seo.description,
  keywords: [
    'Aryan Saxena',
    'Full-Stack Web Developer',
    'AI Builder',
    'Bhopal Developer',
    'MP Web Studios',
    'Next.js Portfolio',
    'Three.js 3D Portfolio',
    'React Three Fiber',
  ],
  authors: [{ name: PROFILE.brandName, url: CONTACT_INFO.githubUrl }],
  creator: PROFILE.brandName,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: `${PROFILE.brandName} — The Creative Universe`,
    title: PROFILE.seo.title,
    description: PROFILE.seo.description,
    images: [
      {
        url: '/me/aryan-cutout.png',
        width: 1024,
        height: 1371,
        alt: 'Aryan Saxena — Full-Stack Developer & AI Builder',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: PROFILE.seo.title,
    description: PROFILE.seo.description,
    images: ['/me/aryan-cutout.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: PROFILE.brandName,
    jobTitle: 'Full-Stack Web Developer & AI Builder',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bhopal',
      addressRegion: 'Madhya Pradesh',
      addressCountry: 'IN',
    },
    email: `mailto:${CONTACT_INFO.email}`,
    telephone: CONTACT_INFO.phoneRaw,
    sameAs: [CONTACT_INFO.githubUrl, CONTACT_INFO.linkedinUrl],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${anton.variable} ${cinzel.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body suppressHydrationWarning className="min-h-screen bg-[#040814] font-sans text-[#F8FAFC] antialiased selection:bg-[#38BDF8] selection:text-[#040814]">
        <a
          href="#hero"
          suppressHydrationWarning
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-[#38BDF8] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-[#040814]"
        >
          Skip to content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}

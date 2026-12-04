import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';
import { CONTACT_INFO, PROFILE, profile } from '@/data/portfolio';
import './globals.css';

const geistSans = Geist({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-geist-sans',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-geist-mono',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

export const viewport: Viewport = {
  themeColor: '#080808',
  colorScheme: 'dark light',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(PROFILE.seo.siteUrl),
  title: PROFILE.seo.title,
  description: PROFILE.seo.description,
  keywords: [
    'Aryan Saxena',
    'aryan1coder',
    'Full-Stack Web Developer',
    'AI & GenAI Builder',
    'Hackathon Finalist',
    'Bhopal Developer',
    'Next.js Portfolio',
    'Three.js Developer',
  ],
  authors: [{ name: profile.name, url: CONTACT_INFO.githubUrl }],
  creator: profile.name,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: `${profile.name} (${profile.handle})`,
    title: PROFILE.seo.title,
    description: PROFILE.seo.description,
    images: [
      {
        url: '/me/aryan-cutout.png',
        width: 1024,
        height: 1371,
        alt: `${profile.name} — ${profile.tagline}`,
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
    name: profile.name,
    alternateName: profile.handle,
    jobTitle: profile.tagline,
    url: profile.links.domain,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bhopal',
      addressRegion: 'Madhya Pradesh',
      addressCountry: 'IN',
    },
    email: `mailto:${CONTACT_INFO.email}`,
    sameAs: [
      CONTACT_INFO.githubUrl,
      CONTACT_INFO.githubSecondaryUrl,
      CONTACT_INFO.linkedinUrl,
    ],
  };

  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;}}catch(e){}",
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <a href="#main" className="skip-link" suppressHydrationWarning>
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

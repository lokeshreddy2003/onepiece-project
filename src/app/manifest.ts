import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Project One | Life RPG',
    short_name: 'ProjectOne',
    description: 'A premium personal Life RPG inspired by One Piece. Track your journey, complete missions, and grow Haki.',
    start_url: '/',
    display: 'standalone',
    background_color: '#03060c',
    theme_color: '#c9a84c',
    orientation: 'any',
    scope: '/',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any'
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any'
      },
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable'
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable'
      }
    ]
  };
}

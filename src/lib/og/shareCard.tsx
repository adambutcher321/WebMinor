import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/* The share card for pages that have their own title: blog posts, town pages,
   trade pages and the case study. Ground, ink and one accent, in Space
   Grotesk, the same as the site. The fonts are the ones the health-report PDF
   already ships, read from the project root at build time. */

export const shareSize = { width: 1200, height: 630 };
export const shareContentType = 'image/png';

const fontDir = join(process.cwd(), 'src/lib/pdf/fonts');

export async function shareCard({ label, title, footer }: { label: string; title: string; footer?: string }) {
  const [bold, regular, mark] = await Promise.all([
    readFile(join(fontDir, 'SpaceGrotesk-700.ttf')),
    readFile(join(fontDir, 'SpaceGrotesk-400.ttf')),
    readFile(join(process.cwd(), 'public/images/w-mark.png'), 'base64'),
  ]);

  // Long post titles step down a size rather than run to five lines.
  const titleSize = title.length > 60 ? 64 : title.length > 36 ? 76 : 92;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#0B0D10',
          color: '#F5F7FA',
          padding: '72px 80px',
          fontFamily: 'Space Grotesk',
          borderTop: '8px solid #40E0FF',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/png;base64,${mark}`} width={96} height={64} alt="" />
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 700, letterSpacing: '-0.02em' }}>
            Web<span style={{ color: '#40E0FF' }}>Minor</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: 24, fontWeight: 400, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#40E0FF' }}>
            {label}
          </div>
          <div style={{ fontSize: titleSize, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.02em', maxWidth: 1040 }}>
            {title}
          </div>
        </div>
        <div style={{ display: 'flex', fontSize: 26, fontWeight: 400, color: '#9AA3AF' }}>
          {footer ?? 'webminor.co.uk · Saltash, Cornwall · 01752 845258'}
        </div>
      </div>
    ),
    {
      ...shareSize,
      fonts: [
        { name: 'Space Grotesk', data: bold, weight: 700, style: 'normal' },
        { name: 'Space Grotesk', data: regular, weight: 400, style: 'normal' },
      ],
    },
  );
}

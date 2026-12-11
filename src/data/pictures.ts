// The pictures, prepared at build time with astro:assets (sharp): AVIF and WebP at fixed widths.
import { getImage } from 'astro:assets';
import heroDeskDusk from '../assets/pictures/k01-a-clear-take12.png';
import heroDeskLit from '../assets/pictures/k01-b-sunlit-take12.png';
import heroPhoneDusk from '../assets/pictures/k02-a-clear-take11.png';
import heroPhoneLit from '../assets/pictures/k02-b-sunlit-take11.png';
import doorDusk from '../assets/pictures/k03-clear-take4.png';
import quayDeskDusk from '../assets/pictures/k04-a-clear-take10.png';
import quayDeskLit from '../assets/pictures/k04-b-sunlit-take10.png';
import quayPhoneDusk from '../assets/pictures/k04-m-a-clear-take9.png';
import quayPhoneLit from '../assets/pictures/k04-m-b-sunlit-take9.png';
import officeDusk from '../assets/pictures/k08-office-take5.png';
import harbourDesktop from '../assets/pictures/k11-harbour-take9.png';
import harbourPhone from '../assets/pictures/k11-m-harbour-take8.png';
import foundingLetter from '../assets/pictures/n2-letter-take5.png';
import foundingLetterPhone from '../assets/pictures/n2-m-letter-take2.png';
import emptyBerth from '../assets/pictures/k12-empty-berth-take7.png';
import emptyBerthPhone from '../assets/pictures/k12-m-empty-berth-take2.png';
import brandConference from '../assets/brand/annual-conference-take11.png';

// Browser encodes of the registered Clear Horizon golden-sunbreak film (BT.709 primaries, sRGB transfer).
import filmDesktopWebm from '../assets/pictures/m0-v11-desktop-web.webm?url';
import filmDesktopMp4 from '../assets/pictures/m0-v11-desktop-web.mp4?url';
import filmPhoneWebm from '../assets/pictures/m0-v11-phone-web.webm?url';
import filmPhoneMp4 from '../assets/pictures/m0-v11-phone-web.mp4?url';

export interface Take {
  dusk: ImageMetadata;
  lit: ImageMetadata;
}

export interface FilmSources {
  webm: string;
  mp4: string;
}

export const pictures = {
  /** K01 keeps the approved composition. Both stills and the film share one registration. */
  heroDesktop: { dusk: heroDeskDusk, lit: heroDeskLit } satisfies Take,
  /** K02, native 9:16 phone hero. */
  heroPhone: { dusk: heroPhoneDusk, lit: heroPhoneLit } satisfies Take,
  /** K03, the container door at dusk. */
  door: doorDusk,
  /** K04, 5:2 desktop and 4:3 phone. */
  quayDesktop: { dusk: quayDeskDusk, lit: quayDeskLit } satisfies Take,
  quayPhone: { dusk: quayPhoneDusk, lit: quayPhoneLit } satisfies Take,
  /** K08, K11 and K12. */
  office: officeDusk,
  harbourDesktop,
  harbourPhone,
  letter: foundingLetter,
  letterPhone: foundingLetterPhone,
  berth: emptyBerth,
  berthPhone: emptyBerthPhone,
  brandConference,
};

/** The stern's position in K01 Take 9 (7680 x 3414 8K 24,000-TEU ULCV), as a share of the frame width. */
export const HERO_STERN = 0.7247;

/** DESIGN.md (Pictures): the delivery widths. A file is never scaled up past its own width. */
export const WIDTHS = [640, 960, 1280, 1920, 2560, 3840];
export const QUALITY = { avif: 58, webp: 76 } as const;
const highQualitySources = new Set([
  heroDeskDusk, heroDeskLit, heroPhoneDusk, heroPhoneLit,
  harbourDesktop, harbourPhone,
].map(image => image.src));
const detailedSources = new Set([
  doorDusk, quayDeskDusk, quayDeskLit, quayPhoneDusk, quayPhoneLit,
  officeDusk,
  foundingLetter, foundingLetterPhone, emptyBerth, emptyBerthPhone,
  brandConference,
].map(image => image.src));

export interface Sources {
  avif: string; // srcset
  webp: string; // srcset
  src: string; // the WebP at the middle width, for browsers that read only src
  width: number;
  height: number;
}

const cache = new Map<string, Promise<Sources>>();

/** AVIF and WebP srcsets for one file. The same arguments always give the same URLs, so a preload
 *  built from this matches the picture exactly. */
export function sources(img: ImageMetadata, widths: number[] = WIDTHS): Promise<Sources> {
  const key = `${img.src}|${widths.join(',')}`;
  let hit = cache.get(key);
  if (!hit) {
    hit = (async () => {
      const ws = [...new Set(widths.filter((w) => w < img.width))].sort((a, b) => a - b);
      if (!ws.length || widths.some((w) => w >= img.width)) ws.push(img.width);
      const set = async (format: 'avif' | 'webp') => {
        const out = await Promise.all(ws.map((width) => {
          // Keep the full-height container-door plate within 120 KB at its native resolution.
          const quality = format === 'avif' && img.src === pictures.door.src && width === img.width ? 48 : qualities[format];
          return getImage({ src: img, width, format, quality });
        }));
        return out.map((o, i) => `${o.src} ${ws[i]}w`).join(', ');
      };
      const qualities = highQualitySources.has(img.src)
        ? { avif: 72, webp: 88 }
        : detailedSources.has(img.src)
          ? { avif: 64, webp: 82 }
          : QUALITY;
      const [avif, webp] = await Promise.all([set('avif'), set('webp')]);
      const mid = ws[Math.floor((ws.length - 1) / 2)];
      const src = (await getImage({ src: img, width: mid, format: 'webp', quality: qualities.webp })).src;
      return { avif, webp, src, width: img.width, height: img.height };
    })();
    cache.set(key, hit);
  }
  return hit;
}

// The breakpoints and source sizes are shared by the pictures and the hero's preloads.
// On an unusually wide desktop, account for the width needed on either side of the stern.
const heroMeasure = 'min(1184px, 100vw - 2 * clamp(24px, 13.6vw - 67px, 128px))';
export const HERO = {
  deskWidths: [1600, 2240, 2720, 3520, 4096, 4608, 5376, 6144, 7168, 7680],
  phoneWidths: [480, 640, 960, 1120, 1280, 1440, 1600, 1800],
  deskSizes: `max(1575px, 243vh, (100vw + ${heroMeasure}) / ${2 * HERO_STERN}, (100vw - ${heroMeasure}) / ${2 * (1 - HERO_STERN)})`,
  // vh, not svh: Chromium's preload scanner reads svh before the viewport meta applies and fetches
  // a second, wider file on phones (measured: 1440 w and 640 w at 1x). vh gives one fetch.
  phoneSizes: 'max(100vw, 302px, 48.4vh)',
  phoneMedia: '(max-width: 760px)',
  deskMedia: '(min-width: 761px)',
  film: {
    desktop: { webm: filmDesktopWebm, mp4: filmDesktopMp4 },
    phone: { webm: filmPhoneWebm, mp4: filmPhoneMp4 },
  } satisfies { desktop: FilmSources; phone: FilmSources },
};

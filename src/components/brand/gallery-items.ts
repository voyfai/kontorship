// The photographs on the Brand cover strip and in its gallery sheet. Only photographs: the member
// letter and the printed matter are live documents drawn over plain grounds (N2, the mountboard),
// so they stay in their chapters. Alt texts are the ones the site already uses for each picture.
import { pictures } from '../../data/pictures';
import { site } from '../../data/site';

const BIG = [960, 1440, 1920, 2560, 3200, 3840];
const PORTRAIT = [480, 640, 960, 1280, 1600];

export interface GalleryPhoto {
  key: string;
  /** Position in the gallery sheet, from 1. */
  item: number;
  src: ImageMetadata;
  phone?: ImageMetadata;
  alt: string;
  ratio: number;
  widths: number[];
  /** Width on the strip, whose items are at most 547 px tall. */
  sizes: string;
}

const ratio = (img: ImageMetadata) => +(img.width / img.height).toFixed(4);

export const galleryPhotos: GalleryPhoto[] = [
  { key: 'quay-dusk', item: 1, src: pictures.quayDesktop.dusk, phone: pictures.quayPhone.dusk, alt: site.ours.alt.quay,
    ratio: ratio(pictures.quayDesktop.dusk), widths: BIG, sizes: '1367px' },
  { key: 'quay', item: 2, src: pictures.quayDesktop.lit, phone: pictures.quayPhone.lit, alt: site.brand.hero.quayAlt,
    ratio: ratio(pictures.quayDesktop.lit), widths: BIG, sizes: '1367px' },
  { key: 'harbour', item: 3, src: pictures.harbourDesktop, phone: pictures.harbourPhone, alt: site.brand.paletteStory.harbourAlt,
    ratio: ratio(pictures.harbourDesktop), widths: BIG, sizes: '1276px' },
  { key: 'office', item: 4, src: pictures.office, alt: site.ours.alt.office,
    ratio: ratio(pictures.office), widths: PORTRAIT, sizes: '438px' },
];

/** The strip shows the lit quay, the harbour and the office after the two copies of the booking. */
export const stripPhotos = galleryPhotos.filter((photo) => photo.key !== 'quay-dusk');

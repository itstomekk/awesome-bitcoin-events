// A small (480x252) picture of each event for the fold-out cards on event pages: the same image the
// event page shows (organizer image or screenshot, else our share card), so related events do not
// pull 100 KB to 1 MB originals. thumb/events/<slug>.jpg
import sharp from 'sharp';
import { getModel } from '../../lib/site-model.js';
import { renderEventCard, hasEventCard } from '../../lib/event-card.js';
import { heroImage } from '../../lib/event-image.js';

export function getStaticPaths() {
  return getModel().pages
    .filter((p) => p.kind === 'event' && thumbSource(p.event))
    .map((page) => ({ params: { slug: page.path }, props: { event: page.event } }));
}

// A remote-only organizer image is not fetched at build time: use the share card when there is one.
function thumbSource(e) {
  const hero = heroImage(e);
  if (hero?.file) return { file: hero.file };
  return hasEventCard(e.slug) ? { card: true } : null;
}

export async function GET({ props }) {
  const src = thumbSource(props.event);
  const input = src.file ? src.file : await renderEventCard(props.event);
  const jpg = await sharp(input)
    .resize(480, 252, { fit: 'cover', position: src.file ? 'attention' : 'right' })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality: 76, mozjpeg: true })
    .toBuffer();
  return new Response(jpg, { headers: { 'Content-Type': 'image/jpeg' } });
}

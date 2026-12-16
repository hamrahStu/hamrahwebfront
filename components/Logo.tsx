import Image from 'next/image';
import { SITE } from '@/lib/site';

/** The logo picture (transparent PNG). The navy part needs a light background: use `tile` on dark ones. */
export function LogoMark({ height = 40, tile = false, priority = false }: { height?: number; tile?: boolean; priority?: boolean }) {
  const width = Math.round(height * (1167 / 771));
  const img = <Image src="/logo.png" alt={SITE.name} width={width} height={height} priority={priority} style={{ height, width: 'auto' }} />;
  return tile ? <span className="inline-flex items-center rounded-2xl bg-white p-1.5 shadow-sm">{img}</span> : img;
}

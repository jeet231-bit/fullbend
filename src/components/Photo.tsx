interface Props { name: string; width: number; height: number; alt: string; sizes: string; className?: string; eager?: boolean }

/** A stock photo from public/photos, with a 750 px version for phones. Credits are in the README. */
export function Photo({ name, width, height, alt, sizes, className, eager }: Props) {
  return (
    <img src={`/photos/${name}.webp`} srcSet={`/photos/${name}-small.webp 750w, /photos/${name}.webp ${width}w`} sizes={sizes}
      width={width} height={height} alt={alt} loading={eager ? undefined : 'lazy'} decoding="async" className={className} />
  );
}

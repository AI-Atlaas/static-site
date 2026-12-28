import { Icon, PixelCard } from '@ai-atlaas/pixel-foundry';
import { Footer, Header } from './Page';

const brandBook = 'https://www.figma.com/design/UyqEmEsTv91E3zxWOO6gLR/Brand-Book?node-id=0-1';

type Asset = { title: string; use: string; on: ('light' | 'dark')[]; file: string; width: number; height: number };

// Files are in public/brand/, each as .svg and .png.
const logos: Asset[] = [
  { title: 'For light backgrounds', use: 'Dark lettering. Use it on white and pale colors.', on: ['light'], file: 'ai-atlaas-logo-on-light', width: 1818, height: 512 },
  { title: 'For dark backgrounds', use: 'White lettering. Use it on black and deep colors.', on: ['dark'], file: 'ai-atlaas-logo-on-dark', width: 1818, height: 512 },
];
const symbols: Asset[] = [
  { title: 'For any background', use: 'The same file works on light and dark. Use it where the full logo is too small to read, such as an app icon or profile picture.', on: ['light', 'dark'], file: 'ai-atlaas-symbol', width: 512, height: 512 },
];

export function BrandPage() {
  return (
    <>
      <Header home="../" skip="Skip to the logos" />
      <main id="main" className="container brand" tabIndex={-1}>
        <div className="brand-intro">
          <h1>Brand</h1>
          <p className="lede">Logos for articles, talks, videos and anything else that mentions AI Atlaas. They all have transparent backgrounds.</p>
          <div className="brand-actions">
            <a className="px-button" href="ai-atlaas-brand.zip" download><Icon name="download" size={12} /> Download all</a>
            <a className="px-button outline" href={brandBook}>Open the brand book <Icon name="external" size={12} /></a>
          </div>
          <p className="brand-note">The brand book is a Figma file with more versions, including single-color logos.</p>
        </div>
        <Assets id="logo" title="Full logo" assets={logos} />
        <Assets id="symbol" title="Symbol" assets={symbols} />
      </main>
      <Footer home="../" />
    </>
  );
}

function Assets({ id, title, assets }: { id: string; title: string; assets: Asset[] }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul className="assets">
        {assets.map((asset) => (
          <li key={asset.file}>
            <PixelCard className="asset">
              <div className="asset-previews">
                {asset.on.map((background) => (
                  <div key={background} className="asset-preview" data-background={background}>
                    <img src={`/brand/${asset.file}.svg`} width={asset.width / 8} height={asset.height / 8} alt={`AI Atlaas ${title.toLowerCase()} on a ${background} background`} />
                  </div>
                ))}
              </div>
              <h3>{asset.title}</h3>
              <p>{asset.use}</p>
              <div className="asset-files">
                <a className="px-button outline sm" href={`${asset.file}.svg`} download aria-label={`SVG: ${title}, ${asset.title.toLowerCase()}`}><Icon name="download" size={12} /> SVG</a>
                <a className="px-button outline sm" href={`${asset.file}.png`} download aria-label={`PNG: ${title}, ${asset.title.toLowerCase()}`}><Icon name="download" size={12} /> PNG</a>
                <span>PNG is {asset.width} × {asset.height}</span>
              </div>
            </PixelCard>
          </li>
        ))}
      </ul>
    </section>
  );
}

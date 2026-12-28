import type { ReactNode } from 'react';
import { Icon, PixelButton, PixelCard } from '@ai-atlaas/pixel-foundry';
import { Footer, Header } from './Page';

const brandBook = 'https://www.figma.com/design/UyqEmEsTv91E3zxWOO6gLR/Brand-Book?node-id=0-1';

type Background = 'light' | 'dark' | 'none';
type Asset = {
  title: string;
  use: string;
  /** The files in public/brand/, by the text of their link. The first one is the preview. */
  files: Record<string, string>;
  on: Background[];
  width: number;
  height: number;
};

const wide = { width: 1818, height: 512 };
const framed = { width: 1515, height: 512 };
const square = { width: 512, height: 512 };
const vector = (file: string) => ({ SVG: `${file}.svg`, PNG: `${file}.png` });
const corners = (file: string) => ({ 'PNG, rounded': `${file}-rounded.png`, 'PNG, square': `${file}.png` });

const color: Asset[] = [
  { title: 'Logo for light backgrounds', use: 'Dark lettering on a transparent background.', on: ['light'], files: vector('ai-atlaas-logo-on-light'), ...wide },
  { title: 'Logo for dark backgrounds', use: 'White lettering on a transparent background.', on: ['dark'], files: vector('ai-atlaas-logo-on-dark'), ...wide },
  { title: 'Logo on white', use: 'With its own white background, for busy or colored surfaces.', on: ['none'], files: corners('ai-atlaas-logo-color'), ...framed },
  { title: 'Symbol', use: 'Transparent. The same file works on light and dark.', on: ['light', 'dark'], files: vector('ai-atlaas-symbol'), ...square },
  { title: 'Symbol on white', use: 'With its own white background.', on: ['none'], files: corners('ai-atlaas-symbol-color'), ...square },
];
const primary: Asset[] = [
  { title: 'Primary logo', use: 'Green on dark purple.', on: ['none'], files: corners('ai-atlaas-logo-primary'), ...framed },
  { title: 'Primary symbol', use: 'Green on dark purple.', on: ['none'], files: corners('ai-atlaas-symbol-primary'), ...square },
];
const secondary: Asset[] = [
  { title: 'Secondary logo', use: 'Dark purple on blue.', on: ['none'], files: corners('ai-atlaas-logo-secondary'), ...framed },
  { title: 'Secondary symbol', use: 'Dark purple on blue.', on: ['none'], files: corners('ai-atlaas-symbol-secondary'), ...square },
];
const mono: Asset[] = [
  { title: 'Black logo', use: 'For light backgrounds. Transparent.', on: ['light'], files: vector('ai-atlaas-logo-mono-on-light'), ...wide },
  { title: 'White logo', use: 'For dark backgrounds. Transparent.', on: ['dark'], files: vector('ai-atlaas-logo-mono-on-dark'), ...wide },
  { title: 'Black logo on white', use: 'With its own white background.', on: ['none'], files: corners('ai-atlaas-logo-mono'), ...framed },
  { title: 'Black symbol', use: 'For light backgrounds. Transparent.', on: ['light'], files: vector('ai-atlaas-symbol-mono-on-light'), ...square },
  { title: 'White symbol', use: 'For dark backgrounds. Transparent.', on: ['dark'], files: vector('ai-atlaas-symbol-mono-on-dark'), ...square },
  { title: 'Black symbol on white', use: 'With its own white background.', on: ['none'], files: corners('ai-atlaas-symbol-mono'), ...square },
];
const pixelFoundry: Asset[] = [
  { title: 'Pixel Foundry logo for light backgrounds', use: 'Dark lettering on a transparent background.', on: ['light'], files: vector('pixel-foundry-logo-on-light'), width: 3296, height: 512 },
  { title: 'Pixel Foundry logo for dark backgrounds', use: 'White lettering on a transparent background.', on: ['dark'], files: vector('pixel-foundry-logo-on-dark'), width: 3296, height: 512 },
  { title: 'Pixel Foundry symbol', use: 'Transparent. The same file works on light and dark.', on: ['light', 'dark'], files: vector('pixel-foundry-symbol'), ...square },
];

const colors = [
  { name: 'Dark purple', hex: '#150525', use: 'Lettering, and the Primary background' },
  { name: 'Green', hex: '#2CD47D', use: 'The Primary logo, and the top layer of the symbol' },
  { name: 'Blue', hex: '#2C9FD4', use: 'The Secondary background, and the bottom layer of the symbol' },
  { name: 'Light green', hex: '#9ADEBB', use: 'Left side of the top layer' },
  { name: 'Dark green', hex: '#176C40', use: 'Right side of the top layer' },
  { name: 'Light blue', hex: '#7EBAD6', use: 'Left side of the bottom layer' },
  { name: 'Dark blue', hex: '#195F80', use: 'Right side of the bottom layer' },
];
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ');

export function BrandPage() {
  return (
    <>
      <Header home="../" skip="Skip to the logos" />
      <main id="main" className="container brand" tabIndex={-1}>
        <div className="brand-intro">
          <h1>Brand</h1>
          <p className="lede">Logos and colors for articles, talks, videos and anything else that mentions AI Atlaas or Pixel Foundry.</p>
          <div className="brand-actions">
            <a className="px-button" href="ai-atlaas-brand.zip" download><Icon name="download" size={12} /> Download AI Atlaas logos</a>
            <a className="px-button outline" href={brandBook}>Open the brand book <Icon name="external" size={12} /></a>
          </div>
          <nav className="brand-nav" aria-label="On this page">
            <a href="#color">Full color</a><a href="#primary">Primary</a><a href="#secondary">Secondary</a><a href="#mono">Mono</a><a href="#colors">Colors</a><a href="#pixel-foundry">Pixel Foundry</a>
          </nav>
        </div>
        <Assets id="color" title="Full color" assets={color}>The main logo. Use it wherever you can.</Assets>
        <Assets id="primary" title="Primary" assets={primary}>One color on the brand’s dark purple.</Assets>
        <Assets id="secondary" title="Secondary" assets={secondary}>One color on the brand’s blue.</Assets>
        <Assets id="mono" title="Mono" assets={mono}>Black or white, for print and places where color isn’t possible.</Assets>
        <section aria-labelledby="colors">
          <div className="brand-heading">
            <h2 id="colors">Colors</h2>
            <p>The colors in the AI Atlaas logo.</p>
          </div>
          <ul className="swatches">
            {colors.map(({ name, hex, use }) => (
              <li key={hex}>
                <PixelCard className="swatch" data-copy-group="">
                  <div className="swatch-color" style={{ background: hex }} />
                  <h3>{name}</h3>
                  <p>{use}</p>
                  <dl>
                    <div><dt>HEX</dt><dd><code data-copy-text="">{hex}</code></dd></div>
                    <div><dt>RGB</dt><dd><code>{rgb(hex)}</code></dd></div>
                  </dl>
                  <PixelButton variant="outline" size="sm" className="js-only" data-copy=""><Icon name="copy" size={12} /> <span role="status">Copy</span><span className="px-visually-hidden"> {name} HEX code</span></PixelButton>
                </PixelCard>
              </li>
            ))}
          </ul>
        </section>
        <Assets id="pixel-foundry" title="Pixel Foundry" assets={pixelFoundry}>
          Our open-source React components, which this site is built with. <a href="https://pixelfoundry.atlaas.net/">Visit Pixel Foundry</a> or <a href="pixel-foundry-brand.zip" download>download all its logos</a>.
        </Assets>
      </main>
      <Footer home="../" />
    </>
  );
}

function Assets({ id, title, assets, children }: { id: string; title: string; assets: Asset[]; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <div className="brand-heading">
        <h2 id={id}>{title}</h2>
        <p>{children}</p>
      </div>
      <ul className="assets">
        {assets.map((asset) => (
          <li key={asset.title}>
            <PixelCard className="asset">
              <div className="asset-previews">
                {asset.on.map((background) => (
                  <div key={background} className="asset-preview" data-background={background}>
                    <img src={`/brand/${Object.values(asset.files)[0]}`} width={Math.round(asset.width * 64 / asset.height)} height={64} alt={background === 'none' ? asset.title : `${asset.title}, shown on ${background}`} loading="lazy" />
                  </div>
                ))}
              </div>
              <h3>{asset.title}</h3>
              <p>{asset.use}</p>
              <div className="asset-files">
                {Object.entries(asset.files).map(([label, file]) => (
                  <a key={file} className="px-button outline sm" href={file} download aria-label={`${label}: ${asset.title}`}><Icon name="download" size={12} /> {label}</a>
                ))}
                <span>PNG is {asset.width} × {asset.height}</span>
              </div>
            </PixelCard>
          </li>
        ))}
      </ul>
    </section>
  );
}

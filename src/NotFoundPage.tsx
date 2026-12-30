import { PixelLinkButton } from '@ai-atlaas/pixel-foundry';
import { Footer, Header } from './Page';

/** GitHub Pages shows this at every address that doesn't exist, so its links start at the root. */
export function NotFoundPage() {
  return (
    <>
      <Header home="/" skip="Skip to the message" />
      <main id="main" className="container guide" tabIndex={-1}>
        <h1>Page not found</h1>
        <p className="lede">There is nothing at this address. If it was a tool's page, the tool may have been renamed or removed from the list.</p>
        <p><PixelLinkButton href="/">Browse all tools</PixelLinkButton></p>
      </main>
      <Footer home="/" />
    </>
  );
}

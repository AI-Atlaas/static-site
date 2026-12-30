import { Icon, PixelBadge, PixelButton, PixelCard, PixelLinkButton } from '@ai-atlaas/pixel-foundry';
import type { Items } from './items';
import { sectionCount, type Atlas, type Inline, type Tool } from './parse';

export const repo = 'https://github.com/AI-Atlaas/AI-Atlaas';

export function HomePage({ atlas, items }: { atlas: Atlas; items: Items }) {
  return (
    <>
      <Header home="./" skip="Skip to the tools" />

      <div className="container intro">
        <h1>AI Atlaas</h1>
        <p className="lede">A directory of AI tools from across the web, both free and paid. {atlas.count} tools in {atlas.sections.length} categories.</p>
        <form className="search js-only" role="search">
          <label className="field-label" htmlFor="search">Search tools</label>
          <div className="search-field">
            <Icon name="search" />
            <input id="search" className="px-input" type="search" name="q" placeholder="Name, website or what it does" autoComplete="off" spellCheck={false} />
          </div>
          <p className="search-status" role="status" />
        </form>
      </div>

      <div className="container layout">
        <nav className="categories" aria-label="Categories">
          <ul>
            {atlas.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}><span aria-hidden="true">{section.emoji}</span> {section.title} <small>{sectionCount(section)}</small></a>
                {section.groups.length > 0 && (
                  <ul>
                    {section.groups.map((group) => <li key={group.id}><a href={`#${group.id}`}>{group.title} <small>{group.tools.length}</small></a></li>)}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <main id="main" tabIndex={-1}>
          {atlas.sections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} data-section="">
              <h2 id={`${section.id}-title`}><span className="emoji" aria-hidden="true">{section.emoji}</span> {section.title}</h2>
              <Cards tools={section.tools} category={section.title} items={items} home="./" />
              {section.groups.map((group) => (
                <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} data-section="">
                  <h3 id={`${group.id}-title`}>{group.title}</h3>
                  <Cards tools={group.tools} category={group.title} items={items} home="./" nested />
                </section>
              ))}
            </section>
          ))}
          <div className="empty" hidden data-empty="">
            <p>No tools match your search.</p>
            <PixelButton variant="outline" data-clear="">Clear search</PixelButton>
          </div>
        </main>
      </div>

      <Footer home="./" />
    </>
  );
}

export function Header({ home, skip }: { home: string; skip: string }) {
  return (
    <>
      <a className="skip-link" href="#main">{skip}</a>
      <header className="header">
        <div className="container header-row">
          <Logo home={home} />
          <div className="header-actions">
            <a className="header-link" href={repo}>GitHub</a>
            <PixelButton variant="outline" size="sm" className="theme-button js-only" data-theme-toggle="" aria-label="Dark mode" aria-pressed="true">
              <span className="when-dark"><Icon name="moon" size={12} /></span>
              <span className="when-light"><Icon name="sun" size={12} /></span>
            </PixelButton>
            <PixelLinkButton size="sm" href={`${home}add/`}><Icon name="plus" size={12} /> Add a tool</PixelLinkButton>
          </div>
        </div>
      </header>
    </>
  );
}

export function Footer({ home }: { home: string }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo home={home} />
            <p>An open directory of AI tools, built by its community on GitHub.</p>
            <PixelLinkButton variant="outline" size="sm" href={repo}><Icon name="star" size={12} /> Star on GitHub</PixelLinkButton>
          </div>
          <nav className="footer-links" aria-labelledby="footer-directory">
            <h2 id="footer-directory">Directory</h2>
            <a href={home}>Browse all tools</a>
            <a href={`${home}add/`}>Add a tool</a>
            <a href={`${repo}/issues/new`}>Report a problem</a>
          </nav>
          <nav className="footer-links" aria-labelledby="footer-project">
            <h2 id="footer-project">Project</h2>
            <a href={repo}>Source list</a>
            <a href={`${repo}/graphs/contributors`}>Contributors</a>
            <a href={`${repo}/blob/main/LICENSE`}>License</a>
          </nav>
          <nav className="footer-links" aria-labelledby="footer-resources">
            <h2 id="footer-resources">Resources</h2>
            <a href="https://docs.ai.atlaas.net/">Documentation</a>
            <a href={`${home}brand/`}>Brand and logos</a>
            <a href="https://pixelfoundry.atlaas.net/">Pixel Foundry</a>
            <a href="https://docs.ai.atlaas.net/pixel-foundry">Pixel Foundry docs</a>
          </nav>
        </div>
        <div className="footer-bottom">
          <p>Tools are suggested by contributors. Check each tool's website for its current price and terms.</p>
          <p>Made with <a href="https://pixelfoundry.atlaas.net/">Pixel Foundry</a></p>
          <p>© {new Date().getFullYear()} AI Atlaas</p>
        </div>
      </div>
    </footer>
  );
}

function Logo({ home }: { home: string }) {
  return (
    <a className="logo" href={home}>
      <img className="when-light" src="/brand/ai-atlaas-logo-on-light.svg" width="142" height="40" alt="AI Atlaas" />
      <img className="when-dark" src="/brand/ai-atlaas-logo-on-dark.svg" width="142" height="40" alt="AI Atlaas" />
    </a>
  );
}

export function Cards({ tools, category, items, home, nested }: { tools: Tool[]; category: string; items: Items; home: string; nested?: boolean }) {
  if (!tools.length) return null;
  const Name = nested ? 'h4' : 'h3';
  return (
    <ul className="cards">
      {tools.map((tool, index) => (
        <li key={index} data-tool="">
          <PixelCard className="card">
            <Name className="card-name"><a href={`${home}${items.of(tool).path}`}>{tool.name}</a></Name>
            <p className="card-host">{tool.host}</p>
            {/* The whole card opens the tool's page, so links in the description only work there. Kept when empty, for its height. */}
            <p className="card-text">{tool.description.map((part, key) => (part.type === 'link' ? part.text : renderInline(part, key)))}</p>
            <div className="card-foot">
              <PixelBadge>{category}</PixelBadge>
              {/* The name's link covers the whole card, so this is only its visible button. */}
              <span className="px-button outline sm" aria-hidden="true"><Icon name="arrow" size={12} /></span>
            </div>
          </PixelCard>
        </li>
      ))}
    </ul>
  );
}

export function renderInline(part: Inline, key: number) {
  if (part.type === 'link') return <a key={key} href={part.href} target="_blank" rel="noopener">{part.text}</a>;
  if (part.type === 'strong') return <strong key={key}>{part.text}</strong>;
  if (part.type === 'code') return <code key={key}>{part.text}</code>;
  return part.text;
}

import type { ReactNode } from 'react';
import { Icon, PixelButton, PixelCard } from '@ai-atlaas/pixel-foundry';
import { entryTemplate } from './entry';
import { sectionCount, type Atlas, type Inline, type Tool } from './parse';

const repo = 'https://github.com/AI-Atlaas/AI-Atlaas';
const editReadme = `${repo}/edit/main/README.md`;
const githubDocs = 'https://docs.github.com/en';

export function HomePage({ atlas }: { atlas: Atlas }) {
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
              <Cards tools={section.tools} category={section.title} />
              {section.groups.map((group) => (
                <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} data-section="">
                  <h3 id={`${group.id}-title`}>{group.title}</h3>
                  <Cards tools={group.tools} category={group.title} nested />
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

export function AddPage() {
  return (
    <>
      <Header home="../" skip="Skip to the steps" />
      <main id="main" className="container guide" tabIndex={-1}>
        <h1>Add a tool</h1>
        <p className="lede">Every card here comes from one file on GitHub, the <a href={repo}>AI-Atlaas README</a>. To add a tool, you suggest a change to that file, called a pull request. You need a free GitHub account, and you can do it all in your browser.</p>
        <ol className="steps">
          <Step title="Check that it isn't listed yet">
            <p><a href="../">Search the directory</a> for the tool's name and website. While you're there, note the category that fits it best.</p>
          </Step>
          <Step title="Write the entry">
            <p>Copy this, then put in the tool's name, link and description. Keep the spaces at the start of the second line.</p>
            <div className="entry">
              <pre tabIndex={0} aria-label="Entry to copy"><code data-copy-text="">{entryTemplate}</code></pre>
              <PixelButton variant="outline" size="sm" className="js-only" data-copy=""><Icon name="copy" size={12} /> <span role="status">Copy</span></PixelButton>
            </div>
          </Step>
          <Step title="Add it to the README">
            <p>Open the README in GitHub's editor. If GitHub asks you to fork the repository, say yes. That makes your own copy to edit.</p>
            <p>Find your category's heading and paste the entry after the last tool in it, with an empty line above and below.</p>
            <a className="px-button" href={editReadme}>Edit the README <Icon name="external" size={12} /></a>
          </Step>
          <Step title="Create the pull request">
            <p>Select <strong>Commit changes</strong>, then <strong>Propose changes</strong>. On the next page, select <strong>Create pull request</strong>.</p>
            <p>Use a title that says what you added and where, such as <q>Add Tool name to Productivity</q>.</p>
          </Step>
        </ol>
        <section aria-labelledby="after">
          <h2 id="after">What happens next</h2>
          <p>A maintainer reviews the pull request and may ask a question there, so keep an eye on your GitHub notifications. Once it is merged, the tool usually appears on this site within the hour.</p>
        </section>
        <section aria-labelledby="help">
          <h2 id="help">Need help?</h2>
          <ul className="links">
            <li><a href={`${githubDocs}/repositories/working-with-files/managing-files/editing-files`}>GitHub's guide to editing files</a></li>
            <li><a href={`${githubDocs}/pull-requests/how-tos/create-pull-requests/creating-a-pull-request-from-a-fork`}>GitHub's guide to creating a pull request from a fork</a></li>
            <li><a href={`${repo}/issues/new`}>Open an issue</a> if you're stuck, or to report a broken link or a mistake</li>
          </ul>
        </section>
      </main>
      <Footer home="../" />
    </>
  );
}

function Step({ title, children }: { title: string; children: ReactNode }) {
  return <li><PixelCard className="step"><h2>{title}</h2>{children}</PixelCard></li>;
}

function Header({ home, skip }: { home: string; skip: string }) {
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
            <a className="px-button sm" href={`${home}add/`}><Icon name="plus" size={12} /> Add a tool</a>
          </div>
        </div>
      </header>
    </>
  );
}

function Footer({ home }: { home: string }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo home={home} />
            <p>An open directory of AI tools, built by its community on GitHub.</p>
            <a className="px-button outline sm" href={repo}><Icon name="star" size={12} /> Star on GitHub</a>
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
      <img className="when-light" src="/logo.svg" width="142" height="40" alt="AI Atlaas" />
      <img className="when-dark" src="/logo-dark.svg" width="142" height="40" alt="AI Atlaas" />
    </a>
  );
}

function Cards({ tools, category, nested }: { tools: Tool[]; category: string; nested?: boolean }) {
  if (!tools.length) return null;
  const Name = nested ? 'h4' : 'h3';
  return (
    <ul className="cards">
      {tools.map((tool, index) => (
        <li key={index} data-tool="">
          <PixelCard className="card">
            <Name className="card-name"><a href={tool.href}>{tool.name}</a></Name>
            <p className="card-host">{tool.host}</p>
            {tool.description.length > 0 && <p className="card-text">{tool.description.map(renderInline)}</p>}
            <div className="card-foot">
              <span className="px-badge">{category}</span>
              {/* The name's link covers the whole card, so this is only its visible button. */}
              <span className="px-button outline sm" aria-hidden="true">Visit <Icon name="external" size={12} /></span>
            </div>
          </PixelCard>
        </li>
      ))}
    </ul>
  );
}

function renderInline(part: Inline, key: number) {
  if (part.type === 'link') return <a key={key} href={part.href}>{part.text}</a>;
  if (part.type === 'strong') return <strong key={key}>{part.text}</strong>;
  if (part.type === 'code') return <code key={key}>{part.text}</code>;
  return part.text;
}

import type { ReactNode } from 'react';
import { Icon, PixelButton, PixelCard } from '@ai-atlaas/pixel-foundry';
import { entryTemplate } from './entry';
import { Footer, Header, repo } from './Page';

const editReadme = `${repo}/edit/main/README.md`;
const githubDocs = 'https://docs.github.com/en';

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

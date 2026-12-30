import { Icon, PixelLinkButton } from '@ai-atlaas/pixel-foundry';
import type { Item, Items } from './items';
import { Cards, Footer, Header, renderInline } from './Page';

const home = '../../';

export const ItemHeader = () => <Header home={home} skip="Skip to the tool" />;
export const ItemFooter = () => <Footer home={home} />;

/** The part between the header and footer, which are the same on every tool's page. */
export function ItemMain({ item, items }: { item: Item; items: Items }) {
  const { tool, places, related } = item;
  const list = places[0].group ?? places[0].section;
  return (
    <main id="main" className="container item" tabIndex={-1}>
      <article className="item-about">
        <nav aria-label="Categories">
          <ul className="item-places">
            {places.map(({ section, group }) => (
              <li key={(group ?? section).id}>
                <a href={`${home}#${section.id}`}>{section.title}</a>
                {group && <> / <a href={`${home}#${group.id}`}>{group.title}</a></>}
              </li>
            ))}
          </ul>
        </nav>
        <h1>{tool.name}</h1>
        <p className="card-host">{tool.host}</p>
        {tool.description.length > 0 && <p className="lede">{tool.description.map(renderInline)}</p>}
        <PixelLinkButton href={tool.href} target="_blank" rel="noopener">Visit website <Icon name="external" size={12} /></PixelLinkButton>
      </article>
      {related.length > 0 && (
        <section aria-labelledby="related">
          <h2 id="related">More in {list.title}</h2>
          <Cards tools={related} category={list.title} items={items} home={home} />
        </section>
      )}
    </main>
  );
}

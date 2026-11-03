import { LitElement, html, css } from 'lit';
import { baseStyles, layoutStyles } from '../styles/shared.js';

const BLOG_URL = '/blog/';
const FEED_URL = '/blog/feed/rss';
const POST_LIMIT = 5;

const dateFormat = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });

const plainText = (value) => new DOMParser().parseFromString(value ?? '', 'text/html').body.textContent.trim();

const excerpt = (value, max = 300) => {
  const text = plainText(value).replace(/\s+/g, ' ');
  return text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, '')}…` : text;
};

export class MccBlog extends LitElement {
  static properties = {
    posts: { state: true },
    status: { state: true },
  };

  static styles = [
    baseStyles,
    layoutStyles,
    css`
      .blog { padding-top: 94px; padding-bottom: 100px; border-top: 1px solid var(--line); }
      .blog-heading { display: flex; justify-content: space-between; align-items: end; gap: 30px; margin-bottom: 36px; }
      h2 { margin: 0; font-size: clamp(38px, 4.4vw, 58px); }
      h2 span { color: var(--secondary); }
      .all-posts { color: var(--accent-ink); font-size: 14px; font-weight: 700; }
      .post-list { margin: 0; padding: 0; border-top: 1px solid var(--line); list-style: none; }
      .post { border-bottom: 1px solid var(--line); }
      .post a {
        display: grid;
        grid-template-columns: 170px 1fr;
        gap: 20px;
        padding: 22px 0;
        text-decoration: none;
      }
      .post a:hover h3 { text-decoration: underline; }
      .post time { color: var(--muted); font-size: 12px; font-weight: 700; text-transform: uppercase; }
      h3 { margin: 0 0 7px; font-size: 21px; }
      .post p { margin: 0; color: var(--copy); font-size: 14px; }
      .message { margin: 0; color: var(--copy); }

      @media (max-width: 720px) {
        .blog { padding-top: 68px; padding-bottom: 70px; }
        .blog-heading { display: block; }
        h2 { margin-bottom: 18px; font-size: 42px; }
        .post a { grid-template-columns: 1fr; gap: 8px; }
        h3 { font-size: 18px; }
      }
    `,
  ];

  constructor() {
    super();
    this.posts = [];
    this.status = 'loading';
  }

  // Runs only in the browser after hydration, so the feed is always fresh.
  firstUpdated() {
    this.loadPosts();
  }

  async loadPosts() {
    try {
      const response = await fetch(FEED_URL, { headers: { Accept: 'application/rss+xml, application/xml' } });
      if (!response.ok) throw new Error(`Feed responded with ${response.status}`);
      const feed = new DOMParser().parseFromString(await response.text(), 'application/xml');
      if (feed.querySelector('parsererror')) throw new Error('Feed is not valid XML');

      this.posts = [...feed.querySelectorAll('item')]
        .map((item) => {
          const text = (tag) => item.getElementsByTagName(tag)[0]?.textContent ?? '';
          const date = new Date(text('pubDate'));
          return {
            title: plainText(text('title')),
            link: text('link'),
            date: Number.isNaN(date.getTime()) ? null : date,
            summary: excerpt(text('description') || text('content:encoded')),
          };
        })
        .filter((post) => post.title && /^https?:\/\//.test(post.link))
        .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0))
        .slice(0, POST_LIMIT);
      this.status = 'ready';
    } catch {
      this.status = 'error';
    }
  }

  renderPosts() {
    if (this.status === 'loading') return html`<p class="message" role="status">Loading the latest posts…</p>`;
    if (this.status === 'error') {
      return html`<p class="message">We couldn’t load the latest posts. <a href=${BLOG_URL}>Visit the blog</a> to read them.</p>`;
    }
    if (!this.posts.length) return html`<p class="message">No posts yet. Check back soon.</p>`;
    return html`
      <ul class="post-list">
        ${this.posts.map(
          (post) => html`
            <li class="post">
              <a href=${post.link}>
                <time datetime=${post.date ? post.date.toISOString() : ''}>${post.date ? dateFormat.format(post.date) : ''}</time>
                <div>
                  <h3>${post.title}</h3>
                  ${post.summary ? html`<p>${post.summary}</p>` : ''}
                </div>
              </a>
            </li>
          `,
        )}
      </ul>
    `;
  }

  render() {
    return html`
      <section class="blog section-wrap" aria-labelledby="blog-title">
        <div class="section-label"><span>From the blog</span></div>
        <div class="blog-heading">
          <h2 id="blog-title">Latest thoughts.<br><span>Read the digest.</span></h2>
          <a class="all-posts" href=${BLOG_URL}>All posts →</a>
        </div>
        <div aria-live="polite">${this.renderPosts()}</div>
      </section>
    `;
  }
}

customElements.define('mcc-blog', MccBlog);

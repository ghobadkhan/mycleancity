import { LitElement, html, css } from 'lit';
import { baseStyles, layoutStyles } from '../styles/shared.js';

export class MccIndifference extends LitElement {
  static styles = [
    baseStyles,
    layoutStyles,
    css`
      .action-band { background: var(--band-bg); color: var(--band-text); }
      .action-inner { padding-top: 82px; padding-bottom: 92px; }
      .section-label span:first-child { color: var(--lime); }
      h2 { max-width: 850px; margin: 0 0 40px; font-size: clamp(40px, 5.4vw, 72px); }
      h2 span { color: var(--accent-ink); }
      .essay { max-width: 760px; padding-top: 32px; border-top: 1px solid rgba(255, 255, 255, 0.25); }
      .essay p { margin: 0; color: #c7d0c8; font-size: clamp(30px, 1.4vw, 30px); line-height: 1.7; }

      @media (max-width: 720px) {
        .action-inner { padding-top: 66px; padding-bottom: 70px; }
        h2 { margin-bottom: 30px; font-size: clamp(36px, 9vw, 53px); }
        .essay { padding-top: 26px; }
      }
    `,
  ];

  render() {
    return html`
      <section class="action-band" aria-labelledby="indifference-title">
        <div class="section-wrap action-inner">
          <div class="section-label"><span>A society in decline</span></div>
          <h2 id="indifference-title"><span>Indifference</span> is the enemy of society.</h2>
          <article class="essay">
            <p>Every time we walk past litter and look away, we surrender another piece of our city to neglect.</p>
          </article>
        </div>
      </section>
    `;
  }
}

customElements.define('mcc-indifference', MccIndifference);
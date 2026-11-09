import { LitElement, html, css } from 'lit';
import { baseStyles, layoutStyles } from '../styles/shared.js';

// Average pieces of large litter per audited site (City of Toronto litter audits).
const perSite = [
  ['2002', 25],
  ['2004', 21],
  ['2005', 20],
  ['2006', 15],
  ['2012', 12],
  ['2014', 11],
  ['2016', 13],
  ['2020', 10],
  ['2022', 13],
];
const MAX_PER_SITE = 25;
const POOLS = 28;

const sources = [
  { label: 'City of Toronto, 2022 Litter Audit (AET Group; 300 sites, October 2022)', href: 'https://www.toronto.ca/wp-content/uploads/2023/11/8915-CityofTorontoLitterAudit2022FINALAODA.pdf' },
  { label: 'City of Toronto, Solid Waste Reports & Diversion Rates (2025 data)', href: 'https://www.toronto.ca/services-payments/recycling-organics-garbage/solid-waste-reports/' },
  { label: 'Toronto Auditor General, Audit of Solid Waste Management Services (July 2026)', href: 'https://www.torontoauditor.ca/report/audit-of-solid-waste-management-services-contract-management-for-solid-waste-collections-organics-processing-services-and-construction-projects/' },
  { label: 'Rochester Institute of Technology Great Lakes plastics study, via ScienceDaily (2016)', href: 'https://www.sciencedaily.com/releases/2016/12/161219151752.htm' },
  { label: 'Keep America Beautiful, 2026 National Litter Study', href: 'https://kab.org/keep-america-beautiful-2026-national-litter-study/' },
];

export class MccNumbers extends LitElement {
  static styles = [
    baseStyles,
    layoutStyles,
    css`
      .numbers { padding-top: 94px; padding-bottom: 90px; }
      .numbers-head { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 9%; align-items: end; margin-bottom: 48px; }
      h2 { margin: 0; font-size: clamp(38px, 4.4vw, 58px); }
      h2 span { color: var(--accent-ink); }
      .numbers-head p { max-width: 480px; margin: 0; color: var(--copy); }

      .alarm {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6%;
        padding: 44px 5%;
        background: var(--band-bg);
        color: var(--band-text);
      }

      .kicker { margin: 0 0 6px; color: #c7d0c8; font-size: 12px; font-weight: 700; text-transform: uppercase; }
      .alarm-figure {
        margin: 0 0 22px;
        color: var(--orange);
        font-family: "Space Grotesk", sans-serif;
        font-size: clamp(76px, 11vw, 150px);
        font-weight: 700;
        line-height: 0.95;
      }

      .compare { margin: 0 0 18px; padding: 0; list-style: none; }
      .compare li { display: grid; grid-template-columns: 44px 1fr 108px; gap: 12px; align-items: center; margin-bottom: 10px; font-size: 13px; }
      .compare-year { color: #c7d0c8; font-weight: 700; }
      .compare-bar { display: block; width: var(--w); height: 16px; background: rgba(255, 254, 249, 0.4); transform-origin: left; }
      .compare li:last-child .compare-bar { background: var(--orange); }
      .compare-value { font-weight: 700; text-align: right; }
      .alarm-note { margin: 0; color: #c7d0c8; font-size: 12px; }

      .chart { margin: 0; }
      .chart figcaption { margin-bottom: 18px; color: #c7d0c8; font-size: 12px; font-weight: 700; text-transform: uppercase; }
      .bars { display: flex; align-items: flex-end; gap: 2.5%; height: 240px; margin: 0; padding: 0; border-bottom: 1px solid rgba(255, 254, 249, 0.35); list-style: none; }
      .bars li { position: relative; display: flex; flex: 1; height: 100%; flex-direction: column; justify-content: flex-end; align-items: center; }
      .bar-value { margin-bottom: 4px; font-family: "Space Grotesk", sans-serif; font-size: 15px; font-weight: 700; }
      .bar { display: block; width: 100%; height: calc(var(--v) / ${MAX_PER_SITE} * 82%); background: rgba(255, 254, 249, 0.4); }
      .bars li.is-latest .bar { background: var(--orange); }
      .bars li.is-latest .bar-value { color: var(--orange); }
      .bar-year { position: absolute; bottom: -26px; color: #c7d0c8; font-size: 11px; font-weight: 700; }
      .chart-note { margin: 40px 0 0; color: #c7d0c8; font-size: 12px; }

      .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin: 20px 0 0; padding: 0; list-style: none; }
      .tile { display: flex; flex-direction: column; padding: 26px 24px; border: 1px solid var(--line); }
      .tile-figure { margin: 0; color: var(--accent-ink); font-family: "Space Grotesk", sans-serif; font-size: clamp(46px, 5vw, 64px); font-weight: 700; line-height: 1; }
      .tile-figure small { color: var(--muted); font-size: 18px; font-weight: 600; }
      .tile-title { margin: 10px 0 8px; font-family: "Space Grotesk", sans-serif; font-size: 18px; font-weight: 600; line-height: 1.2; }
      .tile-text { margin: 0; color: var(--copy); font-size: 14px; }
      .meters { margin: 4px 0 14px; padding: 0; list-style: none; }
      .meters li { display: grid; grid-template-columns: 74px 1fr 46px; gap: 8px; align-items: center; margin-bottom: 6px; font-size: 12px; }
      .meter-track { display: block; height: 10px; background: var(--line); }
      .meter-fill { display: block; width: var(--w); height: 100%; background: var(--secondary); transform-origin: left; }
      .meters li:last-child .meter-fill { background: var(--accent-ink); }
      .meters li:last-child { font-weight: 700; }
      .meter-value { text-align: right; font-weight: 700; }

      .lake {
        display: grid;
        grid-template-columns: 1.15fr 0.85fr;
        gap: 6%;
        align-items: center;
        margin-top: 20px;
        padding: 40px 5%;
        border: 1px solid var(--line);
        border-left: 8px solid var(--orange);
      }

      .lake .kicker { color: var(--accent-ink); }
      .lake-figure { margin: 0 0 12px; font-family: "Space Grotesk", sans-serif; font-size: clamp(56px, 7vw, 96px); font-weight: 700; line-height: 1; }
      .lake-figure small { color: var(--muted); font-size: 0.3em; font-weight: 600; }
      .lake-lead { max-width: 480px; margin: 0 0 14px; font-size: 19px; line-height: 1.35; }
      .lake-note { max-width: 480px; margin: 0; color: var(--copy); font-size: 14px; }
      .pools { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin: 0; padding: 0; list-style: none; }
      .pool { display: block; aspect-ratio: 2 / 1; border: 2px solid var(--accent-ink); background: color-mix(in srgb, var(--accent-ink) 22%, transparent); }
      .pools-caption { grid-column: 1 / -1; margin-top: 8px; color: var(--muted); font-size: 12px; }

      .zoom {
        display: flex;
        align-items: center;
        gap: 28px;
        margin-top: 20px;
        padding: 28px 5%;
        background: var(--lime);
        color: #17231f;
      }

      .zoom-figure { flex: none; font-family: "Space Grotesk", sans-serif; font-size: clamp(44px, 5.5vw, 72px); font-weight: 700; line-height: 1; }
      .zoom p { margin: 0; max-width: 560px; color: #36401e; font-size: 15px; }
      .zoom strong { color: #17231f; }

      .numbers-foot { display: flex; justify-content: space-between; align-items: start; gap: 40px; margin-top: 40px; }
      .sources { max-width: 640px; margin: 0; color: var(--muted); font-size: 12px; }
      .sources h3 { margin: 0 0 8px; font-size: 12px; text-transform: uppercase; }
      .sources ul { margin: 0; padding-left: 16px; }
      .sources li { margin-bottom: 3px; }
      .cta { flex: none; color: var(--accent-ink); font-family: "Space Grotesk", sans-serif; font-size: 20px; font-weight: 600; }

      @media (prefers-reduced-motion: no-preference) {
        @supports (animation-timeline: view()) {
          .bar, .compare-bar, .meter-fill { animation: grow-x linear both; animation-timeline: view(); animation-range: entry 5% cover 35%; }
          .bar { animation-name: grow-y; }
        }
      }

      @keyframes grow-y { from { height: 2%; } }
      @keyframes grow-x { from { transform: scaleX(0.02); } }

      @media (max-width: 860px) {
        .alarm { grid-template-columns: 1fr; gap: 40px; }
        .lake { grid-template-columns: 1fr; gap: 28px; }
      }

      @media (max-width: 720px) {
        .numbers { padding-top: 68px; padding-bottom: 70px; }
        .numbers-head { grid-template-columns: 1fr; gap: 20px; margin-bottom: 34px; }
        h2 { font-size: 42px; }
        .alarm { padding: 32px 22px; }
        .compare li { grid-template-columns: 38px 1fr 92px; gap: 8px; }
        .bars { height: 200px; }
        .bar-value { font-size: 12px; }
        .lake { padding: 30px 22px; }
        .zoom { flex-direction: column; align-items: start; gap: 12px; padding: 26px 22px; }
        .numbers-foot { flex-direction: column; gap: 24px; }
      }
    `,
  ];

  render() {
    return html`
      <section class="numbers section-wrap" aria-labelledby="numbers-title">
        <div class="section-label"><span>The numbers</span></div>
        <div class="numbers-head">
          <h2 id="numbers-title">Toronto counted.<br><span>The litter is coming back.</span></h2>
          <p>The City audits the same 300 street sites to count what’s on the ground. Since 2002, large litter has fallen by nearly half. Then, between 2020 and 2022, it jumped 28.6%.</p>
        </div>

        <div class="alarm">
          <div>
            <p class="kicker">Large litter on Toronto streets, 2020 → 2022</p>
            <p class="alarm-figure">+28.6%</p>
            <ul class="compare" aria-label="Large litter pieces counted in the City audit">
              <li><span class="compare-year">2020</span><span class="compare-bar" style="--w: 77.8%" aria-hidden="true"></span><span class="compare-value">3,024 pieces</span></li>
              <li><span class="compare-year">2022</span><span class="compare-bar" style="--w: 100%" aria-hidden="true"></span><span class="compare-value">3,887 pieces</span></li>
            </ul>
            <p class="alarm-note">Pieces larger than 4 square inches, counted across 300 audited sites.</p>
          </div>
          <figure class="chart">
            <figcaption>Average pieces of large litter per site</figcaption>
            <ol class="bars">
              ${perSite.map(
                ([year, value]) => html`
                  <li class=${year === '2022' ? 'is-latest' : ''}>
                    <span class="bar-value">${value}</span>
                    <span class="bar" style="--v: ${value}" aria-hidden="true"></span>
                    <span class="bar-year">${year}</span>
                  </li>
                `,
              )}
            </ol>
            <p class="chart-note">After falling for years, the average rose from 10 to 13 pieces per site in 2022.</p>
          </figure>
        </div>

        <ul class="tiles">
          <li class="tile">
            <p class="tile-figure">14 <small>of 300</small></p>
            <p class="tile-title">sites with no large litter at all</p>
            <p class="tile-text">That’s half as many as in 2020, when 28 sites came up clean.</p>
          </li>
          <li class="tile">
            <p class="tile-figure">+34%</p>
            <p class="tile-title">more cigarette butts counted</p>
            <p class="tile-text">922 butts and pieces of debris in 2022, up from 687 in 2020. They’re still the most common small litter (29.6%).</p>
          </li>
          <li class="tile">
            <p class="tile-figure">26.3%</p>
            <p class="tile-title">of apartment and condo waste is diverted</p>
            <ul class="meters" aria-label="2025 waste diversion rate by housing type">
              <li><span>Houses</span><span class="meter-track" aria-hidden="true"><span class="meter-fill" style="--w: 60.3%"></span></span><span class="meter-value">60.3%</span></li>
              <li><span>Apartments</span><span class="meter-track" aria-hidden="true"><span class="meter-fill" style="--w: 26.3%"></span></span><span class="meter-value">26.3%</span></li>
            </ul>
            <p class="tile-text">Multi-unit buildings sent 151,208 tonnes to garbage in 2025.</p>
          </li>
          <li class="tile">
            <p class="tile-figure">7,045</p>
            <p class="tile-title">missed pick-ups in six months</p>
            <p class="tile-text">The Auditor General found 41 entire streets skipped in a sample of City collection contracts (January to June 2025).</p>
          </li>
        </ul>

        <div class="lake">
          <div>
            <p class="kicker">Where it ends up</p>
            <p class="lake-figure">1,400 <small>tonnes a year</small></p>
            <p class="lake-lead">of plastic flow into Lake Ontario. That’s enough to fill 28 Olympic-size pools with plastic bottles.</p>
            <p class="lake-note">Modelling by Rochester Institute of Technology researchers names Toronto among the cities that release more plastic than their own shorelines hold on to. Plastic released from Toronto appears to wash up on the lake’s southern shore.</p>
          </div>
          <div>
            <ul class="pools" aria-hidden="true">
              ${Array.from({ length: POOLS }, () => html`<li class="pool"></li>`)}
            </ul>
            <p class="pools-caption">Each block is one Olympic-size pool of plastic bottles (modelled estimate).</p>
          </div>
        </div>

        <div class="zoom">
          <span class="zoom-figure">35 billion</span>
          <p><strong>Zoom out:</strong> that’s how many pieces of litter still lie along U.S. roads and waterways, even after a 34% drop since 2020. Roughly 96 pieces for every American.</p>
        </div>

        <div class="numbers-foot">
          <div class="sources">
            <h3>Sources</h3>
            <ul>
              ${sources.map((source) => html`<li><a href=${source.href} rel="noopener">${source.label}</a></li>`)}
            </ul>
          </div>
          <a class="cta" href="#contact">Help turn these numbers around →</a>
        </div>
      </section>
    `;
  }
}

customElements.define('mcc-numbers', MccNumbers);

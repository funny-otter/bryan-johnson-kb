import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const indexSource = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
const contentConfig = readFileSync(new URL('../src/content.config.ts', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
const changelogSource = readFileSync(new URL('../src/pages/changelog/index.astro', import.meta.url), 'utf8');
const baseLayoutSource = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
const curatedHomePath = new URL('../src/data/curated-home.mjs', import.meta.url);
const curatedHomeSource = existsSync(curatedHomePath) ? readFileSync(curatedHomePath, 'utf8') : '';
const signalsPath = new URL('../src/data/signals.mjs', import.meta.url);
const signalsSource = existsSync(signalsPath) ? readFileSync(signalsPath, 'utf8') : '';
const protocolsPath = new URL('../src/data/protocols.mjs', import.meta.url);
const protocolsSource = existsSync(protocolsPath) ? readFileSync(protocolsPath, 'utf8') : '';
const dashboardSectionsPath = new URL('../src/data/dashboard-sections.ts', import.meta.url);
const dashboardSectionsSource = existsSync(dashboardSectionsPath) ? readFileSync(dashboardSectionsPath, 'utf8') : '';
const algorithmicHealthPath = new URL('../src/content/knowledge/algorithmic-health.md', import.meta.url);
const algorithmicHealthSource = existsSync(algorithmicHealthPath) ? readFileSync(algorithmicHealthPath, 'utf8') : '';
const conceptsPagePath = new URL('../src/pages/concepts/index.astro', import.meta.url);
const conceptsPageSource = existsSync(conceptsPagePath) ? readFileSync(conceptsPagePath, 'utf8') : '';
const nutritionPagePath = new URL('../src/pages/nutrition/index.astro', import.meta.url);
const nutritionPageSource = existsSync(nutritionPagePath) ? readFileSync(nutritionPagePath, 'utf8') : '';
const sleepPagePath = new URL('../src/pages/sleep/index.astro', import.meta.url);
const sleepPageSource = existsSync(sleepPagePath) ? readFileSync(sleepPagePath, 'utf8') : '';
const knowledgeShellPath = new URL('../src/components/KnowledgePageShell.astro', import.meta.url);
const knowledgeShellSource = existsSync(knowledgeShellPath) ? readFileSync(knowledgeShellPath, 'utf8') : '';
const protocolSectionComponentPath = new URL('../src/components/ProtocolSections.astro', import.meta.url);
const protocolSectionComponentSource = existsSync(protocolSectionComponentPath) ? readFileSync(protocolSectionComponentPath, 'utf8') : '';

const protocolSectionLabels = ['Habits', 'Longterm', "Don’ts"];

describe('home overview and dedicated changelog route', () => {
  it('keeps update history off the terminal overview and exposes changelog through primary nav', () => {
    assert.doesNotMatch(indexSource, /getCollection\('updates'\)/, 'overview should not load update entries for an embedded changelog');
    assert.doesNotMatch(indexSource, /overview-tab-overview/, 'overview should not include an Overview tab control');
    assert.doesNotMatch(indexSource, /overview-tab-changelog/, 'overview should not include a Changelog tab control');
    assert.match(indexSource, /Latest signal/i, 'overview should lead with the terminal-style latest-signal surface');
    assert.match(indexSource, /signal-table-title/, 'overview should include an accessible latest-signal table heading');
    assert.match(baseLayoutSource, /\['\/changelog\/',\s*'changelog'/, 'primary navigation should link to the standalone changelog route');
    assert.match(baseLayoutSource, /navGroups/, 'primary navigation should expose the changelog route as its own top-level item');
    assert.match(changelogSource, /getCollection\('updates'\)/, 'changelog route should load update entries');
    assert.match(changelogSource, /<h1 id="changelog-title">Changelog<\/h1>/, 'changelog route should render update-history content');
    assert.match(contentConfig, /const updates = defineCollection/, 'content config should define an updates collection');
    assert.match(contentConfig, /collections = \{ knowledge, updates \}/, 'updates collection should be exported');
    assert.match(styles, /\.watch-board/, 'global styles should include the terminal overview board layout');
    assert.match(styles, /\.signal-terminal/, 'global styles should include latest-signal terminal table styles');
    assert.match(styles, /\.changelog-list/, 'global styles should include changelog list styles');
  });

  it('keeps the latest curated signal table high on the page with source-aware framing', () => {
    assert.ok(indexSource.indexOf('watch-board') < indexSource.indexOf('watch-lower'), 'terminal signal board should appear before lower reference paths');
    assert.match(indexSource, /<section class="signal-terminal" aria-labelledby="signal-table-title">/, 'latest signals should render as a terminal table surface');
    for (const label of ['DATE', 'TAG', 'CONTENT', 'SOURCES']) {
      assert.match(indexSource, new RegExp(`<span>${label}<\\/span>`), `signal table should include ${label} column label`);
    }
    assert.match(indexSource, /sourceLabel\(item\.sources\.length\)/, 'each signal row should show source count instead of engagement/update-history metadata');
    assert.match(indexSource, /source-aware summaries/, 'overview heading should frame summaries as source-aware');
    assert.match(indexSource, /source trails and medical caution visible|claims stay framed as Johnson's position rather than clinical advice/, 'overview copy should preserve medical caution framing');
    assert.match(baseLayoutSource, /not personal medical advice/, 'shared layout should preserve site-wide medical caution');
  });

  it('turns the desktop sidebar into an accessible mobile drawer and hides side panels on phones', () => {
    assert.match(baseLayoutSource, /button class="terminal-menu-toggle"/, 'layout should expose a hamburger button for mobile navigation');
    assert.match(baseLayoutSource, /aria-controls="terminal-sidebar"/, 'hamburger button should control the sidebar drawer');
    assert.match(baseLayoutSource, /aria-expanded="false"/, 'hamburger button should advertise its collapsed state by default');
    assert.match(baseLayoutSource, /id="terminal-sidebar"/, 'sidebar should be addressable by aria-controls');
    assert.match(baseLayoutSource, /terminal-drawer-backdrop/, 'layout should include a click-away backdrop for closing the drawer');
    assert.match(baseLayoutSource, /data-close-nav/, 'drawer should include explicit close affordances');
    assert.match(baseLayoutSource, /Escape/, 'drawer script should close on Escape');
    assert.match(styles, /@media \(max-width: 720px\)[\s\S]*\.terminal-sidebar[\s\S]*transform: translateX\(-100%\)/, 'mobile CSS should move the left sidebar off-canvas by default');
    assert.match(styles, /body\.nav-open[\s\S]*\.terminal-sidebar[\s\S]*transform: translateX\(0\)/, 'mobile CSS should slide the sidebar in when opened');
    assert.match(styles, /@media \(max-width: 720px\)[\s\S]*\.watch-side[\s\S]*display: none/, 'mobile CSS should hide the right analysis sidebar');
  });

  it('wires overview recent news to the curated high-signal set, not updated knowledge-page order', () => {
    assert.doesNotMatch(indexSource, /const recentNews\s*=\s*entries\.slice\(0,\s*3\)/, 'overview must not use generic recently-updated knowledge pages');
    assert.match(indexSource, /curatedRecentNews/, 'overview should render explicit curated recent-news cards');

    for (const phrase of [
      'Kate Tolo launches female-specific Blueprint measurement protocol',
      'Blueprint biomarker platform: 100+ biomarkers, AI action plan, retesting',
      'Microplastics become a Blueprint testing/product theme',
      'Blueprint starts certifying partner products',
      "Blueprint/Don't Die positioning",
    ]) {
      assert.match(curatedHomeSource, new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `missing curated overview item: ${phrase}`);
    }
  });

  it('keeps background company biography out of concise overview core topics', () => {
    assert.match(indexSource, /coreTopicSlugs/, 'overview should choose explicit core topic slugs');
    assert.doesNotMatch(curatedHomeSource, /coreTopicSlugs[\s\S]*['"]braintree['"]/, 'Braintree should not be a concise overview core topic');
  });

  it('includes curated dated changelog rows, including the 2026-05-23 curation pass', () => {
    for (const file of [
      '../src/content/updates/2026-05-23-recent-news-changelog-curation-pass.md',
      '../src/content/updates/2026-05-22-blueprint-biomarkers-page-captured.md',
      '../src/content/updates/2026-04-20-years-critique-biomarker-limits.md',
      '../src/content/updates/2026-01-23-bryan-johnsons-protocol-dont-die-refresh.md',
      '../src/content/updates/2026-01-05-time-profile-longevity-critique.md',
    ]) {
      assert.ok(existsSync(new URL(file, import.meta.url)), `missing changelog update file: ${file}`);
    }
  });

  it('renders changelog as exactly two accessible tabs split by protocol versus site updates', () => {
    const tabInputMatches = changelogSource.match(/class="changelog-tab-input"/g) || [];
    assert.equal(tabInputMatches.length, 2, 'changelog should expose exactly two primary tab controls');
    assert.match(changelogSource, /role="tablist"/, 'changelog tabs should expose an accessible tablist');
    assert.match(changelogSource, /Protocol updates/, 'first tab should label Bryan\/Blueprint protocol changes');
    assert.match(changelogSource, /Site changelog/, 'second tab should label site\/wiki maintenance changes');
    assert.match(changelogSource, /const protocolUpdates\s*=/, 'protocol updates should be a dedicated data bucket');
    assert.match(changelogSource, /const siteChangelog\s*=/, 'site changelog should be a dedicated data bucket');
    assert.match(changelogSource, /data-tab-panel="protocol-updates"/, 'protocol tab panel should be addressable');
    assert.match(changelogSource, /data-tab-panel="site-changelog"/, 'site tab panel should be addressable');
    assert.match(changelogSource, /<ChangelogUpdateList\s+[\s\S]*updates=\{protocolUpdates\}/, 'protocol panel should render only protocol entries');
    assert.match(changelogSource, /<ChangelogUpdateList\s+[\s\S]*updates=\{siteChangelog\}/, 'site panel should render only site entries');
    assert.match(styles, /\.changelog-tabs/, 'global styles should include changelog-specific tab layout');
    assert.match(styles, /#changelog-tab-protocol:checked[\s\S]*data-tab-panel="protocol-updates"/, 'CSS should reveal protocol panel from tab state');
    assert.match(styles, /#changelog-tab-site:checked[\s\S]*data-tab-panel="site-changelog"/, 'CSS should reveal site panel from tab state');
  });

  it('matches the reference left-sidebar information architecture and order', () => {
    const expectedOrder = [
      "['/', 'overview'",
      "['/health/', 'health'",
      "['/longevity/', 'longevity'",
      "['/nutrition/', 'nutrition'",
      "['/sleep/', 'sleep'",
      "['/concepts/', 'concepts'",
      "['/metrics/', 'metrics'",
      "['/changelog/', 'changelog'",
    ];
    let cursor = -1;
    for (const marker of expectedOrder) {
      const next = baseLayoutSource.indexOf(marker);
      assert.ok(next > cursor, `sidebar item should appear after previous item: ${marker}`);
      cursor = next;
    }
    assert.match(baseLayoutSource, /label: 'FEED'[\s\S]*'overview'[\s\S]*label: 'PROTOCOLS'[\s\S]*'health'[\s\S]*'longevity'[\s\S]*'nutrition'[\s\S]*'sleep'[\s\S]*label: 'REFERENCE'[\s\S]*'concepts'[\s\S]*label: 'SIGNAL'[\s\S]*'metrics'[\s\S]*'changelog'/, 'sidebar groups should match reference labels and order');
    assert.doesNotMatch(baseLayoutSource, /\['\/search\/',\s*'search'/, 'reference sidebar should not include search in the primary reference IA');
  });

  it('surfaces llm-wiki X/Twitter material as source-aware dashboard signals', () => {
    assert.ok(existsSync(signalsPath), 'curated signals data file should exist');
    for (const required of [
      '2058671232002990136',
      '2058383135868666111',
      '2058227392024560022',
      '2057816322583728479',
      'x-twitter-daily-2026-05-25.md',
      'x-twitter-bryan-johnson-2026-05-22.md',
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `signals should cite ${required}`);
    }
    assert.match(indexSource, /curatedSignals/, 'overview should render curatedSignals rather than only generic curated cards');
    assert.match(indexSource, /Recent tweets\/signals/, 'right sidebar should include a recent tweets/signals panel');
    assert.doesNotMatch(indexSource, /Synthetic activity heatmap/i, 'activity panel must not identify itself as synthetic');
  });

  it('keeps the July 16 crosslink-reversal post in a low-confidence ex-vivo research-watch lane', () => {
    for (const required of [
      '2077789855434879292',
      'x-twitter-daily-2026-07-17.md',
      'unnamed laboratory result',
      'work remains ex vivo',
      'safe delivery of a large bacterial enzyme into living tissue is unresolved',
      'confidence: \'low\'',
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `crosslink research signal should preserve: ${required}`);
    }
  });

  it('keeps the July 20 disease-resolution pivot attributed and non-prescriptive', () => {
    for (const required of [
      '2079272175232827396',
      'x-twitter-daily-2026-07-21.md',
      'unspecified “incurable disease” diagnosis',
      'disease, research targets, tests, therapies, and outcomes were not named',
      'not named, independently validated, or offered as medical advice',
      'confidence: \'medium\'',
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `disease-resolution signal should preserve: ${required}`);
    }
  });

  it('keeps the July 21 iPSC and ocular tear-panel follow-ups bounded by the source evidence', () => {
    for (const required of [
      '2079672688034083030',
      '2079359268550283686',
      'x-twitter-daily-2026-07-22.md',
      'not evidence of a human clone',
      'No results, diagnosis, intervention, reference range, clinical-utility evidence, or outcome was published',
      'confidence: \'low\'',
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `July 21 follow-up signals should preserve: ${required}`);
    }
  });

  it('publishes the July 22 six-option GLP-1 catalog as attributed commercial positioning', () => {
    for (const required of [
      '2079987669594214556',
      'x-twitter-daily-2026-07-23.md',
      'six GLP-1 options',
      'Zepbound, Wegovy injections and tablets, Foundayo tablets, compounded tirzepatide, and compounded semaglutide',
      'not evidence that any option is safe or effective for longevity',
      'confidence: \'medium\'',
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `GLP-1 catalog signal should preserve: ${required}`);
    }
  });

  it('publishes the July 23 sauna checklist as attributed, non-prescriptive protocol positioning', () => {
    for (const required of [
      '2080377484793511959',
      'x-twitter-daily-2026-07-24.md',
      '4–7 dry-sauna sessions per week',
      'hydration, fertility, air-quality, and material cautions',
      'not a reader prescription or independent evidence of longevity benefit',
      'confidence: \'medium\'',
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `sauna checklist signal should preserve: ${required}`);
    }
  });

  it('publishes the July 24–25 Immortals and Kate Tolo updates with evidence boundaries', () => {
    for (const required of [
      '2080690740532019638',
      'x-twitter-daily-2026-07-25.md',
      'infrastructure for individuals to discover and resolve their own health issues',
      'not evidence that the platform can diagnose or cure disease',
      '2081098595378545131',
      'x-twitter-daily-2026-07-26.md',
      '14 million menstrual-cycle data points',
      '100+ daily tasks, 50+ devices, and a 12-person medical team',
      'not a completed dataset, general female-health protocol, or medical advice',
      'confidence: \'medium\'',
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `latest curated signals should preserve: ${required}`);
    }
  });

  it('publishes the July 28 aviation origin essay as bounded autobiographical context', () => {
    for (const required of [
      '2082234024001704356',
      'x-twitter-daily-2026-07-29.md',
      'flight training taught him to treat safety and performance as systems',
      'not evidence that the routine treats depression',
      'confidence: \'medium\'',
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `aviation origin signal should preserve: ${required}`);
    }
  });

  it('publishes the July 31 menstrual-blood sampling proposal with diagnostic boundaries', () => {
    for (const required of [
      '2083000689106772176',
      'x-twitter-daily-2026-08-02.md',
      'repeatable, non-invasive sample of the uterine environment',
      'publishes no assay method or result',
      'not a validated diagnostic test, established substitute for biopsy, general protocol, or medical advice',
      "confidence: 'low'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `menstrual-blood signal should preserve: ${required}`);
    }
  });

  it('publishes the August 3 Viagra/statin cancer claim without turning it into treatment guidance', () => {
    for (const required of [
      '2084315644338835803',
      'x-twitter-daily-2026-08-04.md',
      'Viagra plus statins may blunt cancer spread',
      'study is preclinical and the human evidence is observational',
      'not evidence that sildenafil, tadalafil, or statins prevent metastasis',
      "confidence: 'low'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `Viagra/statin signal should preserve: ${required}`);
    }
  });

  it('publishes the August 4 Kate Tolo build comparison as an operational claim, not clinical proof', () => {
    for (const required of [
      '2084681696205766914',
      'x-twitter-daily-2026-08-05.md',
      'own longevity infrastructure took five years',
      'built Kate Tolo’s female-health protocol in 90 days',
      'did not define “better,” publish comparative measurements, or report clinical outcomes',
      'not evidence that Tolo’s protocol is clinically superior',
      "confidence: 'low'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `Kate Tolo build-comparison signal should preserve: ${required}`);
    }
  });

  it('publishes the August 12–13 measurement and brain-clearance posts with evidence boundaries', () => {
    for (const required of [
      '2087620254797320493',
      '2087974099926831116',
      '2087979402831507514',
      'x-twitter-daily-2026-08-13.md',
      'x-twitter-daily-2026-08-14.md',
      '47-tube, 250 mL blood draw',
      'brain, skin, strength, balance, reaction-speed, and mobility tests',
      'Neither post supplied results or test-validity evidence',
      'unnamed mouse study',
      'no paper, human data, or translational safety evidence',
      'not a Blueprint intervention, demonstrated human therapy, or medical advice',
      "confidence: 'low'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `August measurement/research signals should preserve: ${required}`);
    }

    assert.match(protocolsSource, /47-tube, 250 mL blood draw[\s\S]*no assay list, results, diagnosis, clinical interpretation/, 'protocol guidance should keep the blood draw in the scale-and-methods lane');
    assert.match(protocolsSource, /brain-clearance post as an uncited, preclinical research lead[\s\S]*no named paper, human evidence, translational safety data/, 'longevity guidance should keep the brain-clearance post preclinical');
  });

  it('publishes the August 16 food-discipline post as attributed behavior framing, not a clinical judgment', () => {
    for (const required of [
      '2089036111545000149',
      'x-twitter-daily-2026-08-17.md',
      'accountable to biomarkers',
      'quest can become unhealthy',
      'personal self-description',
      'not a clinical diagnosis',
      "confidence: 'medium'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `food-discipline signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /dietary control[\s\S]*biomarker-governed[\s\S]*clinical assessment/i, 'opinion context should preserve both Johnson’s position and the clinical boundary');
    assert.match(algorithmicHealthSource, /August 16[\s\S]*changes his food protocol according to data[\s\S]*does not establish clinical appropriateness/i, 'algorithmic-health context should preserve the decision-loop signal and its limit');
  });

  it('publishes the August 18–19 eye-health and mRNA posts as attributed N=1 and research-watch claims', () => {
    for (const required of [
      '2089822905891000605',
      '2090212567235149828',
      '2089802500765548788',
      'https://x.com/bryan_johnson/status/2089822905891000605',
      'meibomian-gland dysfunction',
      'self-reported 30% improvement',
      'not reader eye-care guidance or medical advice',
      'names no trial, paper, or data',
      'not a Blueprint intervention, an available treatment, or medical advice',
      "confidence: 'low'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `August 18–19 signals should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /meibomian[\s\S]*probing[\s\S]*unsettled/i, 'opinion context should keep the MGD therapy-stack details and their limits together');
    assert.match(dashboardSectionsSource, /Interesting Times[\s\S]*media-reception/i, 'timeline should record the NYT podcast item as media reception');

    const blueprintProtocolSource = readFileSync(new URL('../src/content/knowledge/blueprint-protocol.md', import.meta.url), 'utf8');
    assert.match(blueprintProtocolSource, /August 18[\s\S]*meibography[\s\S]*four-therapy[\s\S]*not a validated eye-care protocol/i, 'blueprint-protocol page should extend the eye-health arc with its evidence boundary');

    const biomarkerProtocolsSource = readFileSync(new URL('../src/content/knowledge/biomarker-driven-longevity-protocols.md', import.meta.url), 'utf8');
    assert.match(biomarkerProtocolsSource, /August 18[\s\S]*organ-specific diagnosis[\s\S]*self-reported imaging/i, 'biomarker-protocols page should preserve the feedback-loop framing and its limit');
    assert.match(biomarkerProtocolsSource, /August 19[\s\S]*Phase 3[\s\S]*named no trial/i, 'biomarker-protocols page should keep the mRNA post in research watch');

    for (const required of ['Tumor-fingerprint mRNA therapy reaches Phase 3', 'Eye-health protocol']) {
      assert.match(protocolsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `protocol dossier should include card: ${required}`);
    }
  });

  it('publishes the August 20 dog-adoption post as an attributed observational claim with literature context', () => {
    for (const required of [
      '2090503911493022007',
      'https://x.com/bryan_johnson/status/2090503911493022007',
      '24% lower risk of dying early',
      'Kramer',
      '2019 meta-analysis',
      '2020 reappraisal',
      'confounder-adjusted estimates',
      'nonsignificant',
      'not a demonstrated causal effect',
      'confidence: \'low\'',
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `dog-adoption signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /24% lower risk of dying early[\s\S]*Kramer[\s\S]*nonsignificant[\s\S]*not a demonstrated causal effect/i, 'opinion context should pair the claim with the literature counterpoint');
    assert.match(dashboardSectionsSource, /Dog adoption framed with a 24% mortality-association statistic/, 'timeline should record the dog-adoption item');

    const dontDieSource = readFileSync(new URL('../src/content/knowledge/dont-die.md', import.meta.url), 'utf8');
    assert.match(dontDieSource, /August 20[\s\S]*Katara[\s\S]*24%[\s\S]*Kramer[\s\S]*nonsignificant[\s\S]*not a demonstrated causal effect/i, 'dont-die page should keep the claim and its literature boundary together');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /August 20[\s\S]*Katara[\s\S]*highest-engagement[\s\S]*contested adjustment[\s\S]*not a demonstrated causal effect/i, 'bryan-johnson page should record the dog post with its attribution boundary');
  });

  it('consolidates August 22–24 provenance onto the wiki daily captures', () => {
    assert.match(signalsSource, /x-twitter-daily-2026-08-23\.md/, 'source counts should rotate to the latest wiki capture');
    assert.match(signalsSource, /4 Aug 22–23 posts captured/, 'latest capture count should be shown');
    assert.match(signalsSource, /2 Aug 23–24 posts captured/, 'source counts should keep the August 23–24 capture');
    assert.match(signalsSource, /9 Aug 18–20 posts captured/, 'source counts should keep the August 18–20 capture');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-08-24-cycle-phase-cholesterol-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /raw\/articles\/bryan-johnson\/x-twitter-daily-2026-08-23\.md/, 'update page should cite the wiki daily capture');
    assert.match(updatePage, /raw\/articles\/bryan-johnson\/x-twitter-daily-2026-08-24\.md/, 'update page should cite the August 23–24 capture');
  });

  it('publishes the August 24 cycle-phase cholesterol thread as attributed claims with literature context', () => {
    for (const required of [
      'cycle-phase-cholesterol-claims',
      '2091983155700133977',
      'https://x.com/_katetolo/status/2091955753674543337',
      '19% cycle-dependent swing',
      'BioCycle',
      'Mumford et al., 2010',
      '14.3%',
      '7.9%',
      '~6% “mislabeled” figure does not precisely match',
      'not a directive to reinterpret lab results without a clinician',
      "confidence: 'medium'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `cycle-phase signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /follicular[\s\S]*BioCycle[\s\S]*does not precisely match[\s\S]*directive to reinterpret labs? (results )?without a clinician/i, 'opinion context should pair the claim with the literature boundary');
    assert.match(dashboardSectionsSource, /Cycle-phase cholesterol claims amplified into the female-protocol narrative/, 'timeline should record the cycle-phase cholesterol item');

    const biomarkerProtocolsSource = readFileSync(new URL('../src/content/knowledge/biomarker-driven-longevity-protocols.md', import.meta.url), 'utf8');
    assert.match(biomarkerProtocolsSource, /August 24[\s\S]*follicular[\s\S]*BioCycle[\s\S]*Mumford et al\., 2010[\s\S]*not a directive to reinterpret lab results without a clinician/i, 'biomarker-protocols page should keep the claim and its literature boundary together');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /August 24[\s\S]*check your girl.s blood work[\s\S]*BioCycle[\s\S]*not medical advice/i, 'bryan-johnson page should record the quote-post with its attribution boundary');
    assert.match(bryanJohnsonSource, /August 22[\s\S]*biggest villain[\s\S]*rhetorical restatement/i, 'bryan-johnson page should record the birthday-window allegory as rhetoric');

    const dontDieSource = readFileSync(new URL('../src/content/knowledge/dont-die.md', import.meta.url), 'utf8');
    assert.match(dontDieSource, /August 22[\s\S]*biggest villain[\s\S]*rhetorical restatement[\s\S]*personal chronology/i, 'dont-die page should keep the allegory and its chronology boundary together');
  });

  it('publishes the August 25 interval-training mortality claim as attributed exercise guidance, not a prescription', () => {
    for (const required of [
      'interval-training-mortality-claim',
      '2092230490581574033',
      'https://x.com/bryan_johnson/status/2092230490581574033',
      'Helgerud et al., 2007',
      'Kodama et al., 2009',
      '13% lower all-cause mortality risk per additional MET',
      'no trial has measured mortality outcomes from eight weeks of intervals',
      'not a demonstrated 8-week mortality outcome, an exercise prescription, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `interval-training signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /Helgerud[\s\S]*Kodama[\s\S]*not a demonstrated 8-week mortality outcome, an exercise prescription, or medical advice/i, 'opinion context should pair the protocol claim with the literature boundary');
    assert.match(dashboardSectionsSource, /Interval-training protocol posted with an 11% mortality-reduction claim/, 'timeline should record the interval-training item');

    const biomarkerProtocolsSource = readFileSync(new URL('../src/content/knowledge/biomarker-driven-longevity-protocols.md', import.meta.url), 'utf8');
    assert.match(biomarkerProtocolsSource, /August 25[\s\S]*Helgerud et al\., 2007[\s\S]*Kodama et al\., 2009[\s\S]*not a demonstrated 8-week mortality outcome, an exercise prescription, or medical advice/i, 'biomarker-protocols page should keep the exercise claim and its literature boundary together');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /August 25[\s\S]*Norwegian 4×4[\s\S]*no trial has measured mortality outcomes[\s\S]*exercise prescription, or medical advice/i, 'bryan-johnson page should record the interval-training post with its attribution boundary');

    assert.match(protocolsSource, /interval-training post as an attributed exercise claim, not a prescription[\s\S]*Helgerud et al\. 2007[\s\S]*Kodama et al\. 2009/, 'protocol guidance should keep the interval-training claim in the attributed lane');
  });

  it('publishes the August 26 LDL claim with both unnamed studies identified and bounded', () => {
    for (const required of [
      'ldl-cholesterol-actionability-claim',
      '2092597711543632216',
      'https://x.com/bryan_johnson/status/2092597711543632216',
      'one of the most actionable things from a blood draw',
      'Sabatine et al., 2016',
      'https://doi.org/10.1001/jama.2016.13985',
      'Jenkins et al., 2011',
      'https://doi.org/10.1001/jama.2011.1202',
      '−13.1% to −13.8% LDL',
      'the post names neither study',
      'trial-population relative effect',
      'not a lab-interpretation directive, a diet prescription, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `LDL signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /Sabatine[\s\S]*Jenkins[\s\S]*trial-population relative effect[\s\S]*not medical advice/i, 'opinion context should pair the LDL claim with named sources and the boundary');
    assert.match(dashboardSectionsSource, /LDL framed as .one of the most actionable things from a blood draw./, 'timeline should record the LDL item');

    const biomarkerProtocolsSource = readFileSync(new URL('../src/content/knowledge/biomarker-driven-longevity-protocols.md', import.meta.url), 'utf8');
    assert.match(biomarkerProtocolsSource, /August 26[\s\S]*Sabatine et al\., 2016[\s\S]*Jenkins et al\., 2011[\s\S]*LDL interpretation belongs with a clinician[\s\S]*not a lab-interpretation directive, a diet prescription, or medical advice/i, 'biomarker-protocols page should keep the LDL claim and its literature boundary together');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /August 26[\s\S]*Sabatine et al\., 2016[\s\S]*Jenkins et al\., 2011[\s\S]*not an individual guarantee or a lab-interpretation directive[\s\S]*not medical advice/i, 'bryan-johnson page should record the LDL post with its attribution boundary');

    assert.match(protocolsSource, /LDL post as an attributed cholesterol claim[\s\S]*Sabatine et al\. 2016[\s\S]*Jenkins et al\. 2011[\s\S]*not individual guarantees or a lab-interpretation directive/, 'protocol guidance should keep the LDL claim in the attributed lane');
  });

  it('publishes the August 27 nighttime-erection biomarker claim as attributed N=1 material, not monitoring guidance', () => {
    for (const required of [
      'nte-tadalafil-biomarker-claim',
      '2093061998468903267',
      'https://x.com/bryan_johnson/status/2093061998468903267',
      'tier 1 longevity biomarker',
      '2x risk of heart attack and stroke',
      'daily tadalafil 5 mg',
      'Vlachopoulos et al., 2011',
      'https://doi.org/10.1016/j.jacc.2011.06.024',
      'RR 1.48 for CVD, 1.35 for stroke',
      'Krimpen',
      'https://pubmed.ncbi.nlm.nih.gov/17728804/',
      'stronger than the meta-analytic averages',
      'consumer NTE scores are not a validated clinical risk tool',
      'prescription medication requiring clinician oversight',
      'not a validated risk prediction, a monitoring recommendation, or medical advice',
      "confidence: 'low'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `NTE signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /Vlachopoulos[\s\S]*Krimpen[\s\S]*stronger than the meta-analytic averages[\s\S]*prescription medication requiring clinician oversight/i, 'opinion context should pair the NTE claim with the literature boundary');
    assert.match(dashboardSectionsSource, /Nighttime-erection .personal best. published as a tier-1-biomarker claim/, 'timeline should record the NTE item');

    const biomarkerProtocolsSource = readFileSync(new URL('../src/content/knowledge/biomarker-driven-longevity-protocols.md', import.meta.url), 'utf8');
    assert.match(biomarkerProtocolsSource, /August 27[\s\S]*Vlachopoulos et al\., 2011[\s\S]*Krimpen[\s\S]*not a validated risk prediction, a monitoring recommendation, or medical advice/i, 'biomarker-protocols page should keep the NTE claim and its literature boundary together');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /August 27[\s\S]*Vlachopoulos et al\., 2011[\s\S]*Krimpen[\s\S]*not a validated risk prediction, a monitoring recommendation, or medical advice/i, 'bryan-johnson page should record the NTE post with its attribution boundary');

    assert.match(protocolsSource, /nighttime-erection post as an attributed N=1 biomarker claim[\s\S]*Vlachopoulos et al\. 2011[\s\S]*Krimpen[\s\S]*requiring clinician oversight/, 'protocol guidance should keep the NTE claim in the attributed lane');
  });

  it('publishes the August 29 NTE age-decline tables as attributed normative-data claims, not reference ranges', () => {
    for (const required of [
      'nte-age-decline-claim',
      '2093698799172829255',
      'https://x.com/bryan_johnson/status/2093698799172829255',
      'Age 20: 190 min, Age 50: 103 min, Age 60: 81 min, Age 75+: 50 min',
      'Karacan et al., 1975',
      'https://doi.org/10.1176/ajp.132.9.932',
      'Schiavi et al., 1988',
      'https://doi.org/10.1093/geronj/43.5.m146',
      'Horita & Kumamoto, 1989',
      '189.6 min',
      'intermediate bins (103/81/50 min) match no single published cohort',
      'Consumer NTE scores are still not a validated clinical risk tool',
      'not a validated risk prediction, a monitoring recommendation, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `NTE age-decline signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /Karacan[\s\S]*Schiavi[\s\S]*Horita[\s\S]*intermediate bins match no single published cohort[\s\S]*not a validated risk prediction, a monitoring recommendation, or medical advice/i, 'opinion context should pair the age-decline claim with the normative-literature boundary');
    assert.match(dashboardSectionsSource, /NTE-by-age decline tables posted without naming the normative literature/, 'timeline should record the NTE age-decline item');

    const biomarkerProtocolsSource = readFileSync(new URL('../src/content/knowledge/biomarker-driven-longevity-protocols.md', import.meta.url), 'utf8');
    assert.match(biomarkerProtocolsSource, /August 29[\s\S]*Karacan et al\., 1975[\s\S]*Schiavi et al\., 1988[\s\S]*Horita & Kumamoto, 1989[\s\S]*not a validated risk prediction, a monitoring recommendation, or medical advice/i, 'biomarker-protocols page should keep the age-decline claim and its literature boundary together');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /August 28–29[\s\S]*190 minutes at age 20[\s\S]*Karacan[\s\S]*Horita & Kumamoto, 1989[\s\S]*not a risk prediction or medical advice/i, 'bryan-johnson page should record the age-decline arc with its attribution boundary');

    assert.match(protocolsSource, /NTE-by-age decline tables as an attributed normative-data claim[\s\S]*Karacan et al\. 1975[\s\S]*Schiavi et al\. 1988[\s\S]*Horita & Kumamoto 1989[\s\S]*not a validated risk prediction or monitoring recommendation/, 'protocol guidance should keep the age-decline claim in the attributed lane');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-08-29-nte-age-decline-claim-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /knowledge\/raw\/x\/2026-08-30\/2026-08-30-bryan-johnson-batch\.md/, 'update page should cite the August 30 capture');
    assert.match(updatePage, /dunk-training strength PR/, 'update page should document the dunk-post skip decision');
    assert.match(updatePage, /three prior dunk-post skip decisions \(July 25, August 2, and August 18\)/, 'update page should state the accurate three-decision dunk skip history');
    assert.doesNotMatch(updatePage, /four prior dunk-post skip decisions \(August 2, 18, 19/, 'update page must not repeat the phantom August 19 dunk date');
  });

  it('publishes the August 30 Kate Tolo cycle readout and Kernel brain-scan percentiles as attributed claims', () => {
    for (const required of [
      'kate-tolo-measured-cycle-readout',
      '2094160047253369203',
      '408 minutes of Kernel brain data',
      '48,960 core-temperature readings',
      '14 million data points',
      'the world’s most measured woman',
      'attributed N=1 program readout',
      'not completed female-health evidence, a representative protocol, or medical advice',
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `Kate Tolo cycle signal should preserve: ${required}`);
    }

    for (const required of [
      'kernel-brain-scan-percentile-claims',
      '2094112145357291863',
      'amygdala 95th',
      'putamen 99th',
      'caudate 97th',
      'frontal gray matter at the 78th percentile',
      'Draganski et al., 2004',
      'https://doi.org/10.1038/427311a',
      'Colcombe et al., 2006',
      'https://doi.org/10.1093/gerona/61.11.1166',
      'the post names no study',
      'speculative for my n of 1 context',
      'not a validated brain-health metric, evidence that his protocol grew his frontal cortex, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `Kernel brain-scan signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /amygdala 95th[\s\S]*putamen 99th[\s\S]*Draganski et al\., 2004[\s\S]*Colcombe et al\., 2006[\s\S]*not a validated brain-health metric, evidence that his protocol grew his frontal cortex, or medical advice/i, 'opinion context should pair the brain-percentile claim with the plasticity-literature boundary');
    assert.match(dashboardSectionsSource, /most measured menstrual cycle in history[\s\S]*48,960 core-temperature readings[\s\S]*attributed N=1 program readout/i, 'timeline should record the Kate Tolo cycle readout');
    assert.match(dashboardSectionsSource, /Kernel brain-scan percentiles published as a personality operating manual/, 'timeline should record the Kernel brain-scan item');

    const kernelPageSource = readFileSync(new URL('../src/content/knowledge/kernel.md', import.meta.url), 'utf8');
    assert.match(kernelPageSource, /August 2026 percentile post[\s\S]*Draganski et al\., 2004[\s\S]*Colcombe et al\., 2006[\s\S]*not a validated brain-health metric/i, 'kernel knowledge page should connect the percentile post to the brain-measurement thesis with its boundary');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On August 30[\s\S]*most measured menstrual cycle in history[\s\S]*48,960 core-temperature readings[\s\S]*Draganski et al\., 2004[\s\S]*Colcombe et al\., 2006[\s\S]*not a validated brain-health metric/i, 'bryan-johnson page should record the August 30 arc with its attribution boundary');

    const biomarkerProtocolsSource = readFileSync(new URL('../src/content/knowledge/biomarker-driven-longevity-protocols.md', import.meta.url), 'utf8');
    assert.match(biomarkerProtocolsSource, /On August 30, the measurement loop moved to the brain[\s\S]*Draganski et al\., 2004[\s\S]*Colcombe et al\., 2006[\s\S]*not a validated brain-health metric/i, 'biomarker-protocols page should keep the brain-scan claim and its literature boundary together');

    assert.match(protocolsSource, /Kernel brain-scan percentile post as an attributed self-report[\s\S]*Draganski et al\. 2004[\s\S]*Colcombe et al\. 2006[\s\S]*not a brain-health metric, evidence the protocol grew his frontal cortex, or medical advice/, 'protocol guidance should keep the brain-scan claim in the attributed lane');
    assert.match(protocolsSource, /Brain-scan percentiles[\s\S]*personality operating manual/, 'protocol dossier should carry a brain-scan percentile card');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-08-30-kate-tolo-kernel-brain-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /knowledge\/raw\/x\/2026-08-31\/2026-08-31-bryan-johnson-batch\.md/, 'update page should cite the August 31 capture');
    assert.match(updatePage, /son-photo identity post/, 'update page should document the low-signal skip decisions');
    assert.match(updatePage, /Rutger Bregman technology-alarm quote-post/, 'update page should document the Bregman skip decision');
  });

  it('publishes the September 2 "I am 18", timed blood-collection, and caffeine-forensics posts as attributed claims', () => {
    for (const required of [
      'eighteen-year-old-multi-system-claims',
      '2094944302900367425',
      'https://x.com/bryan_johnson/status/2094944302900367425',
      'fourteen systems',
      'sleep quality, erection function, fertility, resting heart rate, vascular health, cardiovascular health, blood pressure, metabolic health, blood glucose control, bone mineral density, muscle, fat',
      'hearing and somatic mutations',
      'the first rep',
      'no dataset, assay methods, reference cohort, or comparison standard',
      'not evidence of system-by-system youthful equivalence, a promise readers can replicate the result, or medical advice',
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `"I am 18" signal should preserve: ${required}`);
    }

    for (const required of [
      'kate-tolo-timed-blood-collection',
      '2094516331903340742',
      'https://x.com/bryan_johnson/status/2094516331903340742',
      'six-hour collection window',
      '7 mL of menstrual blood',
      '35-day delay',
      'frontier science',
      'not a validated diagnostic workflow, evidence the sample is scientifically useful, or medical advice',
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `blood-collection signal should preserve: ${required}`);
    }

    for (const required of [
      'caffeine-forensics-injury-risk-claim',
      '2095236652918812756',
      'https://x.com/bryan_johnson/status/2095236652918812756',
      'increase injury risk by 70-130%',
      '~75 dBA cafe background',
      '−3 dB signal-to-noise ratio',
      '~1-in-8 cafe order error rate',
      '~55% chance the barista recognized him',
      'Milewski et al., 2014',
      'https://doi.org/10.1097/BPO.0000000000000151',
      'von Rosen et al., 2017',
      'https://doi.org/10.1111/sms.12855',
      'not a validated acute-injury statistic, sleep guidance, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), `caffeine-forensics signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /indistinguishable from an 18-year-old[\s\S]*no dataset, assay methods, or reference cohort[\s\S]*not evidence of youthful equivalence, a replication promise, or medical advice/i, 'opinion context should pair the "I am 18" claim with its boundary');
    assert.match(dashboardSectionsSource, /fourteen systems claimed indistinguishable from an 18-year-old/i, 'timeline should record the "I am 18" item');
    assert.match(dashboardSectionsSource, /Milewski[\s\S]*von Rosen[\s\S]*not a validated acute-injury statistic or medical advice/i, 'opinion context should pair the injury figure with the sleep/injury literature');
    assert.match(dashboardSectionsSource, /six-hour global logistics event/i, 'timeline should record the timed blood collection');
    assert.match(dashboardSectionsSource, /Cycle start becomes a six-hour global logistics event/, 'timeline should record the blood-collection item');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On September 1–2[\s\S]*in many ways, I am 18[\s\S]*hearing and somatic mutations[\s\S]*not evidence of system-by-system youthful equivalence, a replication promise, or medical advice/i, 'bryan-johnson page should record the September arc with its attribution boundary');

    const algorithmicHealthPage = readFileSync(new URL('../src/content/knowledge/algorithmic-health.md', import.meta.url), 'utf8');
    assert.match(algorithmicHealthPage, /On September 1–2[\s\S]*sound meter[\s\S]*Milewski et al\., 2014[\s\S]*von Rosen et al\., 2017[\s\S]*none of it is sleep guidance or medical advice/i, 'algorithmic-health page should keep the forensic detail and literature boundary together');

    const biomarkerProtocolsSource = readFileSync(new URL('../src/content/knowledge/biomarker-driven-longevity-protocols.md', import.meta.url), 'utf8');
    assert.match(biomarkerProtocolsSource, /On September 2[\s\S]*in many ways, I am 18[\s\S]*no dataset, assay list, reference cohort[\s\S]*not evidence of youthful equivalence, a replication promise, or medical advice/i, 'biomarker-protocols page should keep the outcome claim and its boundary together');

    assert.match(protocolsSource, /caffeine-mistake chronology as an algorithmic-health example[\s\S]*Milewski et al\. 2014[\s\S]*von Rosen et al\. 2017[\s\S]*not reader sleep or training guidance/, 'sleep protocol guidance should keep the caffeine chronology in the attributed lane');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-09-03-i-am-18-claims-caffeine-forensics-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /knowledge\/raw\/x\/2026-09-03\/2026-09-03-bryan-johnson-batch\.md/, 'update page should cite the September 3 capture');
    assert.match(updatePage, /dunk-training posts/, 'update page should document the dunk-post skip decision');
    assert.match(updatePage, /four prior dunk-post skip decisions \(July 25, August 2, 18, and 28\)/, 'update page should state the accurate four-decision dunk skip history');
    assert.doesNotMatch(updatePage, /19, 28, 29\)/, 'update page must not repeat the phantom dunk dates');
    assert.doesNotMatch(updatePage, /six prior dunk/, 'update page must not claim six prior dunk skips');
  });

  it('publishes the September 4 Eight Sleep sleep-fingerprint announcement as an attributed product claim with verified preprint context', () => {
    for (const required of [
      'eight-sleep-sleep-fingerprint-model',
      '2095675388810936586',
      'https://x.com/bryan_johnson/status/2095675388810936586',
      'https://arxiv.org/abs/2606.07692',
      'BCG-FM',
      '2.04 million hours of bed-sensor ballistocardiography from 136,575 participants',
      '3.26 years',
      '92.5% Rank-1 identity retrieval',
      '0.852 for diabetes',
      '0.822 for heart failure',
      '0.792 for sleep apnea',
      'self-reported',
      'not peer-reviewed',
      'has no corresponding comparison in the preprint',
      'a research milestone, not a diagnostic device',
      'not a validated diagnostic, a reader health claim, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.match(signalsSource, new RegExp(required.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&'), 'i'), `Eight Sleep signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /arXiv:2606\.07692[\s\S]*3\.26 years[\s\S]*not a validated diagnostic, a reader health claim, or medical advice/i, 'opinion context should pair the Eight Sleep claim with the preprint boundary');
    assert.match(dashboardSectionsSource, /Eight Sleep .sleep fingerprint. model announced as a biological-age product/, 'timeline should record the Eight Sleep item');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On September 4[\s\S]*arXiv:2606\.07692[\s\S]*not a validated diagnostic, a purchasing signal, or medical advice/i, 'bryan-johnson page should record the Eight Sleep announcement with its attribution boundary');

    const biomarkerProtocolsSource = readFileSync(new URL('../src/content/knowledge/biomarker-driven-longevity-protocols.md', import.meta.url), 'utf8');
    assert.match(biomarkerProtocolsSource, /On September 4[\s\S]*arXiv:2606\.07692[\s\S]*not a validated diagnostic, clinical risk tool, purchasing guidance, or medical advice/i, 'biomarker-protocols page should keep the Eight Sleep claim and its preprint boundary together');

    const algorithmicHealthPage = readFileSync(new URL('../src/content/knowledge/algorithmic-health.md', import.meta.url), 'utf8');
    assert.match(algorithmicHealthPage, /On September 4[\s\S]*Autonomous Health[\s\S]*arXiv:2606\.07692[\s\S]*not a validated ambient diagnostic/i, 'algorithmic-health page should record the Autonomous Health instantiation with its boundary');

    assert.match(protocolsSource, /Eight Sleep .sleep fingerprint. announcement as an attributed product-launch and research claim[\s\S]*arXiv:2606\.07692[\s\S]*not a diagnostic device/, 'sleep protocol guidance should keep the Eight Sleep claim in the attributed lane');
    assert.match(protocolsSource, /label: 'Sleep fingerprint'/, 'sleep protocol dossier should carry a sleep-fingerprint card');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-09-06-eight-sleep-sleep-fingerprint-model-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /knowledge\/raw\/x\/2026-09-05\/2026-09-05-bryan-johnson-batch\.md/, 'update page should cite the September 5 capture');
    assert.match(updatePage, /five prior dunk-post skip decisions \(July 25, August 2, 18, 28, and September 1\)/, 'update page should state the accurate five-decision dunk skip history');
  });

  it('publishes the September 29 altitude wearable readout as an attributed N=1 with verified literature direction', () => {
    for (const required of [
      'altitude-wearable-dips',
      '2104962827073040874',
      'https://x.com/bryan_johnson/status/2104962827073040874',
      'https://doi.org/10.5665/sleep.3242',
      'https://doi.org/10.1371/journal.pone.0070081',
      'Latshang et al., Sleep 2013',
      'AHI 4.6/h at 490 m to 13.1/h',
      '96%→90%',
      'proprietary wearable-index deltas',
      'acclimatization by the second night',
      'not evidence that moderate-altitude travel is harmful, a travel or sleep recommendation, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.match(signalsSource, new RegExp(required, 'i'), `altitude signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /Latshang[^]*10[.]5665\/sleep[.]3242[^]*not evidence moderate-altitude travel is harmful, travel or sleep guidance, or medical advice/i, 'timeline should pair the altitude claim with the literature boundary');
    assert.match(dashboardSectionsSource, /Altitude trip quantified as wearable deltas/, 'timeline should record the altitude item');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On September 29[^]*Latshang et al[.,]+ Sleep 2013[^]*not evidence that moderate-altitude travel is harmful, travel or sleep guidance, or medical advice/i, 'bryan-johnson page should record the altitude post with its attribution boundary');

    const biomarkerProtocolsSource = readFileSync(new URL('../src/content/knowledge/biomarker-driven-longevity-protocols.md', import.meta.url), 'utf8');
    assert.match(biomarkerProtocolsSource, /On September 29[^]*10[.]5665\/sleep[.]3242[^]*not evidence that moderate-altitude travel is harmful, a travel or sleep recommendation, or medical advice/i, 'biomarker-protocols page should keep the altitude claim and its literature boundary together');

    const algorithmicHealthPage = readFileSync(new URL('../src/content/knowledge/algorithmic-health.md', import.meta.url), 'utf8');
    assert.match(algorithmicHealthPage, /On September 29[^]*Latshang et al[.,]+ Sleep 2013[^]*not polysomnography[^]*not evidence that moderate-altitude travel is harmful/i, 'algorithmic-health page should record the altitude observation with its boundary');

    assert.match(protocolsSource, /altitude readout as an attributed N=1 wearable observation, not travel or sleep guidance[^]*Latshang et al[.,]+ Sleep 2013[^]*10[.]1371\/journal[.]pone[.]0070081/, 'sleep protocol guidance should keep the altitude claim in the attributed lane');
    assert.match(protocolsSource, /label: 'Altitude N=1'/, 'sleep protocol dossier should carry an altitude card');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-09-30-altitude-wearable-deltas-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /knowledge\/raw\/x\/2026-09-30\/2026-09-30-bryan-johnson-batch[.]md/, 'update page should cite the September 30 capture');
    assert.match(updatePage, /no gap[^]*Johnson posted nothing September 26/, 'update page should state the verified no-gap audit result');
  });

  it('publishes the September 30 sea-level rebound post as an attributed N=1 epilogue with verified descent literature', () => {
    for (const required of [
      'altitude-sea-level-rebound',
      '2105304207083573462',
      'https://x.com/bryan_johnson/status/2105304207083573462',
      'https://doi.org/10.1007/s44470-026-00128-1',
      'Deflorin et al., J Clin Sleep Med',
      'time under 90% oxygen saturation 5→1 min',
      'AHI 14.2→9.2/h',
      '93.8%→95.2%',
      'altitude residents descending',
      'not evidence of a rebound effect, travel or sleep guidance, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.match(signalsSource, new RegExp(required, 'i'), `rebound signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /Deflorin[^]*10[.]1007\/s44470-026-00128-1[^]*not evidence of a rebound effect, travel or sleep guidance, or medical advice/i, 'timeline should pair the rebound claim with the literature boundary');
    assert.match(dashboardSectionsSource, /Sea-level rebound quantified/, 'timeline should record the rebound item');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On September 30[^]*Deflorin et al[.,]+ J Clin Sleep Med[^]*10[.]1007\/s44470-026-00128-1[^]*not evidence of a rebound effect, travel or sleep guidance, or medical advice/i, 'bryan-johnson page should record the rebound post with its attribution boundary');

    const biomarkerProtocolsSource = readFileSync(new URL('../src/content/knowledge/biomarker-driven-longevity-protocols.md', import.meta.url), 'utf8');
    assert.match(biomarkerProtocolsSource, /On September 30[^]*10[.]1007\/s44470-026-00128-1[^]*not evidence of a rebound effect, a travel or sleep recommendation, or medical advice/i, 'biomarker-protocols page should keep the rebound claim and its literature boundary together');

    const algorithmicHealthPage = readFileSync(new URL('../src/content/knowledge/algorithmic-health.md', import.meta.url), 'utf8');
    assert.match(algorithmicHealthPage, /On September 30[^]*Deflorin et al[.,]+ J Clin Sleep Med[^]*not polysomnography|On September 30[^]*Deflorin et al[.,]+ J Clin Sleep Med[^]*instrument problem in reverse/i, 'algorithmic-health page should record the rebound observation with its boundary');

    assert.match(protocolsSource, /sea-level rebound post as the attributed epilogue to the altitude readout, not evidence of a rebound effect[^]*Deflorin et al[.,]+ J Clin Sleep Med[^]*10[.]1007\/s44470-026-00128-1/, 'sleep protocol guidance should keep the rebound claim in the attributed lane');
    assert.match(protocolsSource, /label: 'Altitude rebound'/, 'sleep protocol dossier should carry a rebound card');
    assert.match(signalsSource, /1 Sep 30 post captured · knowledge\/raw\/x\/2026-10-01 bryan-johnson-batch/, 'source counts should rotate to the October 1 capture');
    assert.match(signalsSource, /194 Aug 14–Sep 30 posts reviewed/, 'audit window should extend to September 30');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-10-01-sea-level-rebound-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /knowledge\/raw\/x\/2026-10-01\/2026-10-01-bryan-johnson-batch[.]md/, 'update page should cite the October 1 capture');
    assert.match(updatePage, /no gap[^]*the September 30 14:30 UTC rebound post is the newest item/, 'update page should state the verified no-gap audit result');
  });

  it('publishes the October 1 cognitive-light-cone posts as an attributed Don’t Die ideology formulation with verified origin and budget context', () => {
    for (const required of [
      'cognitive-light-cone-ideology',
      '2105756629530542105',
      'https://x.com/bryan_johnson/status/2105756629530542105',
      'https://x.com/bryan_johnson/status/2105762956646449427',
      'https://doi.org/10.3389/fpsyg.2019.02688',
      'The Computational Boundary of a Self',
      'Frontiers in Psychology, 2019',
      'dedicated geroscience request is $25.0 million in the FY2027',
      '0.05% of NIH’s roughly $48 billion',
      '$342.3 million in FY2025',
      'thermodynamic entropy',
      'not an established species-level metric, a funding recommendation, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `light-cone signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /Cognitive light cone[^]*10[.]3389\/fpsyg[.]2019[.]02688[^]*not an established species-level metric, a funding recommendation, or medical advice/i, 'timeline should pair the light-cone claim with the origin and budget boundary');
    assert.match(dashboardSectionsSource, /cognitive light cone.*becomes a Don’t Die species metric/i, 'timeline should record the light-cone item');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 1[^]*10[.]3389\/fpsyg[.]2019[.]02688[^]*not an established species-level metric, a funding recommendation, or medical advice/i, 'bryan-johnson page should record the light-cone post with its attribution boundary');

    const dontDieSource = readFileSync(new URL('../src/content/knowledge/dont-die.md', import.meta.url), 'utf8');
    assert.match(dontDieSource, /On October 1[^]*10[.]3389\/fpsyg[.]2019[.]02688[^]*not an established species-level metric, a funding recommendation, or medical advice/i, 'dont-die page should record the ideology formulation with its boundary');

    assert.match(signalsSource, /30 Sep 17–Oct 1 posts reviewed/, 'audit window should cover this pass');
    assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-10-02-cognitive-light-cone-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /knowledge\/raw\/x\/2026-10-01\/2026-10-01-bryan-johnson-batch[.]md/, 'update page should cite the October 1 capture');
    assert.match(updatePage, /Skipped the @jgebbia post/, 'update page should document the off-topic skip decision');
  });

  it('publishes the October 2 Petit Le Mans posts as an attributed algorithmic-health method export with verified racing context', () => {
    for (const required of [
      'petit-le-mans-biomarker-review',
      '2106113593481609361',
      'https://x.com/bryan_johnson/status/2106101026646339833',
      'https://x.com/bryan_johnson/status/2106113593481609361',
      'https://x.com/bryan_johnson/status/2106118709568016883',
      'reviewing Tobi’s performance via biomarkers',
      'No. 11 TDS Racing ORECA LMP2 07',
      'Motul Petit Le Mans',
      'https://doi.org/10.1519/JSC.0000000000002268',
      '159–170 bpm',
      '0.6 L/h',
      'announced, not published',
      'not evidence that biomarker review improves driving performance, a training or hydration protocol, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `petit-le-mans signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /reviewing Tobi’s performance via biomarkers[^]*not evidence that biomarker review improves driving performance, a training or hydration protocol, or medical advice/i, 'timeline should pair the method-export claim with its boundary');
    assert.match(dashboardSectionsSource, /Algorithmic health applied to someone else/i, 'timeline should record the Petit Le Mans item');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 2[^]*10[.]1519\/JSC[.]0000000000002268[^]*not evidence that biomarker review improves driving performance, a training or hydration protocol, or medical advice/i, 'bryan-johnson page should record the Petit Le Mans method export with its boundary');

    const algorithmicHealthPage = readFileSync(new URL('../src/content/knowledge/algorithmic-health.md', import.meta.url), 'utf8');
    assert.match(algorithmicHealthPage, /On October 2[^]*reviewing Tobi’s performance via biomarkers[^]*not evidence that biomarker review improves driving performance, a training or hydration protocol, or medical advice/i, 'algorithmic-health page should record the method export with its boundary');

    const braintreeSource = readFileSync(new URL('../src/content/knowledge/braintree.md', import.meta.url), 'utf8');
    assert.match(braintreeSource, /first customers[^]*37signals[^]*Treat the “first customers” ordering as Johnson’s attribution/, 'braintree page should record the first-customers attribution with its verifiable fact');

    assert.match(signalsSource, /30 Sep 18–Oct 2 posts reviewed/, 'audit window should cover this pass');
    assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-10-03-petit-le-mans-biomarker-review-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /IMSA’s official entry list/, 'update page should document the entry-list verification');
    assert.match(updatePage, /folded into the braintree knowledge page/, 'update page should document the Braintree handling decision');
  });

  it('publishes the October 3 race-day posts as attributed claims with verified neuroscience and physiology context', () => {
    for (const required of [
      'petit-le-mans-race-day-blood-draw',
      '2106505132729119179',
      'racing-cognitive-enhancement-claims',
      '2106404568401682468',
      'https://x.com/bryan_johnson/status/2106401417707569368',
      'I collected Tobi’s blood before and after his 2.5 hr race',
      'It’s deep molecular profiling',
      '715 lbs of force',
      'roughly triple the ~0.6 L/h',
      'https://doi.org/10.1038/nature12486',
      'https://doi.org/10.1371/journal.pone.0077764',
      'https://doi.org/10.3389/fnhum.2014.00888',
      'NeuroRacer',
      'unable to separate training from selection',
      'not evidence that molecular profiling of drivers is novel or useful',
      'not evidence that racing is a cognitive-enhancement intervention, a brain-training recommendation, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `race-day signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /The racing experiment runs[^]*not evidence that molecular profiling of drivers is novel or useful[^]*or medical advice/i, 'timeline should pair the race-day claim with its boundary');
    assert.match(dashboardSectionsSource, /The racing experiment runs/i, 'timeline should record the race-day item');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 3, race day[^]*10[.]1038\/nature12486[^]*not evidence that molecular profiling of drivers is novel or useful[^]*or medical advice/i, 'bryan-johnson page should record the race-day experiment with its boundary');

    const algorithmicHealthPage = readFileSync(new URL('../src/content/knowledge/algorithmic-health.md', import.meta.url), 'utf8');
    assert.match(algorithmicHealthPage, /On October 3, race day[^]*10[.]1371\/journal[.]pone[.]0077764[^]*not evidence that molecular profiling of drivers is novel or useful[^]*or medical advice/i, 'algorithmic-health page should record the race-day experiment with its boundary');

    assert.match(signalsSource, /50 Sep 11–Oct 4 posts reviewed/, 'audit window should cover this pass');
    assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-10-04-petit-le-mans-race-day-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /50 posts spanning September 11–October 3/, 'update page should document the audit window');
    assert.match(updatePage, /10[.]1038\/nature12486/, 'update page should document the NeuroRacer verification');
    assert.match(updatePage, /compression, not a measured count/, 'update page should document the neural-efficiency compression boundary');
  });

  it('publishes the October 4 road-trip epilogue as an attributed behavior statement closing a measured arc', () => {
    for (const required of [
      'road-trip-order-restored-epilogue',
      '2106802267391393807',
      'https://x.com/bryan_johnson/status/2106802267391393807',
      'Order has been restored',
      'I crave the discomfort',
      'ten days inclusive',
      'arc’s only unquantified',
      'identity language',
      'not evidence that the five-hour routine produces its claimed benefits, a reader routine, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `epilogue signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /Order has been restored[^]*not evidence that the five-hour routine produces its claimed benefits, a reader routine, or medical advice/i, 'timeline should pair the epilogue statement with its boundary');
    assert.match(dashboardSectionsSource, /Ten-day road trip ends at home/i, 'timeline should record the epilogue item');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 4[^]*Order has been restored[^]*not evidence that the five-hour routine produces its claimed benefits, a reader routine, or medical advice/i, 'bryan-johnson page should record the epilogue with its boundary');

    const algorithmicHealthPage = readFileSync(new URL('../src/content/knowledge/algorithmic-health.md', import.meta.url), 'utf8');
    assert.match(algorithmicHealthPage, /On October 4[^]*Order has been restored[^]*not evidence that the five-hour routine produces its claimed benefits, a reader routine, or medical advice/i, 'algorithmic-health page should record the epilogue with its boundary');

    assert.match(signalsSource, /50 Sep 11–Oct 4 posts reviewed/, 'audit window should cover this pass');
    assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-10-05-road-trip-epilogue-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /50 posts spanning September 11–October 4/, 'update page should document the audit window');
    assert.match(updatePage, /ten days inclusive/, 'update page should document the arithmetic check');
  });

  it('publishes the October 5 race readout as an attributed narrative with the blood panel still unpublished', () => {
    for (const required of [
      'petit-le-mans-biomarker-results',
      '2106927047134343298',
      'https://x.com/bryan_johnson/status/2106927047134343298',
      '171 bpm',
      '4.6% of body mass',
      '41 breaths/min',
      'already at 136 bpm thirty minutes before the race',
      'fastest race lap on lap 88 at 1:15.359',
      'https://doi.org/10.1249/MSS.0000000000001682',
      'Wittbrodt',
      'reaction-time-specific effects nonsignificant',
      'still have no panel, method, or result',
      'wearable-and-telemetry narrative',
      'not evidence that biomarker review improves driving performance, a hydration strategy, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `race readout signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /A four-post day[^]*not evidence that biomarker review improves driving performance[^]*or medical advice/i, 'timeline should pair the October 5 cluster with its boundary');
    assert.match(dashboardSectionsSource, /A four-post day/i, 'timeline should record the October 5 cluster item');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 5–6[^]*10[.]1249\/MSS[.]0000000000001682[^]*not evidence that biomarker review improves driving performance[^]*or medical advice/i, 'bryan-johnson page should record the cluster with its boundary');

    const algorithmicHealthPage = readFileSync(new URL('../src/content/knowledge/algorithmic-health.md', import.meta.url), 'utf8');
    assert.match(algorithmicHealthPage, /On October 5, the method-export loop closed its narrative[^]*10[.]1249\/MSS[.]0000000000001682[^]*not evidence that biomarker review improves driving performance, a hydration strategy, or medical advice/i, 'algorithmic-health page should record the readout with its boundary');
  });

  it('publishes the October 5 male-body claims post with three of five figures verified', () => {
    for (const required of [
      'male-body-by-50-claims',
      '2107147209959727153',
      'https://x.com/bryan_johnson/status/2107147209959727153',
      'testosterone down 30%',
      'prostate enlargement in 50% of men',
      'Massachusetts Male Aging Study',
      '1.6%/yr',
      '4.7% of peak mass per decade',
      'Berry',
      '50% of men show pathological benign prostatic hyperplasia at ages 51–60',
      'arterial-stiffness and bone-density percentages name no source',
      'not a diagnosis, a male-aging checklist, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `male-body signal should preserve: ${required}`);
    }

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 5–6[^]*Massachusetts Male Aging Study[^]*Berry et al[.’s]+ 1984 autopsy series[^]*a male-aging checklist, a dosing directive, a sleep-safety guideline, or medical advice/i, 'bryan-johnson page should record the male-body claims with verified context');
  });

  it('publishes the zolpidem quote-post as a female-health claim verified against the FDA label', () => {
    for (const required of [
      'zolpidem-sex-difference-claim',
      '2107215752637878559',
      'https://x.com/bryan_johnson/status/2107215752637878559',
      'https://x.com/_katetolo/status/2106820447300198810',
      '45% higher blood concentrations of ambien',
      'Gender Difference in Pharmacokinetics',
      'approximately 45% higher at the same dose',
      'January 2013 safety communication halved the recommended bedtime dose for women',
      'Schedule IV prescription hypnotic',
      'verified regulatory provenance',
      'not a dosing directive, a medication change without a prescriber, or medical advice',
      "confidence: 'high'",
    ]) {
      assert.ok(signalsSource.includes(required), `zolpidem signal should preserve: ${required}`);
    }

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 5–6[^]*FDA Ambien label[^]*January 2013 halving of the recommended bedtime dose for women[^]*a dosing directive/i, 'bryan-johnson page should record the zolpidem verification');
  });

  it('publishes the October 6 night-terror post as an attributed coda with verified mechanism context', () => {
    for (const required of [
      'night-terror-altitude-coda',
      '2107263567800238552',
      'https://x.com/bryan_johnson/status/2107263567800238552',
      'throwing myself off the bed and bloodying up my back, sides and arms',
      'runaway train',
      'non-REM disorders of arousal',
      'stage N3',
      '1-3 hours after sleep onset',
      'REM’s muscle atonia',
      'sleep deprivation is a documented precipitant',
      'self-diagnosed, unmonitored account',
      'not evidence that altitude travel causes night terrors, a sleep-safety guideline, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `night-terror signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /unplanned coda[^]*not evidence that altitude travel causes night terrors, a sleep-safety guideline, or medical advice/i, 'timeline should pair the night-terror post with its boundary');
    assert.match(dashboardSectionsSource, /self-injuring night terror/i, 'timeline should record the night-terror item');

    const algorithmicHealthPage = readFileSync(new URL('../src/content/knowledge/algorithmic-health.md', import.meta.url), 'utf8');
    assert.match(algorithmicHealthPage, /On October 6, the altitude arc acquired an unplanned coda[^]*not evidence that altitude travel causes night terrors, a sleep-safety guideline, or medical advice/i, 'algorithmic-health page should record the night terror with its boundary');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 5–6[^]*night-terror post closed the altitude arc[^]*a sleep-safety guideline, or medical advice/i, 'bryan-johnson page should record the night terror within the cluster paragraph');
  });

  it('rotates audit-window and site-content counters for the October 6 pass', () => {
    assert.match(signalsSource, /50 Sep 11–Oct 6 posts reviewed/, 'audit window should cover this pass');
    assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
    assert.match(signalsSource, /7 sources matched earlier pass · FDA zolpidem label/, 'studies-verified counter should cover this pass');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-10-06-post-trip-cluster-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /50 posts spanning September 11–October 6/, 'update page should document the audit window');
    assert.match(updatePage, /10[.]1249\/MSS[.]0000000000001682/, 'update page should document the dehydration-literature verification');
    assert.match(updatePage, /reaction-time-specific effects were nonsignificant/, 'update page should document the RT-specific boundary');
    assert.match(updatePage, /10[.]1016\/S0022-5347\(17\)49698-4/, 'update page should document the BPH verification');
    assert.match(updatePage, /Gender Difference in Pharmacokinetics/, 'update page should document the FDA label verification');
    assert.match(updatePage, /Skipped as chronology-only[^]*435-lb lift[^]*Robert Greene/s, 'update page should document the skip decisions');
  });

  it('publishes the October 6 manifesto as an attributed ideology essay with verified quotation provenance', () => {
    for (const required of [
      'dont-die-zero-manifesto',
      '2107556620247163208',
      'https://x.com/bryan_johnson/status/2107556620247163208',
      'Am I a madman or messiah?',
      'Talent hits a target no one else can hit. Genius hits a target no one else can see',
      'World as Will and Representation',
      'Don’t Die is the Zero',
      'We are performance artists',
      'compression thesis',
      'does not reconcile with the tracked August 1977 birth date',
      'he would have been 36',
      'the 90%/99.9% compression figures are uncited',
      'verified quotation provenance',
      'not evidence about mortality, a social prediction, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `manifesto signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /Am I a madman or messiah[^]*not evidence about mortality, a social prediction, or medical advice/i, 'timeline should pair the manifesto with its boundary');

    const dontDieSource = readFileSync(new URL('../src/content/knowledge/dont-die.md', import.meta.url), 'utf8');
    assert.match(dontDieSource, /On October 6, Johnson published the movement’s origin-story manifesto[^]*World as Will and Representation[^]*not evidence about mortality, a social prediction, or medical advice/i, 'dont-die page should record the manifesto with its boundary');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /Later on October 6[^]*Schopenhauer’s marksman[^]*he would have been 36[^]*a social prediction, or medical advice/i, 'bryan-johnson page should record the manifesto within the coda paragraph');
  });

  it('publishes the October 6 creatine-critique quote-post with trial-design facts verified and the mechanism marked asserted', () => {
    for (const required of [
      'creatine-rct-measurement-critique',
      '2107516394418147828',
      'https://x.com/bryan_johnson/status/2107516394418147828',
      'https://x.com/morellifit/status/2107166825377362034',
      '2.43 lbs',
      '0.31 lbs',
      '10.1080/15502783.2026.2716273',
      'ISRCTN83081058',
      'Chun, Kreider et al.',
      'chose their exercise arm',
      'randomized double-blind to 10 g/day creatine monohydrate or maltodextrin placebo',
      'DEXA genuinely cannot separate muscle protein from water',
      'a mechanism asserted as a finding',
      'the same no-exercise creatine arm also increased 1RM strength',
      'lean-mass CI 0.2–2.0 kg',
      'not a determination of what the lean-mass gain consisted of, a creatine recommendation or warning, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `creatine signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /water-retention critique[^]*not a determination of what the lean-mass gain consisted of[^]*or medical advice/i, 'timeline should pair the creatine critique with its boundary');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /Later on October 6[^]*10[.]1080\/15502783[.]2026[.]2716273[^]*a mechanism asserted as a finding[^]*a creatine recommendation or warning/i, 'bryan-johnson page should record the creatine critique with verified context');
  });

  it('rotates audit-window and site-content counters for the October 7 pass', () => {
    assert.match(signalsSource, /50 Sep 11–Oct 6 posts reviewed last pass via read-only bird user-tweets gap-fill audit/, 'audit window should carry the demoted October 7 label');
    assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
    assert.match(signalsSource, /4 sources matched last pass · Schopenhauer WWR Vol[.] II marksman passage/, 'studies-verified counter should cover this pass');
    assert.match(signalsSource, /7 sources matched earlier pass · FDA zolpidem label/, 'prior studies-verified counter should carry the October 6 label');
    assert.match(signalsSource, /\{ date: '2026-10-07', x_post: 3/, 'curated activity should recount the October 7 status-games feed');
    assert.match(signalsSource, /\{ date: '2026-10-06', x_post: 8/, 'curated activity should recount the full October 6 feed');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-10-07-manifesto-creatine-critique-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /50 posts spanning September 11–October 6/, 'update page should document the audit window');
    assert.match(updatePage, /last covered post: October 6, 00:16 UTC/, 'update page should document the gap-fill starting point');
    assert.match(updatePage, /seven posts newer than the last covered post, two of them substantive/, 'update page should document the gap tally');
    assert.match(updatePage, /10[.]1080\/15502783[.]2026[.]2716273/, 'update page should document the creatine RCT verification');
    assert.match(updatePage, /participants chose their exercise arm/, 'update page should document the design verification');
    assert.match(updatePage, /Schopenhauer footnote/, 'update page should document the quotation verification');
    assert.match(updatePage, /Skipped as chronology-only[^]*filters, retouch and lighting/s, 'update page should document the skip decisions');
  });

  it('publishes the October 7 health-as-status cluster with verified status-literature context and the 75,000 threshold bounded', () => {
    for (const required of [
      'health-as-status-games-cluster',
      '2107825420435644527',
      'https://x.com/bryan_johnson/status/2107825420435644527',
      'https://x.com/bryan_johnson/status/2107867680355274830',
      'https://x.com/bryan_johnson/status/2107891916801191989',
      'https://x.com/cz_binance/status/2107728165242302902',
      'compete on health, not wealth rankings or lambos',
      'health is the premium status symbol',
      '75,000 similarly powerful people',
      '10.1126/science.aas8827',
      'roughly 25% of small interacting populations',
      'a fraction of a bounded group, not an absolute count of global elites',
      'not expected to be a universal value',
      'born September 10, 1977',
      'dominance–prestige account',
      'JPSP 104(1), 2013',
      'not a demonstrated social trend, a validated adoption threshold, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `status-games signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /health is the premium status symbol[^]*not a demonstrated social trend, a validated adoption threshold, or medical advice/i, 'timeline should pair the status-games cluster with its boundary');

    const dontDieSource = readFileSync(new URL('../src/content/knowledge/dont-die.md', import.meta.url), 'utf8');
    assert.match(dontDieSource, /On October 7, the ideology turned to status games[^]*10[.]1126\/science[.]aas8827[^]*not a demonstrated social trend, a validated adoption threshold, or medical advice/i, 'dont-die page should record the status-games cluster with its boundary');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 7, the feed produced a three-post status-games cluster[^]*dominance–prestige account[^]*a validated adoption threshold, or medical advice/i, 'bryan-johnson page should record the status-games cluster within the chronology');
  });

  it('publishes the October 8 Axios/status/childhood-decline cluster with verified interview and CDC/SEARCH context', () => {
    for (const required of [
      'axios-shame-arbitrage-cluster',
      '2108212258312712198',
      'https://x.com/bryan_johnson/status/2108212258312712198',
      'https://x.com/bryan_johnson/status/2108214598864413175',
      'https://x.com/bryan_johnson/status/2108306478788649121',
      'https://x.com/micsolana/status/2107962976246669595',
      'The shame arbitrage press used against me for years is now eliminated',
      'Axios rolled with it',
      'You can just do things',
      'another high status signal',
      'if we don’t get the AI apocalypse the average human lifespan maybe jumps to like 500 years',
      'They’re in biological decline before their parents',
      '10.0% (1988–1994) → 21.1% (Aug 2021–Aug 2023)',
      '5.31%/yr (95% CI 4.46–6.17)',
      '10.1016/S2213-8587(23)00025-6',
      'Mike Solana (Founders Fund CMO and Pirate Wires founder)',
      'the obesity “doubling” is prevalence, not incidence, and the series compares survey waves, not continuous measurement',
      'not a demonstrated status shift, a life-expectancy forecast, a pediatric-health directive, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `Axios/status signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /shame arbitrage press used against me for years is now eliminated[^]*not a demonstrated status shift, a life-expectancy forecast, a pediatric-health directive, or medical advice/i, 'timeline should pair the Axios/status cluster with its boundary');

    const dontDieSource = readFileSync(new URL('../src/content/knowledge/dont-die.md', import.meta.url), 'utf8');
    assert.match(dontDieSource, /On October 8, the status arc acquired its first mainstream-media validation[^]*10[.]1016\/S2213-8587\(23\)00025-6[^]*not a demonstrated status shift, a life-expectancy forecast, a pediatric-health directive, or medical advice/i, 'dont-die page should record the Axios/status cluster with its boundary');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 8, the feed produced a three-post cluster[^]*Founders Fund CMO, Pirate Wires founder[^]*a pediatric-health directive, or medical advice/i, 'bryan-johnson page should record the Axios/status cluster within the chronology');
  });

  it('rotates audit-window and site-content counters for the October 9 pass', () => {
    assert.match(signalsSource, /50 Sep 18–Oct 9 posts reviewed last pass/, 'audit window should carry the demoted October 9 label');
    assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
    assert.match(signalsSource, /4 sources matched last pass · Princeton III ED-precedes-CVD consensus/, 'sources-verified counter should carry the demoted October 9 label');
    assert.match(signalsSource, /4 sources matched last pass · Axios October 8 interview coverage/, 'prior sources-verified counter should carry the October 9 label');
    assert.match(signalsSource, /\{ date: '2026-10-10', x_post: 1/, 'curated activity should include the October 10 site row');
    assert.match(signalsSource, /\{ date: '2026-10-09', x_post: 3/, 'curated activity should recount the October 9 feed');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-10-10-female-nte-sleep-duration-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /50 posts spanning September 18–October 9/, 'update page should document the audit window');
    assert.match(updatePage, /last covered post: October 8, 21:20 UTC, the childhood-decline statistics post/, 'update page should document the starting point');
    assert.match(updatePage, /three posts newer than the last covered post, all from October 9, forming two substantive arcs/, 'update page should document the gap tally');
    assert.match(updatePage, /PMC3498391/, 'update page should document the Princeton III verification');
    assert.match(updatePage, /10[.]1007\/BF01541556/, 'update page should document the Fisher 1983 verification');
    assert.match(updatePage, /28346153/, 'update page should document the NSF efficiency verification');
    assert.match(updatePage, /PMC4442216/, 'update page should document the AASM/SRS duration-consensus verification');
    assert.match(updatePage, /No skip decisions were needed this pass/, 'update page should document the absence of skip decisions');
  });

  it('publishes the October 9 female-NTE cluster as an attributed program-extension claim with bounded literature context', () => {
    for (const required of [
      'female-nte-measurement-extension',
      '2108705219941183934',
      '2108705788986634435',
      'https://x.com/bryan_johnson/status/2108705788986634435',
      'I am measuring my girlfriend’s erections',
      'Erections are a Tier-1 health marker',
      '2-5 years before heart symptoms',
      'The clitoris is erectile tissue, same as men',
      '$15,723.68',
      'one of 1,900 biomarkers she’s tracking across her menstrual cycle',
      'Princeton III/IV consensus',
      'Karacan et al. (1970)',
      'Fisher et al. (1983',
      '10.1007/BF01541556',
      '95% of REM periods',
      'no published study links female nocturnal engorgement to cardiovascular outcomes',
      'not a validated female health-risk tool, a monitoring recommendation, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `female-NTE signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /I am measuring my girlfriend’s erections[^]*not a validated female health-risk tool, a reader sleep prescription, or medical advice/i, 'timeline should pair the female-NTE cluster with its boundary');

    const biomarkerProtocolsSource = readFileSync(new URL('../src/content/knowledge/biomarker-driven-longevity-protocols.md', import.meta.url), 'utf8');
    assert.match(biomarkerProtocolsSource, /On October 9[^]*10[.]1007\/BF01541556[^]*not a validated female health-risk tool, a monitoring recommendation, or medical advice/i, 'biomarker-protocols page should keep the female-NTE claim and its boundary together');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 9[^]*Karacan et al[.]+ \(1970\)[^]*not a validated female health-risk tool, a reader sleep prescription, or medical advice/i, 'bryan-johnson page should record the October 9 arcs with their boundary');

    assert.match(protocolsSource, /female nighttime-erection measurement announcement as an attributed N=1 program-extension claim[^]*Karacan et al[.]+ 1970[^]*Fisher et al[.]+ 1983[^]*not a monitoring recommendation for readers/, 'health protocol guidance should keep the female-NTE claim in the attributed lane');
  });

  it('publishes the October 9 sleep-duration guidance with the consensus floor noted', () => {
    for (const required of [
      'sleep-duration-time-in-bed-guidance',
      '2108530005596877045',
      'https://x.com/bryan_johnson/status/2108530005596877045',
      '6.5-7.5 hr of sleep is ideal',
      '85-90% efficiency',
      'self reported from questionnaire',
      '8 hrs was a psyop',
      'BowTiedPhys',
      'National Sleep Foundation’s 2017 consensus',
      '28346153',
      '7 or more hours per night',
      'Watson et al., 2015',
      'not a reader sleep prescription or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `sleep-duration signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /6[.]5-7[.]5 hr of sleep is ideal[^]*not a validated female health-risk tool, a reader sleep prescription, or medical advice/i, 'timeline should pair the sleep-duration guidance with its boundary');

    assert.match(protocolsSource, /sleep-duration guidance as attributed, not prescriptive[^]*28346153[^]*7 or more hours per night/, 'sleep protocol guidance should keep the duration claim in the attributed lane');
    assert.match(protocolsSource, /label: 'Sleep duration'/, 'sleep protocol dossier should carry a sleep-duration card');
  });

  it('rotates audit-window and site-content counters for the October 13 pass', () => {
    assert.match(signalsSource, /50 Sep 24–Oct 14 posts reviewed last pass/, 'audit window should carry the demoted October 13 label');
    assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
    assert.match(signalsSource, /4 sources matched last pass · UCL Newman Ig Nobel announcement/, 'prior sources-verified counter should carry the demoted October 13 label');
    assert.match(signalsSource, /4 sources matched last pass · Princeton III ED-precedes-CVD consensus/, 'older sources-verified counter should carry the demoted October 9 label');
    assert.match(signalsSource, /\{ date: '2026-10-14', x_post: 3/, 'curated activity should recount the October 14 feed');
    assert.match(signalsSource, /\{ date: '2026-10-13', x_post: 2/, 'curated activity should recount the October 13 feed');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-10-14-blue-zones-claim-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /50 posts spanning September 24–October 14/, 'update page should document the audit window');
    assert.match(updatePage, /last covered post: October 9, 23:46 UTC, the female-NTE protocol post/, 'update page should document the starting point');
    assert.match(updatePage, /ten posts newer than the last covered post \(October 10–14\), one substantive/, 'update page should document the gap tally');
    assert.match(updatePage, /Ig Nobel/, 'update page should document the Newman Ig Nobel verification');
    assert.match(updatePage, /NZZ/, 'update page should document the NZZ interview verification');
    assert.match(updatePage, /Skipped as chronology-only or engagement banter/, 'update page should document the skip decisions');
  });

  it('rotates audit-window and site-content counters for the October 19 pass', () => {
      assert.match(signalsSource, /50 Oct 7–20 posts reviewed last pass via read-only bird user-tweets audit/, 'audit window should carry the demoted October 20 label');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
      assert.match(signalsSource, /3 sources matched last pass · October 19 women’s-health executive order/, 'sources-verified counter should carry the demoted October 20 label');
      assert.match(signalsSource, /\{ date: '2026-10-21', x_post: 11/, 'curated activity should recount the October 21 feed');
      assert.match(signalsSource, /\{ date: '2026-10-20', x_post: 9/, 'curated activity should recount the October 20 feed');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-10-20-energy-ledger-womens-health-eo-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /50 posts spanning October 7–20/, 'update page should document the audit window');
      assert.match(updatePage, /eight posts newer than the last covered window — seven on October 19 and one on October 20/, 'update page should document the gap tally');
      assert.match(updatePage, /ten device line items sum to exactly 52 kWh/, 'update page should document the energy-arithmetic verification');
      assert.match(updatePage, /EIA’s residential references put the average US household at about 10,500 kWh/, 'update page should document the household-consumption verification');
      assert.match(updatePage, /“Advancing Women’s Health to Improve Outcomes in All Phases of Life,” signed October 19, 2026/, 'update page should document the executive-order verification');
      assert.match(updatePage, /No White House or HHS material mentions Johnson or his campaign/, 'update page should document the implied-credit boundary');
      assert.match(updatePage, /Skipped as low-signal\/banter/, 'update page should document the skip decisions');
    });

    it('publishes the October 19 energy ledger and women’s-health EO cluster as attributed disclosures with verified context', () => {
      for (const required of [
        'longevity-home-energy-footprint',
        '2112320547828945248',
        'endo-program-womens-health-eo',
        '2112262101385568357',
        'https://x.com/bryan_johnson/status/2112320547828945248',
        'https://x.com/bryan_johnson/status/2112262101385568357',
        'https://www.eia.gov/energyexplained/use-of-energy/electricity-use-in-homes.php',
        'https://www.whitehouse.gov/presidential-actions/2026/10/advancing-womens-health-to-improve-outcomes-in-all-phases-of-life/',
        'https://www.hhs.gov/press-room/trump-flotus-womens-health-executive-order-new-nih-division.html',
        'What it takes to power my longevity home for 1 day',
        '52 kWh for longevity',
        '93 kWh for whole house',
        '64 kWh solar generation',
        '33 kWh exported to the grid',
        'the ten device line items sum to exactly 52 kWh',
        'average US household consumes about 10,500 kWh of electricity per year',
        'about 3.2× an average household',
        'about 1.8× an average American home',
        'assumes a ~12.5 Wh battery',
        'you’re welcome',
        'establishes a Women’s Health Division within NIH within 90 days',
        'No White House or HHS material mentions Johnson or his campaign',
        'not an efficiency standard readers should copy, evidence the devices improve health, or medical advice',
        'not evidence of influence, a policy endorsement, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `October 19 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /On October 19[^]*52 kWh for longevity[^]*not an efficiency standard, evidence of policy influence, a sleep-performance verdict, or medical advice/i, 'timeline should pair the October 19 disclosures with their boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On October 19[^]*52 kWh for longevity[^]*not an efficiency standard readers should copy, evidence of policy influence, or medical advice/i, 'bryan-johnson page should record the October 19 disclosures with their boundary');

      assert.match(protocolsSource, /longevity-home energy ledger[^]*EIA average-US-household ~29 kWh\/day[^]*implies nothing about whether any listed device affects longevity outcomes/, 'health protocol guidance should keep the energy ledger in the attributed lane');
      assert.match(protocolsSource, /label: 'Longevity-home energy ledger'/, 'health protocol dossier should carry an energy-ledger card');

      assert.match(signalsSource, /Watch whether Johnson publishes the actual intervention[^]*October 19 policy context: the new women’s-health executive order names endometriosis[^]*Attributed program-intent tracking, not cure evidence or medical advice/, 'watch item should track the EO as context without converting it to validation');
    });

  it('rotates audit-window and site-content counters for the October 20 pass', () => {
      assert.match(signalsSource, /50 Oct 9–21 posts reviewed last pass via read-only bird user-tweets audit/, 'audit window should cover this pass');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
      assert.match(signalsSource, /4 sources matched last pass · Veradermics Phase 3 ‘304’ topline/, 'sources-verified counter should cover this pass');
      assert.match(signalsSource, /\{ date: '2026-10-21', x_post: 11/, 'curated activity should recount the October 21 feed');
      assert.match(signalsSource, /\{ date: '2026-10-20', x_post: 9/, 'curated activity should recount the October 20 feed');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-10-21-rapamycin-minoxidil-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /50 posts spanning October 9–21/, 'update page should document the audit window');
      assert.match(updatePage, /thirteen posts newer than the last covered item — nine on October 20 and four on October 21/, 'update page should document the gap tally');
      assert.match(updatePage, /September 28, 2024 decision ended almost five years of dosing/, 'update page should document the rapamycin-record verification');
      assert.match(updatePage, /Lancet Healthy Longevity systematic review/, 'update page should document the peer-reviewed-skepticism verification');
      assert.match(updatePage, /28[.]6 QD \/ 36[.]4 BID vs 6[.]6 placebo hairs\/cm²/, 'update page should document the Phase 3 topline verification');
      assert.match(updatePage, /Panchaprateep and Luengarun’s open-label study of 30 men/, 'update page should document the 35.9 comparator verification');
      assert.match(updatePage, /cross-trial, not head-to-head/, 'update page should document the comparability boundary');
      assert.match(updatePage, /america by design launch/, 'update page should document the road-trip context');
      assert.match(updatePage, /Skipped as low-signal\/chronology/, 'update page should document the skip decisions');
    });

    it('publishes the October 20 rapamycin retrospective and minoxidil Phase 3 comparison as attributed claims with verified context', () => {
      for (const required of [
        'rapamycin-discontinuation-retrospective',
        '2112642762353021020',
        'minoxidil-phase3-pharmacy-positioning',
        '2112558564216868987',
        'https://x.com/bryan_johnson/status/2112642762353021020',
        'https://x.com/bryan_johnson/status/2112558564216868987',
        'https://blueprint.bryanjohnson.com/blogs/news/i-stopped-taking-rapamycin',
        'https://www.thelancet.com/journals/lanhl/article/PIIS2666-7568(23)0258-1/fulltext',
        'https://ir.veradermics.com/news-releases/news-release-details/veradermics-oral-vdphl01-achieved-early-consistent-and-robust-0',
        'https://jamanetwork.com/journals/jamadermatology/fullarticle/2817326',
        'Rapamycin was the undisputed king of longevity drugs',
        'September 28, 2024 decision ended almost five years',
        'intermittent skin/soft-tissue infections, lipid abnormalities, glucose elevations, and increased resting heart rate',
        'no significant endocrine, muscular, or neurological effects',
        '36.4 hairs/cm²',
        '35.9 hairs/cm²',
        '28.6 (QD) and 36.4 (BID) hairs/cm² vs 6.6 for placebo',
        'Panchaprateep and Luengarun’s open-label study of 30 men',
        'the comparison is cross-trial, not head-to-head',
        'available now at my Immortals Pharmacy',
        'I personally take 3.5 mg daily',
        'off-label prescribing territory requiring clinician oversight',
        'not deprescribing guidance, a validation of his biomarker-driven method, or medical advice',
        'not a hair-loss treatment recommendation, evidence of equivalence between the two drugs, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `October 20 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /On October 20|rapamycin reversal gets its victory lap/i, 'timeline should carry the October 20 row');
      assert.match(dashboardSectionsSource, /rapamycin reversal gets its victory lap[^]*not deprescribing guidance, evidence of drug equivalence, evidence of political influence, or medical advice/i, 'timeline should pair the October 20 claims with their boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On October 20[^]*Rapamycin was the undisputed king[^]*not deprescribing guidance, evidence of drug equivalence, evidence of political influence, or medical advice/i, 'bryan-johnson page should record the October 20 claims with their boundary');

      assert.match(protocolsSource, /rapamycin-retrospective post as an attributed N=1 deprescribing narrative[^]*None of this tells any other person to stop or start rapamycin/, 'health protocol guidance should keep the rapamycin retrospective in the attributed lane');
      assert.match(protocolsSource, /minoxidil Phase 3 comparison as competitive pharmacy marketing[^]*Not evidence of drug equivalence or a hair-loss treatment recommendation/, 'health protocol guidance should keep the minoxidil comparison in the attributed lane');
      assert.match(protocolsSource, /label: 'Rapamycin reversal retrospective'/, 'health protocol dossier should carry a rapamycin card');
      assert.match(protocolsSource, /label: 'Minoxidil Phase 3 comparison'/, 'health protocol dossier should carry a minoxidil card');
    });

    it('publishes the October 21 peptide-safety relay and N-of-1 self-critique as attributed claims with verified context', () => {
      for (const required of [
        'gray-market-peptide-safety-relay',
        '2113024548643996051',
        'nof1-biomarker-limits-endorsement',
        '2112735624684093647',
        'https://x.com/bryan_johnson/status/2113024548643996051',
        'https://x.com/bryan_johnson/status/2112735624684093647',
        'https://www.trmlabs.com/resources/blog/americans-are-buying-peptides-from-the-same-chinese-chemical-vendors-selling-fentanyl-precursors-sales-up-32-since-2023',
        'https://www.wsj.com/health/pharma/chinese-makers-of-fentanyl-ingredients-now-sell-bootleg-peptides-to-americans-c383160b',
        'https://www.cbsnews.com/news/deaths-reported-fda-bootleg-reta-weight-loss-drug/',
        'https://www.cell.com/cell/fulltext/S0092-8674(23)00857-7',
        'Your peptides may be coming',
        'Anhui Renchen Technology was indicted in 2023',
        'roughly 200 Chinese firms TRM Labs tracked selling fentanyl precursors, at least 50 now sell peptides',
        'master cartons',
        '130,000 vials',
        'two deaths, one in July and one in September',
        'the first public US death reports linked to bootleg retatrutide',
        'TRM cannot separate peptide revenue from precursor revenue',
        'my biomarker numbers say less than people think',
        'blind men touching the elephant',
        'responsiveness but not durability; optimisation but not causality',
        'a simulation of aging system dynamics',
        'the paper is not identified in the post and is not linked',
        'not evidence that biomarker tracking is useless, a disclosed research program, or medical advice',
        'not purchasing guidance, an indictment of all peptide use, evidence that regulated alternatives are risk-free, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `October 21 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /N=1 gets its self-critique[^]*not evidence against biomarker tracking, a sanctioned self-experiment, purchasing guidance, a sauna protocol readers can copy, or medical advice/i, 'timeline should pair the October 21 claims with their boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On October 21[^]*my biomarker numbers say less than people think[^]*not evidence against biomarker tracking, a sanctioned self-experiment, purchasing guidance, a sauna protocol readers can copy, or medical advice/i, 'bryan-johnson page should record the October 21 claims with their boundary');

      assert.match(protocolsSource, /gray-market peptide warning as a verified consumer-safety relay[^]*Not an indictment of all peptide use/, 'health protocol guidance should keep the peptide warning in the attributed lane');
      assert.match(protocolsSource, /N=1 self-critique as an attributed epistemic-boundary statement[^]*Not evidence biomarker tracking is useless/, 'health protocol guidance should keep the N-of-1 critique in the attributed lane');
      assert.match(protocolsSource, /GLP-1 gut self-experiment announcement as intent without a protocol[^]*Not a sanctioned self-experiment/, 'health protocol guidance should keep the GLP-1 announcement in the attributed lane');
      assert.match(protocolsSource, /sauna equipment-and-rationale disclosure as attributed N=1 practice[^]*not a reader protocol/, 'health protocol guidance should keep the sauna disclosure in the attributed lane');
      assert.match(protocolsSource, /label: 'Gray-market peptide warning'/, 'health protocol dossier should carry a peptide-warning card');
      assert.match(protocolsSource, /label: 'N=1 self-critique'/, 'health protocol dossier should carry an N-of-1 card');
      assert.match(protocolsSource, /label: 'GLP-1 gut self-experiment'/, 'health protocol dossier should carry a GLP-1 card');
      assert.match(protocolsSource, /label: 'Sauna protocol disclosure'/, 'health protocol dossier should carry a sauna card');
    });

    it('rotates audit-window and site-content counters for the October 21 pass', () => {
      assert.match(signalsSource, /50 Oct 13–22 posts reviewed last pass via read-only bird user-tweets audit/, 'audit window should cover this pass');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
      assert.match(signalsSource, /4 sources matched last pass · TRM Labs October 6 peptide\/fentanyl-precursor blockchain analysis/, 'sources-verified counter should cover this pass');
      assert.match(signalsSource, /\{ date: '2026-10-22', x_post: 5/, 'curated activity should recount the October 22 feed');
      assert.match(signalsSource, /\{ date: '2026-10-21', x_post: 11/, 'curated activity should recount the October 21 feed');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-10-22-peptide-warning-nof1-critique-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /50 posts spanning October 13–22/, 'update page should document the audit window');
      assert.match(updatePage, /nine posts newer than the last covered boundary — eight on October 21 and one on October 22/, 'update page should document the gap tally');
      assert.match(updatePage, /TRM Labs’ October 6 blockchain analysis/, 'update page should document the TRM verification');
      assert.match(updatePage, /130,000\+ vials nationally October 2025–August 2026/, 'update page should document the CBP verification');
      assert.match(updatePage, /CBS News’ October 13 report of the two FAERS retatrutide death reports/, 'update page should document the death-report verification');
      assert.match(updatePage, /Koehler et al\., Cell Reports Medicine/, 'update page should document the GLP-1 study verification');
      assert.match(updatePage, /the paper is unnamed and unlinked/, 'update page should document the unnamed-paper boundary');
      assert.match(updatePage, /Skipped as low-signal\/chronology/, 'update page should document the skip decisions');
    });

    it('publishes the October 22 hearing-protection directive as an attributed claim with verified context', () => {
      for (const required of [
        'hearing-protection-earplug-advice',
        '2113385315801199010',
        'https://x.com/bryan_johnson/status/2113385315801199010',
        'https://pubmed.ncbi.nlm.nih.gov/24412398/',
        'https://doi.org/10.1016/S0140-6736(24)01296-0',
        'Take earplugs everywhere',
        'Can’t currently fix hearing loss',
        'Hearing loss accelerates brain volume loss and cognitive decline',
        'Lin et al. (NeuroImage, 2014, 10.1016/j.neuroimage.2013.12.059)',
        '8.4 vs 7.2 cm³/year',
        'right temporal lobe',
        '2024 Lancet Commission',
        'HR 1.37',
        '17% lower dementia risk',
        'ACHIEVE',
        'ARIC subgroup',
        'routinely above 85 dBA” venue list runs ahead of the measured record',
        '80.4 dBA',
        '77–78 dBA',
        'no trial shows earplugs prevent cognitive decline',
        'not a reader audiology recommendation, a venue-by-venue noise assessment, evidence that earplug use prevents dementia, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `October 22 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Take earplugs everywhere[^]*not a reader audiology recommendation, evidence of youthful equivalence, evidence that earplug use prevents dementia, a tested physiological loop, or medical advice/i, 'timeline should pair the October 22 claims with their boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On October 22[^]*Take earplugs everywhere[^]*not a reader audiology recommendation, evidence of youthful equivalence, evidence that earplug use prevents dementia, a tested physiological loop, or medical advice/i, 'bryan-johnson page should record the October 22 claims with their boundary');

      assert.match(protocolsSource, /“Take earplugs everywhere” post as an attributed prevention directive[^]*not a hearing-protection prescription or medical advice/, 'health protocol guidance should keep the hearing directive in the attributed lane');
      assert.match(protocolsSource, /label: 'Hearing-protection directive'/, 'health protocol dossier should carry a hearing-protection card');
    });

    it('rotates audit-window and site-content counters for the October 22 pass', () => {
      assert.match(signalsSource, /50 Oct 14–22 posts reviewed last pass via read-only bird user-tweets audit/, 'audit window should carry the demoted October 22 label');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
      assert.match(signalsSource, /3 sources matched last pass · Lin et al\. NeuroImage 2014 BLSA hearing\/brain-atrophy study/, 'sources-verified counter should carry the demoted October 22 label');
      assert.match(signalsSource, /\{ date: '2026-10-23', x_post: 0/, 'curated activity should include the October 23 site row');
      assert.match(signalsSource, /\{ date: '2026-10-22', x_post: 5/, 'curated activity should recount the October 22 feed');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-10-23-hearing-earplug-directive-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /50 posts spanning October 14–22/, 'update page should document the audit window');
      assert.match(updatePage, /four posts newer than the last covered boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /Lin et al\., NeuroImage 2014/, 'update page should document the BLSA verification');
      assert.match(updatePage, /2024 Lancet Commission ranks hearing loss/, 'update page should document the Lancet Commission verification');
      assert.match(updatePage, /2,376-venue SoundPrint restaurant survey/, 'update page should document the restaurant-noise verification');
      assert.match(updatePage, /no trial shows earplugs prevent cognitive decline/, 'update page should document the intervention-evidence boundary');
      assert.match(updatePage, /Skipped as low-signal\/chronology/, 'update page should document the skip decisions');
    });

    it('publishes the October 24 bone-pressure lifespan claim as an attributed claim whose figure Johnson self-corrected the same day', () => {
      for (const required of [
        'bone-pressure-lifespan-claim',
        '2113804913188983076',
        'https://x.com/bryan_johnson/status/2113804913188983076',
        'Mechanical pressure on shin bones extended mouse lifespan by 80 days',
        'human equivalent of 7–9 yrs',
        'anti-aging juice',
        'Zhao et al., Aging Cell 2026',
        '10.1111/acel.70687',
        'Cai et al., Nature Neuroscience',
        '10.1038/s41593-026-02422-w',
        '10.64898/2026.07.05.736555',
        'Selman et al., Science 2009',
        '10.1126/science.1177221',
        '862→942 days',
        '10.7554/eLife.49631',
        'no lifespan endpoint',
        'not jumping',
        'not evidence that jumping or dunk training extends life, a reader exercise prescription, or medical advice',
        'Here is the correct paper for the stats in the original post',
        'anabolic prostaglandin E2',
        'Bai et al.',
        'Dynamic force sensing by bone delays aging and extends lifespan',
        'Cell Metabolism',
        '10.1016/j.cmet.2026.09.020',
        '9.4%/79.5 days',
        'published online October 23, 2026',
        'https://x.com/bryan_johnson/status/2113992318206497133',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `October 24 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /bone-mechanosensing longevity claim[^]*not evidence that jumping or dunk training extends life, a reader exercise prescription, or medical advice/i, 'timeline should pair the October 24 claim with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On October 24[^]*Mechanical pressure on shin bones[^]*not evidence that jumping or dunk training extends life, a reader exercise prescription, or medical advice/i, 'bryan-johnson page should record the October 24 claim with its boundary');

      assert.match(protocolsSource, /bone-pressure lifespan post as an attributed research claim that self-corrected the same day[^]*Not evidence that jumping or dunk training extends life, a reader exercise prescription, or medical advice/, 'longevity protocol guidance should keep the bone claim in the attributed lane');
      assert.match(protocolsSource, /label: 'Bone-pressure lifespan claim'/, 'longevity protocol dossier should carry a bone-pressure card');
    });

    it('rotates audit-window and site-content counters for the October 24 pass', () => {
      assert.match(signalsSource, /20 Oct 20–24 posts re-reviewed via read-only bird user-tweets audit/, 'audit window should cover this pass');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
      assert.match(signalsSource, /3 sources matched last pass · Bai et al\. Cell Metabolism 2026/, 'sources-verified counter should carry the demoted October 25 label');
      assert.match(signalsSource, /5 sources matched · Zhao et al\. Aging Cell 2026 Piezo1\/Cx43 aged-bone paper/, 'prior-pass sources counter should carry the demoted label');
      assert.match(signalsSource, /\{ date: '2026-10-25', x_post: 3, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should include the October 25 site row');
      assert.match(signalsSource, /\{ date: '2026-10-24', x_post: 4/, 'curated activity should recount the October 24 feed');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-10-24-bone-pressure-lifespan-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /20 posts spanning October 20–24/, 'update page should document the audit window');
      assert.match(updatePage, /one post newer than the last covered boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /Cai et al\. \(Nature Neuroscience/, 'update page should document the bone–brain axis verification');
      assert.match(updatePage, /identified by OCR of the tweet image/, 'update page should document the screenshot identification');
      assert.match(updatePage, /Selman et al\. \(Science 2009/, 'update page should document the S6K1 figure mismatch');
      assert.match(updatePage, /external ~15×-body-weight tibial compression device, not jumping/, 'update page should document the protocol mismatch');
      assert.match(updatePage, /the post is 21 minutes old/, 'update page should document the recency boundary');
    });

    it('publishes the October 25 self-correction pass with the resolved figure and rotated counters', () => {
      const correctionPage = readFileSync(new URL('../src/content/updates/2026-10-25-bone-pressure-correction-curation.md', import.meta.url), 'utf8');
      assert.match(correctionPage, /three posts newer than the last covered boundary/, 'correction page should document the gap tally');
      assert.match(correctionPage, /Here is the correct paper for the stats in the original post/, 'correction page should quote the self-correction');
      assert.match(correctionPage, /Bai et al\., “Dynamic force sensing by bone delays aging and extends lifespan,” Cell Metabolism/, 'correction page should identify the resolved paper');
      assert.match(correctionPage, /10\.1016\/j\.cmet\.2026\.09\.020/, 'correction page should cite the DOI');
      assert.match(correctionPage, /coincidence, not source/, 'correction page should close out the Selman match');
      assert.match(correctionPage, /12 knowledge pages \+ 79 update pages/, 'correction page should carry the rotated site-content count');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /Later on October 24, the story corrected itself[^]*not evidence that jumping or dunk training extends life, a reader exercise prescription, or medical advice/i, 'bryan-johnson page should record the self-correction with its boundary');

      assert.match(dashboardSectionsSource, /self-correction resolves the figure to a Cell Metabolism paper published the day before/, 'timeline label should record the resolution');
      assert.match(protocolsSource, /https:\/\/x\.com\/bryan_johnson\/status\/2113992318206497133/, 'longevity protocol entry should cite the correction reply');
      assert.match(signalsSource, /superseded this pass by the Bai et al\. Cell Metabolism correction/, 'prior-pass counter should note the supersession');
    });

    it('publishes the October 25–26 IL-11, psilocybin, microplastics, and Halloween posts as attributed claims with verified context', () => {
      for (const required of [
        'il11-lifespan-relay-drift',
        '2114834793296978182',
        'https://x.com/bryan_johnson/status/2114834793296978182',
        'https://x.com/RyanBethencourt/status/2114701737307087047',
        'https://x.com/bryan_johnson/status/1813710102308028577',
        'https://doi.org/10.1038/s41586-024-07701-9',
        'Extends the medium lifespan of male mice by 22.5% and 35% in female mice',
        'Widjaja et al.',
        'anti-IL-11 antibody (X203) from 75 weeks until death extended median lifespan 22.5% in males (130.3→159.6 weeks) and 25% in females (117.1→146.4 weeks)',
        'BI 765423',
        'Phase IIa',
        'the paper’s female figure is 25%, not 35%',
        'Johnson’s own July 17, 2024 post',
        'the same class of transcription drift',
        'psilocybin-parkinsons-gdf15-claim',
        '2114361011474215200',
        'https://x.com/bryan_johnson/status/2114361011474215200',
        'https://doi.org/10.1001/jamapsychiatry.2026.2733',
        'https://doi.org/10.1038/s41386-025-02097-0',
        'Another win for psilocybin',
        'GDF15 fell',
        'Bradley, Kelley, et al.',
        'JAMA Psychiatry research letter, published October 21, 2026',
        '9 of 12 gave samples',
        'GDF15 improved sharply right after dosing then lost the gain by longer-term follow-up',
        'single-arm, no control group, all participants knew they were receiving the drug',
        'psychedelic-industry ties',
        'microplastics-prevention-list',
        '2114496819615187026',
        'https://x.com/bryan_johnson/status/2114496819615187026',
        'https://doi.org/10.1021/acs.est.3c00924',
        'https://doi.org/10.1021/acs.est.9b02540',
        'https://doi.org/10.1038/s41538-026-01175-x',
        'how to reduce microplastics',
        'loose leaf tea with stainless mesh',
        '7.4–50.7 g/person-year',
        '11.6 billion microplastics and 3.1 billion nanoplastics per cup',
        '555–2,498 particles/cup vs 0.3–2.4',
        'no study yet demonstrates that reducing these exposures improves human health outcomes',
        'halloween-sugar-war-framing',
        '2114379918213894223',
        'https://x.com/bryan_johnson/status/2114379918213894223',
        'A biological attack is planned for Saturday',
        '600 million pounds',
        'October 31, 2026 falls on a Saturday',
        'not a pediatric dietary directive, evidence that Halloween candy acutely injures children, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `October 25–26 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /IL-11 lifespan relay misquotes its own Nature paper[^]*not evidence for anti-IL-11 or psilocybin in humans, proof that microplastic exposure reduction improves health, evidence that Halloween candy acutely injures children, or medical advice/i, 'timeline should pair the October 26 cluster with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On October 25 and 26[^]*Extends the medium lifespan[^]*not evidence for anti-IL-11 or psilocybin in humans, proof that microplastic exposure reduction improves health, evidence that Halloween candy acutely injures children, or medical advice/i, 'bryan-johnson page should record the October 25–26 cluster with its boundary');

      assert.match(protocolsSource, /IL-11 lifespan relay as a verified paper carried with a drifted figure[^]*Not evidence for anti-IL-11 in humans, a drug expectancy, or medical advice/, 'longevity protocol guidance should keep the IL-11 relay in the attributed lane');
      assert.match(protocolsSource, /psilocybin-Parkinson’s relay as a real three-day-old letter with every design limitation dropped[^]*Not evidence psilocybin treats Parkinson’s, a psychedelic-use endorsement, or medical advice/, 'health protocol guidance should keep the psilocybin relay in the attributed lane');
      assert.match(protocolsSource, /microplastics-reduction checklist as attributed exposure-reduction guidance[^]*Not a reader purchasing list, proven health-benefit evidence, or medical advice/, 'nutrition protocol guidance should keep the microplastics checklist in the attributed lane');
      assert.match(protocolsSource, /label: 'IL-11 lifespan relay'/, 'longevity protocol dossier should carry an IL-11 card');
    });

    it('rotates audit-window and site-content counters for the November 1 pass', () => {
      assert.match(signalsSource, /50 Oct 21–Nov 1 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should carry the demoted November 2 label');
      assert.match(signalsSource, /1 source matched earlier pass · de Witte, Spruit, van Hooren, Moonen, Stams/, 'sources-verified counter should carry the demoted label');
      assert.match(signalsSource, /50 Oct 20–29 posts reviewed earlier pass via read-only bird user-tweets audit/, 'prior-pass audit window should carry the demoted October 30 label');
      assert.match(signalsSource, /2 sources matched last pass · “Temporal Trends in Vascular Risk Factor Burden/, 'prior-pass sources counter should carry the demoted label');
      assert.match(signalsSource, /\{ date: '2026-11-02', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 2 feed with the later-captured post');
      assert.match(signalsSource, /\{ date: '2026-11-01', x_post: 5, third_party: 0, wiki_update: 0, site_update: 0/, 'curated activity should recount the November 1 feed');
      assert.match(signalsSource, /\{ date: '2026-10-31', x_post: 2, third_party: 0, wiki_update: 0, site_update: 0/, 'curated activity should recount the October 31 feed');
      assert.match(signalsSource, /\{ date: '2026-10-30', x_post: 2, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the October 30 feed');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-02-music-longevity-chef-rhr-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /50 posts spanning October 21–November 1/, 'update page should document the audit window');
      assert.match(updatePage, /nine genuinely new top-level posts/, 'update page should document the gap tally');
      assert.match(updatePage, /Effects of music interventions on stress-related outcomes/, 'update page should identify the meta-analysis');
      assert.match(updatePage, /exactly 104 RCTs with exactly 9,617 participants/, 'update page should document the trial-count verification');
      assert.match(updatePage, /measures stress reduction, not longevity/, 'update page should document the longevity-gloss boundary');
      assert.match(updatePage, /1,800\+ days/, 'update page should document the claimed experimentation span');
      assert.match(updatePage, /Skipped as chronology\/banter/, 'update page should document the skip decisions');
    });

    it('publishes the November 1 music-longevity and chef-RHR posts as attributed claims with verified context', () => {
      for (const required of [
        'music-longevity-therapy-relay',
        '2116962664572477809',
        'https://x.com/bryan_johnson/status/2116962664572477809',
        'https://doi.org/10.1080/17437199.2019.1627897',
        'Music is a longevity therapy',
        '104 randomized trials / 9,617 people',
        'de Witte, Spruit, van Hooren, Moonen, Stams',
        'Health Psychology Review, June 2020;14(2):294-324',
        'exactly 104 RCTs with exactly 9,617 participants',
        'heart rate (d = .456)',
        'stress-related hormone levels including cortisol (d = .349)',
        'blood pressure (d = .343)',
        'psychological d = .545',
        'the paper measures stress reduction, not longevity',
        'mostly short-term, often single-session evidence base',
        'not evidence that listening to music extends life, a reader listening protocol, or medical advice',
        'chef-rhr-meal-timing-quantification',
        '2116979494699647184',
        'https://x.com/bryan_johnson/status/2116979494699647184',
        'My chef get’s my sleep resting heart rate every am',
        'After 1,800+ days of experimentation',
        '42 bpm and below',
        'the number routes to his chef each morning via AI auto-send',
        'the 42 / 43–45 / 45+ emoji bands are personal thresholds, not clinical bands',
        'not published evidence quantifying food→RHR effects, a reader meal-timing protocol, or medical advice',
        "confidence: 'medium'",
        "confidence: 'low'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 1 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /the trial count verifies exactly against a 2020 meta-analysis[^]*not evidence that listening to music extends life, published evidence quantifying food→RHR effects, a reader listening or meal-timing protocol, or medical advice/i, 'timeline should pair the November 1 cluster with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 1, nine genuinely new top-level posts had accumulated[^]*Music is a longevity therapy[^]*not evidence that listening to music extends life, published evidence quantifying food→RHR effects, a reader listening or meal-timing protocol, or medical advice/i, 'bryan-johnson page should record the November 1 cluster with its boundary');

      assert.match(protocolsSource, /music-longevity relay as an attributed research relay with an exactly verified trial count and a category upgrade the paper does not support[^]*Not evidence that listening to music extends life, a reader listening protocol, or medical advice/, 'longevity protocol guidance should keep the music relay in the attributed lane');
      assert.match(protocolsSource, /chef-RHR post as an attributed N=1 measurement-loop disclosure, not evidence quantifying food→RHR effects[^]*Not a reader meal-timing protocol, a validated food→RHR quantification, or medical advice/, 'nutrition protocol guidance should keep the chef-RHR post in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 4 pass', () => {
      assert.match(signalsSource, /50 Oct 21–Nov 4 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should carry the demoted November 4 label');
      assert.match(signalsSource, /3 sources matched earlier pass · Laukkanen et al\., “Association Between Sauna Bathing and Fatal Cardiovascular and All-Cause Mortality Events,” JAMA Internal Medicine/, 'sources-verified counter should carry the demoted label');
      assert.match(signalsSource, /50 Oct 21–Nov 1 posts reviewed earlier pass via read-only bird user-tweets audit/, 'prior-pass audit window should carry the demoted November 2 label');
      assert.match(signalsSource, /1 source matched earlier pass · de Witte, Spruit, van Hooren, Moonen, Stams/, 'prior-pass sources counter should carry the demoted label');
      assert.match(signalsSource, /\{ date: '2026-11-04', x_post: 7, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 4 feed with the later-captured posts');
      assert.match(signalsSource, /\{ date: '2026-11-03', x_post: 2, third_party: 0, wiki_update: 0, site_update: 0/, 'curated activity should recount the November 3 feed');
      assert.match(signalsSource, /\{ date: '2026-11-02', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 2 feed with the later-captured post');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-04-sauna-tiers-compute-medicine-tovala-meals-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /50 posts spanning October 21–November 4/, 'update page should document the audit window');
      assert.match(updatePage, /six genuinely new top-level posts/, 'update page should document the gap tally');
      assert.match(updatePage, /10[.]1001\/jamainternmed[.]2014[.]8187/, 'update page should document the JAMA sauna verification');
      assert.match(updatePage, /10[.]1093\/ageing[.]afw212/, 'update page should document the Age and Ageing dementia verification');
      assert.match(updatePage, /arXiv:2508[.]12104/, 'update page should document the Cosmos/Curiosity verification');
      assert.match(updatePage, /internally inconsistent/, 'update page should document the Level 3 dose inconsistency');
      assert.match(updatePage, /Tovala announced the Blueprint-certified/, 'update page should document the Tovala launch verification');
      assert.match(updatePage, /Skipped as aphorism\/chronology/, 'update page should document the skip decisions');
    });

    it('publishes the November 4 sauna-tiers, compute-medicine, and Tovala-meals posts as attributed claims with verified context', () => {
      for (const required of [
        'sauna-three-tier-protocol-post',
        '2117713790250975324',
        'https://x.com/bryan_johnson/status/2117713790250975324',
        'https://doi.org/10.1001/jamainternmed.2014.8187',
        'https://doi.org/10.1093/ageing.afw212',
        'most people sauna incorrectly',
        'pick your fighter',
        'Laukkanen et al., JAMA Internal Medicine, February 23, 2015',
        'sudden-cardiac-death HR 0.37',
        'all-cause mortality HR 0.60',
        'Kunutsor, Laukkanen, et al., Age and Ageing, March 2017',
        'dementia HR 0.34 and Alzheimer’s HR 0.35',
        'the Level 1 11-minute figure is the 2015 paper’s own duration bin boundary',
        'mean sauna temperature of ~79°C',
        '“31 minutes at 200°F” in the protocol line, “this took 33 minutes” two paragraphs later',
        'not a reader sauna prescription, evidence that heat doses extend life, or medical advice',
        'medicine-compute-prediction-relay',
        '2117765761179775112',
        'https://x.com/bryan_johnson/status/2117765761179775112',
        'https://arxiv.org/abs/2508.12104',
        'Medicine is a compute problem',
        'Trained on 300M patients and 16B health encounters',
        'Waxler, Blazek, et al.',
        'Generative Medical Event Models Improve with Scale',
        '16.3 billion encounters over 300 million unique patient records',
        'autoregressively predict the next medical event',
        '118 million patients and 115 billion medical events',
        '8,192-token context window',
        'not a diagnostic service available to readers, evidence that individual health is fully predictable, or medical advice',
        'blueprint-tovala-meals-launch',
        '2117786688701559277',
        'https://x.com/bryan_johnson/status/2117786688701559277',
        'You can now eat the same foods as me',
        'elite longevity ingredients',
        'Tovala announced “Longevity Meals,” a Blueprint-certified line',
        'Super Veggie and Nutty Pudding always on the menu',
        'Chef Tara Amanya',
        'free from more than 100 banned ingredients',
        'the certification standard is Johnson’s own clinical team, so the certification is self-defined',
        'not nutrition efficacy evidence, a reader meal plan, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 4 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /The sauna storyline consolidates into a three-tier public protocol[^]*not a reader sauna prescription, evidence that heat doses or meals extend life, a diagnostic service available to readers, or medical advice/i, 'timeline should pair the November 4 cluster with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 2–4, six genuinely new top-level posts arrived[^]*most people sauna incorrectly[^]*not a reader sauna prescription, evidence that heat doses or meals extend life, a diagnostic service available to readers, or medical advice/i, 'bryan-johnson page should record the November 2–4 cluster with its boundary');

      assert.match(protocolsSource, /three-tier sauna protocol as attributed guidance with real cohort literature behind the population legs and unpublished N=1 behind the personal tiers[^]*Not a reader sauna prescription, evidence that heat doses extend life, or medical advice/, 'health protocol guidance should keep the sauna tiers in the attributed lane');
      assert.match(protocolsSource, /“Medicine is a compute problem” relay as an attributed AI claim whose figures verify almost exactly against Epic’s Cosmos\/Curiosity program[^]*Not a diagnostic service available to readers, evidence that individual health is fully predictable, or medical advice/, 'longevity protocol guidance should keep the compute relay in the attributed lane');
      assert.match(protocolsSource, /Blueprint–Tovala “Longevity Meals” launch as an attributed commercial milestone, not nutrition efficacy evidence[^]*Not nutrition efficacy evidence, a reader meal plan, or medical advice/, 'nutrition protocol guidance should keep the Tovala launch in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 6 pass', () => {
      assert.match(signalsSource, /40 Oct 27–Nov 5 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should carry the demoted November 7 label');
      assert.match(signalsSource, /2 sources matched earlier pass · National Sleep Foundation bedroom-environment guidance/, 'sources-verified counter should carry the demoted November 7 label');
      assert.match(signalsSource, /50 Oct 22–Nov 4 posts reviewed earlier pass via read-only bird user-tweets audit/, 'prior-pass audit window should carry the demoted November 5 label');
      assert.match(signalsSource, /4 sources matched earlier pass · Karageorghis, Mouzourides, Priest, Sasso, Morrish, Walley/, 'prior-pass sources counter should carry the demoted label');
      assert.match(signalsSource, /\{ date: '2026-11-07', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 7 feed');
      assert.match(signalsSource, /\{ date: '2026-11-05', x_post: 3, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 5 feed with the later-captured posts');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-06-redlight-meme-hotel-cold-room-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /40 posts spanning October 27–November 5/, 'update page should document the audit window');
      assert.match(updatePage, /three genuinely new top-level posts/, 'update page should document the gap tally');
      assert.match(updatePage, /businessinsider\.com\/ai-stock-sell-off-sparked-a-wave-of-market-memes|Business Insider, “The AI Stock Sell-Off Sparked a Wave of Market Memes,” November 6, 2026/, 'update page should document the Business Insider verification');
      assert.match(updatePage, /Nasdaq −5\.5% into correction/, 'update page should document the market figures');
      assert.match(updatePage, /60–67°F/, 'update page should document the NSF band');
      assert.match(updatePage, /unmeasured overshoot/, 'update page should document the overshoot boundary');
      assert.match(updatePage, /Skipped as banter/, 'update page should document the skip decision');
    });

    it('rotates audit-window and site-content counters for the November 9 pass', () => {
      assert.match(signalsSource, /40 Oct 27–Nov 9 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should carry the demoted November 10 label');
      assert.match(signalsSource, /2 sources matched earlier pass · Prenuvo Advanced Heart Health Scan product page/, 'sources-verified counter should carry the demoted November 10 label');
      assert.match(signalsSource, /40 Oct 27–Nov 5 posts reviewed earlier pass via read-only bird user-tweets audit/, 'prior-pass audit window should carry the demoted November 7 label');
      assert.match(signalsSource, /2 sources matched earlier pass · National Sleep Foundation bedroom-environment guidance/, 'prior-pass sources counter should carry the demoted November 7 label');
      assert.match(signalsSource, /\{ date: '2026-11-09', x_post: 7, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 9 feed with the later-captured posts');
      assert.match(signalsSource, /\{ date: '2026-11-07', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 7 feed');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-09-prenuvo-heart-scan-deep-focus-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /40 posts spanning October 27–November 9/, 'update page should document the audit window');
      assert.match(updatePage, /three genuinely new items/, 'update page should document the gap tally');
      assert.match(updatePage, /prenuvo\.com\/heart-health-scan|Prenuvo’s Advanced Heart Health Scan/, 'update page should document the product verification');
      assert.match(updatePage, /does not diagnose heart disease, assess for coronary artery disease, or replace standard cardiac testing/, 'update page should document the scan’s own boundary');
      assert.match(updatePage, /as much as 80% of heart disease and stroke is preventable/, 'update page should document the AHA verification');
      assert.match(updatePage, /1 day 20 hours 14 minutes/, 'update page should document the cadence verification');
      assert.match(updatePage, /Skipped as a check-free maxim/, 'update page should document the skip decision');
    });

    it('publishes the November 9 Prenuvo heart-scan partnership and deep-focus posts as attributed content with verified context', () => {
      for (const required of [
        'prenuvo-heart-scan-partnership',
        '2119592053990699271',
        '2119592346962817452',
        'https://x.com/bryan_johnson/status/2119592053990699271',
        'https://x.com/bryan_johnson/status/2119592346962817452',
        'https://prenuvo.com/heart-health-scan',
        'https://www.heart.org/en/healthy-living/healthy-lifestyle/lifes-essential-8',
        'https://www.auntminnie.com/clinical-news/mri/news/15833203/prenuvo-integrates-myocardial-solutions-mri-software',
        'Scan of your heart to make sure all is well',
        'I partnered with Prenuvo to make this easy for you',
        'This scan is in the Blueprint marketplace',
        '339 likes, 8 reposts, 40 replies',
        'FDA-cleared MyoStrain® analysis',
        'MyoHealth® score',
        'does not diagnose heart disease, assess for coronary artery disease, or replace standard cardiac testing',
        'cannot see blockages, plaque, or coronary artery disease',
        'as much as 80% of heart disease and stroke is preventable',
        '10.1161/CIR.0000000000001435',
        'the same pattern as the October 27 whole-body-MRI readout',
        'One minor concern was identified and was most likely a measurement artefact',
        'an incentive structure the post does not mention',
        'not evidence that heart scanning improves outcomes, a validated age-equivalence metric, or medical advice',
        'deep-focus-social-media-break',
        '2119605707213550074',
        'https://x.com/bryan_johnson/status/2119605707213550074',
        'increased my life fulfillment by 10x',
        '315 likes, 6 reposts, 32 replies',
        '1 day 20 hours 14 minutes',
        'the break is reduced cadence, not absence',
        'not evidence that quitting social media increases fulfillment, a wellness directive, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 9 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /The feed’s first disclosed Prenuvo partnership[^]*not evidence that heart scanning improves outcomes, that quitting social media increases fulfillment, a reader imaging or wellness directive, or medical advice/i, 'timeline should pair the November 9 cluster with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 7–9, three more genuinely new items arrived[^]*I partnered with Prenuvo[^]*not evidence that heart scanning improves outcomes, that quitting social media increases fulfillment, a reader imaging or wellness directive, or medical advice/i, 'bryan-johnson page should record the November 7–9 cluster with its boundary');

      assert.match(protocolsSource, /Prenuvo heart-scan partnership post as attributed advertising with real product and epidemiologic context[^]*Not evidence that heart scanning improves outcomes, a validated age-equivalence metric, or medical advice/, 'health protocol guidance should keep the heart-scan partnership in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 10 pass', () => {
      assert.match(signalsSource, /34 Oct 29–Nov 9 posts reviewed earlier pass via read-only bird user-tweets audit plus a bounded thread expansion/, 'audit window should carry the demoted November 11 label');
      assert.match(signalsSource, /3 sources matched earlier pass · Sleep-architecture REM-latency references/, 'sources-verified counter should carry the demoted November 11 label');
      assert.match(signalsSource, /40 Oct 27–Nov 9 posts reviewed earlier pass via read-only bird user-tweets audit/, 'prior-pass audit window should carry the demoted November 10 label');
      assert.match(signalsSource, /2 sources matched earlier pass · Prenuvo Advanced Heart Health Scan product page/, 'prior-pass sources counter should carry the demoted November 10 label');
      assert.match(signalsSource, /\{ date: '2026-11-10', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 10 feed with the glucose post');
      assert.match(signalsSource, /\{ date: '2026-11-09', x_post: 7, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 9 feed with the later-captured posts');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-10-sleep-dunk-force-psilocybin-anniversary-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /34 unique posts spanning October 29–November 9/, 'update page should document the audit window');
      assert.match(updatePage, /six genuinely new items/, 'update page should document the gap tally');
      assert.match(updatePage, /a bounded `bird thread` expansion resolved the full nine/, 'update page should document the thread expansion');
      assert.match(updatePage, /an 88-minute REM latency/, 'update page should document the REM-latency verification');
      assert.match(updatePage, /3,158–3,207 N/, 'update page should document the force-plate verification');
      assert.match(updatePage, /no published readout of that series ever appeared/, 'update page should document the psilocybin-series boundary');
      assert.match(updatePage, /no vision verification was performed/, 'update page should document the vision boundary');
      assert.match(updatePage, /Skipped as routine/, 'update page should document the skip decision');
    });

    it('publishes the November 10 sleep narration, dunk force budget, and psilocybin-anniversary drop as attributed content with verified context', () => {
      for (const required of [
        'sleep-stage-narration-rem-timing',
        '2119649934475756016',
        'https://x.com/bryan_johnson/status/2119649934475756016',
        'https://doi.org/10.1126/science.1241224',
        'it’s 8:35 pm / i’m asleep',
        'my resting heart rate is 41 bpm',
        '1,370 likes, 13 reposts, 105 replies',
        'an 88-minute REM latency',
        'roughly 60–100 minutes after onset',
        'interstitial space (13–15% awake → 22–24% asleep)',
        'sleep to forget, sleep to remember',
        'narrates a standard night’s architecture as if it were a live report',
        'not a reader sleep schedule, evidence that this exact architecture occurred, or medical advice',
        'squat-pr-dunk-force-budget',
        '2119844166549299627',
        'https://x.com/bryan_johnson/status/2119844166549299627',
        'https://ojs.umb.sk/index.php/SJSS/article/view/232',
        'To dunk, I need to put 585 lb of force into the floor within 0.2 seconds.',
        '2,196 likes, 28 reposts, 286 replies',
        '3,158–3,207 N',
        '0.311–0.820 seconds',
        '6,262 W',
        'the lifetime-PR claim is unverifiable',
        'not a reader training program, evidence of a measured 585 lb/0.2 s takeoff, or medical advice',
        'psilocybin-anniversary-photo-drop',
        '2119895349267747181',
        'https://x.com/bryan_johnson/status/2119895349267747181',
        'https://www.dailymail.com/health/article-15280363/biohacker-Bryan-Johnson-magic-mushrooms-trip.html',
        'nine caption-less photos',
        'You did P. Cubensis',
        '4.67 g dried Psilocybe cubensis',
        '24.9 mg psilocybin',
        '581 likes, 11 reposts, 33 replies',
        'no vision verification was performed',
        'Schedule I controlled substance',
        'not a recommendation, evidence of benefit, new data, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 10 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /The quietest recorded stretch ends in a burst[^]*not a reader sleep schedule or training program, evidence of benefit from psilocybin, or medical advice/i, 'timeline should pair the November 10 cluster with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 9 \(later posts\), seven more genuinely new items arrived[^]*it’s 8:35 pm \/ i’m asleep[^]*not a reader sleep schedule or training program, evidence of benefit from psilocybin, or medical advice/i, 'bryan-johnson page should record the November 9 later-posts cluster with its boundary');

      assert.match(protocolsSource, /sleep-stage narration as an attributed storybook rendering of textbook sleep architecture[^]*Not a reader sleep schedule, evidence the night followed this script, or medical advice/, 'sleep protocol guidance should keep the stage narration in the attributed lane');
      assert.match(protocolsSource, /dunk force budget as an attributed N=1 training disclosure with published force-plate context[^]*Not a reader training program, evidence of a measured 585 lb\/0.2 s takeoff, or medical advice/, 'health protocol guidance should keep the force budget in the attributed lane');
    });

    it('publishes the November 10 glucose-percentile post as an attributed N=1 metabolic readout with verified eAG and epidemiologic context', () => {
      for (const required of [
        'blood-glucose-percentile-hba1c',
        '2120234084295393662',
        'https://x.com/bryan_johnson/status/2120234084295393662',
        'https://doi.org/10.2337/dc08-0545',
        'https://doi.org/10.7326/0003-4819-141-6-200409210-00006',
        'https://doi.org/10.1007/s00125-011-2162-0',
        'My blood glucose is lower than 99.8% of humans',
        '> mean 79 mg/dL / > best week 77 mg/dL / > HbA1c 4.6%',
        '424 likes, 12 reposts, 80 replies',
        'eAG = 28.7 × A1C − 46.7',
        '85.3 mg/dL',
        '±15.7 mg/dL prediction error',
        'estimations in the nondiabetic range have not been verified',
        'a CGM interstitial average is not venous plasma',
        'pathology demonstrated at diabetic-range glucose, not a linear dose–response into the low-normal range',
        'virtually constant in the low range',
        'the same unpublished-percentile pattern as the Prenuvo and Kernel readouts',
        'shortened red-cell lifespan (hemolysis, blood loss, anemia)',
        'not evidence that pushing HbA1c below 5% extends life, a reader glucose target, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 11 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /The feed’s first glucose-percentile claim[^]*not evidence that pushing HbA1c below 5% extends life, a reader glucose target, or medical advice/i, 'timeline should pair the November 11 glucose item with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 10, one genuinely new item arrived[^]*My blood glucose is lower than 99\.8% of humans[^]*not evidence that pushing HbA1c below 5% extends life, a reader glucose target, or medical advice/i, 'bryan-johnson page should record the glucose post with its boundary');

      assert.match(protocolsSource, /glucose-percentile post as an attributed N=1 metabolic readout with verified eAG arithmetic and epidemiologic context, not a reader target[^]*Not evidence that pushing HbA1c below 5% extends life, a reader glucose target, or medical advice/, 'health protocol guidance should keep the glucose percentile in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 11 pass', () => {
      assert.match(signalsSource, /30 Oct 31–Nov 10 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should carry the demoted November 11 label');
      assert.match(signalsSource, /4 sources matched earlier pass · ADAG estimated-average-glucose translation/, 'sources-verified counter should carry the demoted November 11 label');
      assert.match(signalsSource, /34 Oct 29–Nov 9 posts reviewed earlier pass via read-only bird user-tweets audit plus a bounded thread expansion/, 'prior-pass audit window should carry the demoted November 10 label');
      assert.match(signalsSource, /3 sources matched earlier pass · Sleep-architecture REM-latency references/, 'prior-pass sources counter should carry the demoted November 10 label');
      assert.match(signalsSource, /40 Oct 27–Nov 9 posts reviewed earlier pass via read-only bird user-tweets audit/, 'earlier-pass audit window should carry the demoted November 9 label');
      assert.match(signalsSource, /\{ date: '2026-11-11', x_post: 2, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 11 feed with the two research relays');
      assert.match(signalsSource, /\{ date: '2026-11-10', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 10 feed with the glucose post');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-11-glucose-hba1c-percentile-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /30 posts spanning October 31–November 10/, 'update page should document the audit window');
      assert.match(updatePage, /exactly one genuinely new item after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /eAG 85[.]3 mg\/dL/, 'update page should document the eAG verification');
      assert.match(updatePage, /virtually constant in the low range/, 'update page should document the basement boundary');
      assert.match(updatePage, /Nothing else new; nothing skipped/, 'update page should document the no-skip result');
    });

    it('publishes the November 11 LSD brain-aging and GLP-1 lifting relays as attributed research summaries with verified same-day sources', () => {
      for (const required of [
        'lsd-brain-aging-transcriptome-relay',
        '2120592748608893198',
        'https://x.com/bryan_johnson/status/2120592748608893198',
        'https://doi.org/10.1111/acel.70793',
        '10.64898/2026.05.26.727809',
        'LSD as a longevity therapy?',
        'the effect was stronger than exercise',
        '1,250 likes, 116 reposts, 127 replies',
        'average apr = 198',
        'a property of transcriptomic signatures, not of brains, bodies, or longevity outcomes',
        'zero human LSD results',
        'the authors name the bulk-tissue limitation themselves',
        'Schedule I controlled substance',
        'glp1-resistance-training-trex-relay',
        '2120614475317567991',
        'https://x.com/bryan_johnson/status/2120614475317567991',
        'https://www.nature.com/articles/s41591-026-04752-5',
        'Lifting + GLP-1s FTW',
        '2,905 likes, 103 reposts, 139 replies',
        'the feed’s most exactly verified research relay to date',
        'lean soft-tissue loss −3.57 kg with training vs −4.67 kg without',
        'bench press +10.7%, lat pulldown +15.7%, knee extension +17.5%',
        'fat-mass loss was statistically identical between arms',
        'the fat loss is the drug’s, not the lifting’s',
        'the drug is tirzepatide, a GIP/GLP-1 receptor agonist, not semaglutide',
        'Johnson’s Immortals Rx sells GLP-1 medications',
        'not a reader exercise prescription, medication guidance, or medical advice',
        "confidence: 'high'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 12 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Two same-day research relays, both exactly traceable[^]*not evidence that LSD is a longevity therapy, a reader exercise prescription or medication guidance, or medical advice/i, 'timeline should pair the November 12 relays item with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 11, two genuinely new items arrived[^]*LSD as a longevity therapy\?[^]*not evidence that LSD is a longevity therapy, a reader exercise prescription, medication guidance, or medical advice/i, 'bryan-johnson page should record the two relays with their boundary');

      assert.match(protocolsSource, /LSD brain-aging relay as an attributed research relay with a verified same-day source and a hard preclinical boundary[^]*Not evidence that LSD is a longevity therapy, a recommendation, or medical advice/, 'health protocol guidance should keep the LSD relay in the attributed lane');
      assert.match(protocolsSource, /GLP-1 \+ resistance-training relay as an attributed research relay with an exactly verified randomized source[^]*Not a reader exercise prescription, medication guidance, or medical advice/, 'health protocol guidance should keep the T-REx relay in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 12 pass', () => {
      assert.match(signalsSource, /30 Oct 31–Nov 11 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should carry the demoted November 12 label');
      assert.match(signalsSource, /4 sources matched earlier pass · Savino, Liaci, Bertani/, 'sources-verified counter should carry the demoted November 12 label');
      assert.match(signalsSource, /30 Oct 31–Nov 10 posts reviewed earlier pass via read-only bird user-tweets audit/, 'earlier-pass audit window should carry the demoted November 11 label');
      assert.match(signalsSource, /4 sources matched earlier pass · ADAG estimated-average-glucose translation/, 'earlier-pass sources counter should carry the demoted November 11 label');
      assert.match(signalsSource, /34 Oct 29–Nov 9 posts reviewed earlier pass via read-only bird user-tweets audit plus a bounded thread expansion/, 'earlier-pass audit window should carry the demoted November 10 label');
      assert.match(signalsSource, /\{ date: '2026-11-13', x_post: 2, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 13 feed with the two new posts');
      assert.match(signalsSource, /\{ date: '2026-11-12', x_post: 4, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 12 feed with the four new posts');
      assert.match(signalsSource, /\{ date: '2026-11-11', x_post: 2, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 11 feed with the two research relays');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-12-lsd-brain-aging-glp1-lifting-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /30 posts spanning October 31–November 11/, 'update page should document the audit window');
      assert.match(updatePage, /exactly two genuinely new items after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /10[.]1111\/acel[.]70793/, 'update page should document the Aging Cell verification');
      assert.match(updatePage, /10[.]1038\/s41591-026-04752-5/, 'update page should document the T-REx verification');
      assert.match(updatePage, /Nothing else new; nothing skipped/, 'update page should document the no-skip result');
    });

    it('publishes the November 12 NVIDIA, billionaire-adoption, brain-aging, and status-symbols items as attributed summaries with verified context', () => {
      for (const required of [
        'nvidia-founder-at-the-helm-reaction',
        '2120913865806651403',
        'https://x.com/bryan_johnson/status/2120913865806651403',
        'https://nvidianews.nvidia.com/news/nvidia-announces-ceo-transition',
        'https://apnews.com/live/nvidia-ceo-jensen-huang-resignation-news-updates-11-12-2026',
        'It’s all hands on deck for the human race and NVIDIA needs its founder at the helm',
        '11,964 likes, 382 reposts, 277 replies',
        'Jensen Huang had resigned as President, Chief Executive Officer, and board member, effective immediately',
        'CFO Colette Kress appointed interim CEO',
        'the most-liked audited post since the November 5 market meme',
        'the attribution is the dashboard’s, not the post’s',
        'billionaire-weekly-dontdie-protocol-adoption',
        '2120959493148496333',
        'https://x.com/bryan_johnson/status/2120959493148496333',
        'At least one billionaire per week reaches out to me',
        '1,094 likes, 25 reposts, 83 replies',
        'the feed’s first quantified adoption-rate claim',
        'the cost-and-accessibility outcome is a forecast, not evidence',
        'brain-aging-multiomics-roadmap',
        '2121005810579124660',
        'https://x.com/bryan_johnson/status/2121005810579124660',
        'https://doi.org/10.1007/s11357-024-01112-4',
        'MRI brain-age clocks plus genomics, proteomics, and metabolomics identifies molecular correlates',
        '342 likes, 7 reposts, 37 replies',
        'GDF-15 the top positive association',
        'association studies identify molecular correlates (the post’s own last word), not causes',
        'longevity-status-symbols-riff',
        '2121026760506826968',
        'https://x.com/bryan_johnson/status/2121026760506826968',
        'https://x.com/gregisenberg/status/2120955557465223337',
        'Status symbols today',
        'having a side quest (dunking)',
        'shrooms as longevity medicine',
        'psilocybin remains a Schedule I controlled substance outside regulated research',
        'not a claim set, a protocol recommendation, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 13 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Four genuinely new items on November 12[^]*not evidence about NVIDIA’s governance, Don’t Die efficacy or adoption at scale, a named brain-aging program, a meme-protocol endorsement, or medical advice/i, 'timeline should pair the November 13 item with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 12, four genuinely new items arrived[^]*NVIDIA needs its founder at the helm[^]*not evidence about NVIDIA’s governance, Don’t Die efficacy or adoption at scale, a named brain-aging program, a meme-protocol endorsement, or medical advice/i, 'bryan-johnson page should record the four-item day with its boundary');

      assert.match(protocolsSource, /brain-aging measurement roadmap as an attributed methodology post with verified literature context[^]*Not a named research program, a validated brain-age service for readers, or medical advice/, 'longevity protocol guidance should keep the brain-aging roadmap in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 13 pass', () => {
      assert.match(signalsSource, /30 Nov 2–12 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should carry the demoted November 13 label');
      assert.match(signalsSource, /5 sources matched earlier pass · NVIDIA newsroom CEO-transition announcement/, 'sources-verified counter should carry the demoted November 13 label');
      assert.match(signalsSource, /30 Oct 31–Nov 11 posts reviewed earlier pass via read-only bird user-tweets audit/, 'earlier-pass audit window should carry the demoted November 12 label');
      assert.match(signalsSource, /\{ date: '2026-11-13', x_post: 2, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 13 feed with the two new posts');
      assert.match(signalsSource, /\{ date: '2026-11-12', x_post: 4, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 12 feed with the four new posts');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-13-nvidia-billionaires-brain-aging-status-symbols-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /30 posts spanning November 2–12/, 'update page should document the audit window');
      assert.match(updatePage, /exactly four genuinely new items after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /nvidianews[.]nvidia[.]com\/news\/nvidia-announces-ceo-transition/, 'update page should document the NVIDIA verification');
      assert.match(updatePage, /33 proteins associated with the MRI brain-age gap/, 'update page should document the ARIC verification');
      assert.match(updatePage, /Nothing else new; nothing skipped/, 'update page should document the no-skip result');
    });

    it('publishes the November 13 trap-bar deadlift PR and FAA ground-stop comment as attributed content with verified context', () => {
      for (const required of [
        'trapbar-deadlift-pr-dunk-strength-gate',
        '2121284360112595260',
        'https://x.com/bryan_johnson/status/2121284360112595260',
        'https://pubmed.ncbi.nlm.nih.gov/26840440/',
        'New PR: 435 lb trap bar deadlift',
        '615 lb against the 585 lb target',
        'Next gate is coverting strength into speed',
        '1,081 likes, 9 reposts, 114 replies',
        'the dunk storyline’s first claimed strength-target clearance',
        'a trap-bar (hex-bar) deadlift is a different lift from a straight-bar deadlift',
        '181.4 ± 27.3 vs 181.1 ± 27.6 kg',
        '2,553.20 ± 371.52 N vs 2,509.90 ± 364.95 N',
        'not directly comparable to the tracked 245→425 lb “deadlift” series, whose bar type was never stated',
        'bar-plus-bodyweight system weight',
        'an unexplained drift inside the storyline’s own numbers',
        'faa-ground-stop-national-comment',
        '2121353369294197035',
        'https://x.com/bryan_johnson/status/2121353369294197035',
        'https://www.faa.gov/newsroom/faa-statement-nationwide-ground-stop',
        'All U.S. air traffic is down',
        'Airplanes can land but no one can take off',
        '2,312 likes, 76 reposts, 124 replies',
        'ATCSCC Advisory 111',
        'ALL AIRPORTS ARE GROUND STOPPED',
        'second nationwide ground stop since September 11, 2001',
        'the feed’s second consecutive day of national-news commentary',
        'the post makes no health claim',
        'not a claim set, a position on air-travel safety, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 14 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Two genuinely new items on November 13[^]*not a reader training program, evidence of a measured 585 lb\/0\.2 s takeoff, a position on air-travel safety or FAA policy, or medical advice/i, 'timeline should pair the November 14 item with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 13, two genuinely new items arrived[^]*not a reader training program, evidence of a measured 585 lb\/0\.2 s takeoff, a position on air-travel safety or FAA policy, or medical advice/i, 'bryan-johnson page should record the two-item day with its boundary');

      assert.match(protocolsSource, /trap-bar deadlift PR as an attributed N=1 training disclosure with verified equipment context[^]*Not a reader training program, evidence of a measured 585 lb\/0\.2 s takeoff, or medical advice/, 'health protocol guidance should keep the trap-bar PR in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 14 pass', () => {
      assert.match(signalsSource, /30 Nov 2–13 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should carry the demoted November 14 label');
      assert.match(signalsSource, /4 sources matched earlier pass · FAA nationwide-ground-stop statement/, 'sources-verified counter should carry the demoted November 14 label');
      assert.match(signalsSource, /30 Nov 2–12 posts reviewed earlier pass via read-only bird user-tweets audit/, 'earlier-pass audit window should carry the demoted November 13 label');
      assert.match(signalsSource, /5 sources matched earlier pass · NVIDIA newsroom CEO-transition announcement/, 'earlier-pass sources counter should carry the demoted November 13 label');
      assert.match(signalsSource, /30 Oct 31–Nov 11 posts reviewed earlier pass via read-only bird user-tweets audit/, 'earliest-pass audit window should carry the demoted November 12 label');
      assert.match(signalsSource, /\{ date: '2026-11-15', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should include the recounted November 15 feed row with the sleep challenge');
      assert.match(signalsSource, /\{ date: '2026-11-14', x_post: 4, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 14 feed with the four new posts');
      assert.match(signalsSource, /\{ date: '2026-11-13', x_post: 2, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 13 feed with the two new posts');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-14-trapbar-deadlift-faa-ground-stop-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /30 posts spanning November 2–13/, 'update page should document the audit window');
      assert.match(updatePage, /exactly two genuinely new items after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /ATCSCC Advisory 111/, 'update page should document the FAA advisory verification');
      assert.match(updatePage, /Camara et al\., J Strength Cond Res 2016/, 'update page should document the hex-bar verification');
      assert.match(updatePage, /Nothing else new; nothing skipped/, 'update page should document the no-skip result');
    });

    it('publishes the November 14 Pope immortality callout, religion prediction, and zero-inflammation PR as attributed content with verified context', () => {
      for (const required of [
        'pope-immortality-callout-reaction',
        '2121597801796886704',
        'https://x.com/bryan_johnson/status/2121597801796886704',
        'https://www.vatican.va/content/leo-xiv/en/speeches/2026/november/documents/20261113-peru-mondo-universitario.html',
        'https://www.americamagazine.org/vatican-dispatch/2026/11/13/pope-leo-chiclayo-catholic-university-transhumanism/',
        'what an honor to be called out by the pope',
        'thank you father',
        '7,860 likes, 146 reposts, 332 replies',
        'the most-liked audited post since the November 5 market meme',
        'a privilege reserved for millionaires seeking immortality, while entire peoples suffer from poverty and oppression',
        'a limitation is not a manufacturing defect, but rather the very condition of human grandeur',
        'science without a conscience ruins everyone’s life',
        'the Pope named no individual',
        'the dashboard does not adjudicate the theology or the equity critique',
        'religion-will-come-back-prediction',
        '2121641346658435359',
        'https://x.com/bryan_johnson/status/2121641346658435359',
        'https://x.com/Polymarket/status/2121627697399157241',
        'watch for it: religion will come back',
        'human souls need nourishment through community, ritual, sacrifice, and tradition',
        '2,759 likes, 100 reposts, 303 replies',
        'an attributed social prediction',
        'zero-detectable-inflammation-pr',
        '2121688755262435382',
        'https://x.com/bryan_johnson/status/2121688755262435382',
        'https://pubmed.ncbi.nlm.nih.gov/28327451/',
        'New PR: I have zero detectable inflammation',
        '4 consecutive blood draws over 60 days',
        '633 likes, 14 reposts, 60 replies',
        'highest hs-CRP category at all-cause mortality RR 1.75 (95% CI 1.55–1.98)',
        'exactly 75% higher',
        'a below-detection-limit reading of an unnamed test',
        'the same unpublished-percentile pattern as the Prenuvo, Kernel, and glucose readouts',
        'not evidence the Pope referred to Johnson by intent, a rebuttal, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 15 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Four genuinely new items on November 14[^]*not evidence the Pope referred to Johnson by intent, a demonstrated religious trend, a reader biomarker target, or medical advice/i, 'timeline should pair the November 15 item with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 14, four genuinely new items arrived[^]*millionaires seeking immortality[^]*not evidence the Pope referred to Johnson by intent, a demonstrated religious trend, evidence that driving inflammation markers below detection improves health, or medical advice/i, 'bryan-johnson page should record the four-item day with its boundary');

      const dontDieSource = readFileSync(new URL('../src/content/knowledge/dont-die.md', import.meta.url), 'utf8');
      assert.match(dontDieSource, /On November 14, the movement’s status arc met its highest-institution reception event yet[^]*must not be confused with a privilege reserved for millionaires seeking immortality[^]*not a papal endorsement or condemnation of any individual, a demonstrated social trend, or medical advice/i, 'dont-die page should record the papal critique with its boundary');

      assert.match(protocolsSource, /zero-detectable-inflammation PR as an attributed N=1 biomarker disclosure with exactly verified literature context[^]*Not evidence that driving inflammation markers below detection improves health, a reader biomarker target, or medical advice/, 'health protocol guidance should keep the inflammation PR in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 15 pass', () => {
      assert.match(signalsSource, /30 Nov 4–14 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should carry the demoted November 15 label');
      assert.match(signalsSource, /3 sources matched earlier pass · Pope Leo XIV’s November 13, 2026 address/, 'sources-verified counter should carry the demoted November 15 label');
      assert.match(signalsSource, /30 Nov 2–13 posts reviewed earlier pass via read-only bird user-tweets audit/, 'earlier-pass audit window should carry the demoted November 14 label');
      assert.match(signalsSource, /4 sources matched earlier pass · FAA nationwide-ground-stop statement/, 'earlier-pass sources counter should carry the demoted November 14 label');
      assert.match(signalsSource, /\{ date: '2026-11-15', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 15 feed with the sleep challenge');
      assert.match(signalsSource, /\{ date: '2026-11-14', x_post: 4, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 14 feed with the four new posts');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-15-pope-immortality-religion-inflammation-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /30 posts spanning November 4–14/, 'update page should document the audit window');
      assert.match(updatePage, /exactly four genuinely new top-level items after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /vatican\.va\/content\/leo-xiv\/en\/speeches\/2026\/november\/documents\/20261113-peru-mondo-universitario/, 'update page should document the Vatican-text verification');
      assert.match(updatePage, /PubMed 28327451/, 'update page should document the hs-CRP meta-analysis verification');
      assert.match(updatePage, /the retweet is recorded as amplification inside the Pope reaction signal rather than as its own card/, 'update page should document the retweet disposition');
      assert.match(updatePage, /Nothing else new/, 'update page should document the no-skip result');
    });

    it('publishes the November 15 five-day sleep-regularity challenge as attributed content with verified context', () => {
      for (const required of [
        'sleep-regularity-five-day-challenge',
        '2122047204697538893',
        'https://x.com/bryan_johnson/status/2122047204697538893',
        'https://doi.org/10.1093/sleep/zsad253',
        'https://doi.org/10.1038/s41598-017-03171-4',
        'https://doi.org/10.5664/jcsm.8988',
        'for five days in a row, go to bed at the same time',
        'i promise it will greatly improve your life',
        '3,421 likes, 99 reposts, 143 replies',
        'Windred, Burns, Lane, Saxena, Rutter, Cain, Phillips',
        'Sleep regularity is a stronger predictor of mortality risk than sleep duration',
        'Sleep 47(1), January 2024',
        '60,977 UK Biobank participants',
        '20%–48% lower all-cause mortality',
        'minimal model HR 0.52, 95% CI 0.45–0.60; fully adjusted HR 0.70',
        'a formally better predictor of all-cause mortality than sleep duration',
        'Phillips, Clerx, O’Brien, Sano, Barger, Picard, Lockley, Klerman, Czeisler',
        'two-to-three time zones westward',
        'may be both a cause and marker of premature mortality risk',
        'the SRI measures 24-hour sleep/wake consistency, while the post prescribes only bedtime',
        'five days is shorter than every measured window',
        'an unfalsifiable guarantee, not an outcome',
        'suggested against as a stand-alone therapy for chronic insomnia disorder',
        'not evidence that five consistent bedtimes improve anyone’s life, a validated sleep-protocol duration, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 16 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /One genuinely new item after the November 14, 19:36 UTC inflammation boundary[^]*not evidence that five consistent bedtimes improve anyone’s life, a validated sleep-protocol duration, or medical advice/i, 'timeline should pair the November 16 item with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 15, one genuinely new item arrived[^]*zsad253[^]*not evidence that five consistent bedtimes improve anyone’s life, a validated sleep-protocol duration, or medical advice/i, 'bryan-johnson page should record the sleep challenge with its boundary');

      assert.match(protocolsSource, /five-day same-bedtime challenge as an attributed reader challenge with the best-verified direction in the audited sleep record[^]*Not evidence that five consistent bedtimes improve anyone’s life, a validated sleep-protocol duration, or medical advice/, 'sleep protocol guidance should keep the challenge in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 16 pass', () => {
      assert.match(signalsSource, /20 Nov 9–17 posts reviewed last pass via read-only bird user-tweets audit plus the November 16 and 17 raw batch captures/, 'audit window should carry the demoted November 17 label');
      assert.match(signalsSource, /2 sources matched last pass · Li, Pan, Wang, Liu, Dhana, Franco, Kaptoge, Di Angelantonio, Stampfer, Willett, Hu/, 'sources-verified counter should carry the demoted November 17 label');
      assert.match(signalsSource, /30 Nov 4–15 posts reviewed earlier pass via read-only bird user-tweets audit plus the November 16 raw batch capture/, 'prior-pass audit window should carry the demoted November 16 label');
      assert.match(signalsSource, /3 sources matched earlier pass · Windred, Burns, Lane, Saxena, Rutter, Cain, Phillips/, 'prior-pass sources counter should carry the demoted November 16 label');
      assert.match(signalsSource, /\{ date: '2026-11-17', x_post: 4, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 17 feed with the four new posts');
      assert.match(signalsSource, /\{ date: '2026-11-16', x_post: 3, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 16 feed with the three new posts');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-16-sleep-regularity-challenge-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /30 posts spanning November 4–15/, 'update page should document the audit window');
      assert.match(updatePage, /exactly one genuinely new top-level item after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /the first since October 1/, 'update page should document the batch-capture resumption');
      assert.match(updatePage, /zsad253/, 'update page should document the sleep-regularity verification');
      assert.match(updatePage, /two-to-three time zones westward/, 'update page should document the SRI mechanism verification');
      assert.match(updatePage, /Nothing else new; nothing skipped/, 'update page should document the no-skip result');
    });

    it('publishes the November 17 master-the-basics reflection and GLP-1 adherence relay as attributed content with verified context', () => {
      for (const required of [
        'body-transformation-master-basics-reflection',
        '2122488899130036234',
        'https://x.com/bryan_johnson/status/2122488899130036234',
        'https://x.com/bryan_johnson/status/2122389195176198183',
        'https://doi.org/10.1161/CIRCULATIONAHA.117.032047',
        'glp1-adherence-modification-cdc-relay',
        '2122332725868916862',
        'https://x.com/bryan_johnson/status/2122332725868916862',
        'https://www.cdc.gov/mmwr/volumes/75/wr/mm7544a1.htm',
        'https://doi.org/10.15585/mmwr.mm7544a1',
        'Master the basics and avoid the really bad stuff and you’ll be in a good spot',
        'top 1% of elite 20 year olds',
        'the unpublished-percentile pattern again',
        '1,119 likes, 38 reposts, 78 replies at re-read',
        'Li, Pan, Wang, Liu, Dhana, Franco, Kaptoge, Di Angelantonio, Stampfer, Willett, Hu',
        'Impact of Healthy Lifestyle Factors on Life Expectancies in the US Population',
        'Circulation, published April 30, 2018',
        'Nurses’ Health Study 78,865 women 1980–2014 + Health Professionals Follow-up Study 44,354 men 1986–2014',
        'all-cause mortality HR 0.26 (95% CI 0.22–0.31)',
        '14.0 more years of life expectancy at 50 for women and 12.2 for men',
        '44% of GLP-1 users don’t take as prescribed',
        'Pierce, Balasuriya, Kompaniyets, Goodman',
        'MMWR 2026;75(44):645–651, published November 12, 2026',
        'CDC Rapid Surveys System’s July–August 2025 round',
        '8,118 completed surveys from two probability-based online panels, 976 GLP-1 users',
        'low cumulative response rates (13.3% and 3.8%, 62.6% completion)',
        'no outcome data on whether modified regimens remain safe or effective',
        'the commercial adjacency recorded on the T-REx and semaglutide relays',
        'not evidence that his protocol produced top-1% 20-year-old function, a reader medication or lifestyle program, or medical advice',
        "confidence: 'medium'",
        "confidence: 'high'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 17 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Three genuinely new items after the November 15, 19:20 UTC sleep-challenge boundary[^]*not evidence of top-1% 20-year-old function, a reader medication or lifestyle program, or medical advice/i, 'timeline should pair the November 17 item with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 16 and 17, three genuinely new items arrived[^]*CIRCULATIONAHA[.]117[.]032047[^]*mm7544a1[^]*not evidence that his protocol produced top-1% 20-year-old function, a reader medication or lifestyle program, or medical advice/i, 'bryan-johnson page should record the three-item day with its boundary');

      assert.match(protocolsSource, /GLP-1 adherence stat share as an attributed federal-data relay with an exactly verified source[^]*Not evidence about any reader’s medication behavior, a medication change recommendation, or medical advice/, 'health protocol guidance should keep the GLP-1 adherence relay in the attributed lane');
      assert.match(protocolsSource, /“master the basics” closer as the feed’s best-evidenced health direction[^]*Not a reader program, evidence his protocol produced top-1% function, or medical advice/, 'health protocol habits should keep the basics direction in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 17 pass', () => {
      assert.match(signalsSource, /20 Nov 9–17 posts reviewed last pass via read-only bird user-tweets audit plus the November 16 and 17 raw batch captures/, 'audit window should carry the demoted November 17 label');
      assert.match(signalsSource, /2 sources matched last pass · Li, Pan, Wang, Liu, Dhana, Franco, Kaptoge, Di Angelantonio, Stampfer, Willett, Hu/, 'sources-verified counter should carry the demoted November 17 label');
      assert.match(signalsSource, /\{ date: '2026-11-17', x_post: 4, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 17 feed with the four new posts');
      assert.match(signalsSource, /\{ date: '2026-11-16', x_post: 3, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 16 feed with the three new posts');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-17-master-basics-glp1-adherence-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /20 posts spanning November 9–17/, 'update page should document the audit window');
      assert.match(updatePage, /exactly three genuinely new top-level items after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /10[.]1161\/CIRCULATIONAHA[.]117[.]032047/, 'update page should document the Circulation lifestyle-factors verification');
      assert.match(updatePage, /10[.]15585\/mmwr[.]mm7544a1/, 'update page should document the CDC MMWR verification');
      assert.match(updatePage, /the T-REx\/semaglutide commercial adjacency/, 'update page should document the commercial-adjacency boundary');
      assert.match(updatePage, /Nothing else new; nothing skipped/, 'update page should document the no-skip result');
    });

    it('publishes the November 18 eye-health starter guide and Devin quote-posts as attributed content with verified context', () => {
      for (const required of [
        'eye-health-starter-guide-video',
        '2122845490652078535',
        'https://x.com/bryan_johnson/status/2122845490652078535',
        'https://www.aao.org/education/clinical-statement/frequency-of-ocular-examination',
        'I’m unsure why eye health hygiene isn’t talked about much',
        'Here is your eye health starter guide',
        'the eye-health storyline’s first reader-facing output',
        'closing a five-month arc',
        'July 20 thread claiming eye health is missing from longevity discourse',
        '$1,800, 15-marker tear-panel baseline',
        'August 18 disclosure of advanced meibomian-gland dysfunction',
        'American Academy of Ophthalmology’s Comprehensive Adult Medical Eye Evaluation Preferred Practice Pattern',
        'baseline comprehensive exam at 40',
        'every 2–4 years at ages 40–54 (Johnson is 49)',
        'every 1–3 years at 55–64',
        'every 1–2 years at 65+',
        'which was not transcribed or vision-verified',
        'no text checklist, exam schedule, citation, or intervention is published',
        'the same maximalist-stack-to-basics move',
        'not a validated eye-care protocol, a screening or exam recommendation, evidence the video’s advice is evidence-based, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 18 signals should preserve: ${required}`);
      }

      for (const required of [
        'Every day Devin sends my mom a text message about how I’m doing.',
        'I asked Devin to show you how he sees me.',
        'Cognition’s November 17, 2026 launch of persistent engineering agents',
        'the AI teammate as family caretaker',
        'forgive your enemy',
        'aphoristic personal positioning',
      ]) {
        assert.ok(dashboardSectionsSource.includes(required), `November 18 timeline should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Four genuinely new items after the November 17, 00:36 UTC reflection boundary[^]*not a validated eye-care protocol, a screening recommendation, evidence about any AI product, or medical advice/i, 'timeline should pair the November 18 item with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 18 \(with items dating to November 17, 02:41 UTC\), four genuinely new items arrived[^]*Preferred Practice Pattern recommends a baseline comprehensive exam at 40[^]*not a validated eye-care protocol, a screening or exam recommendation, evidence about any AI product, or medical advice/i, 'bryan-johnson page should record the four-item window with its boundary');

      assert.match(protocolsSource, /“eye health starter guide” video post as an attributed guide announcement with verified preventive-care context[^]*Not a validated eye-care protocol, a screening or exam recommendation, or medical advice/, 'health protocol guidance should keep the eye guide in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 18 pass', () => {
      assert.match(signalsSource, /20 Nov 11–18 posts reviewed last pass via read-only bird user-tweets audit plus the November 18 raw batch capture/, 'audit window should carry the demoted November 18 label');
      assert.match(signalsSource, /2 sources matched last pass · American Academy of Ophthalmology/, 'prior-pass sources counter should carry the demoted November 18 label');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-18-eye-health-guide-devin-quotes-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /20 posts spanning November 11–18/, 'update page should document the audit window');
      assert.match(updatePage, /exactly four genuinely new top-level items after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /aao[.]org\/education\/clinical-statement\/frequency-of-ocular-examination/, 'update page should document the AAO verification');
      assert.match(updatePage, /devin[.]ai\/blog\/introducing-devin-bots/, 'update page should document the Devin Bots launch verification');
      assert.match(updatePage, /the same maximalist-stack-to-basics move as the November 17 reflection/, 'update page should document the recurring boundary');
      assert.match(updatePage, /Nothing else new; nothing skipped/, 'update page should document the no-skip result');
    });

    it('rotates audit-window and site-content counters for the November 21 pass', () => {
      assert.match(signalsSource, /25 Nov 14–20 posts reviewed last pass via read-only bird user-tweets audit plus the November 19, 20, and 21 raw batch captures/, 'audit window should carry the demoted November 21 label');
      assert.match(signalsSource, /6 sources matched last pass · Rocha, Callies, Olzinski, Chen, Diaz, Lo/, 'sources-verified counter should carry the demoted November 21 label');
      assert.match(signalsSource, /Bostrom’s a16z-show estimate, released November 19, 2026/, 'sources-verified counter should document the Bostrom verification');
      assert.match(signalsSource, /\{ date: '2026-11-26', x_post: 5, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 26 feed with the five new items');
      assert.match(signalsSource, /\{ date: '2026-11-24', x_post: 2, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 24 feed with the two new items');
      assert.match(signalsSource, /\{ date: '2026-11-23', x_post: 7, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 23 feed with the seven new items');
      assert.match(signalsSource, /\{ date: '2026-11-22', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 22 feed with the Iceland essay');
      assert.match(signalsSource, /\{ date: '2026-11-21', x_post: 4, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 21 feed with the four new items');
      assert.match(signalsSource, /\{ date: '2026-11-20', x_post: 5, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 20 feed');
      assert.match(signalsSource, /\{ date: '2026-11-19', x_post: 6, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 19 feed');
      assert.match(signalsSource, /\{ date: '2026-11-18', x_post: 5, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 18 feed with the five new items');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-21-heart-rate-dipping-proteome-gta6-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /25 posts spanning November 14–20/, 'update page should document the audit window');
      assert.match(updatePage, /fourteen genuinely new top-level items plus two self-replies after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /10[.]1001\/archinte[.]167[.]19[.]2116/, 'update page should document the heart-rate-dipping verification');
      assert.match(updatePage, /10[.]1038\/s42255-026-01662-1/, 'update page should document the Nature Metabolism verification');
      assert.match(updatePage, /10[.]1002\/alz[.]72009/, 'update page should document the sleep-regularity study verification');
      assert.match(updatePage, /Nothing skipped/, 'update page should document the no-skip result');
    });

    it('publishes the November 18–20 heart-rate, proteome, NYT-backlash, sleep-regularity, introspection, and GTA 6 items as attributed content with verified context', () => {
      for (const required of [
        'heart-rate-24800-nondipping-post',
        '2123164253884731845',
        'https://x.com/bryan_johnson/status/2123164253884731845',
        'https://doi.org/10.1001/archinte.167.19.2116',
        'https://pubmed.ncbi.nlm.nih.gov/29517560/',
        'My heart beats 24,800 fewer times per day',
        'Ben-Dov, Ben-Ishay, Mekler, Ben-Arie, Kark, Bursztyn',
        'Blunted heart rate dip during sleep and all-cause mortality',
        'Archives of Internal Medicine 2007;167(19):2116-2121',
        'all-cause mortality HR 1.45 (95% CI 1.14–1.84)',
        'lowest dip decile versus the highest at HR 2.67 (1.31–5.47)',
        'the post’s own arithmetic drifts (24,800 × 365 ≈ 9.05 million, not the stated 8.8 million)',
        'the unpublished-percentile pattern again',
        'not evidence that lowering heart rate or deepening night dipping extends life, a reader heart-rate target, or medical advice',
        'plasma-proteome-insulin-resistance-relay',
        '2123123072354201661',
        'https://www.nature.com/articles/s42255-026-01662-1',
        'https://doi.org/10.1038/s42255-026-01662-1',
        'New plasma proteome panel reads insulin resistance better than standard lab tests',
        'Kjærgaard, Kurgan, Gräf, Zhang, Wang, … Deshmukh',
        'Plasma proteomics identifies insulin resistance signatures predictive of cardiometabolic disease risk',
        'Nature Metabolism, published November 16, 2026',
        'IGFBP1, PRSS8, KRT18, CA14, FST, REN, LEP, RPL14, GDF15, LDLR, SUMF2, PON3, SSC5D',
        'predicted clamp M-values at R² = 0.67',
        'concordance 0.86 vs 0.74',
        'HbA1c still edged the model for diabetes itself (0.88 vs 0.86)',
        '43 men whose 8-week HIIT “improved insulin sensitivity by 30–40%”',
        'the same biomarker Johnson self-measures after dunk-training workouts',
        'not a clinically available test, a reader panel to order, evidence of clinical outcomes, or medical advice',
        'nyt-longevity-backlash-reception',
        '2123557045261766899',
        'https://www.nytimes.com/2026/11/19/well/anti-longevity-influencers.html',
        'Longevity is in the backlash stage',
        'Dana G. Smith',
        'The Longevity Obsession Has Gone Too Far, Some Experts Say',
        'the reception storyline’s third act in six days',
        'not an assessment of the books’ claims, a validated movement-stage model, or medical advice',
        'sleep-regularity-brain-health-relay',
        '2123825699572056570',
        'https://doi.org/10.1002/alz.72009',
        'https://pmc.ncbi.nlm.nih.gov/articles/PMC13778778/',
        'Sleep regularity beat sleep length on every measure',
        'Rocha, Callies, Olzinski, Chen, Diaz, Lo, … Casaletto, Paolillo',
        'Sleep regularity associates with brain health in older adults',
        'Alzheimer’s & Dementia 2026;22(11), published November 18, 2026',
        'PMID 43046883',
        '149 UCSF older adults',
        'directionality “is not possible to disentangle”',
        'not evidence that consistent bedtimes change brain volume, a reader sleep protocol, or medical advice',
        'introspection-5meo-evening',
        '2123592915721060830',
        'i wonder if i do all this so i don’t have to feel things',
        '21,478 likes, 2,050 reposts, 821 replies at re-read',
        'the second-highest like count the dashboard has recorded on any audited post',
        'behind only the November 5 red-light market meme (26,887)',
        'Every day I think about my experience with 5-MeO-DMT',
        'not evidence about psychedelics and health, a health claim, or medical advice',
        'gta6-bedtime-meme-cluster',
        '2123838182953505065',
        'https://www.rockstargames.com/VI/out-now',
        'https://www.businessinsider.com/nick-bostrom-says-ai-could-unlock-lifespans-over-1000-years-2026-11',
        'im going to buy gta6, and spend 100 hours having my character go to bed every night at 8 pm and get his resting heart rate to 40 bpm',
        '12,807 likes, 268 reposts, 167 replies at re-read',
        'In GTA 6 you can literally do zone 2 cardio',
        'gotta pump those numbers up, those are rookie numbers',
        '1,200, maybe 1,400 years or so',
        'not evidence or claims about any game, AI, or life expectancy, and not medical advice',
        "confidence: 'high'",
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 21 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Fourteen genuinely new top-level items plus two self-replies after the November 18, 00:13 UTC eye-guide boundary[^]*not evidence that lowering heart rate, deepening night dipping, or regularizing bedtimes extends life, a reader heart-rate or sleep target, evidence about any game, AI, or life expectancy, or medical advice/i, 'timeline should pair the November 20 item with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 18–20 \(with items spanning November 18, 16:22 UTC through November 20, 17:57 UTC\), fourteen genuinely new top-level items plus two self-replies arrived[^]*archinte[.]167[.]19[.]2116[^]*s42255-026-01662-1[^]*alz[.]72009[^]*not evidence that lowering heart rate, deepening night dipping, or regularizing bedtimes extends life, a reader heart-rate or sleep target, evidence about any game, AI, or life expectancy, or medical advice/i, 'bryan-johnson page should record the fourteen-item window with its boundary');

      assert.match(protocolsSource, /heart-rate-dipping disclosure as an attributed N=1 readout with exactly verified nondipping literature[^]*Not evidence that lowering heart rate or deepening night dipping extends life, a reader heart-rate target, or medical advice/, 'health protocol guidance should keep the heart-rate post in the attributed lane');
      assert.match(protocolsSource, /plasma-proteome insulin-resistance relay as an attributed relay of a two-day-old Nature Metabolism paper[^]*Not a clinically available test, a reader panel to order, evidence of clinical outcomes, or medical advice/, 'health protocol guidance should keep the proteome relay in the attributed lane');
      assert.match(protocolsSource, /sleep-regularity brain-health relay as an attributed relay of a two-day-old study[^]*Not evidence that consistent bedtimes change brain volume, a reader sleep protocol, or medical advice/, 'sleep protocol guidance should keep the sleep-regularity relay in the attributed lane');
    });

    it('publishes the November 21 Achilles-tendon claim and 50th-birthday countdown as attributed content with verified context', () => {
      for (const required of [
        'achilles-weekend-warrior-claim',
        '2124213441334591526',
        'https://x.com/bryan_johnson/status/2124213441334591526',
        'https://doi.org/10.1007/s40279-026-02397-5',
        'Most Achilles tears happen to men in their 30s and 40s who occasionally play sports',
        'They play like they’re in their 20s, but their tendons aren’t',
        'Regular training can help lessen that risk',
        'the systematic review and meta-analysis in Sports Medicine, published April 3, 2026',
        '28 population-based studies from 1950–2022, over 630 million individuals and 568,000 ruptures',
        'pooled a global incidence of 15.7 per 100,000 person-years',
        'male incidence peaking at ages 30–49 (42.6 per 100,000 person-years) at a 3.18:1 male-to-female ratio',
        'recorded ~68% of ruptures as sport-related',
        'middle-aged physically active men',
        'Čretnik and Košir’s 25-year regional cohort',
        'particularly common in recreational (sporadic) athletes or ‘weekend warriors’ aged 30 to 49 years',
        'Lemme, Li, DeFroda, Kleiner, Owens, Orthopaedic Journal of Sports Medicine 2018',
        'places the largest overall male incidence at 20–39 (5.6 per 100,000) with the largest rise at 40–59 (+78%)',
        'not evidence that any reader’s training regimen prevents tendon rupture, a validated prevention protocol, or medical advice',
        'fiftieth-birthday-countdown',
        '2124153085639688422',
        'https://x.com/bryan_johnson/status/2124153085639688422',
        'i turn 50 in 274 days',
        'November 21, 2026 plus 274 days lands on August 22, 2027',
        'born August 22, 1977, with the 49th-birthday anti-death allegory posted on August 22, 2026',
        'I think this means I need to throw a big party.',
        'not a health claim, a longevity prediction, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 22 signals should preserve: ${required}`);
      }

      for (const required of [
        'Four genuinely new top-level items after the November 20, 17:57 UTC GTA 6 bedtime-commitment boundary',
        'the feed’s first 50th-birthday countdown',
        'whose arithmetic verifies exactly against the tracked August 22, 1977 birth record',
        'the feed’s first Achilles-tendon claim whose weekend-warrior core verifies against a 2026 Sports Medicine meta-analysis',
        'Does this match your lived experience?',
        'engagement-bait photo post kept as chronology',
        'not vision-verified',
      ]) {
        assert.ok(dashboardSectionsSource.includes(required), `November 22 timeline should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Four genuinely new top-level items after the November 20, 17:57 UTC GTA 6 bedtime-commitment boundary[^]*not evidence that any reader’s training prevents tendon rupture, a validated injury-prevention protocol, a longevity prediction, or medical advice/i, 'timeline should pair the November 21 item with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 21 \(all four items same-day UTC\), four genuinely new top-level items arrived after the November 20, 17:57 UTC GTA 6 bedtime-commitment boundary[^]*s40279-026-02397-5[^]*03000605231205179[^]*not evidence that any reader’s training prevents tendon rupture, a validated injury-prevention protocol, a longevity prediction, or medical advice/i, 'bryan-johnson page should record the four-item window with its boundary');

      assert.match(protocolsSource, /Achilles-tendon claim as an attributed epidemiological relay with a verified age-and-mechanism core and an uncited prevention direction[^]*Not evidence that any reader’s training regimen prevents tendon rupture, a validated prevention protocol, or medical advice/, 'health protocol guidance should keep the Achilles claim in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 22 pass', () => {
      assert.match(signalsSource, /25 Nov 17–21 posts reviewed last pass via read-only bird user-tweets audit plus the November 22 raw batch capture/, 'audit window should carry the demoted November 22 label');
      assert.match(signalsSource, /3 sources matched last pass · the systematic review and meta-analysis “Incidence, Temporal Trends, and Surgical Shift of Achilles Tendon Rupture,” Sports Medicine/, 'sources-verified counter should carry the demoted November 22 label');
      assert.match(signalsSource, /November 21, 2026 \+ 274 days = August 22, 2027, the tracked birth date’s 50th birthday/, 'sources-verified counter should document the birthday arithmetic verification');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-22-achilles-claim-birthday-countdown-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /25 posts spanning November 17–21/, 'update page should document the audit window');
      assert.match(updatePage, /four genuinely new top-level items after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /10[.]1007\/s40279-026-02397-5/, 'update page should document the Sports Medicine meta-analysis verification');
      assert.match(updatePage, /10[.]1177\/03000605231205179/, 'update page should document the weekend-warrior cohort verification');
      assert.match(updatePage, /places the largest overall male incidence at 20–39/, 'update page should document the NEISS boundary');
      assert.match(updatePage, /November 21, 2026 \+ 274 days = August 22, 2027/, 'update page should document the birthday arithmetic verification');
      assert.match(updatePage, /Nothing skipped/, 'update page should document the no-skip result');
    });

    it('publishes the November 22–24 warm-up, GLP-1 nutrition, glucose implant, Riemann, NVIDIA, Iceland-essay, and aphorism items as attributed content with verified context', () => {
      for (const required of [
        'warmup-injury-prevention-power-relay',
        '2125285794155987277',
        'https://x.com/bryan_johnson/status/2125285794155987277',
        'https://doi.org/10.1136/bmj.a2469',
        'https://pubmed.ncbi.nlm.nih.gov/15076777/',
        'I warm up for 20 min before any hard workout',
        'Soligard, Myklebust, Steffen, Holme, Silvers, Bizzini, Junge, Dvorak, Bahr, Andersen',
        'A comprehensive warm-up programme to prevent injuries in young female footballers: cluster randomised controlled trial',
        'BMJ 2008;337:a2469',
        'overall-injury rate ratio 0.68 (a ~32% reduction)',
        'the risk of injury can be reduced by about one third and severe injuries by as much as one half',
        'gradual-onset lower-extremity injuries down 65% and acute noncontact injuries down 56%',
        'performance enhanced by 2–5% per 1°C rise in muscle temperature',
        'Thacker, Gilchrist, Stroup, Kimsey',
        'The impact of stretching on sports injury risk: a systematic review of the literature',
        'Medicine & Science in Sports & Exercise 2004;36(3):371-378',
        'pooled at OR 0.93, 95% CI 0.78–1.11 — no significant injury reduction',
        'Pope, Herbert, Kirwan, and Graham, MSSE 2000 (1,538 army recruits; all-injury HR 0.95, 95% CI 0.77–1.18)',
        'structured neuromuscular programmes — running, strength, balance, and plyometric progressions — tested in adolescent team-sport athletes',
        'insufficient evidence to endorse or discontinue routine warm-up prior to physical activity to prevent injury',
        'not a reader warm-up prescription, evidence that any specific 20-minute warm-up prevents injury in any individual, or medical advice',
        'glp1-energy-deficit-micronutrient-relay',
        '2124956488687120526',
        'https://x.com/bryan_johnson/status/2124956488687120526',
        'https://nutrition.bmj.com/content/early/2026/11/13/bmjnph-2026-001622',
        'This GLP-1 group were only consuming 58% of daily energy requirements',
        'Ammineni, Ottolini, Ray, Golubic, Fallows, et al.',
        'Uncovering nutritional deficiencies and the adequacy of wrap-around care for patients on GLP-1 and dual GIP/GLP-1 receptor agonists',
        'BMJ Nutrition, Prevention & Health, published November 13, 2026',
        'median daily energy intake 1,231 kcal (IQR 866–1,496)',
        '58.5% of sex-specific estimated energy requirements',
        'fibre below two-thirds of the reference nutrient intake in 85.7% of participants',
        'protein the exception, exceeding the RNI at a median 152.6% — the detail the post drops',
        'n=14 at one relatively affluent practice, self-selected (17 interested, 3 withdrew), 11 of 14 women',
        'Immortals Rx sells GLP-1 medications',
        'not evidence about any reader’s intake, a reader GLP-1 nutrition protocol, medication guidance, or medical advice',
        'neuroaxis-glucose-fuel-cell-relay',
        '2124973512997708028',
        'https://x.com/bryan_johnson/status/2124973512997708028',
        'https://doi.org/10.1038/s41586-026-11251-7',
        'This tiny implant* is powered by your body’s blood glucose!',
        'A glucose-powered artificial neuroimmune axis for metabolic control',
        'Nature, published November 18, 2026',
        'output voltage correlates with blood glucose at r = 0.96 across 50 implanted measurements',
        'five consecutive elevated readings trigger three minutes of biphasic vagus stimulation',
        'restores glucose tolerance, improves insulin sensitivity and normalizes glycaemic control',
        'proof of principle in rats',
        'no comparison against insulin pumps, medication, or CGM systems',
        '“size of a pencil eraser” is the post’s unverified size gloss',
        'not evidence the implant works in humans, an available therapy, or medical advice',
        'riemann-death-next-ai-queue-ideology',
        '2124870635214287043',
        'https://x.com/bryan_johnson/status/2124870635214287043',
        'https://www.nature.com/articles/d41586-026-03812-7',
        'riemann hypothesis is solved',
        'death is next',
        '12,994 likes, 598 reposts, 702 replies at re-read',
        'the feed’s fifth-highest since November 5',
        'Levent Alpöge, a mathematician at Anthropic, posted a proof of the Riemann hypothesis developed with Claude and written in the Lean proof assistant',
        'the statement and the proof of the Riemann Hypothesis are correct',
        '“death is next” is an aspiration formatted as a queue position',
        'it was all just a viral campaign to launch jensen as an influencer',
        'After much deliberation, the NVIDIA board has adopted Don’t Die as the company’s official policy',
        'Jensen Huang reinstated as President, CEO, and board director',
        'When no one can see the future, staying alive is the only plan that can’t be wrong.',
        'a dominance argument under uncertainty (survival preserves option value across all possible futures)',
        'not evidence about AI capability, mortality, Don’t Die adoption, or medical advice',
        'iceland-hrv-undying-essay',
        '2124565080167809108',
        'https://x.com/bryan_johnson/status/2124565080167809108',
        'https://en.vedur.is/volcanoes/about-volcanoes/bardarbunga/the-bardarbungaholuhraun-eruption/',
        'These past five years pursuing Don’t Die have been less about living longer and more about undying',
        'Holuhraun, the eruption from the Bárðarbunga volcano and the largest in Iceland in more than 200 years',
        '1.6 ± 0.3 km³ of lava, the largest since the 1783–84 Laki eruption',
        'the numbness had made me dead inside',
        'I’m now back to having the nervous system balance of a 20 year old',
        'unpublished N=1 with no scales, method, or device readable from the post',
        'not evidence about HRV and mortality, a reader measurement protocol, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 25 signals should preserve: ${required}`);
      }

      for (const required of [
        'Ten genuinely new top-level items after the November 21, 19:19 UTC “Does this match your lived experience?” boundary',
        'the feed’s first warm-up claim whose injury figures trace to the FIFA 11+ neuromuscular-programme trials',
        'the movement’s cleanest epistemic aphorism',
      ]) {
        assert.ok(dashboardSectionsSource.includes(required), `November 25 timeline should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Ten genuinely new top-level items after the November 21, 19:19 UTC “Does this match your lived experience\?” boundary[^]*not evidence about any reader’s warm-up, intake, implant, or longevity, a reader protocol, or medical advice/i, 'timeline should pair the November 24 item with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 22–24 \(with items spanning November 22, 18:06 UTC through November 24, 17:49 UTC\), ten genuinely new top-level items arrived after the November 21, 19:19 UTC “Does this match your lived experience\?” boundary[^]*bmj[.]a2469[^]*bmjnph-2026-001622[^]*s41586-026-11251-7[^]*not evidence about any reader’s warm-up, intake, implant, or longevity, a reader protocol, or medical advice/i, 'bryan-johnson page should record the ten-item window with its boundary');

      assert.match(protocolsSource, /warm-up claim as an attributed claim stack with a verified programme literature and an untranscribed video[^]*Not a reader warm-up prescription, evidence that any specific 20-minute warm-up prevents injury in any individual, or medical advice/, 'health protocol guidance should keep the warm-up claim in the attributed lane');
    });

    it('publishes the November 25 sleep queuing-math, DST phishing, organ-aging, Thanksgiving cluster as attributed content with verified context', () => {
      for (const required of [
        'sleep-queuing-math-relay',
        '2125683008334446828',
        'https://x.com/bryan_johnson/status/2125683008334446828',
        'https://doi.org/10.1093/sleep/26.2.117',
        '10.1093/sleep/26.2.117',
        'Same math applies to sleep.',
        '6hr vs 8hr pushes your system near 100% capacity, multiplying errors, brain fog, and biological debt by 12x',
        'the feed’s first quote-post of an AI assistant’s advice',
        'Voxyz_ai sharing Gemini 4 Neon’s queuing-theory answer',
        'Van Dongen, Maislin, Mullington, Dinges',
        'The Cumulative Cost of Additional Wakefulness: Dose-Response Effects on Neurobehavioral Functions and Sleep Physiology From Chronic Sleep Restriction and Total Sleep Deprivation',
        'Sleep 2003;26(2):117–126',
        '48 healthy adults aged 21–38, randomized to 4, 6, or 8 h time in bed for 14 consecutive days',
        'deficits in cognitive performance equivalent to up to 2 nights of total sleep deprivation',
        'largely unaware',
        'the 4/9/49 delay multipliers describe M/M/1-style utilization curves, and no sleep study produces a “12x” multiplier',
        'not evidence that sleep scales like a queue, a reader sleep duration, or medical advice',
        'dst-phishing-sleep-security-relay',
        '2125661798074360005',
        'https://x.com/bryan_johnson/status/2125661798074360005',
        'https://doi.org/10.1073/pnas.2622467123',
        'Losing an hour of sleep during spring daylight saving time increased phishing click rates by 13% across 11,218 people',
        'Schechtman, “Modest loss of sleep increases susceptibility to cybersecurity threats,” PNAS, published November 11, 2026',
        '11,218 employees randomized to receive a simulated phishing email before versus after the spring daylight-saving transition',
        'click rates rising from 15.66% to 17.76% (a 13% relative increase)',
        'no differences in opening the email, reporting it as spam, or time-to-open, and the difference peaking ~70 seconds after arrival',
        'one institution’s phishing-awareness program — not a population sample; the emails were simulated, no actual fraud occurred',
        'not evidence about any reader’s security practices, a reader sleep prescription, or medical advice',
        'multi-organ-aging-tug-of-war-relay',
        '2125635374147944921',
        'https://x.com/bryan_johnson/status/2125635374147944921',
        'https://doi.org/10.1038/s41514-026-00566-4',
        'an “aged” organ raises your risk of death by 56%',
        'Mak, Krishnamoorthy, Zhang, Lin, Zheng, Jylhävä, Hägg, Tan, Kung, Cheung',
        'Organ-specific proteomic aging in Chinese adults: 20-year clinical outcomes and metabolomic underpinnings',
        'npj Aging, published November 19, 2026',
        '185 Chinese adults from the Hong Kong Osteoporosis Study',
        '20.3-year follow-up — each aged organ +56% mortality (HR 1.56), ≥3 aged organs 16.5-fold, immune HR 1.95 and brain HR 1.73',
        'Number-for-number: each additional aged organ (age gap ≥1.5 SD)',
        '≥3 aged organs 16.5-fold',
        'methionine was inversely associated with conventional, organismal, and brain age gaps (one of the strongest signals)',
        'the taurine-hypotaurine pathway was enriched across eight organ age gaps (still enriched for heart, liver, brain, and kidney after BMI/creatinine adjustment)',
        'tug-of-war framing (methionine tracking younger brains and older muscles, taurine younger vessels and older livers) that reads figure-level metabolite associations the paper never states as organ competition',
        'the paper never frames organs as competing',
        'not evidence about any reader’s organ ages, a clinical organ-aging test, or medical advice',
        'thanksgiving-survival-guide-cluster',
        '2125596452886130916',
        'https://x.com/bryan_johnson/status/2125596452886130916',
        'a thanksgiving survival guide to not feel awful',
        'Shukla, Iliescu, Thomas, Aronne, “Food Order Has a Significant Impact on Postprandial Glucose and Insulin Levels,” Diabetes Care 2015;38(7):e98–e99',
        'glucose iAUC 73% lower when protein and vegetables came first',
        'Shukla, Andono, Touhamy, Casper, Iliescu, Mauer, Zhu, Ludwig, Aronne',
        'Carbohydrate-last meal pattern lowers postprandial glucose and insulin excursions in type 2 diabetes',
        'carbohydrate-last glucose iAUC 53% lower than carbohydrate-first',
        'Buffey, Herring, Langley, Donnelly, Carson',
        'light walking Δ = −0.72 for glucose and −0.83 for insulin versus prolonged sitting',
        'the meal-order trials are in metformin-treated type 2 diabetes and prediabetes populations, not healthy adults at Thanksgiving scale',
        'the walking meta-analysis measured repeated short breaks across a controlled day, not one 10-minute walk after one large meal',
        '“walk 23 miles after the pie” is a joke',
        'not evidence about any reader’s holiday meal, a reader holiday protocol, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 26 signals should preserve: ${required}`);
      }

      for (const required of [
        'Six genuinely new top-level items after the November 24, 17:49 UTC warm-up boundary',
        'the feed’s first quote-post of an AI assistant’s advice — queuing-theory math from Gemini 4 Neon',
        'the feed’s first holiday survival guide whose two checkable directions trace to meal-order and walking-breaks trials',
        'the “little immortal man” family meme, the window’s highest engagement',
      ]) {
        assert.ok(dashboardSectionsSource.includes(required), `November 26 timeline should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Six genuinely new top-level items after the November 24, 17:49 UTC warm-up boundary[^]*not evidence that sleep scales like a queue, a reader sleep duration or holiday protocol, or medical advice/i, 'timeline should pair the November 25 items with their boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 25 \(all six items same-day UTC\), six genuinely new top-level items arrived after the November 24, 17:49 UTC warm-up boundary[^]*10[.]1093\/sleep\/26[.]2[.]117[^]*pnas[.]2622467123[^]*s41514-026-00566-4[^]*not evidence that sleep scales like a queue, a reader sleep duration or holiday protocol, or medical advice/i, 'bryan-johnson page should record the six-item window with its boundary');

      assert.match(protocolsSource, /sleep queuing-math post as an attributed metaphor borrowing an AI assistant’s queuing-theory figures, not a sleep-science claim[^]*Not evidence that sleep scales like a queue, a reader sleep duration, or medical advice/, 'sleep protocol guidance should keep the queuing-math claim in the attributed lane');
      assert.match(protocolsSource, /multi-organ aging relay as an attributed relay of a six-day-old npj Aging cohort whose headline numbers match exactly, with a tug-of-war framing the paper does not make[^]*Not evidence that any reader’s organs are competing, a diagnostic pathway, or medical advice/, 'longevity protocol guidance should keep the organ-aging claim in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 26 pass', () => {
      assert.match(signalsSource, /20 Nov 19–25 posts reviewed last pass via read-only bird user-tweets audit plus the November 26 raw batch capture/, 'audit window should carry the demoted November 26 label');
      assert.match(signalsSource, /7 sources matched last pass · Van Dongen, Maislin, Mullington, Dinges, “The Cumulative Cost of Additional Wakefulness/, 'sources-verified counter should carry the demoted November 26 label');
      assert.match(signalsSource, /20 Nov 19–24 posts reviewed last pass via read-only bird user-tweets audit plus the November 23, 24, and 25 raw batch captures/, 'audit window should carry the demoted November 25 label');
      assert.match(signalsSource, /10 sources matched last pass · Soligard, Myklebust, Steffen, Holme, Silvers, Bizzini, Junge, Dvorak, Bahr, Andersen/, 'sources-verified counter should carry the demoted November 25 label');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-26-sleep-phishing-organ-aging-thanksgiving-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /20 posts spanning November 19–25/, 'update page should document the audit window');
      assert.match(updatePage, /six genuinely new top-level items after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /10[.]1093\/sleep\/26[.]2[.]117/, 'update page should document the Van Dongen sleep-restriction verification');
      assert.match(updatePage, /10[.]1073\/pnas[.]2622467123/, 'update page should document the PNAS phishing verification');
      assert.match(updatePage, /10[.]1038\/s41514-026-00566-4/, 'update page should document the npj Aging organ-aging verification');
      assert.match(updatePage, /10[.]2337\/dc15-0429/, 'update page should document the Diabetes Care meal-order verification');
      assert.match(updatePage, /10[.]1136\/bmjdrc-2017-000440/, 'update page should document the BMJ Open DRC meal-order replication');
      assert.match(updatePage, /10[.]1007\/s40279-022-01649-4/, 'update page should document the Sports Medicine walking-breaks verification');
      assert.match(updatePage, /Nothing skipped/, 'update page should document the no-skip result');
    });

    it('publishes the November 27 death-optional question, Nietzsche self-command, quantum-gravity, and math-metabolism cluster as attributed content with verified context', () => {
      for (const required of [
        'death-optional-fossilized-progress-ideology',
        '2125981598424428745',
        'https://x.com/bryan_johnson/status/2125981598424428745',
        'AI is demonstrating that human assumptions about speed of progress are being fossilized. Has this caused you to think any differently about your opinions on death and the potential of it becoming optional?',
        'the movement’s superintelligence-transition framing',
        'death… becoming optional” is the movement’s aspiration restated as a question',
        'He who cannot obey himself will be commanded.',
        'the feed’s first Nietzsche quotation',
        'the genuine closing line of “Of Self-Overcoming” in Part II of Thus Spoke Zarathustra (1883)',
        'the chapter on will-to-power and self-mastery',
        '“engineered comfort culture” is Johnson’s enemy-framing written on top of it',
        'A physicist and a few thousand dollars of compute to try and crack a 100 year old problem unifying general relativity and quantum mechanic',
        'Venkatesa Chandrasekaran’s single-author Stanford preprint “An algebraic quantization of gravity from the null cone” (arXiv:2611.34924, November 23, 2026)',
        'background-independent quantization of four-dimensional vacuum general relativity on intersecting null cones',
        'acknowledgments credit GPT-6 Astra with months of collaboration (~400M tokens)',
        'a preprint, not peer review — no experimental test, vacuum gravity only',
        'UCL’s Jonathan Oppenheim publicly questioned whether the construction satisfies diffeomorphism invariance',
        '“a few thousand dollars of compute” is the post’s unverifiable gloss',
        'This week, progress in mathematics exceeded human knowledge metabolism.',
        'press releases are so Nov 21st',
        'the Claude-assisted Lean proof certified November 21, 2026 by the Lean FRO and Mathlib Initiative',
        'The highest bar on X isn’t getting a like for something someone already believes.',
        'meta-commentary on persuasion with no claim',
        'not evidence that death can become optional, that any physics result is established, a reader persuasion or self-command practice, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 27 signals should preserve: ${required}`);
      }

      for (const required of [
        'Five genuinely new top-level items after the November 25, 20:08 UTC sleep queuing-math boundary',
        'the movement’s death-optional framing turned into a direct audience question',
        'the feed’s first Nietzsche quotation (“He who cannot obey himself will be commanded”), which verifies exactly to “Of Self-Overcoming” in Part II of Thus Spoke Zarathustra',
        'a quote-post of a three-day-old single-author Stanford quantum-gravity preprint (arXiv:2611.34924, unreviewed, vacuum-only, publicly questioned by UCL’s Jonathan Oppenheim the same day)',
        'a math-metabolism joke whose “press releases are so Nov 21st” punchline self-dates to the Riemann-proof certification',
        'a persuasion aphorism kept as chronology',
      ]) {
        assert.ok(dashboardSectionsSource.includes(required), `November 27 timeline should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Five genuinely new top-level items after the November 25, 20:08 UTC sleep queuing-math boundary[^]*not evidence that death can become optional, that any physics result is established, a reader persuasion or self-command practice, or medical advice/i, 'timeline should pair the November 26 items with their boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 26 \(all five items same-day UTC\), five genuinely new top-level items arrived after the November 25, 20:08 UTC sleep queuing-math boundary[^]*arXiv:2611[.]34924[^]*not evidence that death can become optional, that any physics result is established, a reader persuasion or self-command practice, or medical advice/i, 'bryan-johnson page should record the five-item window with its boundary');
    });

    it('rotates audit-window and site-content counters for the November 27 pass', () => {
      assert.match(signalsSource, /25 Nov 21–26 posts reviewed last pass via read-only bird user-tweets audit plus the November 27 raw batch capture/, 'audit window should carry the demoted November 27 label');
      assert.match(signalsSource, /4 sources matched last pass · Nietzsche, Thus Spoke Zarathustra, Part II, “Of Self-Overcoming” \(1883\)/, 'sources-verified counter should carry the demoted November 27 label');
      assert.match(signalsSource, /20 Nov 19–25 posts reviewed last pass via read-only bird user-tweets audit plus the November 26 raw batch capture/, 'audit window should carry the demoted November 26 label');
      assert.match(signalsSource, /7 sources matched last pass · Van Dongen, Maislin, Mullington, Dinges/, 'sources-verified counter should carry the demoted November 26 label');
      assert.match(signalsSource, /\{ date: '2026-11-27', x_post: 4, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 27 feed with the four new items');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-27-death-optional-nietzsche-quantum-gravity-math-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /25 posts spanning November 21–26/, 'update page should document the audit window');
      assert.match(updatePage, /five genuinely new top-level items after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /arXiv:2611[.]34924/, 'update page should document the Chandrasekaran preprint verification');
      assert.match(updatePage, /“Of Self-Overcoming” in Part II of Thus Spoke Zarathustra \(1883\)/, 'update page should document the Nietzsche verification');
      assert.match(updatePage, /Oppenheim/, 'update page should document the same-day critique verification');
      assert.match(updatePage, /Lean FRO and Mathlib Initiative/, 'update page should document the Riemann-arc self-dating verification');
      assert.match(updatePage, /Nothing skipped/, 'update page should document the no-skip result');
      assert.match(updatePage, /recovered work/, 'update page should document the November 26 recovery');
    });

    it('publishes the November 30 teen-sleep, weirdness, skin-age, expected-life, and indulgences cluster as attributed content with verified context', () => {
      for (const required of [
        'teen-sleep-yrbs-jama-relay',
        '2127122075978736035',
        'https://x.com/bryan_johnson/status/2127122075978736035',
        'https://doi.org/10.1001/jama.2026.1417',
        '1 in 4 U.S. high schoolers get 5 hrs of sleep or less on school nights, up from 1 in 6 in 2007',
        'Bommersbach, Olfson, Rhee, “Insufficient Sleep Among US Adolescents Across Behavioral Risk Groups,” JAMA, published March 2, 2026',
        '120,950 students answering the sleep item across the 2007–2023 national Youth Risk Behavior Survey',
        'which increased from 15.8% to 23.0% (mean APC, 3.1% [95% CI, 2.5%-3.6%]), while the percentage reporting 6 to 7 hours of sleep did not change',
        '“1 in 6” and “1 in 4” are exact roundings of 15.8% and 23.0%',
        'the paper’s own limitation notes adolescents tend to overestimate sleep',
        'the post’s memory/emotion/impulse-control/metabolic/mental-health list is a gloss on observational adolescent-sleep literature the cited paper does not test',
        'not evidence about any reader’s teenager, a sleep prescription, or medical advice',
        'expected-life-asymmetry-indulgences-ideology',
        '2127079640544207201',
        'The biggest asymmetry in the world right now is the value of expected life',
        'the November 24 “staying alive is the only plan that can’t be wrong” aphorism converted into poker arithmetic',
        'the conditional the movement asserts and never establishes',
        '2127063119847706912',
        'the Council of Trent’s December 1563 decree on indulgences ordered corrected with “all evil gains for the obtaining thereof… be entirely abolished”',
        'an indulgence remits temporal punishment for already-forgiven sins and “is not a permission to commit sin, nor a pardon of future sin; neither could be granted by any power”',
        'not evidence that expected life spans centuries, a reader risk calculus, or medical advice',
        'tolo-johnson-skin-age-amplification',
        '2126426186306015399',
        'my girl has 21 yr old skin',
        'we routinely measure people with our gold standard skin device and she and I are outliers',
        'I reversed my skin age by 9 years',
        'Everesse RF (200 pulses, Level 2.5 per cheek), CoolPeel CO2 laser (3.0W, 700-micron spacing), and BBL',
        '“skin age” is a proprietary VISIA readout, not a validated biological-age measure',
        'the same unpublished-percentile pattern as the Prenuvo, Kernel, glucose, and inflammation readouts',
        'no trial tests the stack, microdosed isotretinoin is off-label territory with teratogenicity boundaries',
        'not evidence of a validated skin-age measure, a reader skincare protocol, or medical advice',
        'becoming-weird-status-essay',
        '2126365909157920934',
        'Becoming weird is the best thing I’ve ever done.',
        'Hollander, “Conformity, status, and idiosyncrasy credit,” Psychological Review 1958;65(2):117–127 (10.1037/h0042501)',
        'Zahavi, “Mate selection—a selection for a handicap,” Journal of Theoretical Biology 1975;53(1):205–214 (10.1016/0022-5193(75)90111-3)',
        'both concepts are real and correctly named, but mapping them onto longevity-project weirdness is the essay’s own extension',
        'Zahavi’s costly signals advertise mate quality in sexual selection, not social-media self-deprecation',
        'an unverifiable private-inbound claim in the same family as the November 12 billionaire-per-week adoption claim',
        'not evidence about status, a reader self-presentation strategy, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 30 signals should preserve: ${required}`);
      }

      for (const required of [
        'Seven genuinely new top-level items plus one self-reply after the November 26, 18:40 UTC math-metabolism boundary',
        'a 1,000-word “Becoming weird” status essay whose two named social-science concepts (Hollander’s idiosyncrasy credit, Zahavi’s handicap principle) both verify to real 1958 and 1975 papers',
        'the first skin-age amplification of Kate Tolo’s N=1 thread, with every number a self-reported proprietary VISIA readout',
        'a teen-sleep relay whose two figures round exactly from a JAMA analysis of 120,950 CDC survey responses',
        'two citation-free movement-philosophy posts (an expected-life “asymmetry” and an indulgences analogy with a split referent)',
        'the retired 2023 tri-generational plasma-exchange storyline (Johnson stopped the experiment in July 2023 after seeing no benefit)',
        'engagement-bait with no claim',
      ]) {
        assert.ok(dashboardSectionsSource.includes(required), `November 30 timeline should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Seven genuinely new top-level items plus one self-reply after the November 26, 18:40 UTC math-metabolism boundary[^]*not evidence about status, skin age, adolescent sleep, expected life, or any reader’s practice, and not medical advice/i, 'timeline should pair the November 27–29 items with their boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 27–29 \(with items spanning November 27, 17:21 UTC through November 29, 19:26 UTC\)[^]*10[.]1001\/jama[.]2026[.]1417[^]*not evidence about status, skin age, adolescent sleep, expected life, or any reader’s practice, and not medical advice/i, 'bryan-johnson page should record the seven-item window with its boundary');

      assert.match(protocolsSource, /teen-sleep relay as an attributed research relay with an exactly matched JAMA source[^]*Not evidence about any reader’s teenager, a sleep prescription, or medical advice/, 'sleep protocol guidance should keep the teen-sleep relay in the attributed lane');
      assert.match(protocolsSource, /Kate Tolo skin-age amplification as an attributed N=1 device-readout claim[^]*Not evidence of a validated skin-age measure, a reader skincare protocol, or medical advice/, 'health protocol guidance should keep the skin-age amplification in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the December 1 pass', () => {
      assert.match(signalsSource, /12 Nov 26–Dec 1 posts reviewed last pass via read-only bird user-tweets audit plus the November 30 and December 1 raw batch captures/, 'audit window should carry the demoted December 1 label');
      assert.match(signalsSource, /2 sources matched last pass · Pio-Lopez and Levin, “Atavistic Genetic Expression Dissociation \(AGED\) During Aging/, 'sources-verified counter should carry the demoted December 1 label');
      assert.match(signalsSource, /19 Nov 25–29 posts reviewed last pass via read-only bird user-tweets audit plus the November 28, 29, and 30 raw batch captures/, 'audit window should carry the demoted November 30 label');
      assert.match(signalsSource, /6 sources matched last pass · Bommersbach, Olfson, Rhee/, 'sources-verified counter should carry the demoted November 30 label');
      assert.match(signalsSource, /\{ date: '2026-12-01', x_post: 6, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the December 1 feed with the six posts now known for that day');
      assert.match(signalsSource, /\{ date: '2026-11-30', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 30 feed with the Levin relay');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-12-01-levin-atavistic-aging-tier-chart-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /12 posts spanning November 26–December 1/, 'update page should document the audit window');
      assert.match(updatePage, /three genuinely new top-level items after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /10[.]1111\/acel[.]70305/, 'update page should document the Aging Cell verification');
      assert.match(updatePage, /PMID 41361829/, 'update page should document the PubMed record');
      assert.match(updatePage, /“First published: 08 December 2025/, 'update page should document the attached-figure OCR verification');
      assert.match(updatePage, /ranking longevity methods \(immortal unc edition\)/, 'update page should document the tier-chart OCR transcription');
      assert.match(updatePage, /total plasma exchange and rapamycin[^]*demoted into the bottom-intervention tier by Johnson’s own hand/, 'update page should document the retired-intervention demotion');
      assert.match(updatePage, /Nothing skipped/, 'update page should document the no-skip result');
    });

    it('rotates audit-window and site-content counters for the December 2 pass', () => {
      assert.match(signalsSource, /16 Nov 29–Dec 2 posts reviewed last pass via read-only bird user-tweets audit plus the December 1 and December 2 raw batch captures/, 'audit window should carry the demoted December 2 label');
      assert.match(signalsSource, /5 sources matched last pass · Henry, Jaacks, Waxenberg, … Alexander, “Impacts of medications for obesity on global health and the environment,” Nature Communications/, 'sources-verified counter should carry the demoted December 2 label');
      assert.match(signalsSource, /12 Nov 26–Dec 1 posts reviewed last pass via read-only bird user-tweets audit plus the November 30 and December 1 raw batch captures/, 'audit window should carry the demoted December 1 label');
      assert.match(signalsSource, /2 sources matched last pass · Pio-Lopez and Levin, “Atavistic Genetic Expression Dissociation \(AGED\) During Aging/, 'sources-verified counter should carry the demoted December 1 label');
      assert.match(signalsSource, /\{ date: '2026-12-02', x_post: 3, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the December 2 feed with the three posts now known for that day');
      assert.match(signalsSource, /\{ date: '2026-12-01', x_post: 6, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the December 1 feed with the six posts now known for that day');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-12-02-glp1-foodsystem-cellgemma-rhr-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /12 posts spanning November 26–December 2/, 'update page should document the audit window');
      assert.match(updatePage, /five genuinely new top-level items after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /10[.]1038\/s41467-026-79412-w/, 'update page should document the Nature Communications verification');
      assert.match(updatePage, /10[.]1016\/j[.]mayocp[.]2025[.]02[.]015/, 'update page should document the Mayo Clinic Proceedings verification');
      assert.match(updatePage, /10[.]1503\/cmaj[.]150535/, 'update page should document the CMAJ RHR meta-analysis verification');
      assert.match(updatePage, /missed by both raw batch captures because it fell outside their 24-hour windows/, 'update page should document the live-audit-only discovery');
      assert.match(updatePage, /Nothing skipped/, 'update page should document the no-skip result');
    });

    it('publishes the December 2 GLP-1 food-system model, CellGemma endorsement, RHR checklist, dunking reply, and psychedelics retrospective as attributed content with verified context', () => {
      for (const required of [
        'glp1-food-system-2050-relay',
        '2127913020189987139',
        'https://x.com/bryan_johnson/status/2127913020189987139',
        'https://www.nature.com/articles/s41467-026-79412-w',
        'A 2050 model of global GLP-1 adoption shows it could reshape the food supply',
        '6.6M fewer deaths in 2050 alone',
        'Henry, Jaacks, Waxenberg, … Alexander, “Impacts of medications for obesity on global health and the environment,” Nature Communications, published November 19, 2026',
        'the calorie-only, all-countries figure exactly',
        'the paper’s own framing — “exploratory assessments of the potential impact… rather than forecasts”',
        'lower food prices increase consumption among untreated populations, including unhealthy foods, partially offsetting the gains',
        'raises the estimates to 7.7 million avoided deaths and 46 Mha, making the relayed numbers the conservative scenario',
        'treated intake capped at 1,850 kcal/day food supply',
        'Johnson’s Immortals Rx sells GLP-1 medications — the commercial adjacency recorded on the T-REx, semaglutide, adherence, and energy-deficit relays',
        'not evidence about any reader’s medication use, a treatment or food-policy recommendation, or medical advice',
        'cellgemma-demis-alive-endorsement',
        '2127916296847368526',
        'https://x.com/bryan_johnson/status/2127916296847368526',
        'https://x.com/demishassabis/status/2127850794989109276',
        'Makes me happy that Demis uses his intellect help people stay alive',
        'identifying drugs that make resistant tumor cells responsive to CAR-T immunotherapy',
        'the feed’s first explicit endorsement of an AI-for-medicine release through the Don’t Die lens',
        'capability and screening utility are vendor-stated',
        'the endorsement is positioning — the movement claiming AI-for-health as its territory — not evidence about CellGemma or any therapy',
        'low-rhr-flex-checklist',
        '2127840506659176774',
        'https://x.com/bryan_johnson/status/2127840506659176774',
        'Low resting heart rate is flex',
        'https://doi.org/10.1503/cmaj.150535',
        'the CMAJ general-population meta-analysis (10.1503/cmaj.150535; 46 prospective studies, 1,246,203 participants, 78,349 deaths)',
        'The alcohol line verifies in range: the laboratory dose–response study (26 adults, three counterbalanced pre-bed doses) found nocturnal heart rate roughly 4% faster after low-dose and 14% faster after high-dose evening alcohol, and a 4,098-person Finnish real-world sample found +1.4, +4.0, and +8.7 bpm by dose',
        'Scoon, Hopkins, Mayhew, Cotter, JSAMS 2007',
        'Stanley, Halliday, D’Auria, Buchheit, Leicht, EJAP 2015',
        'The late-eating line is the checklist’s outlier: the largest measured effects are under one and a half beats per minute of mean nocturnal heart rate after late or heavy evening meals',
        'the 43-bpm dipping post of November 18, the 41–43 bpm “Sovereignty Index” framing',
        'not a reader heart-rate program, evidence that lowering heart rate extends life, or medical advice',
        'power-vs-strength-dunk-reply',
        '2127604722647593413',
        'https://x.com/bryan_johnson/status/2127604722647593413',
        'https://doi.org/10.1016/j.mayocp.2025.02.015',
        'I put dunking as S tier because building power and explosiveness is one of the best things anyone can do for their health and it’s been absent in longevity culture',
        'Araújo, Kunutsor, Eijsvogels, Myers, Laukkanen, Hamar, Niebauer, Bhattacharjee, de Souza e Silva, Franca, Castro, “Muscle Power Versus Strength as a Predictor of Mortality in Middle-Aged and Older Men and Women,” Mayo Clinic Proceedings 2025;100(8):1319–1331',
        'the CLINIMEX Exercise cohort, Rio de Janeiro',
        '3,889 adults aged 46–75 followed a median 10.8 years',
        'the paper’s own limitations name the missing adjustments for cardiorespiratory fitness and physical-activity levels',
        'no trial shows that training power lowers mortality',
        'the November 9 force budget, the November 13 trap-bar PR, and the November 17 “top 1% of elite 20 year olds in explosiveness” percentile',
        'psychedelics-longevity-conclusion',
        '2127601795619078350',
        'https://x.com/bryan_johnson/status/2127601795619078350',
        'https://x.com/bryan_johnson/status/2001755102043083161',
        'On psilocybin, we think the signal was strong enough to conclude it’s likely a longevity therapy',
        'escalated from the quoted December 2025 post’s “I think” to a “we conclude”',
        'the entire evidence base is unpublished N=1',
        'the original announcement promised monthly dosing for three months to study longevity effects, and no published readout of that series ever appeared',
        'psilocybin remains a Schedule I controlled substance in the U.S. outside regulated research',
        'the feed’s strongest psychedelic claim in the audited record',
        'not evidence that psilocybin or any psychedelic is a longevity therapy, a recommendation, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `December 2 signals should preserve: ${required}`);
      }

      for (const required of [
        'Five genuinely new top-level items after the December 1, 01:06 UTC tier-chart boundary',
        'the movement’s AI-progress frame attached to a real research release',
        'a Nature Communications GLP-1 food-system model relayed number-for-number',
        'a six-line resting-heart-rate checklist whose alcohol and sauna lines bracket real laboratory ranges while “late eating elevates 3-8 bpm” overshoots every measured effect',
        'the tier chart’s dunking S-tier justified by a power-versus-strength claim that verifies against the CLINIMEX mortality cohort',
        'psilocybin now “likely a longevity therapy” by his own “we conclude,” on zero published biomarker readouts',
      ]) {
        assert.ok(dashboardSectionsSource.includes(required), `December 2 timeline should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Five genuinely new top-level items after the December 1, 01:06 UTC tier-chart boundary[^]*not evidence of any therapy, medication guidance, a validated training or heart-rate program, or medical advice/i, 'timeline should pair the December 2 items with their boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On December 1–2 \(with items spanning December 1, 03:12 UTC through December 2, 00:02 UTC\), five genuinely new top-level items arrived after the December 1, 01:06 UTC tier-chart boundary[^]*10[.]1038\/s41467-026-79412-w[^]*not evidence of any therapy, medication guidance, a validated training or heart-rate program, or medical advice/i, 'bryan-johnson page should record the five-item window with its boundary');

      assert.match(protocolsSource, /GLP-1 food-system 2050 model relay as an attributed model relay with an exactly matched source, not food or medication guidance[^]*Not evidence about any reader’s medication use, a treatment or food-policy recommendation, or medical advice/, 'nutrition protocol guidance should keep the GLP-1 model relay in the attributed lane');
      assert.match(protocolsSource, /resting-heart-rate checklist as an attributed claim stack with verified direction and mismatched magnitudes, not a reader heart-rate program[^]*Not a reader heart-rate program, evidence that lowering heart rate extends life, or medical advice/, 'health protocol guidance should keep the RHR checklist in the attributed lane');
      assert.match(protocolsSource, /psychedelics retrospective as an attributed N=1 conclusion claim, not evidence that psilocybin or any psychedelic is a longevity therapy[^]*Not evidence that psilocybin or any psychedelic is a longevity therapy, a recommendation, or medical advice/, 'health protocol guidance should keep the psychedelics retrospective in the attributed lane');
      assert.match(protocolsSource, /dunking power-versus-strength reply as an attributed claim pair with a verified mortality cohort, not a reader training program[^]*Not a reader training program, evidence that dunking or power training extends life, or medical advice/, 'health protocol guidance should keep the dunking reply in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the December 5 pass', () => {
      assert.match(signalsSource, /24 Nov 27–Dec 4 posts reviewed via read-only bird user-tweets audit plus the December 3, 4, and 5 raw batch captures/, 'audit window should cover this pass');
      assert.match(signalsSource, /3 sources matched · Berkshire Hathaway’s official December 1, 2026 press release/, 'sources-verified counter should cover this pass');
      assert.match(signalsSource, /16 Nov 29–Dec 2 posts reviewed last pass via read-only bird user-tweets audit plus the December 1 and December 2 raw batch captures/, 'audit window should carry the demoted December 2 label');
      assert.match(signalsSource, /5 sources matched last pass · Henry, Jaacks, Waxenberg, … Alexander, “Impacts of medications for obesity on global health and the environment,” Nature Communications/, 'sources-verified counter should carry the demoted December 2 label');
      assert.match(signalsSource, /\{ date: '2026-12-05', x_post: 0, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should include the December 5 site row');
      assert.match(signalsSource, /\{ date: '2026-12-04', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the December 4 feed');
      assert.match(signalsSource, /\{ date: '2026-12-03', x_post: 5, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the December 3 feed');
      assert.match(signalsSource, /\{ date: '2026-12-02', x_post: 3, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the December 2 feed with the three posts now known for that day');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-12-05-buffett-dontdie-action-cryopreservation-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /24 posts spanning November 27–December 4/, 'update page should document the audit window');
      assert.match(updatePage, /seven genuinely new top-level items after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /berkshirehathaway[.]com\/dec0126[.]pdf/, 'update page should document the Berkshire Hathaway verification');
      assert.match(updatePage, /passed away peacefully today at the age of 96/, 'update page should document the obituary referent check');
      assert.match(updatePage, /post-quantum cryptography/, 'update page should document the PQC statement verification');
      assert.match(updatePage, /a 100% guarantee that does not exist in cryonics, where no human has ever been revived/, 'update page should document the counterfactual-premise boundary');
      assert.match(updatePage, /Nothing skipped/, 'update page should document the no-skip result');
    });

    it('publishes the December 2–4 Buffett-death response, Don’t Die-in-action PQC quote, and cryopreservation hypothetical as attributed content with verified context', () => {
      for (const required of [
        'buffett-death-response',
        '2128138690572800329',
        'https://x.com/bryan_johnson/status/2128138690572800329',
        'https://x.com/KobeissiLetter/status/2127901740410478810',
        'https://www.berkshirehathaway.com/dec0126.pdf',
        'death is a terrible thing',
        'BREAKING: Warren Buffett has passed away at the age of 96',
        'The referent verifies exactly: Berkshire Hathaway’s official December 1, 2026 press release',
        'with Reuters, AP, BBC, and Wikipedia all recording December 1, 2026 as the death date',
        'the Don’t Die ideology in five words — the movement’s most-shared anti-death one-liner landing on a high-profile billionaire’s obituary news',
        'not evidence about any health outcome, mortality claim, or medical advice',
        'dont-die-in-action-pqc-quote',
        '2128492574319284469',
        'https://x.com/bryan_johnson/status/2128492574319284469',
        'https://x.com/AnthropicAI/status/2128328091781226844',
        'Whatever is happening with this, I kinda like it',
        'a live drill for humans as we enter phase transition / > is Don’t Die in action',
        'the same AI-progress-to-mortality frame as the December 1 CellGemma endorsement, extended from a research tool to a coordination event',
        'post-quantum migration is cryptography infrastructure, not medicine',
        '“akin to finding early disease risk in the body” is an analogy the movement asserts, not a demonstrated parallel',
        'the superintelligence-transition premise the movement asserts and never establishes',
        'not evidence about any health outcome, an AI-industry endorsement of Don’t Die, or medical advice',
        'cryopreserved-2050-hypothetical',
        '2128536118610297275',
        'https://x.com/bryan_johnson/status/2128536118610297275',
        'https://x.com/bryan_johnson/status/2128609203921277385',
        'If you could be cryopreserved today with a 100% guarantee of waking up in 2050, would you do it?',
        'a hypothetical whose premise is counterfactual — no cryonics provider offers any guarantee of revival, no human has ever been revived from cryopreservation, and the 2050 date is the post’s own',
        'seems the most common sentiment is a deep loyalty to the present and a deep discount of the future',
        'the time-preference frame the movement argues against (the November 29 expected-life asymmetry post’s poker arithmetic)',
        '“the most common sentiment” is the author’s characterization of an unanalyzed reply thread, not a survey',
        'not evidence about cryonics feasibility, a reader decision framework, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `December 5 signals should preserve: ${required}`);
      }

      for (const required of [
        'Seven genuinely new top-level items after the December 2, 00:02 UTC CellGemma boundary',
        'the movement’s core premise voiced over a real mortality',
        'the movement’s territorial claim on an AI-industry coordination event (the eight-company post-quantum-cryptography statement glossed as “Don’t Die in action”)',
        'a cryopreservation hypothetical with a counterfactual 100%-guarantee premise and a time-preference self-reply',
        'the feed’s first numbered self-management listicle (the six-step “make tomorrow” guide repackaging the tracked protocol core)',
        'the Spotify “listening age” quote at a record 68,406 likes',
      ]) {
        assert.ok(dashboardSectionsSource.includes(required), `December 5 timeline should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Seven genuinely new top-level items after the December 2, 00:02 UTC CellGemma boundary[^]*not evidence about any health outcome, a reader protocol, or medical advice/i, 'timeline should pair the December 2–4 items with their boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On December 2–4 \(with items spanning December 2, 14:46 UTC through December 4, 20:32 UTC\), seven genuinely new top-level items arrived after the December 2, 00:02 UTC CellGemma boundary[^]*berkshirehathaway[.]com\/dec0126[.]pdf[^]*not evidence about any health outcome, a reader protocol, or medical advice/i, 'bryan-johnson page should record the seven-item window with its boundary');

      assert.match(protocolsSource, /six-step self-management guide as an attributed protocol repackaging, not a reader program[^]*Not a reader program, evidence that following six steps improves health, or medical advice/, 'health protocol guidance should keep the six-step guide in the attributed lane');
      assert.match(protocolsSource, /six-step guide’s sleep steps as attributed habit framing with tracked-protocol context, not sleep guidance[^]*Not evidence that stopping eating four hours before bed or a 60-minute wind-down improves any reader’s sleep, a validated sleep protocol, or medical advice/, 'sleep protocol guidance should keep the six-step sleep steps in the attributed lane');
    });

    it('publishes the December 1 Levin atavistic-aging relay and longevity tier chart as attributed content with verified context', () => {
      for (const required of [
        'levin-aged-atavistic-relay',
        '2127468704447508655',
        'https://x.com/bryan_johnson/status/2127468704447508655',
        'https://doi.org/10.1111/acel.70305',
        'I really like Levin’s thinking, that cells lose sight of their goal and need reminding of their objectives',
        'Pio-Lopez and Levin, “Atavistic Genetic Expression Dissociation (AGED) During Aging: Meta-Phylostratigraphic Evidence of Cellular and Tissue-Level Phylogenetic Dissociation,” Aging Cell 25(1):e70305, first published December 8, 2025',
        'PMID 41361829',
        'an atavistic over-representation of differential expression in the most ancient genes and under-representation in the evolutionary youngest genes',
        'while cancer is a loss of cellular organization in space, aging involves a loss of cellular organization in (evolutionary) time',
        'the paper’s own limitations name phylostratigraphy’s dependence on ortholog identification, whose uncertainty may produce “both false positives and negatives”',
        'brain cells and mesenchymal stem cells showed no significant atavistic over-representation — tissue heterogeneity the post does not mention',
        'the group’s hypothesis program',
        'the third Levin borrow in the audited record, after the October 1 “cognitive light cone” attribution and the road-trip “Michael Levin lab deep dive”',
        'not evidence that aging is solved by reinstating goal-directedness, a reader intervention, or medical advice',
        'longevity-methods-tier-chart',
        '2127569871861088435',
        'https://x.com/bryan_johnson/status/2127569871861088435',
        'what’s worth it and what’s not',
        'ranking longevity methods (immortal unc edition)',
        'transcribed locally by OCR at curation time',
        'sleep (8 hrs), dry sauna (200°F), dunking, early last meal, “don’t die nutrition,” and “kate”',
        'cold plunge, PEMF, hydrogen, IV drips, total plasma exchange, and rapamycin',
        'scrolling in bed, fast food, vaping, alcohol, all-nighters, and sugar',
        'the experiment Johnson retired in July 2023 after seeing no benefit',
        'the drug he announced stopping in September 2024',
        'a meme-format self-ranking with no citations, data, criteria, or ranking method — opinion, not evidence',
        'the OCR transcription is the dashboard’s only read of the image',
        'not a validated intervention hierarchy, a reader protocol ranking, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `December 1 signals should preserve: ${required}`);
      }

      for (const required of [
        'Three genuinely new top-level items after the November 29, 19:26 UTC teen-sleep boundary',
        'the feed’s first explicit tier chart of its own longevity methods',
        'five tiers of six items each, OCR-transcribed locally',
        'the retired plasma-exchange and stopped-rapamycin storylines demoted into the bottom-intervention tier by Johnson’s own hand',
        'the window’s substantive research relay, Pio-Lopez and Levin’s atavistic-aging paper in Aging Cell (10.1111/acel.70305)',
        'whose “ancient genes shift more dramatically… drifting towards single-celled behavior” claim verifies at the headline level with the paper’s own header figure attached',
        'and a two-word meme reply (“i’m working on #2”) to a viral genie-wish joke, kept as chronology',
      ]) {
        assert.ok(dashboardSectionsSource.includes(required), `December 1 timeline should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Three genuinely new top-level items after the November 29, 19:26 UTC teen-sleep boundary[^]*not evidence of a validated intervention hierarchy, that aging is solved by reinstating goal-directedness, or any reader’s practice, and not medical advice/i, 'timeline should pair the December 1 items with their boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 30–December 1 \(with items spanning November 30, 18:24 UTC through December 1, 01:06 UTC\), three genuinely new top-level items arrived after the November 29, 19:26 UTC teen-sleep boundary[^]*10[.]1111\/acel[.]70305[^]*not evidence of a validated intervention hierarchy, that aging is solved by reinstating goal-directedness, or any reader’s practice, and not medical advice/i, 'bryan-johnson page should record the three-item window with its boundary');

      assert.match(protocolsSource, /Levin atavistic-aging relay as an attributed research relay with an exactly verified source and an untested hypothesis hope[^]*Not evidence that aging is solved by reinstating goal-directedness, a reader intervention, or medical advice/, 'longevity protocol guidance should keep the Levin relay in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 30 pass', () => {
      assert.match(signalsSource, /19 Nov 25–29 posts reviewed last pass via read-only bird user-tweets audit plus the November 28, 29, and 30 raw batch captures/, 'audit window should cover this pass');
      assert.match(signalsSource, /6 sources matched last pass · Bommersbach, Olfson, Rhee/, 'sources-verified counter should cover this pass');
      assert.match(signalsSource, /25 Nov 21–26 posts reviewed last pass via read-only bird user-tweets audit plus the November 27 raw batch capture/, 'audit window should carry the demoted November 27 label');
      assert.match(signalsSource, /4 sources matched last pass · Nietzsche, Thus Spoke Zarathustra, Part II, “Of Self-Overcoming” \(1883\)/, 'sources-verified counter should carry the demoted November 27 label');
      assert.match(signalsSource, /\{ date: '2026-11-30', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should include the November 30 site row');
      assert.match(signalsSource, /\{ date: '2026-11-29', x_post: 3, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 29 feed with the three new items');
      assert.match(signalsSource, /\{ date: '2026-11-28', x_post: 1, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 28 feed with the one new item');
      assert.match(signalsSource, /\{ date: '2026-11-27', x_post: 4, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 27 feed with the four new items');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-30-teen-sleep-weirdness-skin-age-ideology-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /19 posts spanning November 25–29/, 'update page should document the audit window');
      assert.match(updatePage, /seven genuinely new top-level items plus one self-reply after the boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /10[.]1001\/jama[.]2026[.]1417/, 'update page should document the JAMA teen-sleep verification');
      assert.match(updatePage, /Hollander, “Conformity, status, and idiosyncrasy credit,” Psychological Review 1958/, 'update page should document the Hollander verification');
      assert.match(updatePage, /Zahavi, “Mate selection—a selection for a handicap,” Journal of Theoretical Biology 1975/, 'update page should document the Zahavi verification');
      assert.match(updatePage, /Council of Trent/, 'update page should document the indulgences referent verification');
      assert.match(updatePage, /proprietary VISIA readout/, 'update page should document the skin-age boundary');
      assert.match(updatePage, /Nothing skipped/, 'update page should document the no-skip result');
    });

    it('publishes the November 5 red-light market meme and hotel cold-room posts as attributed content with verified context', () => {
      for (const required of [
        'redlight-market-meme-reception',
        '2118451740219457963',
        'https://x.com/bryan_johnson/status/2118451740219457963',
        'https://www.businessinsider.com/ai-stock-sell-off-sparked-a-wave-of-market-memes-2026-11',
        'always improving my protocol',
        'the largest like count the dashboard has recorded on any audited post',
        '26,887 likes, 748 reposts, 380 replies',
        'Nasdaq fell 5.5% into correction territory',
        'reimagining the sea of red in the market as a dose of red-light therapy',
        'the July 22 routine snapshot lists morning “light and red-light exposure,” the August eye protocol includes 630nm low-level red light, and the October energy post budgets 2 kWh/day for red-light therapy',
        'a screen’s red glow delivers no therapeutic dose',
        'not evidence that a screen’s red glow is red-light therapy, a health claim, or medical advice',
        'hotel-cold-room-sleep-anecdote',
        '2118348643069534253',
        'https://x.com/bryan_johnson/status/2118348643069534253',
        'https://www.thensf.org/how-to-make-a-sleep-friendly-bedroom/',
        'https://doi.org/10.5664/jcsm.8988',
        'The first thing I do when arriving at a hotel is make my room as cold as it can get.',
        '2,634 likes, 44 reposts, 195 replies',
        'the travel version of the feed’s October 27 “Your bedroom should be cold, dark and boring” directive',
        'roughly 60–67°F as optimal for high-quality sleep in most adults',
        '“as cold as it can get” is an unmeasured overshoot of every published band',
        'the AASM suggests against sleep hygiene as a stand-alone therapy for chronic insomnia disorder',
        'not a measured result, a reader thermostat setting, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 6 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /The feed’s biggest recorded post is a joke[^]*not evidence that a screen’s red glow is therapy, a reader thermostat setting, or medical advice/i, 'timeline should pair the November 6 cluster with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 5, three more genuinely new top-level posts arrived[^]*always improving my protocol[^]*not evidence that a screen’s red glow is therapy, a reader thermostat setting, or medical advice/i, 'bryan-johnson page should record the November 5 cluster with its boundary');

      assert.match(protocolsSource, /hotel cold-room habit as an attributed sleep-environment habit with consensus direction and an unmeasured overshoot[^]*Not a measured result, a reader thermostat setting, or medical advice/, 'sleep protocol guidance should keep the hotel habit in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the November 5 pass', () => {
      assert.match(signalsSource, /50 Oct 22–Nov 4 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should carry the demoted November 5 label');
      assert.match(signalsSource, /4 sources matched earlier pass · Karageorghis, Mouzourides, Priest, Sasso, Morrish, Walley/, 'prior-pass sources counter should carry the demoted label');
      assert.match(signalsSource, /50 Oct 21–Nov 4 posts reviewed earlier pass via read-only bird user-tweets audit/, 'prior-pass audit window should carry the demoted November 4 label');
      assert.match(signalsSource, /3 sources matched earlier pass · Laukkanen et al\., “Association Between Sauna Bathing and Fatal Cardiovascular and All-Cause Mortality Events,” JAMA Internal Medicine/, 'prior-pass sources counter should carry the demoted label');
      assert.match(signalsSource, /\{ date: '2026-11-05', x_post: 3, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should include the recounted November 5 feed row');
      assert.match(signalsSource, /\{ date: '2026-11-04', x_post: 7, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the November 4 feed with the later-captured posts');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-11-05-menopause-cliff-zombie-cells-gdf15-music-walking-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /50 posts spanning October 22–November 4/, 'update page should document the audit window');
      assert.match(updatePage, /four genuinely new top-level posts/, 'update page should document the gap tally');
      assert.match(updatePage, /10[.]1038\/s41591-026-04614-0/, 'update page should document the Nature Medicine menopause verification');
      assert.match(updatePage, /10[.]1016\/j[.]cell[.]2026[.]09[.]036/, 'update page should document the Cell DGLA verification');
      assert.match(updatePage, /10[.]1016\/j[.]molmet[.]2017[.]12[.]016/, 'update page should document the GDF15 context verification');
      assert.match(updatePage, /10[.]1123\/jsep[.]31[.]1[.]18/, 'update page should document the JSEP music-walking verification');
      assert.match(updatePage, /nothing was skipped as banter this pass/, 'update page should document the no-skip result');
    });

    it('publishes the November 5 menopause-cliff, DGLA zombie-cell, GDF15, and music-walking posts as attributed claims with verified context', () => {
      for (const required of [
        'menopause-cliff-relay',
        '2118026578190033207',
        'https://x.com/bryan_johnson/status/2118026578190033207',
        'https://doi.org/10.1038/s41591-026-04614-0',
        'Menopause was thought to be a gradual decline',
        'Pridham, Hayut, Lavi-Shoseyov, Neeman, Hovav, Toledano, Alon',
        'Population-scale reconstruction of menopause dynamics reveals a physiological cliff at the final menstrual period',
        'Nature Medicine, October 12, 2026',
        '300 million laboratory tests',
        'step-like jumps at the FMP in 52 of 90 US laboratory tests',
        'concordant across the two populations (r = 0.89)',
        '“300M lab results” is 300 million tests, not patients',
        '“unnecessarily alarming”',
        'not a reader hormone-therapy decision, evidence about any individual’s menopause timing, or medical advice',
        'dgla-zombie-cell-senolytic-relay',
        '2118037057008456135',
        'https://x.com/bryan_johnson/status/2118037057008456135',
        'https://doi.org/10.1016/j.cell.2026.09.036',
        'Zombie cells may have a kill switch',
        'Kuehnemann, Jezak, Mogck',
        'Fatty acid desaturation controls cellular fate decisions between senescence and ferroptosis',
        'announced November 3, 2026 — one day before the post',
        'dihomo-gamma-linolenic acid (DGLA, 20:3 ω-6)',
        'D5D/FADS1',
        'the liver clearance and functional gains are male-only',
        'the human leg is a genetic association in bariatric-surgery patients, not an intervention trial',
        'not evidence readers should supplement DGLA, a senolytic therapy, or medical advice',
        'gdf15-dunk-training-disclosure',
        '2118060964222488871',
        'https://x.com/bryan_johnson/status/2118060964222488871',
        'https://doi.org/10.1016/j.molmet.2017.12.016',
        'Deadlift up 74% (245 → 425 lb)',
        '245→425 lb is +73.5%',
        'Kleinert, Hempel, … Plomgaard',
        'Exercise increases circulating GDF15 in humans',
        'Molecular Metabolism 2018;9:187-191',
        '+34% at exercise end and +64% at 120-min recovery',
        'a post-workout rise is an expected physiological stress response, not evidence of mitochondrial damage',
        'his own series is unpublished N=1',
        'not evidence that hard training harms mitochondria, a reader biomarker to track, or medical advice',
        'music-walking-endurance-relay',
        '2117820882433278457',
        'https://x.com/bryan_johnson/status/2117820882433278457',
        'https://doi.org/10.1123/jsep.31.1.18',
        'Walking to motivating music increased exercise by 15%',
        'Karageorghis, Mouzourides, Priest, Sasso, Morrish, Walley',
        'Psychophysical and Ergogenic Effects of Synchronous Music during Treadmill Walking',
        'Journal of Sport and Exercise Psychology 2009;31(1):18-36',
        'a 15% increase in treadmill endurance over control',
        'a condition “walking to motivating music” quietly drops',
        'not evidence that background music raises daily activity, a reader walking protocol, or medical advice',
        "confidence: 'medium'",
        "confidence: 'low'",
      ]) {
        assert.ok(signalsSource.includes(required), `November 5 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Four research relays in one day[^]*not hormone-therapy guidance, a DGLA supplement recommendation, a training-mitochondria diagnosis, a walking-with-music protocol, or medical advice/i, 'timeline should pair the November 5 cluster with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On November 4 \(later posts\), four more genuinely new top-level posts arrived[^]*Menopause was thought to be a gradual decline[^]*not hormone-therapy guidance, a DGLA supplement recommendation, a training-mitochondria diagnosis, a walking-with-music protocol, or medical advice/i, 'bryan-johnson page should record the November 5 cluster with its boundary');

      assert.match(protocolsSource, /menopause-cliff relay as an attributed research relay whose corpus verifies exactly but whose framing leading menopause clinicians already publicly contest[^]*Not a reader hormone-therapy decision, evidence about any individual’s menopause timing, or medical advice/, 'health protocol guidance should keep the menopause relay in the attributed lane');
      assert.match(protocolsSource, /GDF15 dunk-training disclosure as an attributed N=1 measurement claim that reads a normal exercise-stress marker as mitochondrial distress[^]*Not evidence that hard training harms mitochondria, a reader biomarker to track, or medical advice/, 'health protocol guidance should keep the GDF15 disclosure in the attributed lane');
      assert.match(protocolsSource, /DGLA zombie-cell relay as an attributed relay of a one-day-old Cell paper whose mechanism is exactly as posted[^]*Not evidence readers should supplement DGLA, a senolytic therapy, or medical advice/, 'longevity protocol guidance should keep the DGLA relay in the attributed lane');
      assert.match(protocolsSource, /music-walking relay as an attributed research relay with an exactly verified percentage and a quietly dropped condition[^]*Not evidence that background music raises daily activity, a reader walking protocol, or medical advice/, 'longevity protocol guidance should keep the music-walking relay in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the October 29 pass', () => {
      assert.match(signalsSource, /50 Oct 20–29 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should carry the demoted October 30 label');
      assert.match(signalsSource, /2 sources matched last pass · “Temporal Trends in Vascular Risk Factor Burden/, 'sources-verified counter should carry the demoted label');
      assert.match(signalsSource, /50 Oct 19–28 posts reviewed earlier pass via read-only bird user-tweets audit/, 'prior-pass audit window should carry the demoted October 29 label');
      assert.match(signalsSource, /2 sources matched earlier pass · Felizzi/, 'prior-pass sources counter should carry the demoted label');
      assert.match(signalsSource, /\{ date: '2026-10-30', x_post: 2, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the October 30 feed');
      assert.match(signalsSource, /\{ date: '2026-10-29', x_post: 5, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the October 29 feed');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-10-30-stroke-relay-diet-immune-memory-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /50 posts spanning October 20–29/, 'update page should document the audit window');
      assert.match(updatePage, /five genuinely new top-level posts/, 'update page should document the gap tally');
      assert.match(updatePage, /Temporal Trends in Vascular Risk Factor Burden Among Young Adults With Ischemic Stroke/, 'update page should identify the stroke-registry paper');
      assert.match(updatePage, /10[.]9% to 16[.]4%/, 'update page should document the polymorbidity figures');
      assert.match(updatePage, /50[.]4% relative increase over exactly eight years/, 'update page should document the relative-jump verification');
      assert.match(updatePage, /Diet at disease onset determines tissue inflammatory memory/, 'update page should identify the Nature paper');
      assert.match(updatePage, /published October 28, 2026[^]*one day before the post/, 'update page should document the one-day-old paper');
      assert.match(updatePage, /6[.]5 months/, 'update page should document the memory-duration boundary');
      assert.match(updatePage, /Skipped as chronology\/commercial\/banter/, 'update page should document the skip decisions');
    });

    it('publishes the October 29 stroke and diet-immune posts as attributed claims with verified context', () => {
      for (const required of [
        'young-stroke-riskfactor-relay',
        '2115912558372626513',
        'https://x.com/bryan_johnson/status/2115912558372626513',
        'https://doi.org/10.1212/WNL.0000000000213447',
        'young adults having strokes increasingly have the bodies of 60 yr olds',
        'jumped by 50% in eight years',
        'The Florida Stroke Registry,” Neurology, March 25, 2025',
        '36,488 Get With the Guidelines-Stroke ischemic-stroke patients',
        '3,363 of them aged 18–35',
        'rose from 10.9% to 16.4% in the 18–35 group',
        'a 50.4% relative increase over exactly eight years',
        'the jump is relative — 5.5 percentage points absolute',
        '“a new study” is 19 months old',
        'not evidence about any individual reader’s stroke risk, a screening recommendation, or medical advice',
        'diet-inflammatory-memory-relay',
        '2115894638561415459',
        'https://x.com/bryan_johnson/status/2115894638561415459',
        'https://doi.org/10.1038/s41586-026-11181-4',
        'Avoid eating dirty during an acute immune reaction',
        'permanently lock in how immune cells react in the future',
        'Diet at disease onset determines tissue inflammatory memory,” Nature, published October 28, 2026',
        'one day before the post',
        '4-day peri-initiation window',
        'tissue-resident memory CD4+ T-cell population',
        'rechallenges stayed exaggerated out to 6.5 months',
        'abolished by NLRP3 inhibition during the initial flare or by CD4 depletion',
        'doesn’t map neatly onto what we eat',
        'not a reader eating-during-illness protocol, evidence about any human disease course, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `October 29 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Two fresh-paper relays in one evening[^]*not evidence about any reader’s stroke risk, a screening recommendation, a reader eating-during-illness protocol, evidence about human disease course, or medical advice/i, 'timeline should pair the October 29 cluster with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On October 29, five genuinely new top-level posts arrived[^]*Strokes in young people used to be considered freak events[^]*not evidence about any reader’s stroke risk, a screening recommendation, a reader eating-during-illness protocol, evidence about human disease course, or medical advice/i, 'bryan-johnson page should record the October 29 cluster with its boundary');

      assert.match(protocolsSource, /young-stroke relay as an attributed research relay with an exactly verified core figure[^]*Not evidence about any reader’s stroke risk, a screening recommendation, or medical advice/, 'health protocol guidance should keep the stroke relay in the attributed lane');
      assert.match(protocolsSource, /diet-timing immune directive as an attributed relay of a one-day-old Nature mouse study[^]*Not a reader eating-during-illness protocol, evidence about human disease course, or medical advice/, 'nutrition protocol guidance should keep the diet-immune relay in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the October 28 pass', () => {
      assert.match(signalsSource, /50 Oct 19–28 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should carry the demoted October 29 label');
      assert.match(signalsSource, /2 sources matched earlier pass · Felizzi/, 'sources-verified counter should carry the demoted label');
      assert.match(signalsSource, /50 Oct 19–27 posts reviewed earlier pass via read-only bird user-tweets audit/, 'prior-pass audit window should carry the demoted October 28 label');
      assert.match(signalsSource, /4 sources matched last pass · Hu\/Garcia\/Campen et al\. Toxicological Sciences 2024/, 'prior-pass sources counter should carry the demoted label');
      assert.match(signalsSource, /\{ date: '2026-10-29', x_post: 5, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the October 29 feed');
      assert.match(signalsSource, /\{ date: '2026-10-28', x_post: 4, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the October 28 feed');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-10-29-blue-light-aging-economics-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /50 posts spanning October 19–28/, 'update page should document the audit window');
      assert.match(updatePage, /five items newer than the last covered boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /Felizzi, “Economic impact of biomarker-based aging interventions/, 'update page should identify the OCR-resolved paper');
      assert.match(updatePage, /CHF 3,236,195/, 'update page should document the currency drift');
      assert.match(updatePage, /willingness-to-pay construct/, 'update page should document the value-construct boundary');
      assert.match(updatePage, /3\.58-year life-expectancy gain/, 'update page should document the lifespan round-up');
      assert.match(updatePage, /Chang, Aeschbach, Duffy, Czeisler, PNAS 2015/, 'update page should document the blue-light verification');
      assert.match(updatePage, /Skipped as low-signal\/banter/, 'update page should document the skip decisions');
    });

    it('publishes the October 28 blue-light and aging-economics posts as attributed claims with verified context', () => {
      for (const required of [
        'stage-blue-light-sleep-anecdote',
        '2115425155879260599',
        'https://x.com/bryan_johnson/status/2115425155879260599',
        'https://doi.org/10.1073/pnas.1418490112',
        'The lights pointing at the stage were blasting my eyeballs with blue light',
        'we hung out in the dark and it was so much better',
        'suppressed evening melatonin by 55.12%',
        'delayed dim-light melatonin onset by more than 1.5 hours',
        '25.65 vs 15.75 minutes',
        'peaking at 452 nm',
        'aging-economics-wtp-relay',
        '2115443720145223923',
        'https://x.com/bryan_johnson/status/2115443720145223923',
        'https://doi.org/10.3389/fgene.2026.1814599',
        'Slowing aging after the age 50 can add 3.6 yrs of life',
        'is worth $4 million in economic value',
        'Frontiers in Genetics, published October 11, 2026',
        '3.58-year life-expectancy gain',
        'CHF 3,236,195',
        'CHF 1,216,186 survival value plus CHF 2,020,009 health-quality value',
        'willingness-to-pay construct',
        'CHF 131,608 per person over 40 years',
        'CHF 600 twice-yearly DunedinPACE testing',
        'DunedinPACE captures one DNA-methylation axis of aging',
        'not evidence that any available intervention adds 3.6 years of life, a wealth or savings figure, or medical advice',
        'not a measured result, a reader light-exposure protocol, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `October 28 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /a stage-lights blue-light anecdote extends the sleep streak[^]*not evidence that any available intervention adds 3\.6 years of life, a wealth figure, a reader light-exposure protocol, or medical advice/i, 'timeline should pair the October 28 cluster with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On October 28, the feed slowed to four genuinely new top-level posts[^]*Slowing aging after the age 50 can add 3\.6 yrs of life[^]*not evidence that any available intervention adds 3\.6 years of life, a wealth or savings figure, a reader light-exposure protocol, or medical advice/i, 'bryan-johnson page should record the October 28 cluster with its boundary');

      assert.match(protocolsSource, /aging-economics relay as a real three-week-old modeling paper whose money figure the post both inflates and converts[^]*Not evidence that any available intervention adds 3\.6 years of life, a wealth or savings figure, or medical advice/, 'longevity protocol guidance should keep the aging-economics relay in the attributed lane');
      assert.match(protocolsSource, /stage-lights blue-light anecdote as attributed N=1 event chronology with a well-verified direction[^]*Not a measured result, a reader light-exposure protocol, or medical advice/, 'sleep protocol guidance should keep the blue-light anecdote in the attributed lane');
    });

    it('rotates audit-window and site-content counters for the October 27 pass', () => {
      assert.match(signalsSource, /50 Oct 19–27 posts reviewed earlier pass via read-only bird user-tweets audit/, 'audit window should cover this pass');
      assert.match(signalsSource, /4 sources matched last pass · Hu\/Garcia\/Campen et al\. Toxicological Sciences 2024/, 'sources-verified counter should cover this pass');
      assert.match(signalsSource, /50 Oct 17–27 posts reviewed earlier pass via read-only bird user-tweets audit/, 'prior-pass audit window should carry the demoted October 27 label');
      assert.match(signalsSource, /4 sources matched last pass · Widjaja et al\. Nature 2024/, 'prior-pass sources counter should carry the demoted label');
      assert.match(signalsSource, /\{ date: '2026-10-28', x_post: 4, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should include the October 28 site row');
      assert.match(signalsSource, /\{ date: '2026-10-27', x_post: 11, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the October 27 feed');
      assert.match(signalsSource, /\{ date: '2026-10-26', x_post: 2/, 'curated activity should recount the October 26 feed');
      assert.match(signalsSource, /\{ date: '2026-10-25', x_post: 3, third_party: 0, wiki_update: 0, site_update: 1/, 'curated activity should recount the October 25 feed');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-10-28-semen-microplastics-mri-bedroom-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /50 posts spanning October 19–27/, 'update page should document the audit window');
      assert.match(updatePage, /nine items newer than the last covered boundary/, 'update page should document the gap tally');
      assert.match(updatePage, /Hu\/Garcia\/Campen et al\., Toxicological Sciences, August 2024/, 'update page should document the testis-study verification');
      assert.match(updatePage, /10\.6% rounded/, 'update page should document the PTFE arithmetic check');
      assert.match(updatePage, /This test is not widely available/, 'update page should document the zero-claim boundary');
      assert.match(updatePage, /32\.1% pooled critical-or-indeterminate incidental findings/, 'update page should document the MRI screening context');
      assert.match(updatePage, /stimulus control therapy/, 'update page should document the bedroom-directive verification');
      assert.match(updatePage, /Skipped as low-signal\/banter\/identity/, 'update page should document the skip decisions');
    });

    it('publishes the October 27 semen-microplastics, MRI, and bedroom posts as attributed claims with verified context', () => {
      for (const required of [
        'semen-microplastics-zero-claim',
        '2115135756490747981',
        'https://x.com/bryan_johnson/status/2115135756490747981',
        'https://x.com/bryan_johnson/status/2052466542445805988',
        'https://doi.org/10.1093/toxsci/kfae060',
        'https://doi.org/10.1016/j.ebiom.2024.105369',
        'Up to 100% of men have microplastics in their semen',
        'I got mine to zero. The first documented case.',
        'all of 113 tested men from China',
        '11% lower sperm concentration and 9% fewer total sperm',
        '52.13 vs 58.32 million/mL',
        '188.90 vs 207.67 million',
        'cross-sectional, association not causation',
        'This test is not widely available, sadly. I had a specialty lab create the test for me',
        'twice-yearly-mri-protocol-report',
        '2115200763668631982',
        'https://x.com/bryan_johnson/status/2115200763668631982',
        'my twice yearly mri results',
        'hippocampal occupancy - 99th percentile',
        'my body is indistinguishable from an elite athlete',
        'does not believe there is sufficient evidence to justify recommending total body screening',
        '32.1% prevalence of critical-or-indeterminate incidental findings',
        'bedroom-stimulus-control-directive',
        '2115078044440477981',
        'https://x.com/bryan_johnson/status/2115078044440477981',
        'Your bedroom should be cold, dark and boring',
        'https://doi.org/10.5664/jcsm.8988',
        'stimulus control therapy',
        'the AASM specifically suggests against sleep hygiene as a stand-alone therapy for chronic insomnia disorder',
        'not evidence that non-stick pans harm readers’ fertility, a validated zero-microplastics protocol, a reader testing recommendation, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `October 27 signals should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /the microplastics story reaches semen[^]*not evidence that Teflon pans harm readers’ fertility, a validated zero-microplastics protocol, a reader imaging recommendation, an insomnia treatment, or medical advice/i, 'timeline should pair the October 27 cluster with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On October 27, nine more items arrived[^]*Up to 100% of men have microplastics in their semen[^]*not evidence that Teflon pans harm readers’ fertility, a validated zero-microplastics protocol, a reader imaging recommendation, an insomnia treatment, or medical advice/i, 'bryan-johnson page should record the October 27 cluster with its boundary');

      assert.match(protocolsSource, /semen-microplastics relay as two real studies carried accurately around an unreplicable N=1 centerpiece[^]*Not evidence that non-stick pans harm readers’ fertility, a validated zero-microplastics protocol, or medical advice/, 'nutrition protocol guidance should keep the semen relay in the attributed lane');
      assert.match(protocolsSource, /twice-yearly MRI readout as an attributed measurement disclosure[^]*Not evidence that twice-yearly whole-body MRI improves outcomes, a validated age-equivalence score, or medical advice/, 'health protocol guidance should keep the MRI readout in the attributed lane');
      assert.match(protocolsSource, /bedroom directive as the feed’s most evidence-aligned sleep guidance[^]*Not a reader insomnia treatment, a clinical protocol, or medical advice/, 'sleep protocol guidance should keep the bedroom directive in the attributed lane');
      assert.match(protocolsSource, /label: 'Twice-yearly MRI readout'/, 'health protocol dossier should carry an MRI card');
      assert.match(protocolsSource, /label: 'Bedroom directive'/, 'sleep protocol dossier should carry a bedroom card');
    });


  it('rotates audit-window and site-content counters for the October 18 pass', () => {
      assert.match(signalsSource, /50 Oct 5–18 posts reviewed last pass via read-only bird user-tweets audit/, 'audit window should carry the demoted October 18 label');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
      assert.match(signalsSource, /4 sources matched last pass · Turco 2021 menstrual-flow organoid study/, 'sources-verified counter should carry the demoted October 18 label');
      assert.match(signalsSource, /\{ date: '2026-10-19', x_post: 7/, 'curated activity should recount the October 19 feed');
      assert.match(signalsSource, /\{ date: '2026-10-18', x_post: 3/, 'curated activity should recount the October 18 feed');

      const updatePage = readFileSync(new URL('../src/content/updates/2026-10-19-endo-organoid-method-curation.md', import.meta.url), 'utf8');
      assert.match(updatePage, /50 posts spanning October 5–18/, 'update page should document the audit window');
      assert.match(updatePage, /three posts newer than the last covered window, all on October 18/, 'update page should document the gap tally');
      assert.match(updatePage, /Turco et al\. \(Communications Biology, 2021/, 'update page should document the organoid verification');
      assert.match(updatePage, /Boretto et al\. \(Nature Cell Biology, 2019/, 'update page should document the endometriosis-organoid verification');
      assert.match(updatePage, /eutopic \(uterine\) endometrium/, 'update page should document the model-fidelity boundary');
      assert.match(updatePage, /9'8" with a 6" ball/, 'update page should document the dunk-rim disclosure');
      assert.match(updatePage, /eight prior dunk-post skips/, 'update page should document the skip-consistency note');
    });

    it('publishes the October 18 endometriosis organoid method disclosure as an attributed method claim with verified literature context', () => {
      for (const required of [
        'endo-organoid-method-disclosure',
        '2111861961394962672',
        '2111865059416949245',
        'https://x.com/bryan_johnson/status/2111861961394962672',
        'https://x.com/bryan_johnson/status/2111865059416949245',
        'https://www.nature.com/articles/s42003-021-02194-y',
        'https://www.nature.com/articles/s41556-019-0360-z',
        'Collected Kate’s period blood yesterday',
        '30 mL to build an organoid',
        'single cell molecular characterization',
        'recreate her biology in a lab dish',
        'Turco et al. (Communications Biology, 2021',
        '87% success rate',
        'Boretto et al. (Nature Cell Biology, 2019',
        'menstrual-flow organoids model the eutopic (uterine) endometrium',
        'whether a menstrual-flow organoid faithfully models Tolo’s lesions is',
        'scale-up from the 7 mL collection',
        'not evidence that a cure or therapy test exists, a collection protocol readers can follow, or medical advice',
        "confidence: 'medium'",
      ]) {
        assert.ok(signalsSource.includes(required), `endo-organoid signal should preserve: ${required}`);
      }

      assert.match(dashboardSectionsSource, /Collected Kate’s period blood[^]*not evidence that a cure or therapy test exists, a collection protocol readers can follow, or medical advice/i, 'timeline should pair the endo-organoid disclosure with its boundary');

      const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
      assert.match(bryanJohnsonSource, /On October 18[^]*organoid[^]*not evidence that a cure or therapy test exists, a collection protocol readers can follow, or medical advice/i, 'bryan-johnson page should record the endo-organoid disclosure with its boundary');

      assert.match(protocolsSource, /30 mL of menstrual blood to build an organoid[^]*Turco et al\. 2021[^]*Boretto et al\. 2019[^]*Not a collection protocol readers can follow or medical advice/, 'health protocol guidance should keep the endo-organoid method in the attributed lane');
      assert.match(protocolsSource, /label: 'Endo organoid method'/, 'health protocol dossier should carry an endo-organoid card');

      assert.match(signalsSource, /Watch whether Johnson publishes the actual intervention[^]*October 18 posts disclosed a first method[^]*Attributed program-intent tracking, not cure evidence or medical advice/, 'watch item should track the disclosed method without converting it to cure evidence');
    });

    it('rotates audit-window and site-content counters for the October 17 pass', () => {
      assert.match(signalsSource, /50 Oct 3–17 posts reviewed last pass via read-only bird user-tweets audit/, 'audit window should carry the demoted October 17 label');
      assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
      assert.match(signalsSource, /3 sources matched last pass · You Can See Everything film record/, 'sources-verified counter should carry the demoted October 17 label');
    assert.match(signalsSource, /\{ date: '2026-10-18', x_post: 3/, 'curated activity should recount the October 18 feed');
    assert.match(signalsSource, /\{ date: '2026-10-17', x_post: 4/, 'curated activity should recount the October 17 feed');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-10-18-sleep-deviation-meme-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /50 posts spanning October 3–17/, 'update page should document the audit window');
    assert.match(updatePage, /four posts newer than the last covered window/, 'update page should document the gap tally');
    assert.match(updatePage, /You Can See Everything/, 'update page should document the film verification');
    assert.match(updatePage, /20,760 likes/, 'update page should document the engagement record');
    assert.match(updatePage, /off the record/, 'update page should document the off-record boundary');
  });

  it('publishes the October 17 sleep-deviation cluster as an attributed consistency-deviation and public-perception claim with verified film context', () => {
    for (const required of [
      'sleep-deviation-meme-cluster',
      '2111486128809517355',
      'https://x.com/bryan_johnson/status/2111486128809517355',
      'https://x.com/paularambles/status/2111347609696952365',
      'https://en.wikipedia.org/wiki/You_Can_See_Everything',
      'I got 4 hr 41 min of sleep',
      'the man who invented going to bed',
      '12,955 likes',
      '20,760 likes, 157 replies, 216 reposts',
      'previous tracked maximum for his own posts was 9,557',
      'AASM/SRS consensus floor of 7 or more hours per night (Watson et al., 2015)',
      'I can’t say what we talked about because it was off the record',
      'Billy Evans, Elizabeth Holmes’s partner',
      'opened in US theaters October 16, 2026',
      'Nathan Fielder and Lance Oppenheim',
      'one short night is not a health event',
      'his own framework treats sleep consistency, not any single night, as the signal',
      'not film criticism this site endorses',
      'not a protocol failure verdict, a sleep recommendation, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `sleep-deviation signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /I got 4 hr 41 min of sleep[^]*not a protocol failure verdict, a sleep recommendation, or medical advice/i, 'timeline should pair the sleep-deviation cluster with its boundary');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 17[^]*You Can See Everything[^]*not a protocol failure verdict, a sleep recommendation, or medical advice/i, 'bryan-johnson page should record the sleep-deviation cluster with its boundary');

    assert.match(protocolsSource, /4 hr 41 min of sleep[^]*AASM\/SRS 7-hour consensus floor[^]*not evidence about the protocol, a sleep recommendation, or medical advice/, 'sleep protocol guidance should keep the deviation in the attributed lane');
    assert.match(protocolsSource, /label: 'Sleep deviation'/, 'sleep protocol dossier should carry a sleep-deviation card');
  });

  it('rotates audit-window and site-content counters for the October 16 pass', () => {
    assert.match(signalsSource, /50 Oct 2–16 posts reviewed last pass via read-only bird user-tweets audit/, 'audit window should carry the demoted October 16 label');
    assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
    assert.match(signalsSource, /3 sources matched last pass · CMAJ 2016 RHR–mortality meta-analysis/, 'sources-verified counter should carry the demoted October 16 label');
    assert.match(signalsSource, /\{ date: '2026-10-16', x_post: 4/, 'curated activity should recount the October 16 feed');
    assert.match(signalsSource, /\{ date: '2026-10-15', x_post: 5/, 'curated activity should recount the October 15 feed');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-10-17-rhr-status-engineering-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /50 posts spanning October 2–16/, 'update page should document the audit window');
    assert.match(updatePage, /nine posts newer than the last covered window/, 'update page should document the gap tally');
    assert.match(updatePage, /CMAJ 2016 meta-analysis/, 'update page should document the RHR-mortality verification');
    assert.match(updatePage, /Skipped as banter, restatement, or chronology/, 'update page should document the skip decisions');
  });

  it('publishes the October 16 RHR status-engineering disclosure as an attributed ideology-and-marketing claim with verified outcome-predictor context', () => {
    for (const required of [
      'rhr-status-engineering-disclosure',
      '2111149094576202049',
      'https://x.com/bryan_johnson/status/2111149094576202049',
      'https://doi.org/10.1503/cmaj.150535',
      'Resting heart is the new thirst trap',
      '207 times',
      '366,220 likes',
      '78.3 million views',
      'I had to break RHR out of esoteric health and into status and social signaling',
      'signal genetic fitness',
      '846 likes, 82 replies',
      '1,246,203 adults, 78,349 deaths',
      'all-cause mortality RR 1.09 (95% CI 1.07–1.12)',
      'RHR >80 bpm at RR 1.45 for all-cause mortality',
      'trim-and-fill corrected all-cause RR 1.04',
      'not recommended in US/European cardiovascular risk-assessment guidelines',
      'self-reported X analytics not independently auditable',
      'not a validated adoption trend, a sleep protocol, a health directive, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `RHR signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /Resting heart is the new thirst trap[^]*not a validated adoption trend, a sleep protocol, a health directive, or medical advice/i, 'timeline should pair the RHR disclosure with its boundary');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 16[^]*cmaj[.]150535[^]*not a validated adoption trend, a sleep protocol, a health directive, or medical advice/i, 'bryan-johnson page should record the RHR disclosure with its boundary');

    const dontDieSource = readFileSync(new URL('../src/content/knowledge/dont-die.md', import.meta.url), 'utf8');
    assert.match(dontDieSource, /On October 16[^]*cmaj[.]150535[^]*not a validated adoption trend, a sleep protocol, a health directive, or medical advice/i, 'dont-die page should record the RHR disclosure with its boundary');

    assert.match(protocolsSource, /Resting heart is the new thirst trap[^]*RR 1[.]09[^]*Not a sleep protocol, a health directive, or medical advice/, 'longevity protocol guidance should keep the RHR disclosure in the attributed lane');
    assert.match(protocolsSource, /label: 'RHR status engineering'/, 'longevity protocol dossier should carry an RHR-disclosure card');
  });

  it('rotates audit-window and site-content counters for the October 14 pass', () => {
    assert.match(signalsSource, /50 Sep 25–Oct 15 posts reviewed last pass via read-only bird user-tweets audit/, 'audit window should carry the demoted October 14 label');
    assert.match(signalsSource, /12 knowledge pages \+ 106 update pages/, 'site content count should include the new update page');
    assert.match(signalsSource, /3 sources matched last pass · NEJM deCODE Iceland actionable-genotype study/, 'sources-verified counter should carry the demoted October 14 label');
    assert.match(signalsSource, /\{ date: '2026-10-15', x_post: 5/, 'curated activity should recount the October 15 feed');
    assert.match(signalsSource, /\{ date: '2026-10-14', x_post: 3/, 'curated activity should recount the October 14 feed');

    const updatePage = readFileSync(new URL('../src/content/updates/2026-10-15-genome-utility-curation.md', import.meta.url), 'utf8');
    assert.match(updatePage, /50 posts spanning September 25–October 15/, 'update page should document the audit window');
    assert.match(updatePage, /last covered post: October 14, 00:51 UTC, the dunk-training protocol video/, 'update page should document the starting point');
    assert.match(updatePage, /three posts newer than the last covered post \(October 14–15\), one substantive/, 'update page should document the gap tally');
    assert.match(updatePage, /NEJM/, 'update page should document the deCODE prevalence verification');
    assert.match(updatePage, /WA HCA/, 'update page should document the WGS evidence-report verification');
    assert.match(updatePage, /Skipped as engagement banter/, 'update page should document the skip decisions');
  });

  it('publishes the October 14 genome-utility admission as an attributed negative result with verified prevalence context', () => {
    for (const required of [
      'genome-actionability-admission',
      '2110438813122359731',
      'https://x.com/bryan_johnson/status/2110438813122359731',
      'https://doi.org/10.1056/NEJMoa2300792',
      'I can’t find a way to use my genome',
      'Fully sequenced in 2012',
      '$7,902 for matched 30x long read + 100x short read',
      'What am I missing?',
      '1,937 likes, 521 replies',
      '57,933 whole-genome-sequenced Icelanders',
      '4.0% (1 in 25) carry at least one actionable genotype',
      'ACMG Secondary Findings v3.0',
      '3.75% of 7,472 genomes',
      '3.5% under SF v3.1',
      '0–12.5% of tested persons',
      'Invitae panel across 71 inherited-cancer genes found no pathogenic variants',
      'carrier screening before pregnancy, pharmacogenomics, and diagnostic contexts for suspected genetic disease operate under different yield math',
      '521-reply suggestion thread was not independently assessed',
      'not a testing recommendation for or against sequencing, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `genome-admission signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /I can’t find a way to use my genome[^]*not a testing recommendation for or against sequencing, or medical advice/i, 'timeline should pair the genome admission with its boundary');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 14[^]*NEJM, 10[.]1056\/NEJMoa2300792[^]*not a testing recommendation for or against sequencing, or medical advice/i, 'bryan-johnson page should record the genome admission with its boundary');

    assert.match(protocolsSource, /I can’t find a way to use my genome[^]*4[.]0% carry an actionable ACMG SF v3[.]0 genotype[^]*Not a testing recommendation for or against sequencing, or medical advice/, 'longevity protocol guidance should keep the genome admission in the attributed lane');
    assert.match(protocolsSource, /label: 'Genome null result'/, 'longevity protocol dossier should carry a genome-admission card');
  });

  it('publishes the October 13 Blue Zones claim as an attributed amplification with verified records and scientific pushback', () => {
    for (const required of [
      'blue-zones-illusion-claim',
      '2110155459781112084',
      'https://x.com/bryan_johnson/status/2110155459781112084',
      'https://x.com/Michael_Easter/status/2084258413157175533',
      'The Blue Zones are an illusion',
      'bad record keeping, pension fraud, and lots of money',
      'Saul Justin Newman',
      '2024 Ig Nobel Prize in Demography',
      'Japan’s 2010 government review found 82%',
      '230,000',
      'Italy’s 1997 pension audit',
      'Costa Rica’s 2008 review found 42%',
      'least vegetables and sweet potatoes in Japan',
      'non-peer-reviewed preprint',
      'Pes, Poulain et al.',
      'Bischoff-Ferrari',
      'Daniela Jopp',
      'not a settled finding that no population exhibits exceptional longevity, a dietary directive, or medical advice',
      "confidence: 'medium'",
    ]) {
      assert.ok(signalsSource.includes(required), `blue-zones signal should preserve: ${required}`);
    }

    assert.match(dashboardSectionsSource, /The Blue Zones are an illusion[^]*not a settled finding that no population exhibits exceptional longevity, a dietary directive, or medical advice/i, 'timeline should pair the Blue Zones claim with its boundary');

    const bryanJohnsonSource = readFileSync(new URL('../src/content/knowledge/bryan-johnson.md', import.meta.url), 'utf8');
    assert.match(bryanJohnsonSource, /On October 13[^]*Ig Nobel[^]*not a settled finding that no population exhibits exceptional longevity, a dietary directive, or medical advice/i, 'bryan-johnson page should record the Blue Zones claim with its boundary');

    assert.match(protocolsSource, /Blue Zones are an illusion[^]*82% of listed centenarians deceased[^]*Not a settled finding that no population exhibits exceptional longevity/, 'longevity protocol guidance should keep the Blue Zones claim in the attributed lane');
    assert.match(protocolsSource, /label: 'Blue Zones claim'/, 'longevity protocol dossier should carry a Blue Zones card');
  });

  it('replaces right-sidebar placeholders with real watch queue, source counts, and curated activity', () => {
    for (const phrase of ['watchQueue', 'sourceCounts', 'curatedActivity', 'Protocol tabs backed']) {
      assert.match(indexSource, new RegExp(phrase), `overview should use real sidebar data: ${phrase}`);
    }
    for (const phrase of ['Enhanced Games follow-up', 'Kate Tolo baseline', 'Microplastics testing', '82 unique tweet URLs', '11 tweets with engagement']) {
      assert.match(signalsSource, new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `signals/sidebar data should include ${phrase}`);
    }
    for (const phrase of ['1 Aug 16 post captured', '9 Aug 18–20 posts captured', '12 knowledge pages + 106 update pages']) {
      assert.match(signalsSource, new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `source counts should include ${phrase}`);
    }
    assert.doesNotMatch(indexSource, /index \* 17|updateCards\[0\]|next curated publish pass/, 'right sidebar should not use deterministic placeholder formulas or newest-card watch copy');
  });

  it('adds source-aware protocol and concept routes for all reference categories', () => {
    for (const file of [conceptsPagePath, nutritionPagePath, sleepPagePath]) {
      assert.ok(existsSync(file), `missing route: ${file.pathname}`);
    }
    for (const category of ['health', 'longevity', 'nutrition', 'sleep']) {
      assert.match(protocolsSource, new RegExp(`category:\\s*['"]${category}['"]`), `protocol data missing ${category}`);
    }
    assert.match(conceptsPageSource, /conceptEntries/, 'concepts route should render curated concept entries');
    assert.match(conceptsPageSource, /Female-specific Blueprint/, 'concepts route should include source-aware concepts without dedicated wiki pages');
    assert.match(nutritionPageSource, /source-aware|not medical advice/i, 'nutrition page should preserve source-aware medical caution');
    assert.match(sleepPageSource, /source-aware|not medical advice/i, 'sleep page should preserve source-aware medical caution');
  });

  it('renders Habits, Longterm, and Don’ts sections on every protocol surface', () => {
    assert.ok(existsSync(protocolSectionComponentPath), 'shared protocol section component should exist');
    for (const label of protocolSectionLabels) {
      assert.ok(protocolSectionComponentSource.includes(`label: '${label}'`), `component should know ${label}`);
      assert.ok(indexSource.includes(label), `overview protocol cards should mention ${label}`);
    }

    for (const [category, pageSource] of [
      ['health', readFileSync(new URL('../src/pages/health/index.astro', import.meta.url), 'utf8')],
      ['longevity', readFileSync(new URL('../src/pages/longevity/index.astro', import.meta.url), 'utf8')],
      ['nutrition', nutritionPageSource],
      ['sleep', sleepPageSource],
    ]) {
      assert.match(protocolsSource, new RegExp(`category:\\s*['"]${category}['"][\\s\\S]*sections:\\s*\\{[\\s\\S]*habits:[\\s\\S]*longterm:[\\s\\S]*donts:`), `${category} protocol should define all required buckets`);
      assert.match(pageSource, /<Protocol(Dossier|Sections)/, `${category} route should render shared protocol bucket/dossier component`);
    }

    assert.match(protocolsSource, /protocolSectionsBySlug/, 'knowledge pages should be able to reuse protocol buckets by slug');
    assert.match(knowledgeShellSource, /protocolSectionsBySlug/, 'knowledge detail pages should render protocol sections when content is protocol-like');
  });
});

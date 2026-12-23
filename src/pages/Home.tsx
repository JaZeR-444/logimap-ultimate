import { Link } from 'react-router-dom';
import { MASTER_DB } from '../data';

const totalShortcuts = Object.values(MASTER_DB).reduce((acc, shortcuts) => acc + shortcuts.length, 0);
const totalApps = Object.keys(MASTER_DB).length;
const totalCategories = Array.from(new Set(Object.keys(MASTER_DB).map(name => name.split(' - ')[0] ?? name))).length;

const workflowSteps = [
  {
    icon: '🎯',
    title: 'Curate Your Packs',
    description: 'Browse the master library and select JaZeR shortcut packs tailored to your workflow.',
    color: '--jazer-cyan',
  },
  {
    icon: '🖱️',
    title: 'Map With Context',
    description: 'Drop shortcuts onto Logitech controls with live previews, layers, and activity logging.',
    color: '--jazer-pink',
  },
  {
    icon: '💾',
    title: 'Save & Ship',
    description: 'Create snapshots, reset quickly, and keep personal mappings in sync across machines.',
    color: '--jazer-purple',
  },
];

const features = [
  {
    icon: '⚡',
    title: 'Instant Mapping',
    description: 'Drag-and-drop interface with real-time previews and intuitive controls.',
    gradient: 'linear-gradient(135deg, var(--jazer-cyan), var(--jazer-blue-mid))',
  },
  {
    icon: '🎨',
    title: 'Visual Studio',
    description: 'See your device at full scale with interactive button overlays and glow effects.',
    gradient: 'linear-gradient(135deg, var(--jazer-pink), var(--jazer-purple))',
  },
  {
    icon: '📚',
    title: 'Curated Library',
    description: 'Thousands of shortcuts organized by app with smart search and filtering.',
    gradient: 'linear-gradient(135deg, var(--jazer-purple), var(--jazer-cyan))',
  },
  {
    icon: '🔄',
    title: 'Profile Sync',
    description: 'Save device profiles as snapshots and export them for use anywhere.',
    gradient: 'linear-gradient(135deg, var(--jazer-yellow), var(--jazer-pink))',
  },
];

export function HomePage() {
  return (
    <div className="home-page">
      {/* Animated background */}
      <div className="home-bg">
        <div className="home-bg__gradient" />
        <div className="home-bg__glow home-bg__glow--1" />
        <div className="home-bg__glow home-bg__glow--2" />
        <div className="home-bg__glow home-bg__glow--3" />
      </div>

      {/* Hero Section */}
      <section className="home-hero">
        <div className="home-hero__badge">
          <span className="home-hero__badge-icon">🚀</span>
          <span>LogiMap Ultimate</span>
        </div>

        <h1 className="home-hero__title">
          <span className="home-hero__title-line">Map Logitech Gear</span>
          <span className="home-hero__title-line home-hero__title-gradient">With JaZeR Precision</span>
        </h1>

        <p className="home-hero__subtitle">
          The definitive macro mapping studio for power users. Orchestrate every button
          on your Logitech peripherals with curated shortcut packs.
        </p>

        <div className="home-hero__actions">
          <Link to="/studio" className="home-hero__btn home-hero__btn--primary">
            <span className="home-hero__btn-icon">🎛️</span>
            Launch Studio
          </Link>
          <Link to="/library" className="home-hero__btn home-hero__btn--secondary">
            <span className="home-hero__btn-icon">📖</span>
            Browse Library
          </Link>
        </div>

        {/* Stats */}
        <div className="home-hero__stats">
          <div className="home-hero__stat">
            <span className="home-hero__stat-value">{totalShortcuts.toLocaleString()}</span>
            <span className="home-hero__stat-label">Curated Shortcuts</span>
          </div>
          <div className="home-hero__stat-divider" />
          <div className="home-hero__stat">
            <span className="home-hero__stat-value">{totalApps}</span>
            <span className="home-hero__stat-label">App Packs</span>
          </div>
          <div className="home-hero__stat-divider" />
          <div className="home-hero__stat">
            <span className="home-hero__stat-value">{totalCategories}</span>
            <span className="home-hero__stat-label">Categories</span>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="home-workflow">
        <div className="home-workflow__header">
          <span className="home-workflow__eyebrow">How It Works</span>
          <h2 className="home-workflow__title">From Zero to Pro in 3 Steps</h2>
        </div>

        <div className="home-workflow__steps">
          {workflowSteps.map((step, i) => (
            <article key={step.title} className="home-workflow__card">
              <div className="home-workflow__card-number">{String(i + 1).padStart(2, '0')}</div>
              <div className="home-workflow__card-icon">{step.icon}</div>
              <h3 className="home-workflow__card-title">{step.title}</h3>
              <p className="home-workflow__card-desc">{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="home-features">
        <div className="home-features__header">
          <span className="home-features__eyebrow">Features</span>
          <h2 className="home-features__title">Designed for Power Users</h2>
        </div>

        <div className="home-features__grid">
          {features.map(feature => (
            <article key={feature.title} className="home-feature">
              <div
                className="home-feature__icon"
                style={{ background: feature.gradient }}
              >
                {feature.icon}
              </div>
              <h3 className="home-feature__title">{feature.title}</h3>
              <p className="home-feature__desc">{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="home-cta">
        <div className="home-cta__content">
          <h2 className="home-cta__title">Ready to Master Your Setup?</h2>
          <p className="home-cta__desc">
            Start configuring your Logitech peripherals today with the most comprehensive mapping studio available.
          </p>
          <Link to="/studio" className="home-cta__btn">
            Get Started →
          </Link>
        </div>
      </section>
    </div>
  );
}

import React, { useState, useMemo, useEffect } from 'react';
import type { ShortcutLibrary, Shortcut } from '../types';
import { Book, Search, X } from '../icons';

type CategorizedShortcut = Shortcut & { app: string; category: string };
type AppFilter = { name: string; category: string; count: number };

interface MasterLibraryViewProps {
  library: ShortcutLibrary;
  onClose: () => void;
}

export const MasterLibraryView: React.FC<MasterLibraryViewProps> = ({ library, onClose }) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeApp, setActiveApp] = useState<string>('all');
  const [focusedShortcut, setFocusedShortcut] = useState<CategorizedShortcut | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const allShortcuts = useMemo<CategorizedShortcut[]>(() => {
    const list: CategorizedShortcut[] = [];
    Object.entries(library).forEach(([app, shortcuts]) => {
      const [category] = app.split(' - ');
      const normalizedCategory = (category || app).trim();
      shortcuts.forEach(sc => list.push({ ...sc, app, category: normalizedCategory }));
    });
    return list;
  }, [library]);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    allShortcuts.forEach(sc => unique.add(sc.category));
    return Array.from(unique).sort();
  }, [allShortcuts]);

  const appFilters = useMemo<AppFilter[]>(() => {
    return Object.entries(library).map(([name, shortcuts]) => {
      const [category] = name.split(' - ');
      return {
        name,
        category: (category || name).trim(),
        count: shortcuts.length,
      };
    });
  }, [library]);

  const filteredApps = useMemo(() => {
    return appFilters.filter(app => activeCategory === 'all' || app.category === activeCategory);
  }, [activeCategory, appFilters]);

  useEffect(() => {
    if (activeApp === 'all') return;
    if (!filteredApps.some(app => app.name === activeApp)) {
      setActiveApp('all');
    }
  }, [activeApp, filteredApps]);

  const normalizedSearch = search.trim().toLowerCase();

  const visibleShortcuts = useMemo(() => {
    return allShortcuts.filter(sc => {
      if (activeCategory !== 'all' && sc.category !== activeCategory) {
        return false;
      }
      if (activeApp !== 'all' && sc.app !== activeApp) {
        return false;
      }
      if (!normalizedSearch) {
        return true;
      }
      return (
        sc.label.toLowerCase().includes(normalizedSearch) ||
        sc.keys.toLowerCase().includes(normalizedSearch) ||
        sc.app.toLowerCase().includes(normalizedSearch)
      );
    });
  }, [activeApp, activeCategory, allShortcuts, normalizedSearch]);

  const groupedShortcuts = useMemo(() => {
    const map = new Map<string, CategorizedShortcut[]>();
    visibleShortcuts.forEach(sc => {
      const bucket = map.get(sc.app);
      if (bucket) {
        bucket.push(sc);
      } else {
        map.set(sc.app, [sc]);
      }
    });
    return Array.from(map.entries());
  }, [visibleShortcuts]);

  useEffect(() => {
    if (!focusedShortcut) return;
    const stillVisible = visibleShortcuts.some(
      sc => sc.id === focusedShortcut.id && sc.app === focusedShortcut.app
    );
    if (!stillVisible) {
      setFocusedShortcut(null);
    }
  }, [focusedShortcut, visibleShortcuts]);

  const stats = useMemo(
    () => [
      { label: 'App packs', value: Object.keys(library).length },
      { label: 'Shortcuts', value: allShortcuts.length },
      { label: 'Categories', value: categories.length },
    ],
    [allShortcuts.length, categories.length, library]
  );

  const activeFilters = [
    ...(activeCategory !== 'all'
      ? [
          {
            id: 'category',
            label: activeCategory,
            onRemove: () => setActiveCategory('all'),
          },
        ]
      : []),
    ...(activeApp !== 'all'
      ? [
          {
            id: 'app',
            label: activeApp,
            onRemove: () => setActiveApp('all'),
          },
        ]
      : []),
    ...(search.trim()
      ? [
          {
            id: 'search',
            label: `Search: ${search.trim()}`,
            onRemove: () => setSearch(''),
          },
        ]
      : []),
  ];

  const clearFilters = () => {
    setSearch('');
    setActiveCategory('all');
    setActiveApp('all');
  };

  return (
    <div className="library-page">
      <div className="library-sheet glass-panel-enhanced">
        <header className="library-sheet__header">
          <div>
            <p className="library-sheet__eyebrow">LogiMap Reference</p>
            <h2 className="library-sheet__title">
              <span className="icon-circle">
                <Book size={18} />
              </span>
              Master shortcut library
            </h2>
            <p className="library-sheet__subtitle">
              Browse every curated JaZeR pack, filter by workflow, and copy mappings without leaving the studio.
            </p>
          </div>
          <div className="library-sheet__header-actions">
            <button type="button" className="btn-outline-cyan" onClick={onClose}>
              Return to studio
            </button>
          </div>
        </header>

        <div className="library-metrics">
          {stats.map(stat => (
            <div key={stat.label} className="library-metrics__card">
              <span className="library-metrics__label">{stat.label}</span>
              <span className="library-metrics__value">{stat.value}</span>
            </div>
          ))}
        </div>

        <div className="library-body">
          <aside className="library-sidebar">
            <div className="library-sidebar__section">
              <div className="library-sidebar__label">Categories</div>
              <div className="library-chip-grid">
                <button
                  type="button"
                  className={`library-chip ${activeCategory === 'all' ? 'library-chip--active' : ''}`}
                  onClick={() => setActiveCategory('all')}
                >
                  All
                </button>
                {categories.map(category => (
                  <button
                    key={category}
                    type="button"
                    className={`library-chip ${activeCategory === category ? 'library-chip--active' : ''}`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="library-sidebar__section library-app-list custom-scrollbar">
              {filteredApps.map(app => (
                <button
                  type="button"
                  key={app.name}
                  className={`library-app ${activeApp === app.name ? 'library-app--active' : ''}`}
                  onClick={() => setActiveApp(prev => (prev === app.name ? 'all' : app.name))}
                >
                  <div>
                    <p className="library-app__title">{app.name}</p>
                    <span className="library-app__category">{app.category}</span>
                  </div>
                  <span className="library-app__count">{app.count}</span>
                </button>
              ))}
            </div>
          </aside>

          <section className="library-main">
            <div className="library-toolbar">
              <div className="library-search">
                <Search size={16} />
                <input
                  autoFocus
                  type="text"
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search shortcuts or apps…"
                />
              </div>
              <div className="library-toolbar__meta">
                Showing <strong>{visibleShortcuts.length}</strong> commands
              </div>
            </div>

            {activeFilters.length > 0 && (
              <div className="library-active-filters">
                {activeFilters.map(filter => (
                  <button
                    type="button"
                    key={filter.id}
                    className="library-active-filters__chip"
                    onClick={filter.onRemove}
                  >
                    <span>{filter.label}</span>
                    <X size={12} />
                  </button>
                ))}
                <button type="button" className="library-active-filters__clear" onClick={clearFilters}>
                  Clear all
                </button>
              </div>
            )}

            {focusedShortcut ? (
              <div className="library-preview">
                <div className="library-preview__eyebrow">{focusedShortcut.category}</div>
                <h3 className="library-preview__title">{focusedShortcut.label}</h3>
                <div className="library-preview__meta">
                  <span>{focusedShortcut.app}</span>
                  <code>{focusedShortcut.keys}</code>
                </div>
                <p className="library-preview__hint">Tip: drag this card back onto the studio canvas to assign it.</p>
              </div>
            ) : (
              <div className="library-preview library-preview--placeholder">
                Hover a shortcut to see its details and copy its key combo.
              </div>
            )}

            {groupedShortcuts.length ? (
              <div className="library-results custom-scrollbar">
                {groupedShortcuts.map(([appName, shortcuts]) => (
                  <article key={appName} className="library-app-card glass-panel">
                    <div className="library-app-card__header">
                      <div>
                        <p className="library-app-card__eyebrow">{shortcuts[0]?.category}</p>
                        <h3 className="library-app-card__title">{appName}</h3>
                      </div>
                      <span className="library-app-card__count">{shortcuts.length} shortcuts</span>
                    </div>
                    <div className="library-app-card__grid">
                      {shortcuts.map(shortcut => (
                        <button
                          type="button"
                          key={shortcut.id}
                          className="library-shortcut"
                          onMouseEnter={() => setFocusedShortcut(shortcut)}
                          onFocus={() => setFocusedShortcut(shortcut)}
                          onBlur={() => setFocusedShortcut(null)}
                        >
                          <span className="library-shortcut__label">{shortcut.label}</span>
                          <code className="library-shortcut__keys">{shortcut.keys}</code>
                        </button>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="library-empty-state">
                <p>No shortcuts match your filters.</p>
                <button type="button" className="btn-outline-cyan" onClick={clearFilters}>
                  Reset filters
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

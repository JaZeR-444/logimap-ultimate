import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MASTER_DB } from '../data';
import type { Mappings, DeviceType, LayerType, ProfileType, Shortcut } from '../types';
import { Book, Layers, Search, X } from '../icons';
import { G502View } from '../components/G502View';
import { G915View } from '../components/G915View';
import { DragGhost } from '../components/DragGhost';
import { MappingContext } from '../context/MappingContext';

type ActiveButtonMeta = { id: string; label: string };
type ScopedShortcut = Shortcut & { appName: string };
type AssignableShortcut = Shortcut & { appName?: string };
type Toast = { id: number; message: string; undo?: () => void };
type ActivityIntent = 'assign' | 'remove' | 'reset' | 'undo';
type ActivityItem = { id: number; title: string; detail: string; timestamp: number; intent: ActivityIntent };
type MappingSnapshot = { id: string; name: string; timestamp: number; data: Mappings };

const ALL_APPS_KEY = '__all__';
const TOTAL_ASSIGNABLE_TARGETS = 37;
const FILTER_PRESETS: { id: string; label: string; app?: string; categories: string[] }[] = [
  { id: 'productivity', label: 'Productivity suite', app: 'Productivity - Notion', categories: ['Productivity'] },
  { id: 'ai', label: 'AI copilots', categories: ['AI'] },
  { id: 'creative', label: 'Creative studio', categories: ['Creative'] },
];

export function StudioPage() {
  const navigate = useNavigate();
  const [library] = useState(MASTER_DB);
  const firstAppKey = useMemo(() => Object.keys(library)[0] ?? ALL_APPS_KEY, [library]);
  const [mappings, setMappings] = useState<Mappings>(() => {
    if (typeof window === 'undefined') {
      return {};
    }
    const savedMap = window.localStorage.getItem('logimap_ult_map');
    if (!savedMap) {
      return {};
    }
    try {
      return JSON.parse(savedMap);
    } catch (error) {
      console.error('Failed to load saved mappings', error);
      return {};
    }
  });
  const initialApp = useMemo(() => {
    if (typeof window === 'undefined') return firstAppKey;
    return window.localStorage.getItem('logimap_last_app') ?? firstAppKey;
  }, [firstAppKey]);
  const [selectedApp, setSelectedApp] = useState<string>(initialApp);
  const [device, setDevice] = useState<DeviceType>('g502');
  const [layer, setLayer] = useState<LayerType>('std');
  const [profile, setProfile] = useState<ProfileType>('m1');
  const [activeButton, setActiveButton] = useState<ActiveButtonMeta | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [onlyAssigned, setOnlyAssigned] = useState(false);
  const [previewShortcut, setPreviewShortcut] = useState<ScopedShortcut | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastTimers = useRef<Record<number, number>>({});
  const [activityLog, setActivityLog] = useState<ActivityItem[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = window.localStorage.getItem('logimap_activity');
    if (!saved) return [];
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error('Failed to parse activity log', error);
      return [];
    }
  });
  const [snapshots, setSnapshots] = useState<MappingSnapshot[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = window.localStorage.getItem('logimap_snapshots');
    if (!saved) return [];
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error('Failed to parse snapshots', error);
      return [];
    }
  });
  const [snapshotSelectValue, setSnapshotSelectValue] = useState<string>('');

  // Collapsible sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Drag state for ghost preview
  const [draggingShortcut, setDraggingShortcut] = useState<ScopedShortcut | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem('logimap_ult_map', JSON.stringify(mappings));
    const timestamp = Date.now();
    window.localStorage.setItem('logimap_saved_at', String(timestamp));
  }, [mappings]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem('logimap_last_app', selectedApp);
  }, [selectedApp]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem('logimap_activity', JSON.stringify(activityLog.slice(0, 10)));
  }, [activityLog]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem('logimap_snapshots', JSON.stringify(snapshots.slice(0, 10)));
  }, [snapshots]);

  const savedAt =
    typeof window === 'undefined'
      ? null
      : (() => {
        const stored = window.localStorage.getItem('logimap_saved_at');
        return stored ? Number(stored) : null;
      })();

  const mappingCount = useMemo(() => Object.keys(mappings).length, [mappings]);
  const completionRate = useMemo(() => {
    if (!TOTAL_ASSIGNABLE_TARGETS) return 0;
    return Math.min(100, Math.round((mappingCount / TOTAL_ASSIGNABLE_TARGETS) * 100));
  }, [mappingCount]);
  const savedAtLabel = useMemo(() => {
    if (!savedAt) return 'Not saved yet';
    return new Date(savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }, [savedAt]);

  const assignmentsByShortcut = useMemo(() => {
    const map = new Map<string, string[]>();
    Object.entries(mappings).forEach(([buttonId, shortcut]) => {
      if (!shortcut) return;
      const bucket = map.get(shortcut.id);
      if (bucket) {
        bucket.push(buttonId);
      } else {
        map.set(shortcut.id, [buttonId]);
      }
    });
    return map;
  }, [mappings]);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    Object.keys(library).forEach(name => {
      const [category] = name.split(' - ');
      unique.add((category || name).trim());
    });
    return Array.from(unique).sort();
  }, [library]);

  const toggleCategory = useCallback((category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category) ? prev.filter(cat => cat !== category) : [...prev, category]
    );
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
    const timer = toastTimers.current[id];
    if (timer) {
      clearTimeout(timer);
      delete toastTimers.current[id];
    }
  }, []);

  const pushToast = useCallback(
    (message: string, undo?: () => void) => {
      const id = Date.now() + Math.random();
      setToasts(prev => [...prev, { id, message, undo }]);
      if (typeof window !== 'undefined') {
        const timeoutId = window.setTimeout(() => removeToast(id), 4500);
        toastTimers.current[id] = timeoutId;
      }
    },
    [removeToast]
  );

  useEffect(() => {
    const timers = toastTimers.current;
    return () => {
      Object.values(timers).forEach(timerId => clearTimeout(timerId));
    };
  }, []);

  const logActivity = useCallback((entry: { title: string; detail: string; intent: ActivityIntent }) => {
    setActivityLog(prev => {
      const nextEntry: ActivityItem = {
        id: Date.now() + Math.random(),
        timestamp: Date.now(),
        ...entry,
      };
      return [nextEntry, ...prev].slice(0, 8);
    });
  }, []);

  const performAssignment = useCallback(
    (sc: AssignableShortcut, targetButton: ActiveButtonMeta) => {
      const buttonId = targetButton.id;
      const previousShortcut = mappings[buttonId];
      const plainShortcut: Shortcut = { id: sc.id, label: sc.label, keys: sc.keys };

      setMappings(prev => ({ ...prev, [buttonId]: plainShortcut }));
      setActiveButton(prev => (prev?.id === buttonId ? null : prev));

      logActivity({
        title: 'Shortcut assigned',
        detail: `${sc.label} -> ${targetButton.label}`,
        intent: 'assign',
      });
      pushToast(`Assigned "${sc.label}" to ${targetButton.label}`, () => {
        setMappings(prev => {
          if (previousShortcut) {
            return { ...prev, [buttonId]: previousShortcut };
          }
          const next = { ...prev };
          delete next[buttonId];
          return next;
        });
        logActivity({
          title: 'Assignment undone',
          detail: `${sc.label} removed from ${targetButton.label}`,
          intent: 'undo',
        });
      });
    },
    [logActivity, mappings, pushToast]
  );

  const handleShortcutDrop = useCallback(
    (target: ActiveButtonMeta, shortcut: Shortcut) => {
      performAssignment(shortcut, target);
    },
    [performAssignment]
  );

  const saveSnapshot = useCallback(() => {
    if (!mappingCount) return;
    if (typeof window === 'undefined') return;
    const proposedName = `Snapshot ${snapshots.length + 1}`;
    const name = window.prompt('Name this snapshot', proposedName);
    if (!name) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    const entry: MappingSnapshot = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: trimmed,
      timestamp: Date.now(),
      data: { ...mappings },
    };
    setSnapshots(prev => [entry, ...prev].slice(0, 8));
    pushToast(`Saved snapshot "${trimmed}"`);
  }, [mappingCount, mappings, pushToast, snapshots]);

  const restoreSnapshot = useCallback(
    (snapshotId: string) => {
      const target = snapshots.find(s => s.id === snapshotId);
      if (!target) return;
      setMappings({ ...target.data });
      setSnapshotSelectValue('');
      logActivity({
        title: 'Snapshot restored',
        detail: `Reverted to "${target.name}"`,
        intent: 'undo',
      });
      pushToast(`Restored snapshot "${target.name}"`);
    },
    [logActivity, pushToast, snapshots]
  );

  const applyFilterPreset = useCallback((presetId: string) => {
    const preset = FILTER_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    if (preset.app) {
      setSelectedApp(preset.app);
    } else {
      setSelectedApp(ALL_APPS_KEY);
    }
    setSelectedCategories([...(preset.categories ?? [])]);
  }, []);

  const assignableApps = useMemo(() => {
    const baseApps = selectedApp === ALL_APPS_KEY ? Object.keys(library) : [selectedApp];
    if (!selectedCategories.length) {
      return baseApps;
    }
    const normalized = selectedCategories.map(cat => cat.toLowerCase());
    return baseApps.filter(appName => {
      const haystack = appName.toLowerCase();
      return normalized.every(cat => haystack.includes(cat));
    });
  }, [library, selectedApp, selectedCategories]);

  const filteredShortcuts: ScopedShortcut[] = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    return assignableApps
      .flatMap(appName => (library[appName] || []).map(sc => ({ ...sc, appName })))
      .filter(scoped => {
        if (onlyAssigned && !assignmentsByShortcut.has(scoped.id)) {
          return false;
        }
        if (!normalizedSearch) return true;
        return (
          scoped.label.toLowerCase().includes(normalizedSearch) ||
          scoped.keys.toLowerCase().includes(normalizedSearch)
        );
      });
  }, [assignableApps, library, searchTerm, onlyAssigned, assignmentsByShortcut]);

  const handleDeviceButtonToggle = useCallback(
    (id: string, label: string) => {
      setActiveButton(prev => (prev?.id === id ? null : { id, label }));
      setPreviewShortcut(null);
    },
    []
  );

  const handleShortcutSelect = (sc: ScopedShortcut) => {
    if (!activeButton) {
      setPreviewShortcut(sc);
      return;
    }
    performAssignment(sc, activeButton);
  };

  const handleClearMapping = () => {
    if (!activeButton) return;
    const targetButton = activeButton;
    const existing = mappings[targetButton.id];
    if (!existing) return;
    const buttonId = targetButton.id;

    setMappings(prev => {
      const next = { ...prev };
      delete next[buttonId];
      return next;
    });

    logActivity({
      title: 'Mapping removed',
      detail: `${existing.label} cleared from ${targetButton.label}`,
      intent: 'remove',
    });

    pushToast(`Removed "${existing.label}" from ${targetButton.label}`, () => {
      setMappings(prev => ({ ...prev, [buttonId]: existing }));
      logActivity({
        title: 'Removal undone',
        detail: `${existing.label} restored on ${targetButton.label}`,
        intent: 'undo',
      });
    });
  };

  const handleResetMappings = useCallback(() => {
    if (!mappingCount) return;
    if (typeof window !== 'undefined') {
      const confirmed = window.confirm('Clear all saved mappings?');
      if (!confirmed) return;
    }
    const snapshot = { ...mappings };
    setMappings({});
    logActivity({
      title: 'All mappings cleared',
      detail: `${mappingCount} assignments removed`,
      intent: 'reset',
    });
    pushToast('Cleared all mappings', () => {
      setMappings(snapshot);
      logActivity({
        title: 'Reset undone',
        detail: 'Previous mappings restored',
        intent: 'undo',
      });
    });
  }, [logActivity, mappingCount, mappings, pushToast]);

  const clearFilters = useCallback(() => {
    setSelectedCategories([]);
    setSearchTerm('');
    setOnlyAssigned(false);
  }, []);

  const readyToAssign = Boolean(activeButton);
  const activeAssignment = activeButton ? mappings[activeButton.id] : null;

  const mappingContextValue = useMemo(
    () => ({
      mappingCount,
      totalTargets: TOTAL_ASSIGNABLE_TARGETS,
      lastSavedLabel: savedAtLabel,
      onSaveSnapshot: mappingCount ? saveSnapshot : undefined,
    }),
    [mappingCount, savedAtLabel, saveSnapshot]
  );

  return (
    <MappingContext.Provider value={mappingContextValue}>
      <div className="studio-fullscreen">
        {/* Collapsible Sidebar */}
        <aside className={`studio-sidebar ${sidebarOpen ? 'studio-sidebar--open' : 'studio-sidebar--closed'}`}>
          <div className="sidebar-header">
            <h2 className="sidebar-title">Shortcut Library</h2>
            <button
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
          </div>

          {/* Stats bar */}
          <div className="sidebar-stats">
            <div className="sidebar-stat">
              <span className="sidebar-stat__value">{mappingCount}</span>
              <span className="sidebar-stat__label">/{TOTAL_ASSIGNABLE_TARGETS} mapped</span>
            </div>
            <div className="sidebar-stat__progress">
              <div style={{ width: `${completionRate}%` }} />
            </div>
          </div>

          {/* App selector */}
          <div className="sidebar-section">
            <label className="sidebar-label">App Pack</label>
            <select
              className="sidebar-select"
              value={selectedApp}
              onChange={e => setSelectedApp(e.target.value)}
            >
              <option value={ALL_APPS_KEY}>All apps</option>
              {Object.keys(library).map(appName => (
                <option key={appName} value={appName}>{appName}</option>
              ))}
            </select>
          </div>

          {/* Search */}
          <div className="sidebar-section">
            <div className="sidebar-search">
              <Search size={14} />
              <input
                type="text"
                placeholder="Search shortcuts..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Category filters */}
          <div className="sidebar-section">
            <label className="sidebar-label">Categories</label>
            <div className="sidebar-chips">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => toggleCategory(category)}
                  className={`sidebar-chip ${selectedCategories.includes(category) ? 'sidebar-chip--active' : ''}`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Presets */}
          <div className="sidebar-section">
            <label className="sidebar-label">Quick Presets</label>
            <div className="sidebar-chips">
              {FILTER_PRESETS.map(preset => (
                <button
                  key={preset.id}
                  className="sidebar-chip sidebar-chip--preset"
                  onClick={() => applyFilterPreset(preset.id)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Assigned only toggle */}
          <div className="sidebar-section sidebar-toggle-row">
            <span>Show assigned only</span>
            <button
              className={`toggle-switch ${onlyAssigned ? 'toggle-switch--on' : ''}`}
              onClick={() => setOnlyAssigned(prev => !prev)}
            >
              <span />
            </button>
          </div>

          {/* Shortcut list */}
          <div className="sidebar-shortcuts custom-scrollbar">
            {filteredShortcuts.length ? (
              filteredShortcuts.map(sc => {
                const assignedCount = assignmentsByShortcut.get(sc.id)?.length ?? 0;
                const isAssignedToActive = readyToAssign && activeAssignment?.id === sc.id;
                return (
                  <div
                    key={`${sc.appName}-${sc.id}`}
                    onClick={() => handleShortcutSelect(sc)}
                    onMouseEnter={() => setPreviewShortcut(sc)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => { if (e.key === 'Enter') handleShortcutSelect(sc); }}
                    draggable
                    onDragStart={e => {
                      e.dataTransfer.setData('application/json', JSON.stringify(sc));
                      e.dataTransfer.effectAllowed = 'copy';
                      setDraggingShortcut(sc);
                    }}
                    onDragEnd={() => setDraggingShortcut(null)}
                    className={`sidebar-shortcut ${readyToAssign ? 'sidebar-shortcut--ready' : ''} ${isAssignedToActive ? 'sidebar-shortcut--active' : ''}`}
                  >
                    <div className="sidebar-shortcut__app">{sc.appName}</div>
                    <div className="sidebar-shortcut__label">{sc.label}</div>
                    <div className="sidebar-shortcut__keys">{sc.keys}</div>
                    {assignedCount > 0 && (
                      <span className="sidebar-shortcut__badge">Assigned ×{assignedCount}</span>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="sidebar-empty">
                <p>No shortcuts match your filters.</p>
                <button onClick={clearFilters}>Reset filters</button>
              </div>
            )}
          </div>

          {/* Quick actions */}
          <div className="sidebar-actions">
            <button className="sidebar-action" onClick={() => navigate('/library')}>
              <Book size={14} /> Full Library
            </button>
            <button className="sidebar-action" onClick={saveSnapshot} disabled={!mappingCount}>
              Save Snapshot
            </button>
            <select
              className="sidebar-action-select"
              value={snapshotSelectValue}
              onChange={e => {
                const id = e.target.value;
                setSnapshotSelectValue(id);
                if (id) restoreSnapshot(id);
              }}
            >
              <option value="">Load snapshot…</option>
              {snapshots.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
        </aside>

        {/* Main device studio area */}
        <main className="studio-main">
          {/* Top bar */}
          <header className="studio-topbar">
            {!sidebarOpen && (
              <button
                className="topbar-menu-btn"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
              >
                <Layers size={18} />
                <span>Library</span>
              </button>
            )}

            <div className="topbar-device-switcher">
              <button
                onClick={() => setDevice('g502')}
                className={`topbar-device-btn ${device === 'g502' ? 'topbar-device-btn--active' : ''}`}
              >
                Mouse
              </button>
              <button
                onClick={() => setDevice('g915')}
                className={`topbar-device-btn ${device === 'g915' ? 'topbar-device-btn--active' : ''}`}
              >
                Keyboard
              </button>
            </div>

            <div className="topbar-mode-switcher">
              {device === 'g502' ? (
                <>
                  <button
                    onClick={() => setLayer('std')}
                    className={`topbar-mode-btn ${layer === 'std' ? 'topbar-mode-btn--active' : ''}`}
                  >
                    STD
                  </button>
                  <button
                    onClick={() => setLayer('shift')}
                    className={`topbar-mode-btn ${layer === 'shift' ? 'topbar-mode-btn--active' : ''}`}
                  >
                    G-Shift
                  </button>
                </>
              ) : (
                (['m1', 'm2', 'm3'] as const).map(m => (
                  <button
                    key={m}
                    onClick={() => setProfile(m)}
                    className={`topbar-mode-btn ${profile === m ? 'topbar-mode-btn--active' : ''}`}
                  >
                    {m.toUpperCase()}
                  </button>
                ))
              )}
            </div>

            <div className="topbar-status">
              <span className="topbar-status__count">{mappingCount}/{TOTAL_ASSIGNABLE_TARGETS}</span>
              <span className="topbar-status__label">Saved {savedAtLabel}</span>
            </div>

            <button
              className="topbar-reset-btn"
              onClick={handleResetMappings}
              disabled={!mappingCount}
            >
              Reset All
            </button>
          </header>

          {/* Device canvas - fullscreen */}
          <div className="studio-canvas">
            {device === 'g502' ? (
              <G502View
                layer={layer}
                mappings={mappings}
                activeBtn={activeButton?.id ?? null}
                onBtnClick={handleDeviceButtonToggle}
                onShortcutDrop={handleShortcutDrop}
              />
            ) : (
              <G915View
                profile={profile}
                mappings={mappings}
                activeBtn={activeButton?.id ?? null}
                onBtnClick={handleDeviceButtonToggle}
                onShortcutDrop={handleShortcutDrop}
              />
            )}

            {/* Active button info overlay */}
            {activeButton && (
              <div className="studio-active-info">
                <div className="studio-active-info__header">
                  <span className="studio-active-info__label">Selected: {activeButton.label}</span>
                  {activeAssignment && (
                    <button className="studio-active-info__clear" onClick={handleClearMapping}>
                      Clear
                    </button>
                  )}
                </div>
                {activeAssignment ? (
                  <div className="studio-active-info__mapping">
                    <span>{activeAssignment.label}</span>
                    <code>{activeAssignment.keys}</code>
                  </div>
                ) : (
                  <p className="studio-active-info__hint">
                    {readyToAssign ? 'Click a shortcut from the library to assign' : 'No shortcut assigned'}
                  </p>
                )}
              </div>
            )}

            {/* Preview card */}
            {previewShortcut && !activeButton && (
              <div className="studio-preview">
                <div className="studio-preview__app">{previewShortcut.appName}</div>
                <div className="studio-preview__label">{previewShortcut.label}</div>
                <code className="studio-preview__keys">{previewShortcut.keys}</code>
              </div>
            )}
          </div>
        </main>

        {/* Toast notifications */}
        {!!toasts.length && (
          <div className="studio-toasts">
            {toasts.map(toast => (
              <div key={toast.id} className="studio-toast">
                <span>{toast.message}</span>
                {toast.undo && (
                  <button onClick={() => { toast.undo?.(); removeToast(toast.id); }}>Undo</button>
                )}
                <button onClick={() => removeToast(toast.id)} aria-label="Dismiss">
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Drag ghost preview */}
        <DragGhost shortcut={draggingShortcut} appName={draggingShortcut?.appName} />
      </div>
    </MappingContext.Provider>
  );
}

import React, { useState } from 'react';
import type { Shortcut } from '../types';

interface DeviceButtonProps {
  id: string;
  label: string;
  active: boolean;
  assignedShortcut?: Shortcut;
  onClick: (id: string, label: string) => void;
  onShortcutDrop?: (target: { id: string; label: string }, shortcut: Shortcut) => void;
  style?: React.CSSProperties;
  className?: string;
}

export const DeviceButton: React.FC<DeviceButtonProps> = ({
  id,
  label,
  active,
  assignedShortcut,
  onClick,
  onShortcutDrop,
  style,
  className = ""
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const hasAssignment = Boolean(assignedShortcut);

  const handleDragOver = (event: React.DragEvent) => {
    if (!onShortcutDrop) return;
    if (event.dataTransfer.types.includes('application/json')) {
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      setIsDragOver(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (event: React.DragEvent) => {
    setIsDragOver(false);
    if (!onShortcutDrop) return;
    if (!event.dataTransfer.types.includes('application/json')) return;
    event.preventDefault();
    const payload = event.dataTransfer.getData('application/json');
    if (!payload) return;
    try {
      const shortcut = JSON.parse(payload) as Shortcut;
      onShortcutDrop({ id, label }, shortcut);
    } catch (error) {
      console.error('Failed to parse dropped shortcut', error);
    }
  };

  return (
    <div
      onClick={() => onClick(id, label)}
      onDragOver={handleDragOver}
      onDragEnter={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`device-btn ${active ? 'device-btn--active' : ''} ${hasAssignment ? 'device-btn--assigned' : ''} ${isDragOver ? 'device-btn--drop-target' : ''} ${className}`}
      style={style}
      title={assignedShortcut ? `${assignedShortcut.label} (${assignedShortcut.keys})` : label}
    >
      {/* Glow ring for active state */}
      {active && <div className="device-btn__glow" />}

      {/* Drop zone indicator */}
      {isDragOver && <div className="device-btn__drop-indicator" />}

      {/* Button content */}
      <div className="device-btn__content">
        <span className="device-btn__label">{label}</span>
        {assignedShortcut && (
          <div className="device-btn__keys">
            {assignedShortcut.keys}
          </div>
        )}
      </div>

      {/* Assignment indicator dot */}
      {hasAssignment && !active && (
        <div className="device-btn__indicator" />
      )}
    </div>
  );
};

import React from 'react';
import type { Mappings, Shortcut } from '../types';
import { DeviceButton } from './DeviceButton';
import g502Image from '../assets/g502-top.png';

interface G502ViewProps {
  layer: 'std' | 'shift';
  mappings: Mappings;
  activeBtn: string | null;
  onBtnClick: (id: string, label: string) => void;
  onShortcutDrop?: (target: { id: string; label: string }, shortcut: Shortcut) => void;
}

export const G502View: React.FC<G502ViewProps> = ({ layer, mappings, activeBtn, onBtnClick, onShortcutDrop }) => {
  const buttons = [
    { id: 'lmb', label: 'L Click', style: { top: '6%', left: '26%', width: '70px', height: '90px', borderRadius: '12px 35px 0 0' } },
    { id: 'rmb', label: 'R Click', style: { top: '6%', right: '26%', width: '70px', height: '90px', borderRadius: '35px 12px 0 0' } },
    { id: 'mmb', label: 'Mid', style: { top: '10%', left: '50%', transform: 'translateX(-50%)', width: '28px', height: '55px' } },
    { id: 'g9', label: 'G9', style: { top: '26%', left: '50%', transform: 'translateX(-50%)', width: '28px', height: '28px' } },
    { id: 'g8', label: 'G8', style: { top: '14%', left: '12%', width: '36px', height: '40px' } },
    { id: 'g7', label: 'G7', style: { top: '26%', left: '12%', width: '36px', height: '40px' } },
    { id: 'g5', label: 'G5', style: { top: '40%', left: '4%', width: '36px', height: '55px', borderRadius: '12px 0 0 12px' } },
    { id: 'g4', label: 'G4', style: { top: '55%', left: '4%', width: '36px', height: '55px', borderRadius: '12px 0 0 12px' } },
    { id: 'shift', label: 'Sniper', style: { top: '36%', left: '-1%', width: '28px', height: '42px' } },
    { id: 'wl', label: '⟵', style: { top: '3%', left: '42%', width: '18px', height: '22px' } },
    { id: 'wr', label: '⟶', style: { top: '3%', right: '42%', width: '18px', height: '22px' } },
  ];

  return (
    <div className="device-view device-view--mouse">
      {/* Ambient glow background */}
      <div className="device-view__ambient" />

      {/* Device image */}
      <img
        src={g502Image}
        alt="Logitech G502 Lightspeed"
        className="device-view__image"
        draggable={false}
      />

      {/* Button overlay container */}
      <div className="device-view__buttons">
        {buttons.map(btn => {
          const uniqueId = `${layer}-${btn.id}`;
          return (
            <DeviceButton
              key={uniqueId}
              id={uniqueId}
              label={btn.label}
              style={btn.style}
              active={activeBtn === uniqueId}
              assignedShortcut={mappings[uniqueId]}
              onClick={onBtnClick}
              onShortcutDrop={onShortcutDrop}
            />
          );
        })}
      </div>

      {/* Device info badge */}
      <div className="device-view__badge">
        <span className="device-view__badge-device">G502 Lightspeed</span>
        <span className="device-view__badge-layer">{layer === 'std' ? 'Standard' : 'G-Shift'}</span>
      </div>
    </div>
  );
};

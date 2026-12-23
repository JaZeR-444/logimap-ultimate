import React from 'react';
import type { Mappings, Shortcut } from '../types';
import { KeyboardKey } from './KeyboardKey';

type KeyDef = {
  id: string;
  label: string;
  size?: '1u' | '1.25u' | '1.5u' | '1.75u' | '2u' | '2.25u' | '2.75u' | 'space';
  variant?: 'normal' | 'gkey' | 'fn' | 'media' | 'modifier';
};

interface G915ViewProps {
  profile: 'm1' | 'm2' | 'm3';
  mappings: Mappings;
  activeBtn: string | null;
  onBtnClick: (id: string, label: string) => void;
  onShortcutDrop?: (target: { id: string; label: string }, shortcut: Shortcut) => void;
}

// G-Keys on the left side
const gKeys: KeyDef[] = [
  { id: 'g1', label: 'G1', variant: 'gkey' },
  { id: 'g2', label: 'G2', variant: 'gkey' },
  { id: 'g3', label: 'G3', variant: 'gkey' },
  { id: 'g4', label: 'G4', variant: 'gkey' },
  { id: 'g5', label: 'G5', variant: 'gkey' },
];

// Function row
const fnRow: KeyDef[] = [
  { id: 'esc', label: 'Esc', variant: 'fn' },
  { id: 'f1', label: 'F1', variant: 'fn' },
  { id: 'f2', label: 'F2', variant: 'fn' },
  { id: 'f3', label: 'F3', variant: 'fn' },
  { id: 'f4', label: 'F4', variant: 'fn' },
  { id: 'f5', label: 'F5', variant: 'fn' },
  { id: 'f6', label: 'F6', variant: 'fn' },
  { id: 'f7', label: 'F7', variant: 'fn' },
  { id: 'f8', label: 'F8', variant: 'fn' },
  { id: 'f9', label: 'F9', variant: 'fn' },
  { id: 'f10', label: 'F10', variant: 'fn' },
  { id: 'f11', label: 'F11', variant: 'fn' },
  { id: 'f12', label: 'F12', variant: 'fn' },
];

// Number row
const numRow: KeyDef[] = [
  { id: 'grave', label: '`' },
  { id: '1', label: '1' },
  { id: '2', label: '2' },
  { id: '3', label: '3' },
  { id: '4', label: '4' },
  { id: '5', label: '5' },
  { id: '6', label: '6' },
  { id: '7', label: '7' },
  { id: '8', label: '8' },
  { id: '9', label: '9' },
  { id: '0', label: '0' },
  { id: 'minus', label: '-' },
  { id: 'equals', label: '=' },
  { id: 'backspace', label: '⌫', size: '2u', variant: 'modifier' },
];

// Top letter row (QWERTY)
const topRow: KeyDef[] = [
  { id: 'tab', label: 'Tab', size: '1.5u', variant: 'modifier' },
  { id: 'q', label: 'Q' },
  { id: 'w', label: 'W' },
  { id: 'e', label: 'E' },
  { id: 'r', label: 'R' },
  { id: 't', label: 'T' },
  { id: 'y', label: 'Y' },
  { id: 'u', label: 'U' },
  { id: 'i', label: 'I' },
  { id: 'o', label: 'O' },
  { id: 'p', label: 'P' },
  { id: 'lbracket', label: '[' },
  { id: 'rbracket', label: ']' },
  { id: 'backslash', label: '\\', size: '1.5u' },
];

// Home row (ASDF)
const homeRow: KeyDef[] = [
  { id: 'caps', label: 'Caps', size: '1.75u', variant: 'modifier' },
  { id: 'a', label: 'A' },
  { id: 's', label: 'S' },
  { id: 'd', label: 'D' },
  { id: 'f', label: 'F' },
  { id: 'g', label: 'G' },
  { id: 'h', label: 'H' },
  { id: 'j', label: 'J' },
  { id: 'k', label: 'K' },
  { id: 'l', label: 'L' },
  { id: 'semicolon', label: ';' },
  { id: 'quote', label: "'" },
  { id: 'enter', label: 'Enter', size: '2.25u', variant: 'modifier' },
];

// Bottom letter row (ZXCV)
const bottomRow: KeyDef[] = [
  { id: 'lshift', label: 'Shift', size: '2.25u', variant: 'modifier' },
  { id: 'z', label: 'Z' },
  { id: 'x', label: 'X' },
  { id: 'c', label: 'C' },
  { id: 'v', label: 'V' },
  { id: 'b', label: 'B' },
  { id: 'n', label: 'N' },
  { id: 'm', label: 'M' },
  { id: 'comma', label: ',' },
  { id: 'period', label: '.' },
  { id: 'slash', label: '/' },
  { id: 'rshift', label: 'Shift', size: '2.75u', variant: 'modifier' },
];

// Space row
const spaceRow: KeyDef[] = [
  { id: 'lctrl', label: 'Ctrl', size: '1.25u', variant: 'modifier' },
  { id: 'lwin', label: '⊞', size: '1.25u', variant: 'modifier' },
  { id: 'lalt', label: 'Alt', size: '1.25u', variant: 'modifier' },
  { id: 'space', label: '', size: 'space' },
  { id: 'ralt', label: 'Alt', size: '1.25u', variant: 'modifier' },
  { id: 'fn', label: 'Fn', size: '1.25u', variant: 'modifier' },
  { id: 'menu', label: '☰', size: '1.25u', variant: 'modifier' },
  { id: 'rctrl', label: 'Ctrl', size: '1.25u', variant: 'modifier' },
];

const profileLabels = { m1: 'Profile 1', m2: 'Profile 2', m3: 'Profile 3' };

export const G915View: React.FC<G915ViewProps> = ({
  profile,
  mappings,
  activeBtn,
  onBtnClick,
  onShortcutDrop
}) => {
  const renderKey = (key: KeyDef) => {
    const uniqueId = `${profile}-${key.id}`;
    return (
      <KeyboardKey
        key={uniqueId}
        id={uniqueId}
        label={key.label}
        size={key.size}
        variant={key.variant}
        active={activeBtn === uniqueId}
        assignedShortcut={mappings[uniqueId]}
        onClick={onBtnClick}
        onShortcutDrop={onShortcutDrop}
      />
    );
  };

  return (
    <div className="keyboard-view">
      {/* Ambient glow background */}
      <div className="keyboard-view__ambient" />

      {/* Profile indicator tabs */}
      <div className="keyboard-view__profiles">
        {(['m1', 'm2', 'm3'] as const).map(m => (
          <div
            key={m}
            className={`keyboard-view__profile ${profile === m ? 'keyboard-view__profile--active' : ''}`}
          >
            {m.toUpperCase()}
          </div>
        ))}
      </div>

      {/* Main keyboard layout */}
      <div className="keyboard-view__board">
        {/* G-Keys column */}
        <div className="keyboard-view__gkeys">
          {gKeys.map(renderKey)}
        </div>

        {/* Main keyboard section */}
        <div className="keyboard-view__main">
          {/* Function row */}
          <div className="keyboard-view__row keyboard-view__row--fn">
            {fnRow.map(renderKey)}
          </div>

          {/* Number row */}
          <div className="keyboard-view__row">
            {numRow.map(renderKey)}
          </div>

          {/* QWERTY row */}
          <div className="keyboard-view__row">
            {topRow.map(renderKey)}
          </div>

          {/* Home row */}
          <div className="keyboard-view__row">
            {homeRow.map(renderKey)}
          </div>

          {/* Bottom row */}
          <div className="keyboard-view__row">
            {bottomRow.map(renderKey)}
          </div>

          {/* Space row */}
          <div className="keyboard-view__row">
            {spaceRow.map(renderKey)}
          </div>
        </div>
      </div>

      {/* Device info badge */}
      <div className="keyboard-view__badge">
        <span className="keyboard-view__badge-device">G915 Lightspeed</span>
        <span className="keyboard-view__badge-layer">{profileLabels[profile]}</span>
      </div>
    </div>
  );
};

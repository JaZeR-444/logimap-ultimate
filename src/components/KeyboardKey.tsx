import React, { useState } from 'react';
import type { Shortcut } from '../types';

type KeySize = '1u' | '1.25u' | '1.5u' | '1.75u' | '2u' | '2.25u' | '2.75u' | 'space' | 'iso' | 'num0';

interface KeyboardKeyProps {
    id: string;
    label: string;
    size?: KeySize;
    active: boolean;
    assignedShortcut?: Shortcut;
    onClick: (id: string, label: string) => void;
    onShortcutDrop?: (target: { id: string; label: string }, shortcut: Shortcut) => void;
    variant?: 'normal' | 'gkey' | 'fn' | 'media' | 'modifier';
}

// Width multipliers for different key sizes (relative to 1u = 1)
const sizeWidths: Record<KeySize, number> = {
    '1u': 1,
    '1.25u': 1.25,
    '1.5u': 1.5,
    '1.75u': 1.75,
    '2u': 2,
    '2.25u': 2.25,
    '2.75u': 2.75,
    'space': 6.25,
    'iso': 1.25, // ISO Enter is special
    'num0': 2,
};

export const KeyboardKey: React.FC<KeyboardKeyProps> = ({
    id,
    label,
    size = '1u',
    active,
    assignedShortcut,
    onClick,
    onShortcutDrop,
    variant = 'normal',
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

    const widthMultiplier = sizeWidths[size] ?? 1;
    const keyWidth = Math.round(widthMultiplier * 44); // 44px base unit

    return (
        <button
            type="button"
            onClick={() => onClick(id, label)}
            onDragOver={handleDragOver}
            onDragEnter={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`kb-key kb-key--${variant} ${active ? 'kb-key--active' : ''} ${hasAssignment ? 'kb-key--assigned' : ''} ${isDragOver ? 'kb-key--drop-target' : ''}`}
            style={{ width: `${keyWidth}px` }}
            title={assignedShortcut ? `${assignedShortcut.label} (${assignedShortcut.keys})` : label}
        >
            {/* Glow effect for active/drop states */}
            {(active || isDragOver) && <div className="kb-key__glow" />}

            {/* Key content */}
            <span className="kb-key__label">{label}</span>

            {/* Assignment indicator */}
            {hasAssignment && assignedShortcut && (
                <span className="kb-key__assignment">
                    {assignedShortcut.keys}
                </span>
            )}

            {/* Active dot */}
            {hasAssignment && !active && (
                <div className="kb-key__indicator" />
            )}
        </button>
    );
};

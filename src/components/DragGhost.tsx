import React, { useEffect, useState } from 'react';
import type { Shortcut } from '../types';

interface DragGhostProps {
    shortcut: Shortcut | null;
    appName?: string;
}

/**
 * Floating ghost preview that follows the cursor during drag operations.
 * Renders outside the normal flow, fixed to mouse position.
 */
export const DragGhost: React.FC<DragGhostProps> = ({ shortcut, appName }) => {
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (!shortcut) {
            setVisible(false);
            return;
        }

        const handleDragOver = (e: DragEvent) => {
            setPosition({ x: e.clientX, y: e.clientY });
            setVisible(true);
        };

        const handleDragEnd = () => {
            setVisible(false);
        };

        document.addEventListener('dragover', handleDragOver);
        document.addEventListener('dragend', handleDragEnd);
        document.addEventListener('drop', handleDragEnd);

        return () => {
            document.removeEventListener('dragover', handleDragOver);
            document.removeEventListener('dragend', handleDragEnd);
            document.removeEventListener('drop', handleDragEnd);
        };
    }, [shortcut]);

    if (!shortcut || !visible) return null;

    return (
        <div
            className="drag-ghost"
            style={{
                left: position.x + 15,
                top: position.y + 15,
            }}
        >
            <div className="drag-ghost__glow" />
            <div className="drag-ghost__content">
                {appName && <span className="drag-ghost__app">{appName}</span>}
                <span className="drag-ghost__label">{shortcut.label}</span>
                <code className="drag-ghost__keys">{shortcut.keys}</code>
            </div>
        </div>
    );
};

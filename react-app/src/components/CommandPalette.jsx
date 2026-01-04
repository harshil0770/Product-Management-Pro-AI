/**
 * Command Palette Component
 * Keyboard-driven command interface
 */

import {
    KBarProvider,
    KBarPortal,
    KBarPositioner,
    KBarAnimator,
    KBarSearch,
    KBarResults,
    useMatches,
    useRegisterActions,
} from 'kbar';
import { Plus, Search, Trash2, Filter, Moon, Sun } from 'lucide-react';
import './CommandPalette.css';

function RenderResults() {
    const { results } = useMatches();

    return (
        <KBarResults
            items={results}
            onRender={({ item, active }) =>
                typeof item === 'string' ? (
                    <div className="kbar-section">{item}</div>
                ) : (
                    <div className={`kbar-item ${active ? 'active' : ''}`}>
                        {item.icon && <span className="kbar-icon">{item.icon}</span>}
                        <div className="kbar-text">
                            <div className="kbar-name">{item.name}</div>
                            {item.subtitle && <div className="kbar-subtitle">{item.subtitle}</div>}
                        </div>
                        {item.shortcut && (
                            <div className="kbar-shortcut">
                                {item.shortcut.map((key) => (
                                    <kbd key={key}>{key}</kbd>
                                ))}
                            </div>
                        )}
                    </div>
                )
            }
        />
    );
}

export default function CommandPalette({ children, actions }) {
    return (
        <KBarProvider actions={actions}>
            <KBarPortal>
                <KBarPositioner className="kbar-backdrop">
                    <KBarAnimator className="kbar-animator glass">
                        <KBarSearch className="kbar-search" placeholder="Type a command or search..." />
                        <RenderResults />
                    </KBarAnimator>
                </KBarPositioner>
            </KBarPortal>
            {children}
        </KBarProvider>
    );
}

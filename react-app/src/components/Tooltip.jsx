/**
 * Tooltip Component using Radix UI
 */

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import './Tooltip.css';

export default function Tooltip({ children, content, side = 'top' }) {
    return (
        <TooltipPrimitive.Provider delayDuration={300}>
            <TooltipPrimitive.Root>
                <TooltipPrimitive.Trigger asChild>
                    {children}
                </TooltipPrimitive.Trigger>
                <TooltipPrimitive.Portal>
                    <TooltipPrimitive.Content
                        className="tooltip-content glass"
                        side={side}
                        sideOffset={5}
                    >
                        {content}
                        <TooltipPrimitive.Arrow className="tooltip-arrow" />
                    </TooltipPrimitive.Content>
                </TooltipPrimitive.Portal>
            </TooltipPrimitive.Root>
        </TooltipPrimitive.Provider>
    );
}

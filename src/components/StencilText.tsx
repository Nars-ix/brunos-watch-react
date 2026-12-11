import React from 'react';
import { getStencilMaskStyle } from '../utils/motion';

interface StencilTextProps {
  text: string;
  className?: string;
  pendingWipe?: boolean;
  onCharRef?: (index: number, el: HTMLSpanElement | null) => void;
  spaceWidthEm?: number;
}

export const StencilText: React.FC<StencilTextProps> = ({
  text,
  className = '',
  pendingWipe = false,
  onCharRef,
  spaceWidthEm = 0.28,
}) => {
  return (
    <span className={className}>
      {Array.from(text).map((ch, idx) => {
        if (ch === ' ') {
          return (
            <span
              key={idx}
              ref={(el) => onCharRef?.(idx, el)}
              className={`inline-block ${pendingWipe ? 'wipe-char wipe-char-pending' : ''}`}
              style={{ width: `${spaceWidthEm}em` }}
              aria-hidden="true"
            >
              &nbsp;
            </span>
          );
        }

        const maskStyle = getStencilMaskStyle(ch);
        return (
          <span
            key={idx}
            ref={(el) => onCharRef?.(idx, el)}
            className={`stencil-char ${pendingWipe ? 'wipe-char wipe-char-pending' : ''}`}
            style={maskStyle}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
};

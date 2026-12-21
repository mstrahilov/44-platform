import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';

export const PaperMenu = forwardRef<HTMLDivElement, { children: ReactNode; className?: string } & HTMLAttributes<HTMLDivElement>>(
  ({ children, className = '', ...props }, ref) => (
    <div ref={ref} className={`ui44-paper-menu${className ? ` ${className}` : ''}`} {...props}>{children}</div>
  ),
);
PaperMenu.displayName = 'PaperMenu';

export function PaperMenuItem({ children, className = '', selected = false, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      className={`ui44-paper-menu-item${selected ? ' ui44-paper-menu-item-selected' : ''}${className ? ` ${className}` : ''}`}
      {...props}
    >
      {children}
    </button>
  );
}

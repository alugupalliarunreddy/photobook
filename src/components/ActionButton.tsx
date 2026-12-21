import React from 'react';
import { Link } from 'react-router-dom';

interface ActionButtonProps {
  children: React.ReactNode;
  variant?: 'dark' | 'accent' | 'grey' | 'white' | 'outlined';
  size?: 'xlg' | 'lg' | 'md' | 'sm' | 'xsm';
  fullWidth?: boolean;
  withShadow?: boolean;
  to?: string;
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  children,
  variant = 'dark',
  size = 'md',
  fullWidth,
  withShadow,
  to,
  href,
  onClick,
  type = 'button',
  disabled,
  className = '',
  style,
}) => {
  const classes = [
    'custom-button',
    variant,
    size,
    fullWidth ? 'full-width' : '',
    withShadow ? 'with-shadow' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inner = (
    <>
      <span className="hover-bg" aria-hidden="true" />
      <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        {children}
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} style={style} onClick={onClick}>
        {inner}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} style={style} onClick={onClick}>
        {inner}
      </a>
    );
  }
  return (
    <button type={type} className={classes} style={style} onClick={onClick} disabled={disabled}>
      {inner}
    </button>
  );
};

import { Link } from 'react-router-dom';

interface LogoProps {
  to?: string;
  inverted?: boolean;
}

export function Logo({ to = '/', inverted = false }: LogoProps) {
  return (
    <Link to={to} className={`logo ${inverted ? 'logo--inverted' : ''}`} aria-label="PensionRail home">
      <svg className="logo__mark" viewBox="0 0 36 36" aria-hidden="true">
        <rect x="0" y="0" width="36" height="36" rx="10" fill="currentColor" />
        <path
          d="M11 26V10.5h7.2c3.4 0 5.8 2.1 5.8 5.3s-2.4 5.4-5.8 5.4H14"
          fill="none"
          stroke="var(--paper)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="25.5" cy="25.5" r="3" fill="var(--accent)" />
      </svg>
      <span className="logo__word">PensionRail</span>
    </Link>
  );
}

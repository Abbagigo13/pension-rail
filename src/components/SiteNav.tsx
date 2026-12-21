import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from './Logo';

const links = [
  { label: 'The problem', href: '#problem' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'For platforms', href: '#for-platforms' },
  { label: 'FAQ', href: '#faq' },
];

export default function SiteNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="site-nav">
      <div className="container site-nav__inner">
        <Logo />

        <nav className="site-nav__links" aria-label="Primary">
          {links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
          <Link to="/documentation">Documentation</Link>
        </nav>

        <div className="site-nav__actions">
          <Link className="btn btn--ghost btn--sm site-nav__platform" to="/platform">
            Platform console
          </Link>
          <Link className="btn btn--primary btn--sm" to="/worker">
            Open passbook
          </Link>
          <button
            type="button"
            className="icon-btn site-nav__toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="site-nav__mobile">
          <nav aria-label="Mobile">
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            ))}
            <Link to="/documentation" onClick={() => setOpen(false)}>
              Documentation
            </Link>
            <Link to="/platform" onClick={() => setOpen(false)}>
              Platform console
            </Link>
          </nav>
          <Link className="btn btn--primary btn--block" to="/worker" onClick={() => setOpen(false)}>
            Open passbook
          </Link>
        </div>
      )}
    </header>
  );
}

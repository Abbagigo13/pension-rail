import { NavLink } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Logo } from './Logo';
import { initials, shortAddress } from '../lib/format';
import { useWallet } from '../store/WalletStore';

interface DashboardHeaderProps {
  active: 'worker' | 'platform' | 'docs';
  accountName?: string;
}

const CONTEXT_LABEL: Record<DashboardHeaderProps['active'], string> = {
  worker: 'Worker passbook',
  platform: 'Platform console',
  docs: 'Documentation',
};

export default function DashboardHeader({ active, accountName }: DashboardHeaderProps) {
  const wallet = useWallet();

  return (
    <header className="app-header">
      <div className="container app-header__inner">
        <div className="app-header__brand">
          <Logo />
          <span className="app-header__divider" aria-hidden="true" />
          <span className="app-header__context">{CONTEXT_LABEL[active]}</span>
        </div>

        <nav className="app-header__nav" aria-label="Primary">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/documentation">Documentation</NavLink>
          <NavLink to="/worker">Worker passbook</NavLink>
          <NavLink to="/platform">Platform console</NavLink>
        </nav>

        <div className="app-header__right">
          <span className={`pill ${wallet.address ? 'pill--testnet' : ''}`}>
            <i className="status-dot" aria-hidden="true" />
            {wallet.address ? 'Testnet live' : 'Demo preview'}
          </span>

          {wallet.address ? (
            <>
              <span className="account-chip account-chip--wallet" title={wallet.address}>
                <span className="account-chip__avatar" aria-hidden="true">
                  W
                </span>
                <span className="account-chip__name">{shortAddress(wallet.address)}</span>
              </span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => void wallet.disconnect()}
                aria-label="Disconnect wallet"
                title="Disconnect wallet"
              >
                <LogOut size={16} aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              {accountName && (
                <span className="account-chip account-chip--demo" title="Demo account">
                  <span className="account-chip__avatar" aria-hidden="true">
                    {initials(accountName)}
                  </span>
                  <span className="account-chip__name">{accountName}</span>
                </span>
              )}
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => void wallet.connect()}
                disabled={wallet.connecting}
              >
                {wallet.connecting ? 'Connecting…' : 'Connect testnet'}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

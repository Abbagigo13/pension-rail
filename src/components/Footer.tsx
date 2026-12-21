import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__top">
        <div className="site-footer__brand">
          <Logo inverted />
          <p className="site-footer__tagline">
            A pension that follows your pay. Built for gig workers, freelancers, and the platforms
            that pay them.
          </p>
          <p className="site-footer__note">
            Testnet preview · unaudited contracts · no real funds.
          </p>
        </div>

        <div className="site-footer__cols">
          <div>
            <h4>Product</h4>
            <Link to="/worker">Worker passbook</Link>
            <Link to="/platform">Platform console</Link>
            <Link to="/documentation">Documentation</Link>
            <a href="/#how-it-works">How it works</a>
            <a href="/#faq">FAQ</a>
          </div>
          <div>
            <h4>Ecosystem</h4>
            <a href="https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail" target="_blank" rel="noreferrer">
              Stellar Hacks: Full Orbit
            </a>
            <a href="https://developers.stellar.org/" target="_blank" rel="noreferrer">
              Stellar developer docs
            </a>
            <a href="https://reflector.network/" target="_blank" rel="noreferrer">
              Reflector oracle
            </a>
          </div>
        </div>
      </div>

      <div className="container site-footer__bottom">
        <span>PensionRail © 2026</span>
        <span>Built for Stellar Hacks: Full Orbit</span>
        <span>No real funds · demo data</span>
      </div>
    </footer>
  );
}

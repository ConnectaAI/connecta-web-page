import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { LEGAL_PATHS } from './LegalPage';
import { privacyUrl } from './business/links';
import { langFromPath, localizedPath, stripLang } from '../lib/routes';
import { SOCIALS } from '../lib/company';
import '../styles/Footer.css';

function Footer() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const lang = langFromPath(pathname);

  return (
    <footer className="site-footer">
      <div>
        <Link className="site-footer-logo" to={localizedPath('/', lang)} aria-label={t('nav.home')}>
          <img src="/brand/connecta-horizontal-sobre-anil.svg" alt="" />
        </Link>
        {SOCIALS.map(({ name, href }) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer">
            {name}
          </a>
        ))}
        {/* The product has its own privacy policy. */}
        {stripLang(pathname) === '/business' ? (
          <a href={privacyUrl} target="_blank" rel="noopener">
            {t('footer.privacy')}
          </a>
        ) : (
          <Link to={localizedPath(LEGAL_PATHS.privacy, lang)}>{t('footer.privacy')}</Link>
        )}
        <Link to={localizedPath(LEGAL_PATHS.terms, lang)}>{t('footer.terms')}</Link>
      </div>
    </footer>
  );
}

export default Footer;

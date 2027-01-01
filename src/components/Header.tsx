import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { langFromPath, localizedPath, stripLang } from '../lib/routes';
import { businessUrl } from './business/links';
import { Arrow } from './business/Icons';
import '../styles/Header.css';

function Header() {
  const { t } = useTranslation(undefined, { keyPrefix: 'nav' });
  const { pathname, search, hash } = useLocation();
  const lang = langFromPath(pathname);
  const other = lang === 'es' ? 'en' : 'es';
  const page = stripLang(pathname);
  const [dark, setDark] = useState(page !== '/' && page !== '/business');

  // Contrast with whatever section sits behind the bar; sections declare it with data-bar.
  useEffect(() => {
    const update = () => {
      const passed = [...document.querySelectorAll<HTMLElement>('[data-bar]')].filter(
        (el) => el.getBoundingClientRect().top < 50,
      );
      setDark(passed[passed.length - 1]?.dataset.bar !== 'light');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [page]);

  return (
    <header className={`site-header${dark ? ' dark' : ''}${page === '/business' ? ' in-page' : ''}`}>
      <nav aria-label={t('menu')}>
        <Link to={localizedPath('/', lang)} aria-label={t('home')}>
          <img src={`/brand/connecta-horizontal-${dark ? 'sobre-anil' : 'color'}.svg`} alt="" />
        </Link>
        {page === '/business' ? (
          <a className="login" href={businessUrl} target="_blank" rel="noopener">
            {t('login')}
            <Arrow up />
          </a>
        ) : (
          <Link to={localizedPath('/business', lang)}>{t('business')}</Link>
        )}
        <Link to={localizedPath(pathname, other) + search + (page === '/' ? '' : hash)} aria-label={t('lang')} hrefLang={other}>
          {other.toUpperCase()}
        </Link>
      </nav>
    </header>
  );
}

export default Header;

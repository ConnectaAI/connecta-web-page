import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { langFromPath, localizedPath } from '../../lib/routes';
import { Arrow } from '../business/Icons';
import { InboxDemo } from '../business/Inbox';
import '../../styles/Business.css';

export default function Business() {
  const { t } = useTranslation(undefined, { keyPrefix: 'home.business' });
  const lang = langFromPath(useLocation().pathname);
  return (
    <section id="products" className="home-business" data-bar="light">
      <div className="columns">
        <h2>Connecta Business</h2>
        <div>
          <p>{t('text')}</p>
          <Link className="pill" to={localizedPath('/business', lang)}>
            {t('cta')}
            <Arrow />
          </Link>
        </div>
      </div>
      <div className="business" data-bar="dark">
        <InboxDemo />
      </div>
    </section>
  );
}

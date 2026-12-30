import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { langFromPath, localizedPath } from '../lib/routes';
import ContactForm from './ContactForm';
import BusinessHero from './business/BusinessHero';
import Inbox from './business/Inbox';
import Management from './business/Management';
import Appointments from './business/Appointments';
import { Arrow } from './business/Icons';
import { privacyUrl } from './business/links';
import useBusinessTour from './business/useBusinessTour';
import '../styles/Business.css';

export default function Home() {
  const { t } = useTranslation(undefined, { keyPrefix: 'business' });
  const lang = langFromPath(useLocation().pathname);
  const dialog = useRef<HTMLDialogElement>(null);
  const request = () => dialog.current?.showModal();
  const { root, index, go } = useBusinessTour();
  return (
    <div className="business" ref={root}>
      <link rel="icon" type="image/svg+xml" href="/business-assets/favicon.svg" />
      <main id="home">
        <BusinessHero request={request} />
        {/* Keep legacy product section links working. */}
        <div id="preview" />
        <div id="whatsapp">
          <Inbox />
        </div>
        <div id="features" />
        <Management index={index} go={go} />
        <Appointments />
      </main>
      <footer className="ink closing" id="contact">
        <div className="wrap">
          <div className="split">
            <div>
              <h2>{t('closing')}</h2>
              <button className="btn request" onClick={request}>
                {t('demo')}
                <Arrow />
              </button>
            </div>
            <img alt="" className="artfoot" src="/business-assets/zumbido.svg" />
          </div>
          <div className="business-footer-bar">
            <a href="#inicio">
              <img
                className="logo"
                src="/business-assets/connecta-horizontal-sobre-anil.svg"
                alt="Connecta"
              />
            </a>
            <div className="links">
              <a href={privacyUrl} target="_blank" rel="noopener">
                {t('privacy')}
              </a>
              <Link to={localizedPath('/terminos', lang)}>{t('terms')}</Link>
            </div>
          </div>
        </div>
      </footer>
      <dialog ref={dialog} aria-labelledby="requesttitle">
        <div className="bar">
          <img src="/business-assets/connecta-horizontal-color.svg" className="logo" alt="Connecta" />
          <button className="close" aria-label={t('close')} onClick={() => dialog.current?.close()}>
            ×
          </button>
        </div>
        <h2 id="requesttitle">{t('demo')}</h2>
        <p>{t('demoText')}</p>
        <ContactForm demo />
      </dialog>
    </div>
  );
}

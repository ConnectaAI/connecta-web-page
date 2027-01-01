import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import ContactForm from './ContactForm';
import BusinessHero from './business/BusinessHero';
import Inbox from './business/Inbox';
import Management from './business/Management';
import Appointments from './business/Appointments';
import { Arrow } from './business/Icons';
import useBusinessTour from './business/useBusinessTour';
import '../styles/Business.css';

export default function Home() {
  const { t } = useTranslation(undefined, { keyPrefix: 'business' });
  const dialog = useRef<HTMLDialogElement>(null);
  const request = () => dialog.current?.showModal();
  const { root, index, go } = useBusinessTour();
  return (
    <div className="business" ref={root}>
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
      <section className="ink closing" id="contact">
        <div className="wrap">
          <div className="split">
            <div>
              <h2>{t('closing')}</h2>
              <button className="btn request" onClick={request}>
                {t('demo')}
                <Arrow />
              </button>
            </div>
            <img alt="" className="artfoot" src="/brand/zumbido.svg" />
          </div>
        </div>
      </section>
      <dialog ref={dialog} aria-labelledby="requesttitle">
        <div className="bar">
          <img src="/brand/connecta-horizontal-color.svg" className="logo" alt="Connecta" />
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

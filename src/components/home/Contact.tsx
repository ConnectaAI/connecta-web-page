import { useTranslation } from 'react-i18next';
import ContactForm from '../ContactForm';
import { EMAIL } from '../../lib/company';

export default function Contact() {
  const { t } = useTranslation(undefined, { keyPrefix: 'home.contact' });
  return (
    <section id="contact" className="home-contact" data-bar="light">
      <div className="columns">
        <div>
          <h2>{t('title')}</h2>
          <p>
            {t('email')} <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}

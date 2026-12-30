import ContactForm from './ContactForm';
import { useTranslation } from 'react-i18next';
import '../styles/Contact.css';
import Reveal from './Reveal';

const SOCIALS = [
  { key: 'facebook', href: 'https://www.facebook.com/profile.php?id=61577365362299', icon: '/fb.svg' },
  { key: 'instagram', href: 'https://www.instagram.com/connecta_gt/', icon: '/ig.svg' },
  { key: 'linkedin', href: 'https://www.linkedin.com/company/connectagt', icon: '/linkedin.svg' },
] as const;

function Contact() {
  const { t } = useTranslation();
  return (
    <section id="contact" className="contact-section">
      <div className="contact-container">
        <div className="contact-grid">
          <div className="contact-content">
            <Reveal className="contact-header">
              <span className="contact-label">{t('contact.label')}</span>
              <h2 className="contact-title">{t('contact.title')}</h2>
              <p className="contact-description">
                {t('contact.description')}{' '}
                {t('contact.emailNote')}{' '}
                <a href="mailto:soporte@connectaia.com" className="contact-email-link">soporte@connectaia.com</a>
              </p>

              <div className="contact-socials">
                <span className="contact-socials-label">{t('contact.socials.label')}</span>
                <div className="contact-socials-row">
                  {SOCIALS.map((social) => (
                    <a
                      key={social.key}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-social-link"
                      aria-label={t(`contact.socials.${social.key}`)}
                      style={{ WebkitMaskImage: `url(${social.icon})`, maskImage: `url(${social.icon})` }}
                    />
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
          <div className="contact-form-wrapper">
            <Reveal className="contact-form-card" x={24} y={0} delay={0.1}>
              <ContactForm />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;

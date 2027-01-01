import { useState, ChangeEvent, FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { trackLead } from '../lib/analytics';
import { Arrow } from './business/Icons';
import '../styles/ContactForm.css';

interface FormData {
  name: string;
  email: string;
  message: string;
}

export default function ContactForm({ demo = false }: { demo?: boolean }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    message: '',
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus({ type: null, message: '' });

    try {
      // Using Web3Forms - Get your access key from https://web3forms.com
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: 'c7049e1f-3a39-4b6b-a83b-6f4582f0e3a9',
          name: formData.name,
          email: formData.email,
          message: formData.message,
          subject: demo
            ? `Connecta Business demo · ${formData.name}`
            : `Contact Form Message from ${formData.name}`,
          from_name: 'Connecta Website',
          redirect: false,
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        trackLead(demo);
        setStatus({
          type: 'success',
          message: t('contact.form.success'),
        });

        // Reset form
        setFormData({
          name: '',
          email: '',
          message: '',
        });
      } else {
        setStatus({
          type: 'error',
          message: t('contact.form.error'),
        });
      }
    } catch (error) {
      console.error('Error:', error);
      setStatus({
        type: 'error',
        message: t('contact.form.error'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const message = (
    <div className="form-field form-field-message">
      <label htmlFor="message">{t('contact.form.message')}</label>
      <textarea
        id="message"
        rows={demo ? 5 : 2}
        placeholder={t(demo ? 'business.messagePlaceholder' : 'contact.form.messagePlaceholder')}
        value={formData.message}
        onChange={handleChange}
        required
        disabled={isLoading}
      />
    </div>
  );

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      {!demo && message}
      <div className="form-field">
        <label htmlFor="name">{t('contact.form.name')}</label>
        <input
          type="text"
          id="name"
          autoComplete="name"
          placeholder={t('contact.form.namePlaceholder')}
          value={formData.name}
          onChange={handleChange}
          required
          disabled={isLoading}
        />
      </div>
      <div className="form-field">
        <label htmlFor="email">{t('contact.form.email')}</label>
        <input
          type="email"
          id="email"
          autoComplete="email"
          placeholder={t('contact.form.emailPlaceholder')}
          value={formData.email}
          onChange={handleChange}
          required
          disabled={isLoading}
        />
      </div>
      {demo && message}
      {status.message && (
        <div role="status" className="form-alert">
          {status.message}
        </div>
      )}
      <button type="submit" className="pill" disabled={isLoading}>
        {isLoading ? t('contact.form.sending') : t(demo ? 'business.demo' : 'contact.form.submit')}
        <Arrow />
      </button>
    </form>
  );
}

import { useState, type CSSProperties } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { localizedPath, langFromPath } from '../../lib/routes';
import { businessUrl } from './links';
import { Arrow } from './Icons';

const symbols = [
  <>
    <path d="M-9 -10h18q4 0 4 4v9q0 4 -4 4h-10l-6 5v-5h-2q-4 0 -4 -4v-9q0 -4 4 -4Z" />
    <path d="M-4 -2h8" />
  </>,
  <>
    <circle cx="-3" cy="-6" r="5" />
    <path d="M-13 10a10 8 0 0 1 20 0M6 -10a5 5 0 0 1 0 9M9 3q5 2 5 7" />
  </>,
  <>
    <path d="M-9 -12h18v24l-4.5 -3L0 12l-4.5 -3 -4.5 3ZM-4 -5h8M-4 1h5" />
  </>,
  <>
    <rect x="-13" y="-9" width="26" height="18" rx="4" />
    <path d="M-13 -3h26M-7 3h4" />
  </>,
];
const features = ['', 'clients', 'invoices', 'payments'];

export default function BusinessHero({ request }: { request: () => void }) {
  const { t } = useTranslation(undefined, { keyPrefix: 'business' });
  const { pathname, search, hash } = useLocation();
  const lang = langFromPath(pathname);
  const other = lang === 'es' ? 'en' : 'es';
  const [feature, choose] = useState(0);
  const current = features[feature];
  return (
    <section id="inicio" className="ink">
      <div className="paper">
        <header className="wrap">
          <Link to={localizedPath('/', lang)}>
            <img className="logo" alt="Connecta" src="/business-assets/connecta-horizontal-color.svg" />
          </Link>
          <nav className="actions">
            <Link to={localizedPath(pathname, other) + search + hash} aria-label={t('lang')} hrefLang={other}>
              {other.toUpperCase()}
            </Link>
            <a className="login" href={businessUrl} target="_blank" rel="noopener">
              {t('login')}
              <Arrow up />
            </a>
          </nav>
        </header>
      </div>
      <div className="wrap split hero">
        <div className="leadHero" aria-live="polite">
          <div className="product">Connecta Business</div>
          <h1>
            {t(current ? current + 'Lead' : 'lead')}
            <br />
            <span className="tint">{t(current ? current + 'Start' : 'start')}</span>
          </h1>
          <p>{t(current ? current + 'Subtitle' : 'subtitle')}</p>
          <button className="btn request" onClick={request}>
            {t('demo')}
            <Arrow />
          </button>
        </div>
        <div
          className="montage"
          onPointerMove={(e) => {
            if (e.pointerType === 'touch') return;
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty('--x', String((2 * (e.clientX - r.left)) / r.width - 1));
          }}
          onPointerLeave={(e) => e.currentTarget.style.setProperty('--x', '0')}
        >
          <div
            className="switchboard"
            role="group"
            aria-label={t('functions')}
            onKeyDown={(e) => {
              if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
              e.preventDefault();
              const index = (feature + (e.key === 'ArrowLeft' ? 3 : 1)) % 4;
              choose(index);
              e.currentTarget.querySelectorAll('button')[index].focus();
            }}
          >
            {features.map((key, i) => (
              <button
                key={key}
                className={'scene' + (i === feature ? ' current' : '')}
                aria-pressed={i === feature}
                onClick={() => choose(i)}
                style={{ '--k': i % 2 ? -1 : 1 } as CSSProperties}
              >
                <svg viewBox="-13 0 26 92" aria-hidden="true">
                  <g className="box" transform={'translate(0 ' + (63 - i * 8) + ')'}>
                    <path d="M-8.84 -89H8.84C8.84 -49 13 -17.72 13 -2.12C13 9.84 7.8 19.2 3.224 25.18Q0 28.3 -3.224 25.18C-7.8 19.2 -13 9.84 -13 -2.12C-13 -17.72 -8.84 -49 -8.84 -89Z" />
                    <g className="port">
                      <circle
                        className="resonance"
                        r="8.2"
                        fill="none"
                        stroke="var(--i)"
                        strokeWidth=".42"
                      />
                      <circle r="8.2" />
                      <g
                        transform="scale(.326)"
                        fill="none"
                        stroke="white"
                        strokeWidth="2.9"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      >
                        {symbols[i]}
                      </g>
                    </g>
                  </g>
                </svg>
                <span className="cap">{key ? t(key) : 'WhatsApp'}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="cord" aria-hidden="true">
        <svg
          viewBox="0 0 1200 112"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M-1800 91H129Q140 91 140 80V38Q140 29 149 29H205Q214 29 214 38V80Q214 91 225 91H429Q439 91 439 81V19Q439 8 450 8H477Q488 8 488 19V81Q488 91 498 91H721Q731 91 731 81V30Q731 24 738 24L744 29L752 24L760 29L768 24L776 29L782 24Q789 24 789 30V81Q789 91 799 91H993Q1003 91 1003 81V50Q1003 40 1013 40H1072Q1082 40 1082 50V81Q1082 91 1092 91H2900" />
          <path d="M140 47a9.25 9.25 0 0 0 18.5 0a9.25 9.25 0 0 0 18.5 0a9.25 9.25 0 0 0 18.5 0a9.25 9.25 0 0 0 18.5 0M140 91H165V75a10 10 0 0 1 20 0V91H214M439 91H488M455 8v5h17V8M459 79h9M451 33h25V51H464l-8 6v-6h-5ZM731 91H789M745 46h29M745 57h21M745 75h10M1003 91H1082M1003 56H1082M1016 77H1032" />
        </svg>
      </div>
    </section>
  );
}

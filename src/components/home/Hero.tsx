import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Arrow } from '../business/Icons';
import { mountInstrument } from './instrument';

export default function Hero() {
  const { t } = useTranslation(undefined, { keyPrefix: 'home' });
  const svg = useRef<SVGSVGElement>(null);
  const instrument = useRef<ReturnType<typeof mountInstrument> | null>(null);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    instrument.current = mountInstrument(svg.current!);
    return () => instrument.current?.destroy();
  }, []);

  function toggleSound() {
    instrument.current?.setSound(!sound);
    setSound(!sound);
  }

  return (
    <section id="home" className="home-hero" data-bar="light">
      <svg ref={svg} className="instrument" aria-hidden="true">
        <defs>
          <mask id="cord-mask" maskUnits="userSpaceOnUse" x="-500" y="-500" width="6000" height="6000">
            <path className="cord-line" stroke="white" />
          </mask>
        </defs>
        <path className="cord-line" />
        <g className="letters" />
        <g mask="url(#cord-mask)">
          <g className="letters over-cord" />
        </g>
        <g className="letters accent" />
        <g className="keys-hit" />
      </svg>
      <div className="home-hero-text">
        <h1>{t('title')}</h1>
        <p>{t('text')}</p>
        <a className="pill" href="#contact">
          {t('cta')}
          <Arrow />
        </a>
      </div>
      <button className="sound" aria-pressed={sound} aria-label={t('sound')} onClick={toggleSound}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 6v12" />
          <path d="M9.5 3v18" />
          <path d="M15 7v10" />
          <path d="M20.5 9v6" />
        </svg>
      </button>
    </section>
  );
}

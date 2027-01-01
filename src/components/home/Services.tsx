import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { mountDrawing } from './drawing';

const SERVICES = ['web', 'ai', 'data', 'apps'];

export default function Services() {
  const { t } = useTranslation(undefined, { keyPrefix: 'home.services' });
  const section = useRef<HTMLElement>(null);
  const drawing = useRef<ReturnType<typeof mountDrawing> | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    drawing.current = mountDrawing(section.current!, setActive);
    return () => drawing.current?.destroy();
  }, []);

  return (
    <section ref={section} id="what-we-do" className="home-services" data-bar="dark">
      <div className="stage">
        <h2>{t('title')}</h2>
        <ul>
          {SERVICES.map((key, i) => (
            <li key={key} className={i === active ? 'active' : undefined}>
              <button aria-expanded={i === active} onClick={() => drawing.current?.go(i)}>
                {t(`${key}.title`)}
              </button>
              <div>
                <p>{t(`${key}.text`)}</p>
              </div>
            </li>
          ))}
        </ul>
        <svg aria-hidden="true">
          <path />
          <path />
          <rect />
        </svg>
      </div>
    </section>
  );
}

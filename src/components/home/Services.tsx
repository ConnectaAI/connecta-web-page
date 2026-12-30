import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { mountDrawing } from './drawing';

const SERVICES = ['web', 'ai', 'data', 'apps'];

export default function Services() {
  const { t } = useTranslation(undefined, { keyPrefix: 'home.services' });
  const svg = useRef<SVGSVGElement>(null);
  const drawing = useRef<ReturnType<typeof mountDrawing> | null>(null);
  const hover = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    drawing.current = mountDrawing(svg.current!);
    return () => {
      clearTimeout(hover.current);
      drawing.current?.destroy();
    };
  }, []);

  function choose(index: number) {
    clearTimeout(hover.current);
    if (index === active) return;
    setActive(index);
    drawing.current?.show(index);
  }

  return (
    <section id="what-we-do" className="home-services" data-bar="dark">
      <h2>{t('title')}</h2>
      <ul>
        {SERVICES.map((key, i) => (
          <li key={key} className={i === active ? 'active' : undefined}>
            <button
              aria-expanded={i === active}
              onClick={() => choose(i)}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'mouse') return;
                clearTimeout(hover.current);
                hover.current = window.setTimeout(() => choose(i), 110);
              }}
              onPointerLeave={() => clearTimeout(hover.current)}
            >
              {t(`${key}.title`)}
            </button>
            <div>
              <p>{t(`${key}.text`)}</p>
            </div>
          </li>
        ))}
      </ul>
      <svg ref={svg} aria-hidden="true">
        <path />
        <rect />
      </svg>
    </section>
  );
}

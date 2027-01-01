import { useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

// Key lengths of the brand symbol, and how far each key drops when it is struck.
const STEPS = [
  { key: 'understand', length: 16, drop: 0.6 },
  { key: 'identify', length: 14, drop: 2 },
  { key: 'propose', length: 12, drop: 4 },
  { key: 'build', length: 10, drop: 4 },
];

export default function Process() {
  const { t } = useTranslation(undefined, { keyPrefix: 'home.process' });
  const [struck, strike] = useState(2);
  return (
    <section id="process" className="home-process" data-bar="dark">
      <h2>{t('title')}</h2>
      <ol>
        {STEPS.map(({ key, length, drop }, i) => (
          <li
            key={key}
            className={i === struck ? 'struck' : undefined}
            style={{ '--length': length, '--drop': drop } as CSSProperties}
            onPointerEnter={() => strike(i)}
          >
            <h3>{t(`${key}.title`)}</h3>
            <p>{t(`${key}.text`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

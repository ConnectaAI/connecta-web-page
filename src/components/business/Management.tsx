import { useState, useRef, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Arrow } from './Icons';

const slides = ['clients', 'invoices', 'payments'];
const total = 2400;
const money = (amount: number) => 'Q' + amount.toLocaleString('en-US');

export default function Management({ index, go }: { index: number; go: (i: number) => void }) {
  const { t } = useTranslation(undefined, { keyPrefix: 'business' });
  const [paid, setPaid] = useState(900);
  const [selected, setSelected] = useState(300);
  const balance = total - paid;
  const amount = selected > balance ? 0 : selected;
  const start = useRef<React.Touch | null>(null);
  const move = (delta: number) => go(Math.max(0, Math.min(2, index + delta)));
  const demos = [
    <div className="demo profile">
      <svg className="stamp" viewBox="-62 -62 124 124" aria-hidden="true">
        <circle r="62" fill="var(--r)" />
        <g fill="white" transform="translate(0 -18) scale(.48)">
          <circle r="49" />
          <path d="M-87 129a87 72 0 1 1 174 0Z" />
        </g>
      </svg>
      <div className="row">
        <div className="av selectedAvatar">AL</div>
        <div>
          <h3>Ana López</h3>
          <small>{t('profile')}</small>
        </div>
      </div>
      <div className="detail">
        <small>{t('lastPurchase')}</small>
        <div className="bar">
          <strong>{t('table')}</strong>
          <b>{money(total)}</b>
        </div>
        <small>{t('seats')}</small>
      </div>
      <div className="bar lines">
        <span>{t('recorded')}</span>
        <b>{money(paid)}</b>
      </div>
      <div className="bar due">
        <span>{t('balance')}</span>
        <b>{money(balance)}</b>
      </div>
    </div>,
    <div className="demo receipt">
      <svg className="stamp billcheck" viewBox="-58 -58 116 116" aria-hidden="true">
        <circle r="58" fill="var(--r)" />
        <path
          d="M-24 1l16 17 33 -36"
          fill="none"
          stroke="white"
          strokeWidth="13"
          strokeLinecap="round"
        />
      </svg>
      <div className="bar">
        <img alt="Connecta" src="/brand/connecta-simbolo-una-tinta-anil.svg" />
        <small>{t('example')} · 024</small>
      </div>
      <div className="detail">
        <h3>{t('invoice')}</h3>Ana López
      </div>
      <div className="bar lines">
        <span>1 × {t('table')}</span>
        <b>{money(total)}</b>
      </div>
      <div className="bar total">
        <b>Total</b>
        <b>{money(total)}</b>
      </div>
      <div className="barcode" aria-hidden="true" />
    </div>,
    <div className="demo pay">
      <svg className="stamp coin" viewBox="-104 -104 208 208" aria-hidden="true">
        <circle r="104" fill="var(--r)" />
        <g fill="none" stroke="white">
          <circle r="84" strokeWidth="5" />
          <circle r="42" strokeWidth="16" />
          <path d="M12 25l31 28" strokeWidth="16" />
        </g>
      </svg>
      <div className="bar">
        <h3>Ana López</h3>
        <small>{t('simulation')}</small>
      </div>
      <div className="bar meterlabel">
        <span>
          {t('paid')} <b>{money(paid)}</b>
        </span>
        <span>Total {money(total)}</span>
      </div>
      <div className="meter">
        <i style={{ width: (paid / total) * 100 + '%' }} />
      </div>
      <div className="bar outstanding" aria-live="polite">
        <span>{t('balance')}</span>
        <b>{money(balance)}</b>
      </div>
      <div className="payOptions">
        {[300, 600, 0].map((value) => (
          <button
            key={value}
            disabled={!balance || value > balance}
            aria-pressed={balance > 0 && value === amount}
            onClick={() => setSelected(value)}
          >
            {value ? money(value) : t('full')}
          </button>
        ))}
      </div>
      <button
        className="btn dark"
        id="record"
        disabled={!balance}
        onClick={() => setPaid(paid + (amount || balance))}
      >
        {balance ? t('record', { amount: money(amount || balance) }) : t('settled')}
      </button>
    </div>,
  ];
  return (
    <section
      id="gestion"
      data-step={index}
      style={{ '--idx': index } as CSSProperties}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          move(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <div className="sticky">
        <div className="wrap tour">
          <div className="bar controls">
            <div className="rail">
              {slides.map((key, i) => (
                <button key={key} aria-pressed={i === index} onClick={() => go(i)}>
                  {t(key)}
                </button>
              ))}
              <i />
            </div>
            <div className="row">
              <button className="prev" disabled={!index} aria-label={t('prev')} onClick={() => move(-1)}>
                <Arrow />
              </button>
              <button disabled={index === 2} aria-label={t('next')} onClick={() => move(1)}>
                <Arrow />
              </button>
            </div>
          </div>
          <div
            className="story"
            onTouchStart={(e) => {
              start.current = e.touches.length === 1 ? e.touches[0] : null;
            }}
            onTouchEnd={(e) => {
              if (!start.current) return;
              const dx = e.changedTouches[0].clientX - start.current.clientX;
              const dy = e.changedTouches[0].clientY - start.current.clientY;
              if (Math.abs(dx) > 60 && Math.abs(dx) > 1.7 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
              start.current = null;
            }}
          >
            {slides.map((key, i) => (
              <article
                key={key}
                className={'step split ' + (index === i ? 'active' : index > i ? 'before' : 'after')}
                inert={index !== i}
              >
                <div className="expl">
                  <h2>{t(key + 'Title')}</h2>
                  <p>{t(key + 'Text')}</p>
                </div>
                <div className="stage" data-nosnippet="">{demos[i]}</div>
              </article>
            ))}
          </div>
          <div className="bar footbar">
            <div className="tracking">
              <i />
            </div>
            <a href="#agenda">
              {t('toAgenda')}
              <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Arrow, CalendarIcon, ChatIcon } from './Icons';

// Simulated requests for the week of January 11, 2027. Each requested time is busy.
const days = ['mon', 'tue', 'wed', 'thu', 'fri'];
const requestedMinutes = [600, 600, 660, 630, 690];
const clock = (minutes: number) =>
  [Math.floor(minutes / 60), minutes % 60].map((n) => String(n).padStart(2, '0')).join(':');
const steps = ['check', 'pickTime', 'confirm', 'again'] as const;

export default function Appointments() {
  const { t, i18n } = useTranslation(undefined, { keyPrefix: 'business' });
  const [day, setDay] = useState(1);
  const [step, setStep] = useState(0);
  const [slot, setSlot] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const previous = useRef(0);
  const name = t(days[day]);
  const date = day + 11;
  const dateLabel = t('date', { day: name, date });
  const shortDay = i18n.language === 'es' ? name.toLowerCase() : name;
  const request = requestedMinutes[day];
  const time = clock(request + 30 * slot);
  const range = time + ' – ' + clock(request + 30 * (slot + 1));
  const draft = t('draft', { day: shortDay, date, hour: clock(request) });
  const offer = t('offer', { hour: clock(request) });
  const reply = t('done', { day: shortDay, hour: time, ref: 'CB-' + date + time.replace(':', '') });
  const progress = t('step', { n: step + 1 });
  const summary = [draft, offer, dateLabel + ' ' + range, reply][step];

  useEffect(() => {
    if (!panel.current || previous.current === step) return;
    panel.current.style.setProperty('--in', step < previous.current ? '-1.3rem' : '1.3rem');
    previous.current = step;
    frame.current?.focus({ preventScroll: true });
    const rect = panel.current.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight) panel.current.scrollIntoView({ block: 'center' });
  }, [step]);

  return (
    <section id="agenda" className="pad">
      <div className="wrap visitGrid">
        <div className="visitCopy">
          <div className="bookingBrand">
            <CalendarIcon checked />
            {t('appointments')}
          </div>
          <h2>
            {t('from')}
            <br />
            Google Calendar
          </h2>
          <p>{t('calendarText')}</p>
        </div>
        <div className="visitStage" data-nosnippet="">
          <div
            ref={panel}
            className="visitPaper started"
            data-phase={step}
            role="group"
            aria-labelledby="visitTitle"
          >
            <div className="visitHeader">
              <div className="channel">
                {step === 3 ? <CalendarIcon /> : <ChatIcon />}
                <b id="visitTitle">{step === 3 ? 'Google Calendar' : 'WhatsApp'}</b>
              </div>
              <span id="visitStep">{progress}</span>
            </div>
            <div className="visitRail" aria-hidden="true">
              {steps.map((key, i) => (
                <i key={key} className={i < step ? 'filled' : ''} />
              ))}
            </div>
            <div
              id="visitFrame"
              ref={frame}
              tabIndex={-1}
              role="group"
              aria-label={progress + ' · ' + summary}
            >
              <div className="visitPane" key={step}>
                {step === 0 && (
                  <>
                    <div className="talk">
                      <b>Ana López</b>
                      <span aria-live="polite">{draft}</span>
                    </div>
                    <div className="weekLabel">{t('chooseDay')}</div>
                    <div className="visitWeek" role="group" aria-label={t('chooseDay')}>
                      {days.map((key, i) => (
                        <button
                          key={key}
                          aria-label={t('date', { day: t(key), date: 11 + i })}
                          aria-pressed={day === i}
                          onClick={() => {
                            setDay(i);
                            setSlot(0);
                          }}
                        >
                          {t(key).slice(0, 3)}
                          <b>{11 + i}</b>
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {step === 1 && (
                  <>
                    <div className="talk">
                      <b>{t('ai')}</b>
                      {offer}
                    </div>
                    <div className="weekLabel">{dateLabel}</div>
                    <div className="visitTimes" role="group" aria-label={t('pickTime')}>
                      {[1, 2, 3].map((n) => (
                        <button
                          key={n}
                          aria-pressed={slot === n}
                          onClick={() => {
                            setSlot(n);
                            setStep(2);
                          }}
                        >
                          {clock(request + 30 * n)}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {step === 2 && (
                  <>
                    <div className="talk">
                      <b>{t('ai')}</b>
                      {t('confirmQuestion')}
                    </div>
                    <div className="reviewInfo">
                      <b>
                        {dateLabel}
                        {i18n.language === 'es' ? ' de ' : ', '}2027
                      </b>
                      <strong>{range}</strong>
                      <small>{t('duration')}</small>
                    </div>
                  </>
                )}
                {step === 3 && (
                  <>
                    <div className="visitResult">
                      <div className="dateIcon">
                        <b>{t('month')}</b>
                        <strong>{date}</strong>
                        <svg viewBox="0 0 30 30" aria-hidden="true">
                          <circle r="15" cx="15" cy="15" fill="var(--r)" />
                          <path
                            d="M8 15l4.5 5L22 10"
                            fill="none"
                            stroke="white"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <div>
                        <h3>{t('confirmed')}</h3>
                        <span>{range} · Guatemala</span>
                      </div>
                    </div>
                    <div className="talk">
                      <b>{t('whatsAssistant')}</b>
                      {reply}
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="visitActions">
              {(step === 1 || step === 2) && (
                <button id="visitPrev" onClick={() => setStep(step - 1)}>
                  <Arrow />
                  {t('back')}
                </button>
              )}
              {step !== 1 && (
                <button
                  id="visitNext"
                  onClick={() => {
                    if (step === 3) setSlot(0);
                    setStep((step + 1) % steps.length);
                  }}
                >
                  {t(steps[step])}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d={
                        step === 3
                          ? 'M3 5v6h6M3 11a9 9 0 1 1 2 7'
                          : step === 2
                            ? 'M3 12l6 6L21 6'
                            : 'M3 12h18m-8-8 8 8-8 8'
                      }
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

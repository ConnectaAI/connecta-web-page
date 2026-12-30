import { useState } from 'react';
import { useTranslation } from 'react-i18next';
const people = ['Ana López', 'Diego Pérez', 'Sofía Ruiz', 'Luis Díaz'];
const filters = ['all', 'assistant', 'team'];
function Avatar({ index, active = true }: { index: number; active?: boolean }) {
  return (
    <span className={'av' + (active ? ' selectedAvatar' : '')} aria-hidden="true">
      {people[index]
        .split(' ')
        .map((n) => n[0])
        .join('')}
    </span>
  );
}
function Owner({ team }: { team: boolean }) {
  const { t } = useTranslation(undefined, { keyPrefix: 'business' });
  return (
    <img
      alt={t(team ? 'team' : 'assistant')}
      src={team ? '/business-assets/equipo.svg' : '/business-assets/connecta-simbolo-color.svg'}
    />
  );
}

export default function Inbox() {
  const { t } = useTranslation(undefined, { keyPrefix: 'business' });
  const [index, select] = useState(0);
  const [assigned, setAssigned] = useState([false, false, false, true]);
  const [filter, setFilter] = useState(0);
  const matches = (i: number, f: number) => f === 0 || f === (assigned[i] ? 2 : 1);
  const team = assigned[index];
  const handoff = index === 0 && team;
  function toggle() {
    setAssigned(assigned.map((value, i) => (i === index ? !value : value)));
    setFilter(0);
  }
  return (
    <section id="bandeja" className="paper pad">
      <div className="wrap">
        <div className="split top">
          <div>
            <div className="flag">
              <img alt="" src="/business-assets/conversacion.svg" /> WhatsApp
            </div>
            <h2>{t('inboxTitle')}</h2>
          </div>
          <p>{t('inboxText')}</p>
        </div>
        <div className="inbox">
          <div className="left">
            <h3>{t('inbox')}</h3>
            <div className="tags">
              {filters.map((key, f) => {
                const first = people.findIndex((_, i) => matches(i, f));
                return (
                  <button
                    key={key}
                    disabled={first < 0}
                    aria-pressed={filter === f}
                    onClick={() => {
                      setFilter(f);
                      if (!matches(index, f)) select(first);
                    }}
                  >
                    {t(key)}
                  </button>
                );
              })}
            </div>
            {people.map(
              (name, i) =>
                matches(i, filter) && (
                  <button
                    className="person"
                    key={name}
                    aria-pressed={index === i}
                    onClick={() => select(i)}
                  >
                    <Avatar index={i} active={index === i} />
                    <span className="meta">
                      <b>{name}</b>
                      <small>{t(i === 0 ? (assigned[i] ? 'wood' : 'handoff0') : 'reply' + i)}</small>
                    </span>
                    <Owner team={assigned[i]} />
                  </button>
                ),
            )}
          </div>
          <div className="thread">
            <div className="titlebar">
              <Avatar index={index} />
              <div className="meta">
                <b className="person-name">{people[index]}</b>
                <select
                  id="mobilePerson"
                  className="mobile"
                  value={index}
                  onChange={(e) => {
                    select(Number(e.target.value));
                    setFilter(0);
                  }}
                  aria-label={t('conversation')}
                >
                  {people.map((name, i) => (
                    <option value={i} key={name}>
                      {name}
                    </option>
                  ))}
                </select>
                <small>WhatsApp</small>
              </div>
              <button id="take" className="take" onClick={toggle}>
                {t(team ? 'giveBack' : 'take')}
              </button>
            </div>
            <div className="threadbody" aria-live="polite" key={index}>
              <div className="msg">{t(handoff ? 'handoff0' : 'question' + index)}</div>
              {handoff && (
                <div className="event">
                  <Owner team />
                  {t('assigned')}
                </div>
              )}
              <div className="msg mine">
                <b>{handoff ? 'Marta · ' + t('team') : t('assistant')}</b>
                {t(handoff ? 'agent' : 'reply' + index)}
              </div>
              {index === 0 && <div className="msg">{t(handoff ? 'wood' : 'handoff0')}</div>}
              {!handoff && (
                <div className="event">
                  <Owner team={team} />
                  {t(team ? 'assigned' : index === 0 ? 'asks' : 'active')}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useTranslation } from 'react-i18next';

const FOUNDERS = [
  { name: 'Josué Us', href: 'https://www.linkedin.com/in/josueus/', photo: '/jos.jpg', focus: '42% 0' },
  {
    name: 'José Pablo Rodríguez',
    href: 'https://www.linkedin.com/in/pablo-rodr%C3%ADguez-pinz%C3%B3n/',
    photo: '/jp.jpg',
    focus: '55% 0',
  },
];

export default function Studio() {
  const { t } = useTranslation(undefined, { keyPrefix: 'home.studio' });
  return (
    <section id="who-we-are" className="home-studio" data-bar="dark">
      <div className="columns">
        <div>
          <h2>{t('title')}</h2>
          <p>{t('text')}</p>
        </div>
        <div className="founders">
          {FOUNDERS.map(({ name, href, photo, focus }) => (
            <figure key={name}>
              <img src={photo} alt="" loading="lazy" style={{ objectPosition: focus }} />
              <figcaption>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {name}
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

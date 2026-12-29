import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import cves from './data/cves.json';
import projects from './data/projects.json';
import qiitaIcon from './assets/img/qiita-icon.png';
import { content, skills } from './content';
import './styles.css';

const navIds = ['about', 'experience', 'security', 'projects', 'awards'];
const storageKey = 'portfolio-lang';

function readStoredLanguage() {
  try {
    const stored = localStorage.getItem(storageKey);
    return stored === 'en' || stored === 'ja' ? stored : 'ja';
  } catch {
    return 'ja';
  }
}

function storeLanguage(lang) {
  try {
    localStorage.setItem(storageKey, lang);
  } catch {}
}

function Section({ id, eyebrow, title, children, className = '' }) {
  return (
    <section id={id} className={`section reveal ${className}`}>
      <div className="section-heading">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
      <div className="section-body">{children}</div>
    </section>
  );
}

function App() {
  const [lang, setLang] = useState(readStoredLanguage);
  const copy = content[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    storeLanguage(lang);
  }, [lang]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('visible')),
      { threshold: 0.12 },
    );
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header className="site-header">
        <a href="#about" className="brand">T3pp31</a>
        <nav>
          {copy.nav.map((label, index) => (
            <a key={label} href={`#${navIds[index]}`}>{label}</a>
          ))}
        </nav>
        <div className="language-switch" aria-label="Language">
          <button className={lang === 'ja' ? 'active' : ''} onClick={() => setLang('ja')}>JP</button>
          <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
        </div>
      </header>

      <main>
        <section id="about" className="hero">
          <div className="hero-copy">
            <p className="eyebrow">{copy.eyebrow}</p>
            <h1>
              Fukutomi <span>Teppei</span>
            </h1>
            <p className="hero-role">{copy.location} · {copy.role}</p>
            <p className="hero-lead">{copy.lead}</p>
            <div className="hero-badge">{copy.kaggle}</div>
            <div className="hero-actions">
              <a className="button primary" href="#projects">{copy.ctaPrimary}</a>
              <a className="button secondary" href="https://github.com/T3pp31" target="_blank" rel="noreferrer">{copy.ctaSecondary}</a>
              <a className="button secondary" href="https://www.kaggle.com/ttyn4519" target="_blank" rel="noreferrer">Kaggle</a>
              <a className="icon-link" href="https://qiita.com/T3pp31" target="_blank" rel="noreferrer" aria-label="Qiita">
                <img src={qiitaIcon} alt="Qiita" />
              </a>
            </div>
          </div>
          <aside className="hero-index" aria-label="Portfolio index">
            <span>Index</span>
            {copy.nav.slice(1).map((label, index) => (
              <a key={label} href={`#${navIds[index + 1]}`}>
                <small>{String(index + 1).padStart(2, '0')}</small>
                {label}
              </a>
            ))}
          </aside>
        </section>

        <section className="stats-grid reveal">
          {copy.stats.map(([value, label]) => (
            <div className="stat-card" key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </section>

        <div className="two-column">
          <Section id="dreams" title={copy.dreamsTitle}>
            <div className="card-list">
              {copy.dreams.map((item) => <p className="glass-card" key={item}>{item}</p>)}
            </div>
          </Section>
          <Section id="goals" title={copy.goalsTitle}>
            <div className="card-list">
              {copy.goals.map((item) => <p className="glass-card accent" key={item}>{item}</p>)}
            </div>
          </Section>
        </div>

        <Section id="experience" title={copy.experienceTitle}>
          <div className="timeline">
            {copy.experience.map((job) => (
              <article className="timeline-item" key={`${job.company}-${job.date}`}>
                <span className="timeline-date">{job.date}</span>
                <div>
                  <h3>{job.company}</h3>
                  <h4>{job.role}</h4>
                  {(Array.isArray(job.desc) ? job.desc : [job.desc]).filter(Boolean).map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section id="education" title={copy.educationTitle}>
          <div className="glass-card education-card">
            <div>
              <h3>{copy.education.school}</h3>
              <p>{copy.education.degree}</p>
              <span>{copy.education.fields}</span>
            </div>
            <strong>{copy.education.date}</strong>
          </div>
        </Section>

        <Section id="skills" title={copy.skillsTitle} eyebrow={copy.skillsSubtitle}>
          <div className="skill-cloud">
            {skills.map((skill) => <span key={skill}>{skill}</span>)}
          </div>
        </Section>

        <Section id="libraries" title={copy.librariesTitle}>
          <p className="section-intro">{copy.librariesIntro}</p>
          <div className="project-grid compact">
            {copy.libraries.map(([name, desc, url]) => (
              <a className="project-card" href={url} target="_blank" rel="noreferrer" key={name}>
                <span>OSS</span>
                <h3>{name}</h3>
                <p>{desc}</p>
              </a>
            ))}
          </div>
        </Section>

        <Section id="security" title={copy.securityTitle}>
          <p className="section-intro">{copy.securityIntro}</p>
          {cves.map((cve) => (
            <article className="cve-card" key={cve.id}>
              <div className="cve-header">
                <div>
                  <span className="cve-id">{cve.id}</span>
                  <h3>{cve.title[lang]}</h3>
                </div>
                <div className="severity">CVSS {cve.cvss} · {cve.severity}</div>
              </div>
              <p>{cve.description[lang]}</p>
              <div className="link-row">
                {cve.links.map((link) => <a href={link.url} target="_blank" rel="noreferrer" key={link.url}>{link.label}</a>)}
              </div>
            </article>
          ))}
        </Section>

        <Section id="projects" title={copy.projectsTitle}>
          <p className="section-intro">{copy.projectsIntro}</p>
          <div className="project-grid">
            {projects.map((project) => (
              <a className="project-card" href={project.url} target="_blank" rel="noreferrer" key={project.name}>
                <span>Project</span>
                <h3>{project.name}</h3>
                <p>{project.description[lang]}</p>
              </a>
            ))}
          </div>
        </Section>

        <Section id="publications" title={copy.publicationsTitle}>
          <article className="publication-card">
            <span className="eyebrow">IPSJ 2023</span>
            <h3>{copy.publication.title}</h3>
            <p className="authors">{copy.publication.authors}</p>
            <p className="journal">{copy.publication.journal}</p>
            <p>{copy.publication.abstract}</p>
            <div className="link-row">
              <a href="https://ipsj.ixsq.nii.ac.jp/records/230864" target="_blank" rel="noreferrer">{copy.publication.paper}</a>
              <a href="https://www.ipsj.or.jp/" target="_blank" rel="noreferrer">{copy.publication.org}</a>
            </div>
          </article>
        </Section>

        <Section id="awards" title={copy.awardsTitle}>
          <div className="achievement-grid">
            {copy.awards.map((award) => <div className="achievement" key={award}>{award}</div>)}
          </div>
        </Section>

        <Section id="certifications" title={copy.certificationsTitle}>
          <div className="achievement-grid certifications">
            {copy.certifications.map((certification) => <div className="achievement" key={certification}>{certification}</div>)}
          </div>
        </Section>
      </main>

      <footer>
        <span>© 2026 Teppei Fukutomi</span>
        <a href="https://github.com/T3pp31" target="_blank" rel="noreferrer">GitHub</a>
      </footer>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);

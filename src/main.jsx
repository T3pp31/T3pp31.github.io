import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import cves from './data/cves.json';
import projects from './data/projects.json';
import qiitaIcon from './assets/img/qiita-icon.png';
import { content, skills } from './content';
import './styles.css';

const navIds = ['about', 'experience', 'security', 'projects', 'awards'];
const storageKey = 'portfolio-lang';
const maxStaggerIndex = 10;
const staggerStepMs = 34;

function staggerStyle(index) {
  return { '--stagger': `${Math.min(index, maxStaggerIndex) * staggerStepMs}ms` };
}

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

const terminalStreamCount = 5;
const terminalRepeatCount = 12;
const terminalProjectNames = projects.slice(0, 3).map((project) => `${project.name}/`).join(' ');
const terminalSkillNames = skills.slice(0, 4).map((skill) => `"${skill.toLowerCase()}"`).join(', ');
const terminalCveId = cves[0]?.id || 'no_cve_found';

const terminalLog = [
  '$ whoami',
  '> teppei_fukutomi',
  '$ ls -la ./projects',
  `> ${terminalProjectNames}`,
  '$ cat skills.json',
  `> [${terminalSkillNames}]`,
  '$ grep CVE ./security.log',
  `> ${terminalCveId}`,
  '$ cargo build --release',
  '> build finished',
  '$ python train.py --fold 0',
  '> validation complete',
  '$ git status --short',
  '> ready',
];

function TerminalBackground({ paused }) {
  return (
    <div className={`terminal-background${paused ? ' paused' : ''}`} aria-hidden="true">
      {Array.from({ length: terminalStreamCount }, (_, streamIndex) => {
        const rotated = [...terminalLog.slice(streamIndex * 2), ...terminalLog.slice(0, streamIndex * 2)];
        const text = Array.from({ length: terminalRepeatCount }, () => rotated).flat().join('\n');
        return (
          <pre
            className="terminal-stream"
            style={{
              '--stream-left': `${4 + streamIndex * 18}%`,
              '--stream-duration': `${34 + streamIndex * 5}s`,
              '--stream-delay': `${streamIndex * -6}s`,
              '--stream-opacity': 0.2 - (streamIndex % 3) * 0.035,
              '--stream-shift': `${100 / terminalRepeatCount}%`,
            }}
            key={streamIndex}
            data-text={text}
          />
        );
      })}
    </div>
  );
}

function Section({ id, eyebrow, command, title, children, className = '' }) {
  return (
    <section id={id} className={`section reveal ${className}`}>
      <div className="section-heading">
        {command && <span className="command-label">{command}</span>}
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
      <div className="section-body">{children}</div>
    </section>
  );
}

function App() {
  const [lang, setLang] = useState(readStoredLanguage);
  const [activeSection, setActiveSection] = useState('about');
  const [backgroundPaused, setBackgroundPaused] = useState(false);
  const copy = content[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    storeLanguage(lang);
  }, [lang]);

  useEffect(() => {
    const revealObserver = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('visible')),
      { threshold: 0.04 },
    );
    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

    const statusSections = Array.from(document.querySelectorAll('main > section[id]'));
    let animationFrame = 0;
    const updateActiveSection = () => {
      const activationLine = window.innerHeight * 0.38;
      let current = statusSections[0]?.id || 'about';
      for (const section of statusSections) {
        if (section.getBoundingClientRect().top > activationLine) break;
        current = section.id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        current = statusSections[statusSections.length - 1]?.id || current;
      }
      setActiveSection(current);
    };
    const queueActiveSectionUpdate = () => {
      if (animationFrame) return;
      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        updateActiveSection();
      });
    };
    updateActiveSection();
    window.addEventListener('scroll', queueActiveSectionUpdate, { passive: true });
    window.addEventListener('resize', queueActiveSectionUpdate);

    return () => {
      revealObserver.disconnect();
      window.removeEventListener('scroll', queueActiveSectionUpdate);
      window.removeEventListener('resize', queueActiveSectionUpdate);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <>
      <TerminalBackground paused={backgroundPaused} />
      <div className="status-bar">
        <span aria-hidden="true">PORTFOLIO // UTF-8</span>
        <span className="status-section" aria-hidden="true">SECTION: {activeSection.toUpperCase().replace(/-/g, '_')}</span>
        <button
          type="button"
          className="motion-toggle"
          aria-pressed={!backgroundPaused}
          onClick={() => setBackgroundPaused((paused) => !paused)}
        >
          BG MOTION: {backgroundPaused ? 'OFF' : 'ON'}
        </button>
        <span aria-hidden="true">STATUS: ONLINE</span>
      </div>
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
            <p className="terminal-line"><span>$</span> whoami<span className="hero-cursor" aria-hidden="true">█</span></p>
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
          {copy.stats.map(([value, label], index) => (
            <div className="stat-card reveal-item" style={staggerStyle(index)} key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </section>

        <div className="two-column">
          <Section id="dreams" title={copy.dreamsTitle} command="$ cat dreams.txt">
            <div className="card-list">
              {copy.dreams.map((item, index) => <p className="glass-card reveal-item" style={staggerStyle(index)} key={item}>{item}</p>)}
            </div>
          </Section>
          <Section id="goals" title={copy.goalsTitle} command="$ cat goals.txt">
            <div className="card-list">
              {copy.goals.map((item, index) => <p className="glass-card accent reveal-item" style={staggerStyle(index)} key={item}>{item}</p>)}
            </div>
          </Section>
        </div>

        <Section id="experience" title={copy.experienceTitle} command="// experience">
          <div className="timeline">
            {copy.experience.map((job, index) => (
              <article className="timeline-item reveal-item" style={staggerStyle(index)} key={`${job.company}-${job.date}`}>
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

        <Section id="education" title={copy.educationTitle} command="$ cat education.log">
          <div className="glass-card education-card reveal-item" style={staggerStyle(0)}>
            <div>
              <h3>{copy.education.school}</h3>
              <p>{copy.education.degree}</p>
              <span>{copy.education.fields}</span>
            </div>
            <strong>{copy.education.date}</strong>
          </div>
        </Section>

        <Section id="skills" title={copy.skillsTitle} eyebrow={copy.skillsSubtitle} command="$ cat skills.json">
          <div className="skill-cloud">
            {skills.map((skill, index) => <span className="reveal-item" style={staggerStyle(index)} key={skill}>{skill}</span>)}
          </div>
        </Section>

        <Section id="libraries" title={copy.librariesTitle} command="$ ls -la ./oss">
          <p className="section-intro">{copy.librariesIntro}</p>
          <div className="project-grid compact">
            {copy.libraries.map(([name, desc, url], index) => (
              <a className="project-card reveal-item" style={staggerStyle(index)} href={url} target="_blank" rel="noreferrer" key={name}>
                <span>OSS</span>
                <h3>{name}</h3>
                <p>{desc}</p>
              </a>
            ))}
          </div>
        </Section>

        <Section id="security" title={copy.securityTitle} command="$ grep CVE ./security.log">
          <p className="section-intro">{copy.securityIntro}</p>
          {cves.map((cve, index) => (
            <article className="cve-card reveal-item" style={staggerStyle(index)} key={cve.id}>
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

        <Section id="projects" title={copy.projectsTitle} command="$ ls -la ./projects">
          <p className="section-intro">{copy.projectsIntro}</p>
          <div className="project-grid">
            {projects.map((project, index) => (
              <a className="project-card reveal-item" style={staggerStyle(index)} href={project.url} target="_blank" rel="noreferrer" key={project.name}>
                <span>Project</span>
                <h3>{project.name}</h3>
                <p>{project.description[lang]}</p>
              </a>
            ))}
          </div>
        </Section>

        <Section id="publications" title={copy.publicationsTitle} command="$ open publications/">
          <article className="publication-card reveal-item" style={staggerStyle(0)}>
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

        <Section id="awards" title={copy.awardsTitle} command="$ sort awards.log">
          <div className="achievement-grid">
            {copy.awards.map((award, index) => <div className="achievement reveal-item" style={staggerStyle(index)} key={award}>{award}</div>)}
          </div>
        </Section>

        <Section id="certifications" title={copy.certificationsTitle} command="$ ls -la ./certs">
          <div className="achievement-grid certifications">
            {copy.certifications.map((certification, index) => <div className="achievement reveal-item" style={staggerStyle(index)} key={certification}>{certification}</div>)}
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

import {
  certifications,
  education,
  experience,
  featured,
  profile,
  projects,
  skills,
  stats,
} from '../data/content'
import { ArrowUpRight, Download, GitHub, LinkedIn, Mail, Phone } from '../icons'

export const chapters = [
  { label: 'Cover', page: 0 },
  { label: 'Preface', page: 1 },
  { label: 'Glide', page: 3 },
  { label: 'Experience', page: 5 },
  { label: 'Skills', page: 9 },
  { label: 'Contact', page: 11 },
]

const roman = ['I', 'II', 'III', 'IV', 'V']

function Paper({ n, running, children, className = '' }) {
  return (
    <article className={`page page--paper ${className}`}>
      <div className="page__body">{children}</div>
      <footer className="page__foot">
        <span>{running}</span>
        <span>{n}</span>
      </footer>
    </article>
  )
}

function ChapterHead({ num, title, kicker }) {
  return (
    <header className="chapter-head">
      <span className="chapter-head__num">Chapter {roman[num - 1]}</span>
      <h2>{title}</h2>
      {kicker && <p className="chapter-head__kicker">{kicker}</p>}
    </header>
  )
}

function Role({ company, about, role }) {
  return (
    <section className="role">
      <p className="eyebrow">{company}</p>
      <h3>{role.title}</h3>
      <p className="role__meta">
        {role.period}
        {about ? ` · ${about}` : ''}
      </p>
      <ul className="bullets">
        {role.points.map((pt) => (
          <li key={pt}>{pt}</li>
        ))}
      </ul>
    </section>
  )
}

const [glide, softborne] = experience

export function renderPages(goTo) {
  const Toc = ({ label, page }) => (
    <li>
      <button onClick={() => goTo(page)}>
        <span>{label}</span>
        <span className="toc__dots" aria-hidden="true" />
        <span>{page}</span>
      </button>
    </li>
  )

  return [
    /* 0 — front cover */
    <article key="cover" className="page page--cover">
      <div className="cover__frame">
        <p className="cover__top">A Portfolio</p>
        <div>
          <h1 className="cover__title">
            Hari
            <br />
            Prasath
          </h1>
          <p className="cover__sub">
            {profile.role}
            <br />
            {profile.title}
          </p>
        </div>
        <p className="cover__bottom">{profile.location}</p>
      </div>
    </article>,

    /* 1 — portrait */
    <Paper key="portrait" n={1} running="Preface" className="page--portrait">
      <figure className="portrait">
        <img src={profile.founderPhoto} alt={`Portrait of ${profile.name}`} />
      </figure>
      <h2 className="portrait__name">{profile.name}</h2>
      <p className="portrait__role">
        {profile.role} · {profile.title}
      </p>
      <p className="portrait__meta">
        {profile.location} · <span className="dot-live" /> {profile.availability}
      </p>
    </Paper>,

    /* 2 — preface + contents */
    <Paper key="preface" n={2} running="Preface">
      <p className="eyebrow">Preface</p>
      <p className="lead dropcap">{profile.summary}</p>
      <h3 className="toc__title">Contents</h3>
      <ol className="toc">
        <Toc label="I. Building Glide" page={3} />
        <Toc label="II. Experience" page={5} />
        <Toc label="Selected projects" page={8} />
        <Toc label="III. Skills & Education" page={9} />
        <Toc label="IV. Contact" page={11} />
      </ol>
    </Paper>,

    /* 3 — Glide */
    <Paper key="glide" n={3} running="Building Glide">
      <ChapterHead num={1} title="Building Glide" kicker={featured.role} />
      <div className="brand-row">
        <img src={featured.logo} alt="" width="40" height="40" />
        <div>
          <strong>{featured.name}</strong>
          <span>{featured.tagline}</span>
        </div>
      </div>
      <p>{featured.description}</p>
      <ul className="tags" aria-label="Tech stack">
        {featured.stack.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <a className="link-btn" href={featured.url} target="_blank" rel="noreferrer">
        Visit {featured.urlLabel} <ArrowUpRight />
      </a>
    </Paper>,

    /* 4 — Glide highlights */
    <Paper key="glide-2" n={4} running="Building Glide">
      <p className="eyebrow">What makes it work</p>
      <ol className="numbered">
        {featured.highlights.map((h) => (
          <li key={h.title}>
            <h3>{h.title}</h3>
            <p>{h.text}</p>
          </li>
        ))}
      </ol>
      <dl className="stats">
        {stats.map((s) => (
          <div key={s.label}>
            <dd>{s.value}</dd>
            <dt>{s.label}</dt>
          </div>
        ))}
      </dl>
    </Paper>,

    /* 5 — Glide role */
    <Paper key="exp-1" n={5} running="Experience">
      <ChapterHead num={2} title="Experience" />
      <Role company={glide.company} about={glide.about} role={glide.roles[0]} />
    </Paper>,

    /* 6 — Softborne, full-stack */
    <Paper key="exp-2" n={6} running="Experience">
      <Role company={softborne.company} about={softborne.about} role={softborne.roles[0]} />
    </Paper>,

    /* 7 — Softborne, junior */
    <Paper key="exp-3" n={7} running="Experience">
      <Role company={softborne.company} role={softborne.roles[1]} />
    </Paper>,

    /* 8 — projects */
    <Paper key="projects" n={8} running="Experience">
      <p className="eyebrow">Selected projects</p>
      <ul className="projects">
        {projects.map((p) => (
          <li key={p.name}>
            <span className="projects__kind">{p.kind}</span>
            <h3>{p.name}</h3>
            <p>{p.description}</p>
            <p className="projects__stack">{p.stack.join(' · ')}</p>
          </li>
        ))}
      </ul>
    </Paper>,

    /* 9 — skills */
    <Paper key="skills" n={9} running="Skills & Education">
      <ChapterHead num={3} title="Skills" />
      <div className="skills">
        {skills.map((g) => (
          <section key={g.group}>
            <h3>{g.group}</h3>
            <ul className="tags">
              {g.items.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Paper>,

    /* 10 — education */
    <Paper key="education" n={10} running="Skills & Education">
      <p className="eyebrow">Education</p>
      <div className="edu">
        <h3>{education.degree}</h3>
        <p>{education.school}</p>
        <p className="role__meta">
          {education.period} · {education.detail}
        </p>
      </div>
      <p className="eyebrow">Certifications</p>
      <ul className="certs">
        {certifications.map((c) => (
          <li key={c.name}>
            <span>{c.name}</span>
            <span>{c.issuer}</span>
          </li>
        ))}
      </ul>
    </Paper>,

    /* 11 — contact */
    <Paper key="contact" n={11} running="Contact">
      <ChapterHead num={4} title="Let’s talk." />
      <p className="lead">
        Open to full-stack and product engineering roles, collaborations and conversations about
        Glide. Email is the fastest way to reach me.
      </p>
      <ul className="contact">
        <li>
          <a href={`mailto:${profile.email}`}>
            <Mail /> {profile.email}
          </a>
        </li>
        <li>
          <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>
            <Phone /> {profile.phone}
          </a>
        </li>
        <li>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            <LinkedIn /> {profile.linkedinHandle}
          </a>
        </li>
        <li>
          <a href={profile.github} target="_blank" rel="noreferrer">
            <GitHub /> {profile.githubHandle}
          </a>
        </li>
      </ul>
    </Paper>,

    /* 12 — closing */
    <Paper key="end" n={12} running="Contact" className="page--end">
      <p className="end__mark">Fin.</p>
      <p>Thank you for reading.</p>
      <div className="end__actions">
        <a className="link-btn link-btn--solid" href={profile.resume} download>
          <Download /> Download résumé
        </a>
        <button className="link-btn" onClick={() => goTo(0)}>
          Back to the cover
        </button>
      </div>
    </Paper>,

    /* 13 — back cover */
    <article key="back" className="page page--cover page--back">
      <div className="cover__frame">
        <span className="monogram">HP</span>
        <p className="cover__bottom">
          {profile.name} · {new Date().getFullYear()}
        </p>
      </div>
    </article>,
  ]
}

import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rajesh Pandhare — Technology Leader · AI/ML" },
      {
        name: "description",
        content:
          "Technology leader with 19+ years across AI/ML platforms, database architecture, and enterprise engineering. Building intelligent systems and the teams that ship them.",
      },
      { property: "og:title", content: "Rajesh Pandhare — Technology Leader · AI/ML" },
      {
        property: "og:description",
        content: "AI/ML platforms, database architecture, and engineering leadership. Pune, India.",
      },
    ],
  }),
  component: Home,
});

function SectionHeading({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className="border-t border-border pt-8 font-serif text-2xl sm:text-[1.75rem] font-semibold tracking-tight"
    >
      {children}
    </h2>
  );
}

const work = [
  {
    title: "TalentPulse360",
    body: "A production multi-agent generative-AI platform for HR, built on Gemini's Agent Development Kit — compressing seven-day review cycles into thirty minutes.",
  },
  {
    title: "RAG on Vertex AI",
    body: "Retrieval-augmented generation with pgvector and fine-tuned embeddings, orchestrated with LangGraph for stateful, low-latency agent workflows.",
  },
  {
    title: "Opteon reliability",
    body: "Release management and incident response for a nationwide property-valuation platform — a 30% reduction in production downtime.",
  },
];

const jobs = [
  {
    period: "2020 — now",
    title: "Technology Lead, AI/ML",
    company: "Kanaka Software",
    notes: [
      "Lead engineering teams of up to 25 building production generative-AI systems on Google Cloud — multi-agent platforms, RAG pipelines, and the data infrastructure beneath them.",
      "Designed and shipped TalentPulse360; run release management for Opteon; deploy AI services on Cloud Run and Cloud SQL with full CI/CD and observability.",
    ],
  },
  {
    period: "2017 — 2020",
    title: "Lead Application Engineer",
    company: "Honeywell Process Solutions",
    notes: [
      "Directed delivery of enterprise automation for Saudi Aramco, Pertamina, and KOTC — improving operational efficiency by up to 30% — and negotiated a ten-year service contract with Pertamina in Jakarta.",
    ],
  },
  {
    period: "2016 — 2017",
    title: "Database Consultant Lead",
    company: "Tieto",
    notes: [
      "Managed mission-critical banking databases for Westpac and Bank of America Merrill Lynch; improved application performance by 70% through SQL optimization and halved manual DBA work with automation.",
    ],
  },
  {
    period: "2016",
    title: "Associate Consultant",
    company: "Tata Consultancy Services",
    notes: [
      "Led a team of 30 DBAs administering 1,000+ production IBM DB2 instances for Morgan Stanley.",
    ],
  },
  {
    period: "2014 — 2016",
    title: "Senior DBA Consultant",
    company: "Tieto",
    notes: [
      "Production database engineering for Westpac and BAML in regulated financial environments; earned a company award for a 70% application performance improvement.",
    ],
  },
  {
    period: "2008 — 2014",
    title: "Database Developer",
    company: "ACI Worldwide",
    notes: [
      "Built SQL and data-processing logic for high-volume payment systems serving DBS Singapore, Standard Chartered, and KBank Thailand.",
    ],
  },
  {
    period: "2005 — 2008",
    title: "C++ Developer",
    company: "Honeywell Process Solutions",
    notes: ["Backend services and database interfaces for industrial data-acquisition systems."],
  },
];

const skills = [
  {
    area: "AI / ML",
    items:
      "Generative AI, multi-agent systems, RAG, prompt engineering, LangGraph & LangChain, Vertex AI, Gemini ADK",
  },
  {
    area: "Engineering",
    items: "Python, C++, FastAPI, REST APIs, application architecture, CI/CD, observability",
  },
  {
    area: "Data",
    items: "SQL, PostgreSQL, DB2, pgvector, BigQuery, Dataflow, Pub/Sub",
  },
  {
    area: "Cloud",
    items: "Google Cloud, Cloud Run, Cloud SQL, Looker Studio, AIOps",
  },
  {
    area: "Leadership",
    items: "Team & stakeholder management, product management, Six Sigma Green Belt",
  },
];

const education = [
  {
    period: "2018",
    school: "BITS Pilani",
    detail: "M.Tech, Computer Science",
  },
  {
    period: "2004",
    school: "Savitribai Phule Pune University",
    detail: "B.Tech, Computer Science & Engineering",
  },
];

function Home() {
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="container-prose fade-in">
        {/* Intro */}
        <section className="pt-16 sm:pt-20">
          <h1 className="font-serif text-[2.5rem] sm:text-[3.25rem] leading-[1.12] font-semibold">
            Building intelligent systems —{" "}
            <em className="font-medium">and the teams that ship them.</em>
          </h1>
          <div className="mt-8 space-y-5">
            <p>
              I'm Rajesh — a technology leader in Pune, India. For nearly two decades I've built
              AI/ML platforms, tuned mission-critical databases for global banks, and led
              engineering teams that deliver enterprise software with craft and accountability.
            </p>
            <p className="text-muted-foreground">
              These days I lead AI/ML engineering at Kanaka Software, designing production
              generative-AI systems on Google Cloud. Before that: Honeywell, Tieto, Tata Consultancy
              Services, and ACI Worldwide — a path that runs from C++ and payment databases to
              multi-agent AI platforms.
            </p>
            <p className="text-muted-foreground">
              I'm open to architect, product, and AI engineering leadership roles. The best way to
              reach me is{" "}
              <a href="mailto:pandharerajesh@gmail.com" className="link text-foreground">
                email
              </a>
              ; I'm also on{" "}
              <a
                href="https://www.linkedin.com/in/rajeshpandhare/"
                target="_blank"
                rel="noopener noreferrer"
                className="link text-foreground"
              >
                LinkedIn
              </a>
              ,{" "}
              <a
                href="https://github.com/rajeshkanaka"
                target="_blank"
                rel="noopener noreferrer"
                className="link text-foreground"
              >
                GitHub
              </a>
              , and{" "}
              <a
                href="https://x.com/raje1711"
                target="_blank"
                rel="noopener noreferrer"
                className="link text-foreground"
              >
                X
              </a>
              .
            </p>
          </div>
        </section>

        {/* Selected work */}
        <section className="mt-16">
          <SectionHeading id="work">Selected work</SectionHeading>
          <div className="mt-6 space-y-7">
            {work.map((w) => (
              <article key={w.title}>
                <h3 className="font-serif text-xl font-semibold">{w.title}</h3>
                <p className="text-muted-foreground mt-1">{w.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section className="mt-16">
          <SectionHeading id="experience">Experience</SectionHeading>
          <div className="mt-6 space-y-9">
            {jobs.map((job) => (
              <article
                key={`${job.company}-${job.period}`}
                className="grid sm:grid-cols-[7.5rem_1fr] gap-x-8 gap-y-1"
              >
                <p className="font-sans text-[0.8125rem] text-muted-foreground pt-1 whitespace-nowrap">
                  {job.period}
                </p>
                <div>
                  <h3 className="text-lg font-semibold">
                    {job.title}
                    <span className="text-muted-foreground font-normal"> · {job.company}</span>
                  </h3>
                  <div className="mt-1.5 space-y-2">
                    {job.notes.map((n, i) => (
                      <p key={i} className="text-muted-foreground text-[0.9375rem] leading-relaxed">
                        {n}
                      </p>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section className="mt-16">
          <SectionHeading id="skills">Skills</SectionHeading>
          <div className="mt-6 space-y-4">
            {skills.map((s) => (
              <div key={s.area} className="grid sm:grid-cols-[7.5rem_1fr] gap-x-8 gap-y-0.5">
                <p className="font-sans text-[0.8125rem] text-muted-foreground pt-1 whitespace-nowrap">
                  {s.area}
                </p>
                <p className="text-[0.9375rem] leading-relaxed">{s.items}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Education */}
        <section className="mt-16">
          <SectionHeading id="education">Education</SectionHeading>
          <div className="mt-6 space-y-4">
            {education.map((e) => (
              <div key={e.school} className="grid sm:grid-cols-[7.5rem_1fr] gap-x-8 gap-y-0.5">
                <p className="font-sans text-[0.8125rem] text-muted-foreground pt-1 whitespace-nowrap">
                  {e.period}
                </p>
                <p>
                  <span className="font-semibold">{e.school}</span>
                  <span className="text-muted-foreground"> — {e.detail}</span>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="mt-16">
          <SectionHeading id="contact">Contact</SectionHeading>
          <div className="mt-6 space-y-5">
            <p>
              Whether you're scaling an AI platform, modernizing a data backbone, or looking for a
              leader to anchor your engineering org — I'd love to hear what you're building.
            </p>
            <p className="font-serif text-xl">
              <a href="mailto:pandharerajesh@gmail.com" className="link">
                pandharerajesh@gmail.com
              </a>
            </p>
            <p className="font-sans text-[0.8125rem] text-muted-foreground">
              +91 83908 20380 · Pune, India
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

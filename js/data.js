// All the words on the site live in this one file.
// Edit here, then run `node tools/build.mjs` so the text version inside index.html stays in step.

export const person = {
  name: 'Rajesh Pandhare',
  role: 'Associate Director, KPMG Global Services',
  place: 'Pune, India',
  headline: 'Building intelligent systems, and the teams that ship them.',
  about: [
    'An AI-first technical leader with 19+ years in software engineering. For the last five I have driven generative-AI strategy, roadmaps and delivery for enterprise clients.',
    'Today I lead a team of ten engineers at KPMG Global Services in Pune, delivering enterprise AI for banking and financial services clients. I also write about agentic coding and maintain open-source AI tooling.',
  ],
  languages: ['English', 'Hindi', 'Marathi'],
  facts: [
    { value: '19+', label: 'years in software engineering' },
    { value: '25', label: 'engineers on the largest team I have led' },
    { value: '9', label: 'global banks and energy companies served' },
  ],
  email: 'pandharerajesh@gmail.com',
  phone: '+91 83908 20380',
  links: [
    { label: 'LinkedIn', text: 'linkedin.com/in/rajeshpandhare', url: 'https://www.linkedin.com/in/rajeshpandhare/' },
    { label: 'GitHub', text: 'github.com/rajeshkanaka', url: 'https://github.com/rajeshkanaka' },
    { label: 'Medium', text: 'medium.com/@pandharerajesh', url: 'https://medium.com/@pandharerajesh' },
  ],
};

export const work = [
  {
    id: 'talentpulse360',
    title: 'TalentPulse360',
    figure: '7 days',
    figureTo: '30 minutes',
    figureLabel: 'recruiter research time',
    line: 'A multi-agent generative-AI platform for an executive search client.',
    body: [
      'A production multi-agent generative-AI platform for an executive search client, built with Python, FastAPI, Google’s Agent Development Kit, Gemini, Vertex AI and pgvector.',
      'It cut recruiter research time from seven days to thirty minutes and improved process efficiency by 85%.',
    ],
    tags: ['Multi-agent systems', 'Google ADK and Gemini', 'FastAPI', 'pgvector'],
  },
  {
    id: 'rag-vertex',
    title: 'RAG on Vertex AI',
    figure: 'pgvector',
    figureTo: 'LangGraph',
    figureLabel: 'retrieval and orchestration',
    line: 'Retrieval-augmented generation with stateful agents.',
    body: [
      'Scalable RAG pipelines with pgvector for context-aware LLM responses, with embeddings tuned for low-latency inference.',
      'Orchestrated with LangGraph for stateful, low-latency agent workflows.',
    ],
    tags: ['RAG', 'pgvector', 'LangGraph', 'Vertex AI'],
  },
  {
    id: 'opteon',
    title: 'Opteon reliability',
    figure: '30%',
    figureTo: '',
    figureLabel: 'less production downtime',
    line: 'Release management for a nationwide valuation platform.',
    body: [
      'Release management and incident response for a nationwide property-valuation platform.',
      'End-to-end CI/CD on Google Cloud and structured root cause analysis cut production downtime by 30%.',
    ],
    tags: ['Release management', 'Incident response', 'CI/CD on Google Cloud'],
  },
  {
    id: 'prompt-frameworks',
    title: 'Prompt frameworks',
    figure: '40%',
    figureTo: '',
    figureLabel: 'faster turnaround',
    line: 'Automated report generation and competitor analysis.',
    body: [
      'Prompt engineering frameworks that automate report generation and competitor analysis.',
      'They raised data accuracy and reduced turnaround time by 40%.',
    ],
    tags: ['Prompt engineering', 'Report automation', 'Competitor analysis'],
  },
];

export const jobs = [
  {
    id: 'kpmg',
    mark: 'A team of 10. Enterprise AI for banking and financial services.',
    from: '2026', to: 'now',
    title: 'Associate Director',
    company: 'KPMG Global Services',
    notes: [
      'Lead a team of 10 engineers delivering enterprise AI solutions for banking and financial services clients.',
      'Own a production RAG ingestion platform on Azure end to end: use-case intake, architecture, development, rollout, monitoring and support for a global banking client.',
      'Drive the AI roadmap and the delivery operating model for client projects on an agentic low-code platform, and guide the migration of legacy projects to modern stacks.',
    ],
  },
  {
    id: 'kanaka',
    mark: 'Teams of up to 25. TalentPulse360 and Opteon.',
    from: '2020', to: '2026',
    title: 'Technology Lead, AI/ML',
    company: 'Kanaka Software Consulting',
    notes: [
      'Defined the generative-AI strategy and technology roadmap for the company’s AI product line, from use-case discovery through architecture, build and production operations.',
      'Architected and launched TalentPulse360, a multi-agent GenAI platform for an executive search client, cutting recruiter research time from 7 days to 30 minutes.',
      'Built prompt engineering frameworks that automated report generation and competitor analysis, reducing turnaround time by 40%.',
      'Set up the delivery operating model: CI/CD on Google Cloud, release management and incident response, which cut system downtime by 30%.',
      'Directed and mentored engineering teams of up to 25.',
    ],
  },
  {
    id: 'honeywell-2',
    mark: 'Saudi Aramco, Pertamina and KOTC.',
    from: '2017', to: '2020',
    title: 'Advanced Systems Engineer',
    company: 'Honeywell Automation India',
    notes: [
      'Directed delivery of enterprise automation for Saudi Aramco, Pertamina and KOTC, improving operational efficiency by up to 30%.',
      'Negotiated a ten-year service contract with Pertamina in Jakarta.',
      'Improved production support processes, raising system uptime and reliability by 25%.',
    ],
  },
  {
    id: 'tieto-2',
    mark: 'Westpac and Bank of America Merrill Lynch.',
    from: '2016', to: '2017',
    title: 'Senior Database Administrator',
    company: 'Tieto India',
    notes: [
      'Managed mission-critical banking databases for Westpac and Bank of America Merrill Lynch.',
      'Improved application performance by 70% through SQL optimization, and halved manual DBA work with automation.',
    ],
  },
  {
    id: 'tcs',
    mark: 'Morgan Stanley. More than 1,000 DB2 instances.',
    from: '2016', to: '', span: 'seven months',
    title: 'Assistant Consultant',
    company: 'Tata Consultancy Services',
    notes: [
      'Led a team of 30 DBAs administering more than 1,000 production IBM DB2 instances for Morgan Stanley.',
      'Set standard procedures for DB2 provisioning, backup, recovery and capacity planning.',
    ],
  },
  {
    id: 'tieto-1',
    mark: 'Westpac and Bank of America Merrill Lynch.',
    from: '2014', to: '2016',
    title: 'Senior Database Administrator',
    company: 'Tieto Software Technologies',
    notes: [
      'Production database engineering for Westpac and Bank of America Merrill Lynch in regulated financial environments.',
      'Earned a company award for a 70% application performance improvement.',
    ],
  },
  {
    id: 'aci',
    mark: 'DBS Singapore, Standard Chartered and KBank Thailand.',
    from: '2008', to: '2014',
    title: 'Software Engineer',
    company: 'ACI Worldwide',
    notes: [
      'Built SQL, stored procedures and data-processing logic for high-volume payment systems serving DBS Singapore, Standard Chartered and KBank Thailand.',
      'Delivered backend solutions for transaction processing platforms in regulated banking environments.',
    ],
  },
  {
    id: 'honeywell-1',
    mark: 'C++ for industrial data-acquisition systems.',
    from: '2006', to: '2008',
    title: 'Engineer',
    company: 'Honeywell Automation India',
    notes: ['Backend services and database interfaces in C++ and SQL for real-time industrial data-acquisition systems.'],
  },
  {
    id: 'teamlease',
    mark: 'Where it started.',
    from: '2005', to: '2006',
    title: 'Software Engineer',
    company: 'TeamLease Services',
    notes: ['Where it started: my first job as a software engineer.'],
  },
];

const M = 'https://medium.com';
export const writing = [
  {
    id: 'claude-code-60-days',
    title: 'Claude Code: What’s New in 60 Days',
    sub: 'A developer workshop',
    outlet: 'Towards AI', date: 'November 2026', read: '8 min read',
    url: `${M}/towards-artificial-intelligence/claude-code-whats-new-in-60-days-developer-workshop-6ceb50c8cf9f`,
  },
  {
    id: 'claude-code-paying-less',
    title: 'Claude Code Re-sends Your Whole Session Every Turn',
    sub: 'Here is Anthropic’s playbook for paying less',
    outlet: 'Towards AI', date: 'September 2026', read: '17 min read',
    url: `${M}/towards-artificial-intelligence/claude-code-re-sends-your-whole-session-every-turn-here-is-anthropics-playbook-for-paying-less-0a5693749bb5`,
  },
  {
    id: 'ai-ran-a-shop',
    title: 'An AI Ran a Shop for 18 Days',
    sub: 'It ended up calling the FBI over $2',
    outlet: 'Medium', date: 'September 2026', read: '10 min read',
    url: `${M}/@pandharerajesh/an-ai-ran-a-shop-for-18-days-it-ended-up-calling-the-fbi-over-2-2d42ba721930`,
  },
  {
    id: 'evaluation-method',
    title: 'Your AI Project Isn’t Failing',
    sub: 'Your evaluation method is',
    outlet: 'Medium', date: 'August 2026', read: '11 min read',
    url: `${M}/@pandharerajesh/your-ai-project-isnt-failing-your-evaluation-method-is-ac70947636f0`,
  },
  {
    id: 'claude-code-fleet',
    title: 'The Month Claude Code Became a Fleet',
    sub: 'And got brakes',
    outlet: 'Towards AI', date: 'August 2026', read: '6 min read',
    url: `${M}/towards-artificial-intelligence/the-month-claude-code-became-a-fleet-and-got-brakes-b8dad5664166`,
  },
  {
    id: 'claude-code-async',
    title: 'Claude Code Now Works While You’re Away',
    sub: 'How to run it async',
    outlet: 'Towards AI', date: 'June 2026', read: '8 min read',
    url: `${M}/towards-artificial-intelligence/claude-code-now-works-while-youre-away-how-to-run-it-async-89faa39869b6`,
  },
];
export const writingMore = { label: 'All articles on Medium', url: `${M}/@pandharerajesh` };

const G = 'https://github.com/rajeshkanaka';
export const openSource = [
  {
    id: 'ocr-devnagari',
    name: 'OCR-Devnagari',
    line: 'Production-grade OCR for Hindi, Sanskrit and Devanagari manuscripts.',
    lang: 'Python', licence: 'MIT',
    url: `${G}/OCR-Devnagari`,
  },
  {
    id: 'sdg-skill',
    name: 'sdg-skill',
    line: 'A universal data-seeding skill and contract templates for synthetic seed data written by an LLM.',
    lang: 'Python', licence: '',
    url: `${G}/sdg-skill`,
  },
  {
    id: 'sppu-ai-simulations',
    name: 'SPPU-AI-Simulations',
    line: 'Interactive AI simulations for third-year students: Prim’s MST, A* 8-puzzle and Wumpus World.',
    lang: 'JavaScript', licence: '',
    url: `${G}/SPPU-AI-Simulations`,
  },
  {
    id: 'room-reconstruction',
    name: 'Room-Reconstruction-Demo',
    line: 'Turns simple room photos into 2D floor plans and interactive 3D models using AI.',
    lang: 'Python', licence: '',
    url: `${G}/Room-Reconstruction-Demo`,
  },
  {
    id: 'claudecode-todo',
    name: 'ClaudeCode_Todo',
    line: 'Automatic todo tracking and enforcement for Claude Code sessions.',
    lang: 'Python', licence: 'MIT',
    url: `${G}/ClaudeCode_Todo`,
  },
  {
    id: 'rag-basics',
    name: 'RAG-Basics',
    line: 'A simulation for understanding the phases of a RAG implementation.',
    lang: 'TypeScript', licence: '',
    url: `${G}/RAG-Basics`,
  },
];
export const openSourceMore = { label: 'All repositories on GitHub', url: `${G}?tab=repositories` };

export const skills = [
  { area: 'AI and ML', items: ['Generative AI', 'Agentic AI', 'Multi-agent systems', 'RAG', 'LLMs', 'LangChain, LangGraph', 'Vertex AI, Google ADK'] },
  { area: 'Engineering', items: ['Python', 'C++', 'FastAPI', 'REST APIs', 'Application architecture', 'CI/CD', 'Observability'] },
  { area: 'Data', items: ['SQL and query tuning', 'PostgreSQL', 'DB2', 'Vector databases', 'pgvector', 'BigQuery'] },
  { area: 'Cloud', items: ['Google Cloud', 'Cloud Run', 'Cloud SQL', 'Azure OpenAI', 'Azure AI Search'] },
  { area: 'Leadership', items: ['Team management', 'Stakeholder management', 'Project management', 'Product management'] },
];

export const education = [
  { id: 'mtech', year: '2018', school: 'BITS Pilani', detail: 'M.Tech, Computer Science. Grade 8.67 of 10.' },
  { id: 'btech', year: '2004', school: 'Savitribai Phule Pune University', detail: 'B.Tech, Computer Science and Engineering' },
];

export const certifications = [
  'Claude Certified Architect, Foundations',
  'Certified Partner Specialist, Gemini Enterprise Agent Development',
  'Certified Partner Specialist, Gemini Enterprise Deployment',
  'Six Sigma Green Belt',
];

// The chapters of the walk, in order. `time` is only a label for the reader; the light is computed in world.js.
export const chapters = [
  { key: 'about', title: 'About' },
  { key: 'work', title: 'Selected work' },
  { key: 'experience', title: 'Experience' },
  { key: 'writing', title: 'Writing' },
  { key: 'open-source', title: 'Open source' },
  { key: 'skills', title: 'Skills and education' },
  { key: 'contact', title: 'Contact' },
];

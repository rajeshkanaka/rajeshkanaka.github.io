// All the words on the site live in this one file.
// Edit here, then run `node tools/build.mjs` so the text version inside index.html stays in step.

export const person = {
  name: 'Rajesh Pandhare',
  role: 'Associate Director, KPMG Global Services',
  place: 'Pune, India',
  headline: 'Building intelligent systems, and the teams that ship them.',
  about: [
    'Two decades of engineering, from industrial data systems to payment and banking databases for global banks, and now production generative-AI platforms.',
    'Today I lead a generative-AI engineering team at KPMG Global Services in Pune. I write about agentic coding on Medium and build open-source tools on the side.',
  ],
  facts: [
    { value: '20+', label: 'years in engineering' },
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
    figureLabel: 'time for one review cycle',
    line: 'A multi-agent generative-AI platform for HR.',
    body: [
      'A production multi-agent generative-AI platform for HR, built on Gemini’s Agent Development Kit.',
      'It compresses review cycles that took seven days into thirty minutes.',
    ],
    tags: ['Multi-agent systems', 'Gemini ADK', 'Google Cloud'],
  },
  {
    id: 'rag-vertex',
    title: 'RAG on Vertex AI',
    figure: 'pgvector',
    figureTo: 'LangGraph',
    figureLabel: 'retrieval and orchestration',
    line: 'Retrieval-augmented generation with stateful agents.',
    body: [
      'Retrieval-augmented generation with pgvector and fine-tuned embeddings.',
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
      'The result was a 30% reduction in production downtime.',
    ],
    tags: ['Release management', 'Incident response', 'Observability'],
  },
];

export const jobs = [
  {
    id: 'kpmg',
    mark: 'Advisory. Generative-AI systems for enterprise clients.',
    from: '2026', to: 'now',
    title: 'Associate Director',
    company: 'KPMG Global Services',
    notes: [
      'Lead an engineering team in the Advisory function, building production generative-AI systems for enterprise clients.',
    ],
  },
  {
    id: 'kanaka',
    mark: 'Teams of up to 25. TalentPulse360 and Opteon.',
    from: '2020', to: '2026',
    title: 'Technology Lead, AI/ML',
    company: 'Kanaka Software Consulting',
    notes: [
      'Led engineering teams of up to 25 building production generative-AI systems on Google Cloud: multi-agent platforms, RAG pipelines, and the data infrastructure beneath them.',
      'Designed and shipped TalentPulse360, ran release management for Opteon, and deployed AI services on Cloud Run and Cloud SQL with full CI/CD and observability.',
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
    notes: ['Led a team of 30 DBAs administering more than 1,000 production IBM DB2 instances for Morgan Stanley.'],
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
    notes: ['Built SQL and data-processing logic for high-volume payment systems serving DBS Singapore, Standard Chartered and KBank Thailand.'],
  },
  {
    id: 'honeywell-1',
    mark: 'C++ for industrial data-acquisition systems.',
    from: '2006', to: '2008',
    title: 'Engineer',
    company: 'Honeywell Automation India',
    notes: ['Backend services and database interfaces in C++ for industrial data-acquisition systems.'],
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
  { area: 'AI and ML', items: ['Generative AI', 'Multi-agent systems', 'RAG', 'Prompt engineering', 'LangGraph and LangChain', 'Vertex AI', 'Gemini ADK'] },
  { area: 'Engineering', items: ['Python', 'C++', 'FastAPI', 'REST APIs', 'Application architecture', 'CI/CD', 'Observability'] },
  { area: 'Data', items: ['SQL', 'PostgreSQL', 'DB2', 'pgvector', 'BigQuery', 'Dataflow', 'Pub/Sub'] },
  { area: 'Cloud', items: ['Google Cloud', 'Cloud Run', 'Cloud SQL', 'Looker Studio', 'AIOps'] },
  { area: 'Leadership', items: ['Team management', 'Stakeholder management', 'Product management', 'Six Sigma Green Belt'] },
];

export const education = [
  { id: 'mtech', year: '2018', school: 'BITS Pilani', detail: 'M.Tech, Computer Science' },
  { id: 'btech', year: '2004', school: 'Savitribai Phule Pune University', detail: 'B.Tech, Computer Science and Engineering' },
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

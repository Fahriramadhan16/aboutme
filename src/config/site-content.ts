export type Project = {
  id: string
  title: string
  description: string
  role: string
  technologies: string[]
  demoUrl: string
  repoUrl: string
  imageSlot: 'projects.scholarcomp' | 'projects.hris' | 'projects.drebook' | 'projects.whisper'
}

export type Skill = {
  name: string
  category: 'Bahasa & Web' | 'Backend & Data' | 'Tools & Desain'
  icon: 'html' | 'css' | 'javascript' | 'typescript' | 'vite' | 'go' | 'git' | 'github' | 'vscode' | 'gin' | 'postgresql' | 'mysql' | 'figma' | 'excel' | 'zahir'
  note: string
  verified: boolean
}

export const siteContent = {
  person: {
    name: 'M. Fahri Ramadhan',
    shortName: 'Fahri Ramadhan',
    monogram: 'FR',
    location: '',
    roleLine: 'System & Business Analyst yang membangun solusi digital.',
    bio:
      'Saya fresh graduate D3 Manajemen Informatika, Fakultas Ilmu Komputer Universitas Sriwijaya, dengan ketertarikan pada system analysis, business analysis, dan pengembangan aplikasi web. Saya terbiasa menerjemahkan kebutuhan menjadi alur sistem yang jelas, terstruktur, dan dapat dibangun bersama tim teknologi. Pendekatan saya menggabungkan ketelitian analisis, komunikasi lintas peran, dan praktik pengembangan yang fungsional.',
    role: 'System Analyst, Business Analyst, IT Analyst, Information Systems Analyst',
    openToWork: false,
  },
  hero: {
    eyebrow: "Sometimes, the words we can't say deserve a place to be heard",
  },
  contact: {
    email: '',
    linkedin: '',
    github: '',
    whatsapp: '',
    cvUrl: '',
  },
  skills: [
    { name: 'HTML', category: 'Bahasa & Web', icon: 'html', note: 'Semantic markup', verified: true },
    { name: 'CSS', category: 'Bahasa & Web', icon: 'css', note: 'Responsive UI', verified: true },
    { name: 'JavaScript', category: 'Bahasa & Web', icon: 'javascript', note: 'Web interaction', verified: true },
    { name: 'TypeScript', category: 'Bahasa & Web', icon: 'typescript', note: 'Typed frontend', verified: true },
    { name: 'Vite', category: 'Bahasa & Web', icon: 'vite', note: 'Frontend tooling', verified: true },
    { name: 'Go', category: 'Backend & Data', icon: 'go', note: 'Backend services', verified: true },
    { name: 'Gin', category: 'Backend & Data', icon: 'gin', note: 'Go web framework', verified: true },
    { name: 'Git', category: 'Tools & Desain', icon: 'git', note: 'Version control', verified: true },
    { name: 'GitHub', category: 'Tools & Desain', icon: 'github', note: 'Source collaboration', verified: true },
    { name: 'VS Code', category: 'Tools & Desain', icon: 'vscode', note: 'Development environment', verified: true },
  ] satisfies Skill[],
  projects: [
    {
      id: 'scholarcomp',
      title: 'ScholarComp',
      description: 'Sistem manajemen beasiswa dan kompetisi yang dikembangkan sebagai proyek skripsi.',
      role: 'System Analysis / Application Development',
      technologies: ['TypeScript', 'Vite'],
      demoUrl: '',
      repoUrl: '',
      imageSlot: 'projects.scholarcomp',
    },
    {
      id: 'hris',
      title: 'HRIS',
      description: 'Sistem informasi sumber daya manusia yang dibangun dengan Go dan Gin.',
      role: 'Backend Development / System Analysis',
      technologies: ['Go', 'Gin'],
      demoUrl: '',
      repoUrl: '',
      imageSlot: 'projects.hris',
    },
    {
      id: 'drebook',
      title: 'D-Rebook',
      description: 'Sistem yang dikembangkan untuk kebutuhan operasional BPJS Palembang.',
      role: 'System Analysis / Application Development',
      technologies: ['JavaScript'],
      demoUrl: '',
      repoUrl: '',
      imageSlot: 'projects.drebook',
    },
    {
      id: 'whisper',
      title: 'WHISPER',
      description: 'Platform pesan anonim dan portofolio pribadi yang dibangun sebagai proyek web mandiri.',
      role: 'Product Design / Frontend Development',
      technologies: ['TypeScript', 'Vite', 'Supabase'],
      demoUrl: '',
      repoUrl: '',
      imageSlot: 'projects.whisper',
    },
  ] satisfies Project[],
  education: [
    {
      title: 'D3 Manajemen Informatika',
      organization: 'Fakultas Ilmu Komputer, Universitas Sriwijaya',
      period: '',
      description: 'Pendidikan vokasi pada pengelolaan sistem informasi dan teknologi.',
    },
  ],
  experience: [
    { title: 'Sekretaris Umum I', organization: 'IKMB Unsri', period: '', description: 'Peran juga mencakup humas dan sponsorship.' },
    { title: 'Humas', organization: 'FASILKOM Science Community', period: '', description: '' },
    { title: 'Anggota Bidang Kastrad', organization: 'BEM FASILKOM', period: '', description: '' },
    { title: 'Asisten Laboratorium', organization: 'Universitas Sriwijaya', period: '', description: '' },
    { title: 'Anggota', organization: 'UNSRI Robotics Club', period: '', description: '' },
  ],
  training: [
    { title: 'Zahir Accounting 6', organization: 'Pelatihan', period: '', description: '' },
  ],
  about: {
    values: [
      { title: 'Terstruktur', copy: 'Mengubah kebutuhan menjadi alur yang jelas dan mudah dipahami.' },
      { title: 'Kolaboratif', copy: 'Berkomunikasi terbuka dengan pemilik kebutuhan, teknis, dan pengguna.' },
      { title: 'Membumi', copy: 'Membangun solusi yang praktis, terukur, dan tetap manusiawi.' },
    ],
  },
  feedback: {
    eyebrow: "Sometimes, the words we can't say deserve a place to be heard",
    title: 'Punya saran, kritik, atau cerita?',
    intro: 'Kirim pesan yang ingin disampaikan untuk membantu saya belajar, memperbaiki, atau sekadar mendengar.',
  },
  aboutWhisper:
    'WHISPER merupakan sebuah platform digital yang dirancang sebagai ruang terbuka bagi siapa saja untuk menyampaikan pesan, cerita, pendapat, kritik, apresiasi, maupun perasaan yang mungkin sulit diungkapkan secara langsung. Melalui konsep penyampaian pesan anonim, WHISPER memberikan kesempatan kepada setiap orang untuk mengekspresikan pikiran dan menyampaikan sesuatu tanpa harus mencantumkan nama atau memperkenalkan identitasnya. Tujuan utama platform ini adalah menghadirkan ruang komunikasi yang lebih bebas, sederhana, dan nyaman, sehingga setiap pesan dapat disampaikan tanpa rasa canggung, takut dihakimi, ataupun terbebani oleh ekspektasi orang lain. Pengguna hanya perlu mengakses tautan WHISPER, menuliskan pesan yang ingin disampaikan, kemudian mengirimkannya secara langsung kepada pemilik platform.',
  footer: '© 2026 WHISPER Create by fahri ramadhan',
} as const

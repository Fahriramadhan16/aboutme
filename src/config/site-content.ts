export type Project = {
  id: string
  title: string
  description: string
  role: string
  technologies: string[]
  problem: string
  solution: string
  outcome: string
  demoUrl: string
  repoUrl: string
  imageSlot: 'projects.scholarcomp' | 'projects.hris' | 'projects.drebook' | 'projects.whisper'
}

export type SkillIconKey =
  | 'html'
  | 'css'
  | 'javascript'
  | 'typescript'
  | 'vite'
  | 'go'
  | 'git'
  | 'github'
  | 'vscode'
  | 'gin'
  | 'postgresql'
  | 'mysql'
  | 'figma'
  | 'excel'
  | 'zahir'
  | 'supabase'

export type Skill = {
  name: string
  category: 'Bahasa & Web' | 'Backend & Data' | 'Tools & Desain'
  icon: SkillIconKey
  note: string
  verified: boolean
}

export const siteContent = {
  person: {
    name: 'M. Fahri Ramadhan',
    shortName: 'Fahri Ramadhan',
    monogram: 'FR',
    location: '',
    roleLine: 'System & Business Analyst yang membangun aplikasi web.',
    heroIntro:
      'Lulusan D3 Manajemen Informatika Universitas Sriwijaya dengan fokus pada system analysis, business analysis, dan pengembangan aplikasi web. Saya menerjemahkan kebutuhan operasional menjadi alur sistem yang terstruktur dan siap dibangun bersama tim.',
    bio:
      'Saya fresh graduate D3 Manajemen Informatika, Fakultas Ilmu Komputer Universitas Sriwijaya, dengan fokus pada system analysis, business analysis, dan pengembangan aplikasi web. Saya terbiasa menerjemahkan kebutuhan menjadi alur sistem yang jelas, terstruktur, dan siap dibangun bersama tim teknologi. Pendekatan saya memadukan ketelitian analisis, komunikasi lintas peran, dan implementasi web yang fungsional.',
    role: 'System Analyst, Business Analyst, IT Analyst, Information Systems Analyst',
    openToWork: false,
  },
  hero: {
    eyebrow: 'PORTOFOLIO / SYSTEM & BUSINESS ANALYSIS',
  },
  contact: {
    email: '',
    linkedin: '',
    github: '',
    whatsapp: '',
    cvUrl: '',
  },
  skills: [
    { name: 'HTML', category: 'Bahasa & Web', icon: 'html', note: 'Struktur semantik', verified: true },
    { name: 'CSS', category: 'Bahasa & Web', icon: 'css', note: 'Antarmuka responsif', verified: true },
    { name: 'JavaScript', category: 'Bahasa & Web', icon: 'javascript', note: 'Interaksi web', verified: true },
    { name: 'TypeScript', category: 'Bahasa & Web', icon: 'typescript', note: 'Frontend bertipe', verified: true },
    { name: 'Vite', category: 'Bahasa & Web', icon: 'vite', note: 'Build tooling', verified: true },
    { name: 'Go', category: 'Backend & Data', icon: 'go', note: 'Layanan backend', verified: true },
    { name: 'Gin', category: 'Backend & Data', icon: 'gin', note: 'Framework web Go', verified: true },
    { name: 'Git', category: 'Tools & Desain', icon: 'git', note: 'Kontrol versi', verified: true },
    { name: 'GitHub', category: 'Tools & Desain', icon: 'github', note: 'Kolaborasi kode', verified: true },
    { name: 'VS Code', category: 'Tools & Desain', icon: 'vscode', note: 'Lingkungan kerja', verified: true },
  ] satisfies Skill[],
  projects: [
    {
      id: 'scholarcomp',
      title: 'ScholarComp',
      description: 'Sistem manajemen beasiswa dan kompetisi yang dikembangkan sebagai proyek skripsi.',
      role: 'System Analysis & Pengembangan Aplikasi',
      technologies: ['TypeScript', 'Vite'],
      problem: 'Pengelolaan informasi beasiswa dan kompetisi membutuhkan alur pendataan yang terstruktur agar mudah ditelusuri dalam satu sistem.',
      solution: 'Merancang kebutuhan dan alur sistem, lalu membangun aplikasi web menggunakan TypeScript dan Vite.',
      outcome: 'Aplikasi web manajemen beasiswa dan kompetisi yang tersusun rapi sebagai proyek skripsi.',
      demoUrl: '',
      repoUrl: '',
      imageSlot: 'projects.scholarcomp',
    },
    {
      id: 'hris',
      title: 'HRIS',
      description: 'Sistem informasi sumber daya manusia yang dibangun menggunakan Go dan Gin.',
      role: 'Backend Development & System Analysis',
      technologies: ['Go', 'Gin'],
      problem: 'Pengelolaan data sumber daya manusia memerlukan layanan backend yang terstruktur, cepat, dan mudah dirawat.',
      solution: 'Menganalisis alur data kepegawaian dan membangun layanan backend berbasis Go dengan framework Gin.',
      outcome: 'Layanan backend HRIS berbahasa Go dengan pemisahan struktur modul yang jelas.',
      demoUrl: '',
      repoUrl: '',
      imageSlot: 'projects.hris',
    },
    {
      id: 'drebook',
      title: 'D-Rebook',
      description: 'Sistem yang dikembangkan untuk mendukung kebutuhan operasional BPJS Palembang.',
      role: 'System Analysis & Pengembangan Aplikasi',
      technologies: ['JavaScript'],
      problem: 'Alur kerja operasional di lingkungan BPJS Palembang memerlukan pencatatan sistem yang lebih tertata.',
      solution: 'Memetakan kebutuhan operasional dan mengimplementasikan antarmuka serta logika aplikasi berbasis JavaScript.',
      outcome: 'Sistem operasional D-Rebook yang disesuaikan dengan alur kerja BPJS Palembang.',
      demoUrl: '',
      repoUrl: '',
      imageSlot: 'projects.drebook',
    },
    {
      id: 'whisper',
      title: 'WHISPER',
      description: 'Platform pesan anonim sekaligus portofolio pribadi yang dibangun sebagai proyek web mandiri.',
      role: 'Desain Produk & Pengembangan Frontend',
      technologies: ['TypeScript', 'Vite', 'Supabase'],
      problem: 'Menghadirkan ruang penyampaian saran, kritik, dan cerita anonim yang nyaman sekaligus menampilkan portofolio pribadi.',
      solution: 'Merancang antarmuka responsif dengan TypeScript dan Vite serta menghubungkan penyimpanan pesan dan galeri ke Supabase.',
      outcome: 'Platform portofolio dan pesan anonim dengan pemisahan kotak masuk kategori serta panel admin.',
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
      description: 'Pendidikan vokasi pada pengelolaan sistem informasi dan pengembangan teknologi.',
    },
  ],
  experience: [
    { title: 'Sekretaris Umum I', organization: 'IKMB Unsri', period: '', description: 'Peran juga mencakup koordinasi humas dan sponsorship.' },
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
      { title: 'Terstruktur', copy: 'Mengubah kebutuhan pengguna menjadi alur sistem yang jelas dan mudah ditelusuri.' },
      { title: 'Kolaboratif', copy: 'Menjaga komunikasi terbuka antara pemilik kebutuhan, tim teknis, dan pengguna akhir.' },
      { title: 'Membumi', copy: 'Membangun solusi yang praktis, terukur, dan nyaman dipakai sehari-hari.' },
    ],
  },
  feedback: {
    eyebrow: 'SARAN • KRITIK • CERITA',
    title: 'Punya saran, kritik, atau cerita?',
    intro: 'Sampaikan masukan untuk membantu saya belajar, memperbaiki karya, atau sekadar berbagi cerita secara anonim.',
  },
  aboutWhisper:
    'WHISPER merupakan sebuah platform digital yang dirancang sebagai ruang terbuka bagi siapa saja untuk menyampaikan pesan, cerita, pendapat, kritik, apresiasi, maupun perasaan yang mungkin sulit diungkapkan secara langsung. Melalui konsep penyampaian pesan anonim, WHISPER memberikan kesempatan kepada setiap orang untuk mengekspresikan pikiran dan menyampaikan sesuatu tanpa harus mencantumkan nama atau memperkenalkan identitasnya. Tujuan utama platform ini adalah menghadirkan ruang komunikasi yang lebih bebas, sederhana, dan nyaman, sehingga setiap pesan dapat disampaikan tanpa rasa canggung, takut dihakimi, ataupun terbebani oleh ekspektasi orang lain. Pengguna hanya perlu mengakses tautan WHISPER, menuliskan pesan yang ingin disampaikan, kemudian mengirimkannya secara langsung kepada pemilik platform.',
  footer: '© 2026 M. Fahri Ramadhan · WHISPER',
} as const

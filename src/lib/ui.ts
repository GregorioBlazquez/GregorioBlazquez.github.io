/** Interface text. The site's content is in content/, not here. */
export const languages = { en: 'English', es: 'Español' } as const;
export type Lang = keyof typeof languages;
export const homes: Record<Lang, string> = { en: '/', es: '/es/' };
/** A page's address in one language. `page` is relative to the home page: '' or 'projects/kafnus/'. */
export const address = (lang: Lang, page = '') => homes[lang] + page;

const en = {
  sections: 'Sections',
  projects: 'Projects',
  path: 'Path',
  tools: 'Tools',
  toolsHint: 'See what I used for',
  contact: 'Contact',
  portrait: 'Portrait of',
  email: 'Email',
  award: 'Award',
  press: 'Read about it (in Spanish)',
  viewCode: 'View the code',
  readCase: 'How it works',
  builtWith: 'Built with',
  role: 'My role',
  status: 'Status',
  moreProjects: 'Other projects',
  work: 'Work',
  and: 'and',
  study: 'study, often at the same time.',
  walkLabel:
    'Simulation: hundreds of random walks start at one point and spread out. Together they form a bell curve, which changes shape when the pointer pushes them aside.',
};

const es: typeof en = {
  sections: 'Secciones',
  projects: 'Proyectos',
  path: 'Trayectoria',
  tools: 'Herramientas',
  toolsHint: 'Mira qué usé en',
  contact: 'Contacto',
  portrait: 'Retrato de',
  email: 'Correo',
  award: 'Reconocimiento',
  press: 'Dónde leerlo',
  viewCode: 'Ver el código',
  readCase: 'Cómo funciona',
  builtWith: 'Hecho con',
  role: 'Mi papel',
  status: 'Estado',
  moreProjects: 'Otros proyectos',
  work: 'Trabajo',
  and: 'y',
  study: 'estudios, a menudo a la vez.',
  walkLabel:
    'Simulación: cientos de caminos aleatorios parten de un punto y se dispersan. Juntos forman una campana de Gauss, que cambia de forma cuando el puntero los aparta.',
};

export const ui = { en, es };

/** Interface text. The site's content is in content/, not here. */
export const languages = { en: 'English', es: 'Español' } as const;
export type Lang = keyof typeof languages;
export const homes: Record<Lang, string> = { en: '/', es: '/es/' };

const en = {
  sections: 'Sections',
  projects: 'Projects',
  path: 'Path',
  tools: 'Tools',
  toolsHint: 'See what I used for',
  contact: 'Contact',
  portrait: 'Portrait of',
  email: 'Email',
  viewCode: 'View the code',
  builtWith: 'Built with',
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
  viewCode: 'Ver el código',
  builtWith: 'Hecho con',
  work: 'Trabajo',
  and: 'y',
  study: 'estudios, a menudo a la vez.',
  walkLabel:
    'Simulación: cientos de caminos aleatorios parten de un punto y se dispersan. Juntos forman una campana de Gauss, que cambia de forma cuando el puntero los aparta.',
};

export const ui = { en, es };

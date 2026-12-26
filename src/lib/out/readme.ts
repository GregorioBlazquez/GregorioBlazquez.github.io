/** The README of the GitHub profile, in Markdown. */
import type { Content } from '../content';

export function readme({ profile, projects, skills }: Content, site: string): string {
  const url = (path: string) => new URL(path, site).href;
  return `<!-- Written by ${bareRepo(profile.github)}. Edit content/ there: changes made here are overwritten. -->

# ${profile.name}

${profile.tagline}

${profile.about.join('\n\n')}

**[Website](${site})** · **[Sitio en español](${url('/es/')})** · [CV](${url(profile.cv ?? '/')}) · [LinkedIn](${profile.linkedin}) · [Email](mailto:${profile.email})

## Projects

${projects.map((p) => `- **[${p.title}](${url(`/projects/${p.slug}/`)})**. ${p.summary} [${p.linkLabel ?? 'Code'}](${p.link})${p.moreLinks.map((l) => `, [${l.label}](${l.url})`).join('')}`).join('\n')}

## Tools

${skills.map((s) => `**${s.group}:** ${s.tools.join(', ')}`).join('  \n')}
`;
}

/** The site lives in the repository <user>.github.io. */
const bareRepo = (github: string) => {
  const user = new URL(github).pathname.slice(1);
  return `the ${user}/${user}.github.io repository`;
};

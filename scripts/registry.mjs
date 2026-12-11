// Builds the wiring from core/manifest.json and features/*/manifest.json: routes, menu data, icons, slots and public files.
// Everything it writes is ignored by git. Runs on install, dev and build.
import { cp, mkdir, readdir, readFile, rm, rmdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { activeIds, dirOf, manifests, routeDir } from './project.mjs';

const header = '// Generated from core/manifest.json and features/*/manifest.json. Do not edit.\n';
const fail = message => { throw new Error(message); };

async function put(file, text) {
  await mkdir(dirname(file), { recursive: true });
  if ((await readFile(file, 'utf8').catch(() => null)) !== text) await writeFile(file, text);
}
const from = (file, target) => relative(dirname(file), target).replace(/^(?!\.)/, './');

// A route file re-exports what the feature's file exports. Next needs segment settings written out in the route.
async function route(file, source, names) {
  const code = await readFile(source, 'utf8').catch(() => fail(`Missing ${source} (named in a manifest).`));
  const exported = names.filter(n => n === 'default'
    ? /export\s+default\b/.test(code)
    : new RegExp(`export\\s+(?:async\\s+)?(?:function|const)\\s+${n}\\b|export\\s*\\{[^}]*\\b${n}\\b`).test(code));
  const settings = code.match(/^export const (?:dynamic|dynamicParams|revalidate|runtime|maxDuration) = .*$/gm) ?? [];
  const target = from(file, source.replace(/\.tsx?$/, ''));
  await put(file, `${header}export { ${exported.join(', ')} } from '${target}';\n${settings.map(s => `${s}\n`).join('')}`);
}

export async function register() {
  const found = await manifests();
  const on = activeIds(found);
  const ids = [...on].sort();
  for (const [id, m] of found) {
    if (m && m.enabled !== false && !on.has(id)) console.warn(`"${id}" is off: something it requires is disabled.`);
  }

  const routes = new Map(); // route file -> feature
  const claim = async (file, id) => {
    if (routes.has(file)) fail(`"${id}" and "${routes.get(file)}" both claim ${file.replace('(gen)/', '')}.`);
    const hand = file.replace('(gen)/', '');
    if (await readFile(hand).then(() => true, () => false)) fail(`"${id}" claims a URL already served by ${hand}.`);
    if (hand === join('app', '(public)', 'page.tsx') && (await readFile('app/route.ts').then(() => true, () => false))) {
      fail('"/" is still the welcome page. Delete welcome.html and app/route.ts first.');
    }
    routes.set(file, id);
  };
  const pages = [];
  const slots = new Map();
  for (const id of ids) {
    const m = found.get(id);
    for (const page of m.pages ?? []) {
      const file = join(routeDir(page.area, page.path), 'page.tsx');
      await claim(file, id);
      await route(file, join(dirOf(id), 'frontend/pages', `${page.component}.tsx`),
        ['default', 'metadata', 'generateMetadata', 'generateStaticParams', 'viewport', 'generateViewport']);
      const svg = page.icon && (await readFile(join(dirOf(id), page.icon), 'utf8'));
      const { component, ...info } = page;
      pages.push({ ...info, icon: svg ? svg.trim() : undefined, indexable: page.indexable ?? page.area === 'public', feature: id });
    }
    for (const api of m.api ?? []) {
      const file = join('app', '(gen)', api.path, 'route.ts');
      await claim(file, id);
      await route(file, join(dirOf(id), 'backend/api', `${api.handler}.ts`),
        ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
    }
    for (const slot of m.slots ?? []) {
      if (!slots.has(slot.name)) slots.set(slot.name, []);
      slots.get(slot.name).push({ id, component: slot.component, order: slot.order ?? 100 });
    }
  }

  // Drop routes of features that are gone or off.
  for (const group of ['app/(gen)', 'app/(app)/(gen)', 'app/(public)/(gen)']) {
    const entries = await readdir(group, { withFileTypes: true, recursive: true }).catch(() => []);
    for (const e of entries) {
      const file = join(e.parentPath, e.name);
      if (e.isFile() && !routes.has(file)) await rm(file);
    }
    await prune(group);
  }

  await put('generated/features.ts', `${header}
export type Page = {
  path: string; label: string; area: string; indexable: boolean; feature: string;
  nav?: number; icon?: string; role?: string;
};

export const pages: Page[] = ${JSON.stringify(pages, null, 2)};

const enabled: string[] = ${JSON.stringify(ids)};
export const isEnabled = (id: string) => enabled.includes(id);
`);

  // Generate imports from active owners, so removing a feature leaves no dangling guard.
  const guards = ids.filter(id => found.get(id).requestGuard).map((id, i) => {
    const name = found.get(id).requestGuard;
    if (!/^[A-Za-z_$][\w$]*$/.test(name)) fail('Invalid requestGuard for ' + id);
    return { id, name, local: `Guard${i}` };
  });
  await put('generated/request-guards.ts', `${header}
${guards.map(g => `import { ${g.name} as ${g.local} } from '../${dirOf(g.id)}/backend';`).join('\n')}
const guards: ((path: string) => Promise<boolean>)[] = [${guards.map(g => g.local).join(', ')}];
export async function missingFeatureRoute(path: string): Promise<boolean> {
  for (const guard of guards) if (await guard(path)) return true;
  return false;
}
`);

  const imported = [];
  const entries = [...slots].sort(([a], [b]) => a.localeCompare(b)).map(([name, list]) => {
    list.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
    const names = list.map(item => {
      const local = `Slot${imported.length}`;
      imported.push(`import ${local} from '../${dirOf(item.id)}/frontend/components/${item.component}';\n`);
      return local;
    });
    return `\n  ${JSON.stringify(name)}: [${names.join(', ')}],`;
  });
  await put('generated/slots.tsx', `${header}import type { ComponentType } from 'react';
${imported.join('')}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const slots: Record<string, ComponentType<any>[]> = {${entries.join('')}${entries.length ? '\n' : ''}};

// A named spot that features fill. Renders nothing when no enabled feature uses it. Server components only.
export function Slot({ name, ...props }: { name: string } & Record<string, unknown>) {
  return <>{(slots[name] ?? []).map((Part, i) => <Part key={i} {...props} />)}</>;
}
`);

  // A feature's own files, served from /gen/<feature>/...
  await rm('public/gen', { recursive: true, force: true });
  await rmdir('public').catch(() => {}); // only if now empty
  for (const id of ids) {
    await cp(join(dirOf(id), 'public'), join('public/gen', id), { recursive: true }).catch(e => {
      if (e.code !== 'ENOENT') throw e;
    });
  }
}

async function prune(dir) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => null);
  if (!entries) return;
  for (const e of entries) if (e.isDirectory()) await prune(join(dir, e.name));
  if (!(await readdir(dir)).length) await rm(dir, { recursive: true });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await register().catch(e => { console.error(e.message); process.exit(1); });
}

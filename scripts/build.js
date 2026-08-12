#!/usr/bin/env node
'use strict';
/**
 * Lee template/index.template.html + proyectos/*\/info.json
 * y genera index.html con una tarjeta "Hoja NN" por proyecto.
 * Ver GUIA-PROYECTOS.md para el formato de info.json.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TEMPLATE_PATH = path.join(ROOT, 'template', 'index.template.html');
const PROYECTOS_DIR = path.join(ROOT, 'proyectos');
const OUTPUT_PATH = path.join(ROOT, 'index.html');
const START_MARKER = '<!-- PROYECTOS:START -->';
const END_MARKER = '<!-- PROYECTOS:END -->';

const REQUIRED_FIELDS = ['titulo', 'descripcion'];
const VALID_ESTADOS = ['completo', 'proximamente'];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, '&#39;');
}

function readProjectFolders() {
  if (!fs.existsSync(PROYECTOS_DIR)) return [];
  return fs
    .readdirSync(PROYECTOS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .filter((entry) => !entry.name.startsWith('.') && !entry.name.startsWith('_'))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
}

function findLocalDemoFile(folderPath) {
  const files = fs.readdirSync(folderPath, { withFileTypes: true });
  const htmlFile = files.find(
    (f) => f.isFile() && f.name.toLowerCase().endsWith('.html') && f.name.toLowerCase() !== 'info.html'
  );
  return htmlFile ? htmlFile.name : null;
}

function loadProject(folderName) {
  const folderPath = path.join(PROYECTOS_DIR, folderName);
  const infoPath = path.join(folderPath, 'info.json');

  if (!fs.existsSync(infoPath)) {
    console.warn(`[build] AVISO: ${folderName}/ no tiene info.json — se omite.`);
    return null;
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
  } catch (err) {
    throw new Error(`Error de JSON inválido en proyectos/${folderName}/info.json: ${err.message}`);
  }

  for (const field of REQUIRED_FIELDS) {
    if (!data[field] || typeof data[field] !== 'string' || !data[field].trim()) {
      throw new Error(
        `proyectos/${folderName}/info.json: falta el campo obligatorio "${field}" (string no vacío).`
      );
    }
  }

  const estado = data.estado || 'completo';
  if (!VALID_ESTADOS.includes(estado)) {
    throw new Error(
      `proyectos/${folderName}/info.json: "estado" debe ser uno de ${VALID_ESTADOS.join(' | ')}, recibido "${estado}".`
    );
  }

  if (data.tecnologias && !Array.isArray(data.tecnologias)) {
    throw new Error(`proyectos/${folderName}/info.json: "tecnologias" debe ser un array de strings.`);
  }

  let demoUrl = data.demo || null;
  if (!demoUrl && estado === 'completo') {
    const localDemo = findLocalDemoFile(folderPath);
    if (localDemo) {
      demoUrl = `proyectos/${folderName}/${localDemo}`;
    }
  }

  const orden = typeof data.orden === 'number' ? data.orden : null;

  return {
    folderName,
    titulo: data.titulo.trim(),
    descripcion: data.descripcion.trim(),
    tecnologias: data.tecnologias || [],
    estado,
    demoUrl,
    repoUrl: data.repo || null,
    orden,
  };
}

function sortProjects(projects) {
  return projects.slice().sort((a, b) => {
    if (a.orden !== null && b.orden !== null) return a.orden - b.orden;
    if (a.orden !== null) return -1;
    if (b.orden !== null) return 1;
    return a.folderName.localeCompare(b.folderName, 'es', { numeric: true });
  });
}

function renderCard(project, index) {
  const tabLabel = `Hoja ${String(index + 1).padStart(2, '0')}`;
  const tagsHtml = project.tecnologias.map((t) => `<span>${escapeHtml(t)}</span>`).join('');
  const linkUrl = project.demoUrl || project.repoUrl;
  const linkLabel = project.demoUrl ? 'Ver demo ↗' : project.repoUrl ? 'Ver repo ↗' : null;
  const isExternal = linkUrl && /^https?:\/\//i.test(linkUrl);

  const inner = `<span class="tab-label">${escapeHtml(tabLabel)}</span>
      <h3>${escapeHtml(project.titulo)}</h3>
      <p class="desc">${escapeHtml(project.descripcion)}</p>
      <div class="tags">${tagsHtml}</div>${
    linkLabel ? `\n      <div class="card-link">${escapeHtml(linkLabel)}</div>` : ''
  }`;

  if (project.estado === 'completo' && linkUrl) {
    const targetAttrs = isExternal ? ' target="_blank" rel="noopener"' : '';
    return `    <a class="sheet-card" href="${escapeAttr(linkUrl)}"${targetAttrs}>
      ${inner}
    </a>`;
  }

  const cardClass = project.estado === 'proximamente' ? 'sheet-card placeholder' : 'sheet-card';
  return `    <article class="${cardClass}">
      ${inner}
    </article>`;
}

function main() {
  const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  const startIdx = template.indexOf(START_MARKER);
  const endIdx = template.indexOf(END_MARKER);

  if (startIdx === -1 || endIdx === -1) {
    throw new Error('No se encontraron los marcadores PROYECTOS:START / PROYECTOS:END en el template.');
  }

  const folders = readProjectFolders();
  const projects = folders.map(loadProject).filter(Boolean);
  const sorted = sortProjects(projects);

  const cardsHtml =
    sorted.length > 0
      ? sorted.map(renderCard).join('\n')
      : '    <p class="mono" style="color:var(--text-muted); font-size:13px;">Todavía no hay proyectos cargados en proyectos/.</p>';

  const before = template.slice(0, startIdx + START_MARKER.length);
  const after = template.slice(endIdx);
  const output = `${before}\n${cardsHtml}\n  ${after}`;

  fs.writeFileSync(OUTPUT_PATH, output, 'utf8');
  console.log(`[build] index.html generado con ${sorted.length} proyecto(s).`);
}

main();

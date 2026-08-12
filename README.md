# Portfolio — Nestor Challier

Portfolio de data analytics, publicado con GitHub Pages. Estética "libro de trabajo": barra de fórmulas, solapas de hoja de cálculo como navegación, y cada proyecto es una "Hoja".

🔗 Publicado en: `https://nestor-challier.github.io/portfolio/`

## Estructura del repo

```
portfolio/
├── index.html                  ← generado automáticamente, NO editar a mano
├── template/
│   └── index.template.html     ← el HTML base real (hero, sobre mí, habilidades, contacto). Editar acá.
├── proyectos/                  ← una carpeta por proyecto
│   ├── 01-resumen-ejecutivo-ventas/
│   │   └── info.json
│   ├── 02-dashboard-comisiones/
│   ├── 03-buscador-refinanciaciones/
│   ├── 04-panel-unificado/
│   └── _ejemplo/                ← plantilla para copiar (ignorada por el build)
├── scripts/
│   └── build.js                ← genera index.html a partir del template + proyectos/
├── .github/workflows/
│   └── deploy.yml               ← build + publish automático en cada push a main
├── package.json
└── GUIA-PROYECTOS.md            ← cómo cargar un proyecto nuevo (leer esto primero)
```

## Cómo funciona

1. `template/index.template.html` tiene el diseño fijo del sitio (Inicio, Sobre mí, Habilidades, Contacto, nav de solapas) con un marcador `<!-- PROYECTOS:START --> ... <!-- PROYECTOS:END -->` en el medio de la sección Proyectos.
2. `scripts/build.js` lee cada carpeta de `proyectos/`, valida su `info.json`, arma una tarjeta "Hoja NN" por proyecto (con el mismo estilo visual que ya tenías: `.sheet-card`, tags, placeholder rayado si está "próximamente"), y las inyecta en ese marcador.
3. El resultado se escribe en `index.html`, en la raíz — que es el archivo que GitHub Pages sirve.
4. Un GitHub Action (`.github/workflows/deploy.yml`) corre ese mismo build automáticamente en cada push a `main` que toque `proyectos/`, `template/` o `scripts/`, y publica el resultado en Pages. No hay que correr nada a mano ni hacer commit del `index.html` regenerado — el Action lo genera fresco en cada corrida.

Para agregar un proyecto nuevo, ver **[GUIA-PROYECTOS.md](./GUIA-PROYECTOS.md)**.

## Para editar el contenido fijo (Inicio, Sobre mí, Habilidades, Contacto)

Editar `template/index.template.html` (no `index.html`), y correr:

```bash
node scripts/build.js
```

para regenerar `index.html` y previsualizar el resultado localmente (doble clic para abrirlo en el navegador).

## Setup inicial: git + GitHub + Pages

Parado en esta carpeta (`portfolio/`):

```bash
git init
git add .
git commit -m "Setup inicial del portfolio"
```

Generá el `index.html` inicial antes o después del primer commit (da igual, el Action lo va a regenerar solo, pero así lo tenés también localmente):

```bash
node scripts/build.js
git add index.html
git commit -m "Genera index.html inicial"
```

Creá el repo vacío en GitHub (sin README, sin .gitignore, sin licencia — ya tenés los tuyos) llamado `portfolio`, público, en `https://github.com/new`. Después conectalo y subí:

```bash
git branch -M main
git remote add origin https://github.com/nestor-challier/portfolio.git
git push -u origin main
```

Por último, en GitHub: **Settings → Pages → Build and deployment → Source: "GitHub Actions"** (no "Deploy from a branch"). Con eso el workflow que ya está en `.github/workflows/deploy.yml` va a correr solo en el primer push y publicar el sitio. Podés ver el progreso en la pestaña **Actions** del repo.

A partir de ahí, cada vez que agregues una carpeta nueva en `proyectos/` y hagas push a `main`, el sitio se actualiza solo en un par de minutos.

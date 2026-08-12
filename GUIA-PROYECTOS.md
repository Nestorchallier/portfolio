# Cómo agregar un proyecto nuevo

Cada proyecto es **una carpeta dentro de `proyectos/`** con un archivo `info.json` adentro. El build (`scripts/build.js`) lee todas esas carpetas y genera una tarjeta "Hoja NN" por cada una, en `index.html`. No hay que tocar el HTML a mano nunca.

## Pasos

1. Creá una carpeta nueva dentro de `proyectos/`, con un nombre corto y con prefijo numérico para controlar el orden, por ejemplo:

   ```
   proyectos/05-calculadora-intereses/
   ```

2. Adentro, copiá el `info.json` de `proyectos/_ejemplo/` y completalo (ver formato abajo).

3. (Opcional) Tirá ahí mismo los archivos del proyecto: el `.xlsx`, un dashboard `.html`, imágenes, etc. Todo lo que pongas en esa carpeta queda accesible públicamente en `proyectos/05-calculadora-intereses/archivo.xlsx` una vez publicado.

4. `git add`, `commit`, `push` a `main`. El GitHub Action se dispara solo, regenera `index.html` y lo publica.

La carpeta `proyectos/_ejemplo/` (con `_` adelante) es sólo una plantilla — el script ignora cualquier carpeta que empiece con `_` o con `.`, así que nunca se publica como proyecto real.

## Formato de `info.json`

```json
{
  "titulo": "Calculadora de intereses de refinanciación",
  "descripcion": "2-3 líneas: qué problema resolvía, qué datos usaste, cuál fue la herramienta final.",
  "tecnologias": ["Excel", "JavaScript"],
  "estado": "completo",
  "demo": null,
  "repo": null,
  "orden": 5
}
```

| Campo | Obligatorio | Qué hace |
|---|---|---|
| `titulo` | Sí | Título de la tarjeta. |
| `descripcion` | Sí | Texto descriptivo (2-3 líneas recomendado). |
| `tecnologias` | No | Array de strings, se muestran como tags. Si se omite, no se muestran tags. |
| `estado` | No | `"completo"` (default) o `"proximamente"`. Con `"proximamente"` la tarjeta sale con el estilo rayado de "placeholder", igual que las hojas que todavía no tenés listas. |
| `demo` | No | URL a una demo (puede ser externa, ej. `https://...`, o un archivo dentro de tu misma carpeta, ej. `"index.html"` → el script arma la ruta `proyectos/<carpeta>/index.html`). Si lo dejás en `null` y hay un `.html` suelto en la carpeta, el script lo detecta solo y lo usa como demo. |
| `repo` | No | Link al repo de GitHub del proyecto (si es uno separado). Se usa como link de la tarjeta sólo si no hay `demo`. |
| `orden` | No | Número para forzar el orden de aparición. Si no lo ponés, se ordena alfabéticamente por nombre de carpeta (por eso conviene prefijo numérico, `05-...`). |

## Reglas del build

- Si una carpeta de `proyectos/` **no tiene `info.json`**, se omite (con un aviso en el log del Action, pero no rompe el build).
- Si el `info.json` **existe pero está mal formado** (JSON inválido, falta `titulo` o `descripcion`, o `estado` con un valor que no sea `completo`/`proximamente`), el build **falla** con un mensaje claro señalando la carpeta y el problema — así te enterás enseguida si algo quedó mal cargado, antes de que se publique roto.
- El número de "Hoja" (`Hoja 01`, `Hoja 02`, ...) se asigna automáticamente según el orden final, no depende del nombre de la carpeta.

## Probarlo en tu máquina antes de subir

```bash
node scripts/build.js
```

Esto regenera `index.html` en la raíz del repo. Abrilo con doble clic para ver cómo quedó antes de hacer push.

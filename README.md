# @oshiconnect/ui

Shared Svelte 5 UI kit for Oshi Connect products. Tokens and primitives extracted from MiruV.

## Stack

- Svelte 5
- Tailwind CSS 4
- Lucide icons (peer)

## Install

### npm

The package is public on the npm registry as `@oshiconnect/ui`. You do not need
a token or an `.npmrc` entry. Install it with the alias `@oshi-connect/ui`, so
that the import paths in this README and in the products stay the same:

```bash
pnpm add @oshi-connect/ui@npm:@oshiconnect/ui
```

The dependency then reads `"@oshi-connect/ui": "npm:@oshiconnect/ui@<version>"`.

### Local sibling

```json
"@oshi-connect/ui": "link:../oshi-connect-ui"
```

Build the package before consuming:

```bash
pnpm --filter @oshiconnect/ui build
```

## Consume CSS

In your app CSS (Tailwind v4):

```css
@import 'tailwindcss';
@import '@oshi-connect/ui/theme.css';
@source "../node_modules/@oshi-connect/ui/dist";
```

In `app.html`:

- Set `data-theme="light"` or `data-theme="dark"` on `<html>`
- Load Nunito from Google Fonts

Override tokens after the import if needed:

```css
:root {
  --ds-color-primary: #your-color;
}
```

## Components

```ts
import {
  Button,
  Input,
  Modal,
  cn,
  createThemePreference,
  ThemeToggle
} from '@oshi-connect/ui';

const theme = createThemePreference({ storageKey: 'my-app-theme' });
```

```svelte
<ThemeToggle storageKey="my-app-theme" defaultMode="light" />
```

## Editor (headless)

Session sketch/frame engine for hosts that are not Svelte (for example Phoenix LiveView hooks). Install `fabric` in the host when you import this entry.

```ts
import {
  createSketchEditor,
  disposeSketchEditor,
  bindToolState,
  undoLastStroke,
  clearDrawings,
  type UploadFn
} from '@oshi-connect/ui/editor';

const uploadSketch: UploadFn = async (blob, filename) => {
  const body = new FormData();
  body.append('image', blob, filename);
  return fetch(`/api/chekis/${chekiId}/annotated`, { method: 'PUT', body });
};

const instance = createSketchEditor({
  container,
  canvasEl,
  editorRoot,
  mode: 'sketch',
  imageUrl,
  uploadSketch,
  onClose: () => {},
  onReject: (reason) => alert(reason)
});

disposeSketchEditor(instance);
```

The host must supply `UploadFn`. The kit does not call product API paths.

## Develop

```bash
pnpm install
pnpm build
pnpm test
pnpm dev   # playground catalog
```

## Publish

The `Publish` workflow (`.github/workflows/publish.yml`) publishes the package
to the public npm registry. It runs when a GitHub Release is published. You can
also start it manually from the Actions tab. The workflow builds the package and
runs `pnpm publish` with public access and npm provenance.

The workflow needs the repository secret `NPM_TOKEN`. Use an npm granular access
token that can publish `@oshiconnect/ui`.

To cut a release:

1. Bump the `version` in `package.json` and merge to `main`.
2. Create a GitHub Release with a tag that matches the new version (for example
   `v0.1.0`).

The workflow then publishes `@oshiconnect/ui` to
`https://registry.npmjs.org`.

## Design source

- `docs/design-system.pen` — Pencil source of truth
- [MiruV Figma](https://www.figma.com/design/3GERzf0pqogzTG7xb2KSY5/MiruV?node-id=24-5)

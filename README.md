# Adwise Arcade

The Persuasion Park is a browser-based 3D media literacy game. Explore three fictional advertisements and identify the persuasion tactic each one uses.

## Run locally

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open the address Vite prints. Click a billboard or its card to inspect it. On a keyboard, use WASD or the arrow keys to move and E to inspect the nearest billboard.

`npm run build` creates the static site in `dist/`. The game requires WebGL 2 for the 3D view. The billboard cards and quiz also work when the 3D view is unavailable.

## Publish on GitHub Pages

Run `npm run build:pages` to regenerate the static site in `docs/`, then commit and push the generated files to `main`. In the repository's **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/docs**, and save.

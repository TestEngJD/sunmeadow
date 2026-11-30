# Sunmeadow content hosting MWP

This package includes the playable PixiJS build from `img_test_nonode.zip` (village and Night Shift), its 66-layer scene, and three sample animal rewards with country links. The launcher and game both accept a content-folder URL. You can deploy the same files to either host without building anything.

## Try it locally

From the extracted folder, run:

```powershell
py -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Use `python3` instead of `py` on Linux. Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/). Check that the launcher shows 66 scene layers and three reward cards, then open either game mode.

## GitHub Pages

1. Put the extracted files in a public GitHub repository, with `docs/` at the root. Include `docs/.nojekyll`.
2. In **Settings → Pages**, choose **Deploy from a branch**, then **main** and **/docs**. Save.
3. Open `https://YOUR-USER.github.io/YOUR-REPO/`. The game and its content work under the repository path.

[GitHub publishing setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Firebase Hosting

1. Create a **Spark** project in the [Firebase console](https://console.firebase.google.com/), open **Hosting → Get started**, and copy the **project ID**. With [Firebase CLI](https://firebase.google.com/docs/cli) installed, run these from the extracted folder:

   ```powershell
   firebase login
   firebase deploy --only hosting --project YOUR_PROJECT_ID
   ```

2. Open `https://YOUR_PROJECT_ID.web.app/`. The included `firebase.json` publishes `docs/` and allows other sites to read public files under `/content/`.

[Firebase Hosting quickstart](https://firebase.google.com/docs/hosting/quickstart)

## Host the content separately

To try GitHub Pages for the game and Firebase for its files, publish both copies. Open the GitHub Pages launcher and enter `https://YOUR_PROJECT_ID.web.app/content/` in **Content source**. The launcher reports the source host and passes it to both game modes. In DevTools → Network, the game should request its scene manifest and PNGs from `web.app` while JS/CSS come from `github.io`. To deploy only the content to Firebase, use a separate deploy folder containing `firebase.json` and `docs/content/`.

To point the existing GAS reward album at Firebase, fetch `content/<category>/<category>.json` in the client where it currently calls `getCollection`. Resolve each `imagePath` against that JSON file's URL instead of constructing a Drive URL from `imageFileId`. This package contains the `animals` sample. Add the other categories and their images to the same folder structure as you publish them. Keep the existing image attributions with files that require credit.

The prototype serves public files. Player progress stays in the browser. For future Vite builds, use a relative base (`base: './'`), resolve runtime scene URLs against the configured content directory, and keep the game mode links on the current game path. This ZIP ships adapted prebuilt bundles.

[Firebase Hosting header configuration](https://firebase.google.com/docs/hosting/full-config) · [Vite deployment guide](https://vite.dev/guide/static-deploy.html)

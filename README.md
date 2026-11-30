# Style Center

Style Center is a React 19 and Vite fashion storefront. FitFusion provides smart-size estimates, a Gemini-powered virtual try-on, a Gemini shopping assistant, and other styling tools. The project did not include a separate backend; the Vite server now provides the server-side Gemini endpoints for local development and preview.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` to a key from Google AI Studio. `.env.local` is ignored by Git.
3. Start the server with `npm run dev` and open [http://127.0.0.1:5173](http://127.0.0.1:5173).
4. Open **FitFusion AI → Outfit Preview**, upload a clear photo, choose a product, then select **Generate virtual try-on**.

## Deploy to GitHub Pages

The GitHub Actions workflow builds and deploys the site from the `main` branch. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. Vite is configured for the `/DemoWeb/` project URL, and the generated `404.html` supports reloading client-side routes. Push commits to `main` or run the workflow manually from the Actions tab.

The key is read only by the Vite server and is never embedded in the frontend bundle. The try-on endpoint sends the uploaded photo and selected catalog garment to Gemini's image-generation model. The shopping assistant sends customer messages to Gemini. Images and prompts are processed by Google's Gemini API; avoid uploading sensitive photos.

The Gemini endpoints are available through the Vite development and preview servers. A production deployment needs an equivalent server-side endpoint; do not put `GEMINI_API_KEY` in a `VITE_` variable or browser code.

## Checks

- `npm run lint` checks the source.
- `npm run build` creates the production frontend bundle.

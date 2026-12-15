# Portfolio deployment

From `C:/Dev/santhosha-portfolio`, install the locked dependencies and build with the production Firebase settings in the ignored `.env.local` file:

```powershell
npm ci
npm run check:postcard-config
npm run typecheck
npm run build
npx firebase deploy --only hosting --project santhosha-portfolio-postcards
```

The live site is <https://santhosha-portfolio-postcards.web.app>. This command publishes only the Vite `dist` output to Firebase Hosting. Keep `.env.local` and any App Check debug token files out of Git. Do not deploy Firestore rules or indexes as part of an ordinary website update.

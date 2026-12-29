# roastfolio

Website for the Roastfolio iPhone app, [roastfolio.coffee](https://roastfolio.coffee). Plain static HTML in English, light and dark mode, no cookies, no tracking, no JavaScript.

## Pages

`/` Home, `/help`, `/privacy`, `/legal`

## Working on it

- `contact.txt`: name and email (required) and address (optional), shown on the privacy and legal pages. While name or email is empty, `python3 build.py` builds only a marked draft into `draft/`.
- `build.py`: all texts and the stylesheet. Run `python3 build.py`, no dependencies. Output goes to `public/`.
- `assets/`: app icon and favicons (exported from the app's `Kaffee/Resources/AppIcon.icon` with Icon Composer's `ictool`), the cup and the grounds.
- `assets/screens/1.jpg` to `7.jpg`: real app screens, made by `tools/screenshots.sh <path to roastfolio-ios>` in Terminal on a Mac with Xcode (with the Metal toolchain: `xcodebuild -downloadComponent MetalToolchain`). It runs the app's store screenshot test with the invented sample coffees. Until all seven exist, only a draft is built. The count is `SCREENS` in `build.py` and in `tests/home.spec.mjs`.
- `APP_STORE_URL` in `build.py`: fill in when the app is live. The home page then shows the download button instead of "Coming soon".
- Texts for the privacy and legal pages match the in-app texts in the app repo (`Kaffee/Views/Settings`, `Localizable.xcstrings`). Change both together.

## Publishing (GitHub Pages)

`.github/workflows/pages.yml` builds and publishes `public/` on every push to `master`. It refuses to publish while name or email in `contact.txt` or a screenshot is missing.

Once, in the repo on GitHub:
1. Settings > Pages > Build and deployment > Source: **GitHub Actions**.
2. Settings > Pages > Custom domain: `roastfolio.coffee`, then tick **Enforce HTTPS** once the certificate is ready. The build also writes a `CNAME` file.
3. At the domain registrar, for `roastfolio.coffee`: A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; AAAA records `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`; and for `www` a CNAME to `kleesiek.github.io`.
4. Recommended: verify the domain under your GitHub profile > Settings > Pages, so nobody else can claim it.

GitHub Pages on a private repo needs a paid GitHub plan; on GitHub Free the repo must be public.

Then put `https://roastfolio.coffee/privacy` and `https://roastfolio.coffee/help` into `APP_PRIVACY_POLICY_URL` and `APP_SUPPORT_URL` in the app's `Config/App.xcconfig` (write `//` as `/$()/`).

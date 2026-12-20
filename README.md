# Oops

This is the website front-end to for callstack/stacktrace handling in [Tactility](https://github.com/TactilityProject/Tactility).

# Development

Before you can build the project, make sure you:
- Installed NodeJS
- Run `npm install`

Continuous building with local web server:

```bash
npm run start
```

Building static files into `dist/`:

```bash
npm run build
```

# Deployment

Every push to `main` builds the site and deploys `dist/` to GitHub Pages at [oops.tactilityproject.org](https://oops.tactilityproject.org), see [.github/workflows/deploy.yml](.github/workflows/deploy.yml).
Pull requests are built too, but not deployed.

# License

[GNU General Public License Version 3](LICENSE.md)

# STARS Documentation (Astro Starlight)

Comprehensive online technical documentation for **STARS (Speedex Task Allocation and Recommendation System)**, built with **[Astro Starlight](https://starlight.astro.build/)**.

## Live Links

* **Documentation Site (GitHub Pages):** https://fourdirections-capstone-organization.github.io/STARS-Docs/
* **Unified Portal & Central Login (Speedex System):** https://speedex-system.vercel.app/ ([Hermione-Benitez/Capstone-Frontend-Integration](https://github.com/Hermione-Benitez/Capstone-Frontend-Integration))
* **Individual Login of STARS:** https://stars-two-chi.vercel.app/
* **STARS Source Repository:** https://github.com/FourDirections-Capstone-Organization/STARS
* **CI/CD Pipeline Dashboard:** https://fourdirections-capstone-organization.github.io/stars-cicd-dashboard/

## Local Development

```powershell
npm install
npm run dev
```

To create a production build:

```powershell
npm run build
```

## Documentation Structure

* `src/content/docs/getting-started/` — Installation, Docker Compose, and environment configuration
* `src/content/docs/architecture/` — System topology, middleware pipeline, database schema, core modules, and frontend SPA
* `src/content/docs/reference/` — REST API reference (31 controllers) and DMS/FOMS/SSO integrations
* `src/content/docs/operations/` — OWASP security controls, testing & CI/CD, and troubleshooting runbook

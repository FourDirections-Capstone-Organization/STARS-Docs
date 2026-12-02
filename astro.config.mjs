import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const isVercel = Boolean(process.env.VERCEL);

export default defineConfig({
  site: isVercel
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || 'stars-docs.vercel.app'}`
    : 'https://fourdirections-capstone-organization.github.io',
  base: isVercel ? '/' : '/STARS-Docs',
  integrations: [
    starlight({
      title: 'STARS Documentation',
      description: 'Comprehensive technical documentation for STARS — Speedex Task Allocation and Recommendation System.',
      customCss: ['./src/styles/custom.css'],
      social: [
        {
          icon: 'github',
          label: 'STARS Repository',
          href: 'https://github.com/FourDirections-Capstone-Organization/STARS',
        },
      ],
      head: [
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        },
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: true },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap',
          },
        },
        {
          tag: 'script',
          attrs: { type: 'module' },
          content: `
            import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
            async function renderMermaid() {
              const blocks = document.querySelectorAll('pre[data-language="mermaid"]');
              if (!blocks.length) return;
              const isDark = document.documentElement.dataset.theme !== 'light';
              mermaid.initialize({
                startOnLoad: false,
                theme: isDark ? 'dark' : 'default',
                securityLevel: 'loose',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
              });
              for (let i = 0; i < blocks.length; i++) {
                const pre = blocks[i];
                const figure = pre.closest('.expressive-code') || pre;
                const code = pre.innerText.trim();
                const container = document.createElement('div');
                container.className = 'mermaid-diagram';
                try {
                  const { svg } = await mermaid.render('mermaid-svg-' + i + '-' + Date.now(), code);
                  container.innerHTML = svg;
                  figure.replaceWith(container);
                } catch (err) {
                  console.error('Mermaid render error:', err);
                }
              }
            }
            if (document.readyState === 'loading') {
              document.addEventListener('DOMContentLoaded', renderMermaid);
            } else {
              renderMermaid();
            }
          `,
        },
      ],
      sidebar: [
        {
          label: 'Overview',
          slug: 'index',
        },
        {
          label: 'Getting Started',
          items: [
            { label: 'Installation & Local Setup', slug: 'getting-started/prerequisites-and-setup' },
            { label: 'Environment Configuration', slug: 'getting-started/environment-configuration' },
          ],
        },
        {
          label: 'Architecture & Design',
          items: [
            { label: 'System Architecture & Pipeline', slug: 'architecture/system-architecture' },
            { label: 'Database Schema & Data Model', slug: 'architecture/database-schema' },
            { label: 'Core Functional Modules', slug: 'architecture/core-modules' },
            { label: 'Frontend SPA Architecture', slug: 'architecture/frontend-architecture' },
          ],
        },
        {
          label: 'Technical Reference',
          items: [
            { label: 'REST API Reference', slug: 'reference/api-reference' },
            { label: 'External System Integrations', slug: 'reference/integrations' },
          ],
        },
        {
          label: 'Security & Operations',
          items: [
            { label: 'Security & OWASP Controls', slug: 'operations/security-and-hardening' },
            { label: 'Testing, CI/CD & Cloud Deployment', slug: 'operations/testing-and-ci-cd' },
            { label: 'Troubleshooting & Runbook', slug: 'operations/troubleshooting-and-runbook' },
          ],
        },
      ],
    }),
  ],
});

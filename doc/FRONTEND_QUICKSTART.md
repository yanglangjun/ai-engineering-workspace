# Frontend Quickstart

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+

## Run locally

```bash
npm install
npm run dev
```

Build a production bundle with `npm run build`, then preview it with `npm run preview`.

## First-phase integration boundary

- The ChatGPT entry is the official ChatGPT website opened in a new tab.
- The workspace does not embed or automate ChatGPT Web and does not inject prompts into a ChatGPT session.
- No ChatGPT API key or model gateway is required.
- There is one ChatGPT entry point; do not create role-specific ChatGPT pages in this phase.
- Project, QEP and QE Collaboration data integration must follow the owning repository's published contracts. The initial shell intentionally shows explicit not-yet-connected states instead of inventing API endpoints.

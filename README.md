# Content Repurposer

Turn any content (webinar transcript, blog post, article, podcast notes) into a full distribution package using Claude AI.

## What It Generates
- 5 LinkedIn posts (150-250 words each)
- Email newsletter draft (500 words)
- Blog article outline with H2/H3 structure
- 10 quotable one-liners for social media
- 3-paragraph executive summary

## Setup
1. Clone the repo
2. npm install
3. npm run dev
4. Click Settings and enter your Anthropic API key (get one at console.anthropic.com)

## Build
npm run build
# Output in dist/

## Deploy to Vercel
1. Push to GitHub
2. Go to vercel.com -> New Project -> Import from GitHub
3. Framework: Vite
4. Build command: npm run build
5. Output directory: dist
6. Deploy

Your Anthropic API key is entered in the app's Settings panel and stored in localStorage. It is never sent to any server other than Anthropic's API directly.

## Tech Stack
- React + Vite
- Tailwind CSS
- Anthropic Claude (claude-sonnet-4-20250514)

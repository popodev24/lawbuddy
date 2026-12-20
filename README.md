# LawBuddy (MzansiLaw)

An AI-powered legal assistance and lawyer discovery platform that helps ordinary South Africans understand their legal situation and find a lawyer. Built under Horizon AI Africa.

**Live demo:** PASTE-YOUR-VERCEL-LINK-HERE

## What it does
Users describe their legal problem in everyday language. The AI analyses it and returns structured information to help them understand their options. They can then browse lawyers and request a consultation.

## Features
- AI analysis of legal grievances written in plain language
- Identifies relevant South African legislation and constitutional rights
- Legal severity assessment
- Recommended action steps
- Relevant institutions and legal bodies
- Legal deadlines and prescription-period information
- Lawyer directory with practice-area filtering
- Consultation request form
- Lawyer partnership application form

## Tech Stack
- HTML5, CSS3, vanilla JavaScript (frontend)
- Node.js with Vercel Serverless Functions (backend)
- OpenRouter API with Google Gemma 2 9B IT (AI analysis)
- Formspree (consultation and partnership forms)
- Vercel (hosting)

## How it works
1. The user's description is sent to a serverless function, so the API key is never exposed in the browser.
2. A structured prompt asks the AI model to return its analysis as JSON.
3. The frontend parses the JSON and renders it as readable sections.
4. Input validation and error handling cover empty input and failed or malformed AI responses.

## Running locally
1. Clone the repository
2. Install the Vercel CLI: `npm i -g vercel`
3. Create a `.env` file with your OpenRouter API key (use the variable name your serverless function reads)
4. Run `vercel dev` and open the local URL

## Disclaimer
LawBuddy provides general legal information only. It is not legal advice and does not replace a qualified attorney.

## Author
Built by popodev24

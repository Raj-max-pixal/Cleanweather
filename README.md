# Clearweather

Clearweather is a responsive family guide for severe winter smog and urban air pollution. It helps households choose practical indoor-air routines and lower-emission alternatives, then explains the likely benefit and limits of each choice.

**Live demo:** https://clearweather-maxmax.vercel.app

## Run locally

Use Node.js 22 or later. Run `npm test` for the built-in Node test suite, then deploy to Vercel to use the serverless endpoints. The browser UI itself is plain HTML, CSS, and JavaScript.

## Features

- Personalizes suggestions by location, travel mode, and household needs.
- Lets people choose which routines they plan to try and summarizes the impact areas they selected.
- Uses Gemini 3.1 Flash Lite through Vercel AI Gateway for personalized Q&A. The model request is server-side, bounded to short questions and answers, and protected by a per-instance request limit.
- Retrieves modeled PM2.5 context by geocoding the selected city through Open-Meteo; it labels this as a regional model estimate, not an official monitoring station reading.
- Uses text-only DOM updates, a restrictive Content Security Policy, system fonts, and no third-party scripts or trackers.
- Makes uncertainty explicit: it links to a local official AQI search and does not quantify emissions without trip and vehicle details.
- Sends the question, city, household routine, and modeled PM2.5 reading to Vercel AI Gateway for generation. The app does not retain those inputs.

## AI and data limitations

The model request uses Vercel AI Gateway with Vercel OIDC in production. The air card displays Open-Meteo modeled PM2.5 at approximately 11 km resolution; it is not an official local station reading. Users should consult local public-health authorities before making exposure decisions.

## Project size

The project uses no bundled runtime dependencies. The source repository is well below the 10 MB submission limit.

# Clearweather

Clearweather is a responsive family guide for severe winter smog and urban air pollution. It helps households choose practical indoor-air routines and lower-emission alternatives, then explains the likely benefit and limits of each choice.

**Live demo:** https://clearweather-maxmax.vercel.app

## Run locally

Open `index.html` in a modern browser. The app is static and has no build step, package install, or API key requirement.

## Features

- Personalizes suggestions by location, travel mode, and household needs.
- Lets people choose which routines they plan to try and summarizes the impact areas they selected.
- Provides a built-in Q&A guide for common indoor-air, outdoor activity, and travel questions.
- Uses text-only DOM updates, a restrictive Content Security Policy, system fonts, and no third-party scripts or trackers.
- Makes uncertainty explicit: local AQI is not fetched, and emissions are not quantified without trip and vehicle details.
- Keeps profile and question data in the current browser session; nothing is sent to a service.

## AI and data limitations

This version does **not** call a GenAI model. The Q&A uses a small, transparent JavaScript topic-matching guide. It does not provide live AQI measurements or forecasts. Connect a model and a reputable local AQI provider through a secure backend before describing the app as a live GenAI assistant.

## Project size

The source is plain HTML, CSS, and JavaScript with no bundled dependencies, keeping the repository below the 10 MB submission limit.

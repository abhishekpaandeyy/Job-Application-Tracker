# Shortlist

[Launch the live demo](https://abhishekpaandeyy.github.io/Job-Application-Tracker/)

## About

Shortlist keeps your job search organized from the first saved opening to the final offer. Move applications through hiring stages, see which follow-ups are due, and filter opportunities by company or role. Built with HTML, CSS Grid and vanilla JavaScript, the responsive board saves records in your browser and lets you export them as CSV.

## Try it locally

Download and extract the repository. From its folder, run `python -m http.server 8000 --bind 127.0.0.1` and open [Shortlist](http://127.0.0.1:8000). No build step, API keys or dependencies are required by the app.

## Workflow

1. Explore the six fictional cards or select **Remove examples** to start fresh.
2. Add an application with a company, role, stage and optional next step and deadline.
3. Select a card to update its stage or delete it. Within each stage, the earliest deadlines appear first.
4. Search by company or role and filter by stage. Select **Closed** to view archived outcomes.
5. Export all records as CSV, including entries hidden by filters.

## Design and storage

- The board adapts from one column on phones to multiple lanes on larger screens.
- Native dialogs, labeled controls and visible focus indicators support keyboard navigation.
- The app uses local calendar dates to avoid timezone shifts and text nodes to display user input.
- Data stays in localStorage for the current browser and origin. Clearing site data removes saved applications. No cloud sync or login is provided.

## Files

- `index.html` contains the form, controls and card template.
- `style.css` defines the responsive board and stage colors.
- `app.js` handles state, filtering, date ordering, storage and CSV export.

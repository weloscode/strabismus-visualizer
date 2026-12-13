# Contributing to Nine Gaze

A good report lets another person see the same thing in under a minute. Use a built-in example. Never include patient data, medical records, private clinical images or identifying details.

## Report a problem

1. Name the browser, screen size and input method.
2. List the pattern, selected eye and direction. Specify whether alignment targets were on.
3. Describe what you expected, what you observed and how to reproduce it.
4. For clinical feedback, link to a reliable source and explain the specific teaching concern. Screenshots from this app are useful.

## Propose a change

Keep changes focused. Preserve direct offline use, text alternatives, keyboard navigation and reduced motion. Keep numerical assumptions in the model separate from the renderer. Do not import clinical media.

Run both checks in the [README](README.md). For changes to eye position, include a test for both eyes and a comparison of the primary position with the most informative off-center gaze. For changes to teaching content, update the [model notes](docs/model.md) and flag the material for clinical review.

Report security or privacy concerns privately to the maintainer before sharing details in a public issue.

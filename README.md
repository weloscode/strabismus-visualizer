# Nine Gaze

**Explore eye alignment in nine directions of gaze.** This small browser-based strabismus visualizer is for learners and educators who want to compare eye movements, switch sides and practice recognizing patterns. It runs offline without an account, a build step or additional software.

![A nine-position illustration of right sixth nerve palsy. In right gaze, the eye on the viewer’s left moves outward less than the other eye moves inward.](docs/nine-gaze.png)

## Try it in a minute

1. Download the repository using **Code → Download ZIP**. Extract the folder and open [index.html](index.html) in a browser. Keep the files together.
2. Start with the right sixth nerve palsy example. Look at the eye on your left. Select **Try left gaze**, then compare the two horizontal positions in **All nine**.
3. Turn on **Show alignment targets**. The dashed circles show where the pupil centers would appear if the eyes were aligned. Select a tile to enlarge it.
4. Choose **Self-check** to match five unlabeled examples. Explore multiple directions before answering. Return to **Explore** to restore your previous view.

You face the patient. Their right eye (OD) appears on the left of the screen. Direction names always refer to the patient. Use the arrow keys to move around the grid and **Home** to return to primary gaze. The arrow keys operate a focused drop-down normally.

## What to compare

| Example | Try this |
| --- | --- |
| Aligned eyes | Move between opposite corners. Look for both eyes moving together. |
| Esotropia | Switch the fixating eye. Which eye points inward relative to the target? |
| Exotropia | Compare the same gaze with esotropia. Which way does the offset change? |
| Sixth nerve palsy | Compare gaze toward the affected side with gaze away from it. |
| Brown syndrome | Compare elevation with the affected eye turned toward the nose and toward the ear. |

## Scope and privacy

This is an **educational illustration pending clinical review**. The drawings simplify individual patterns. They cannot establish a diagnosis, estimate a surgical result or assess clinical competence. See the [model notes and reading list](docs/model.md) for the assumptions behind each example.

The browser draws both eyes locally. There are no patient photographs, analytics, accounts, cookies or saved scores. The app makes no requests to external services during an exercise. Optional reading links open external websites.

## Development

The app uses plain JavaScript, CSS and Canvas. The [model](src/model.js), [drawing code](src/eyes.js) and [interface](src/app.js) are independent of third-party packages.

Run the unit tests with Node.js 20 or later from the repository root.

```sh
node --test tests/*.test.cjs
```

For browser checks, serve this folder over loopback using Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the test page](http://127.0.0.1:8000/tests/browser.html). It exercises the rendered choices, keyboard controls, fixation, quiz scoring and different screen widths. Stop the server with **Ctrl+C**. The visualizer itself can be opened directly from disk.

See [Contributing](CONTRIBUTING.md) for the review process and [the change log](CHANGELOG.md) for development status. Maintained by [@weloscode](https://github.com/weloscode).

## License

Nine Gaze is available under the [MIT License](LICENSE).

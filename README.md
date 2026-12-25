# Trig Arcade

Fun trigonometry practice for anyone learning trig: 1,200 multiple-choice questions in four levels, with a worked solution for every question. Students pick one of three themes, and every correct answer moves that theme's scene forward. The whole site has a soft, cute pastel look (rounded cards, glossy pill buttons, bubbly titles, big-eyed characters), and it runs **completely offline**.

- **4 levels, 300 questions each (1,200 in total)**, from the basics up to applications
- **No look-alike questions.** Within a level, no two questions are the same problem with new numbers dropped in more than twice, and the level is spread across 19 to 30 topics. Many questions are word problems (clocks, Ferris wheels, tides, ships, ramps, forces and more).
- **Rounds of 6 questions**, picked at random from the level each time
- **5 choices per question.** The wrong choices are the mistakes students really make (calculator in radian mode, the wrong sign for the quadrant, sin and cos swapped, a missing solution, and so on).
- **3 tries per question.** Right or wrong, the student then sees the correct answer and a worked solution.
- **Scoring:** 3 / 2 / 1 points for a correct answer on try 1 / 2 / 3. Best rounds are saved on the device, per theme and level.
- **Sound button** (🔊, top right) turns all sound on or off.
- **PC and phone versions, picked automatically.** A computer gets the PC version: wide, with the scene and the question side by side. A phone gets the phone version: one tall column with the scene on top, big buttons, and the Next button pinned to the bottom. After a right answer on the phone version, the scene fills the whole tall screen, so the cake, the outfit or the space battle is easy to see; See solution goes back to the worked solution and Next goes on. A tablet gets the phone version when held upright and the PC version when held sideways. The button at the top left of the home page switches by hand, and that choice lasts until the tab is closed.
- On a keyboard, **1–5** pick an answer and **Enter** goes to the next question.

## Levels

| Level | Topics |
|---|---|
| 1. Trig Basics | Degrees ↔ radians, degrees-minutes-seconds, angles in real life, quadrants, coterminal and reference angles, complements and supplements, arc length and sector area, angular and linear speed, right-triangle ratios, solving right triangles and right-triangle word problems, 30-60-90 and 45-45-90 triangles, angles of elevation and depression, unit-circle values and points, trig functions of any angle, signs in the quadrants, reciprocal, cofunction and even/odd identities, calculator values, finding the other trig values |
| 2. Graphs & Inverses | Amplitude, period, phase shift, range and midline, key points, graph transformations, evaluating sinusoids, period and frequency, sinusoidal models (Ferris wheels, tides, temperature), matching a graph to its equation, asymptotes of tan/cot/sec/csc, inverse trig values (exact and with a calculator), domains of inverse trig, inverse of a trig value, compositions like sin(arccos 3/5), inverse trig as algebra |
| 3. Identities & Equations | Simplifying expressions and completing identities, reduction formulas, sum and difference formulas, double- and half-angle formulas, power-reducing, product-to-sum and sum-to-product, solving equations on [0, 2π) (exactly, by factoring, and with a calculator), multiple-angle and quadratic-form equations, general solutions |
| 4. Applications | Law of Sines (including the ambiguous case and word problems), Law of Cosines, bearings and navigation, triangle area and Heron's formula, vectors (components, operations, dot product, angles, projections, orthogonal vectors, forces, work), polar ↔ rectangular points and equations, equivalent polar coordinates, polar graphs, complex numbers in polar form, De Moivre's theorem, roots of complex numbers |

## Themes

| Theme | Coach | What a correct answer does | A perfect 6/6 round |
|---|---|---|---|
| **Space Dogfight** | Wing Leader | Loads one laser shot. The Dread Hulk patrols left and right; the student fires (tap the scene, the FIRE button, or press **F**) and has to time the shot to hit it. Each hit knocks one point off its 6-point hull; a miss uses up the shot. | Six hits: the grumpy saucer pops, "Target destroyed!" |
| **Cake Decorating** | Chef Sprinkle | Opens a choice of three versions of the next decoration, each shown on a preview of the cake: frosting with cream trim, a drip, fruit, toppings, a cute friend (bunny, bear or chick), candles. Cream swirls, glossy drips, strawberry halves, macarons, wafer sticks and star candies, all in a soft kawaii style | The candles finish the cake: confetti and "Congratulations!" |
| **Dress-Up Closet** | Stylist Sky | Opens the wardrobe: pick a top, then a skirt or dress (girl) or pants (boy), shoes, a jacket, a bag, and an accessory. Each choice is shown on your own character. The girl's closet has frilly blouses, ruffle skirts, a pinafore dress, Mary Janes, a heart handbag, a beret and more; the boy's has a bear hoodie, cargo pants, sneakers, a varsity jacket, a backpack, a cap, headphones and more | The runway: spotlight, sparkles and applause |

Before a Dress-Up Closet round, the student picks a big-eyed chibi boy or girl, one of six skin tones and one of eight hair colors (chestnut, dark brown, black, golden blonde, ginger, pastel pink, lavender or sky blue) (the girl's room is pink and lavender, the boy's is baby blue). The character starts in a white T-shirt and shorts. In the cake and closet themes the student taps one of three choices (or presses 1–3); on the PC version, if they don't pick within 9 seconds, or they press Next, the first choice is used (the phone version waits for the student to pick). In Space Dogfight, shots left over at the end of a round can still be fired on the results screen. A wrong answer gets a small reaction (the enemy fires back and your ship dodges, the cake wobbles, the character shrugs). With fewer than 6 correct answers (or, in Space Dogfight, fewer than 6 hits) the round ends with the scene as far as it got.

## Run it offline

1. Download **`trig-arcade.zip`**. On the live site, click **⬇ Download for offline use** at the bottom of the home page. You can also download it from the file list on the GitHub repository page.
2. Unzip it.
3. Open the `trig-arcade` folder and double-click **`index.html`**.

The download button is hidden in the offline copy, since that copy has no zip next to it.

You don't need internet, an install, or a server. The site is plain HTML, CSS and JavaScript. Every picture is drawn as inline SVG, the sounds are made live with the Web Audio API, and the coaches' spoken cheers use the browser's built-in voice (so the voice sounds a little different on each device). It uses no image or audio files, no web fonts and no CDN links.

## Files

| File | What it is |
|---|---|
| `index.html` | The page |
| `styles.css` | Shared styling |
| `app.js` | Quiz logic: PC / phone detection, themes, levels, rounds, tries, scoring, saved progress. The top of the file describes the theme interface. |
| `problems.js` | The 1,200-question bank, the look-alike rules and the numeric answer checks |
| `art.js` | Bubbly titles, icons (hearts, stars), the cute coach portraits and the pastel page background |
| `sound.js` | Sound effects (Web Audio) and spoken cheers (speech synthesis) |
| `themes/picker.js` | The "pick one of three" sheet shared by the cake and closet themes |
| `themes/space.js` | Space Dogfight: the shooting game, coach, sounds and styles |
| `themes/cake.js` | Cake Decorating: scene, coach, sounds and styles |
| `themes/closet.js` | Dress-Up Closet: character setup, wardrobe, clothes, coach, sounds and styles |
| `tests.js` / `tests.html` | Answer-key tests |
| `trig-arcade.zip` | The site files bundled for students to download and use offline |

### How the question bank is checked

`problems.js` builds every question from a template with a **fixed random seed**, so the same 1,200 questions come out every time, on every computer. Each template works out the answer the way a student would (exact values, identities, formulas) and also computes it a second, independent way with plain decimal math:

- trig values are compared with `Math.sin`, `Math.cos` and so on;
- equation answers are compared with a numeric search for every root on [0, 2π);
- triangle answers are compared with the triangle rebuilt from coordinates;
- complex-number answers are compared with complex arithmetic done directly.

Every wrong choice must fail that check, and no two choices may be equal.

The bank also keeps look-alikes out. Hide every number in a question and you get its "skeleton" (so "Find sin 30°" and "Find sin 45°" share one). Inside a level, at most two questions share a skeleton, and those two have different answers; two questions on the same topic never use the same numbers in a new wording; and no topic takes more than 24 of the 300 questions. The tests check all of this again.

## Run the tests

In a terminal (needs [Node.js](https://nodejs.org)):

```
node tests.js
```

Or just open **`tests.html`** in a browser. Expected result: `ALL PASSED: 10808 checks on 1200 questions`.

### Rebuilding the zip

If you change any site file, rebuild `trig-arcade.zip` so the download matches. Put `index.html`, `styles.css`, `app.js`, `problems.js`, `art.js`, `sound.js`, `tests.html`, `tests.js`, `README.md` and the `themes` folder (with all four files in it) in a folder named `trig-arcade`, then right-click that folder and choose **Compress to ZIP file** (Windows) or **Compress** (Mac).

## Publish on GitHub Pages

1. Create a new **public** repository on GitHub, for example `trig-arcade`.
2. Upload the files, either:
   - **In the browser:** on the new repo page, click **uploading an existing file**, drag in all the files above (including the `themes` folder and `trig-arcade.zip`), then click **Commit changes**; or
   - **With Git:** follow the commands in the section below.
3. In the repository, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to *Deploy from a branch*. Choose branch **main**, folder **/ (root)**, then click **Save**.
5. After a minute or two the site is live at `https://<your-username>.github.io/trig-arcade/`.

### With Git (command line)

```
git init
git add .
git commit -m "Trig Arcade trigonometry practice site"
git branch -M main
git remote add origin https://github.com/<your-username>/trig-arcade.git
git push -u origin main
```

## Credits

All characters, artwork, sounds, names and wording are original. Nothing is taken from any existing game, film or franchise.

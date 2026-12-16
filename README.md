# Cleeroy's Cock Fight Club

**Two profiles. One ring. The AI does the fighting.**

![Cleeroy's Cock Fight Club](press/banner.png)

Type in your X handle and your opponent's. The game scans both profiles and turns followers, posts, join year, ratio and bio into stats. Each profile becomes one of five rubber-hose roosters with its own signature wrestling move. Then you sit back in a packed County Fair Barn and watch the AI fight it out while the animal crowd cheers the big hits and tosses popcorn and foam fingers into the ring, with play-by-play, knockdowns, crits ("RATIO'D!") and a K.O. Share the result straight to X.

Play it at **https://cleeroysfightclub.victorianuestra.com**. Fights last about 30 seconds. It plays in any modern browser, on desktop or phone, with no account and no install.

A MEDDLEWARE GAME.

## Play

Open `index.html` through any web server (the sprite sheets load from `assets/`, so opening the file directly can be blocked by the browser). For a quick local server:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

To put it online, see [Publish with GitHub Pages](#publish-with-github-pages).

| Screen | What you do |
| --- | --- |
| Loading | The Cleeroy's sign reveals, then loops while the art loads; marquee bulbs light up as it goes. Tap to enter (this also turns on sound on phones). |
| Title | Type both @handles. Optionally paste each profile (name down to the follower count) for real stats. |
| Fighter cards | See both roosters, their stats, signature moves and fighting styles. |
| Fight | Watch. Under the ring, a live stat board shows each rooster's star rating, a thermometer for its special meter (it sweats as it fills and shouts PHEW! when the special is ready), and tabs for **This fight** (health, damage, punches, kicks, crits, blocks, knockdowns, specials) and **Profile stats**. Switch speed 1x / 2x / 4x or skip to the end. |
| Result | Run it back, pick a new opponent, start a new matchup, see the final fight stats, or share on X. |

## How profiles become stats

Every stat runs 8 to 99. A small nudge of up to ±4, seeded by the handle, keeps each fighter unique; the same handle always gets the same rooster.

| Stat | Comes from | In the fight |
| --- | --- | --- |
| POWER | Followers (100 → 43, 1K → 57, 100K → 85, 1M → 99) | Punch, kick and special damage |
| SPEED | Post count (1K → 54, 10K → 67, 100K → 80) | Walk speed, attack speed, how fast the AI reacts |
| GRIT | Years on X (about 5.5 a year) | Health |
| CLOUT | Followers ÷ following | Critical hit chance, about 4% to 24% |
| SWAG | Bio length, emoji and keywords | How fast the special meter fills |

**Rooster** comes from bio keywords: The Executive (Mr. Richard Dickson), The Gym Rat (Gold Comb), The Saint (Halo), The Anon (Horned), The Critic (Monocle). No keywords means a rooster picked from the handle.

**Fighting style** is the stat furthest above a typical account: Haymaker (POWER), Speedster (SPEED), Turtle (GRIT), Showboat (CLOUT) or Hype Machine (SWAG). It sets how the AI fights: how often it attacks, kicks, blocks, hops and goes for the special.

Anything the game can't read from a pasted profile is guessed from the handle and stamped **GUESSED** on the card.

## Live X lookups

Out of the box the game uses pasted profile text, and guesses anything missing from the handle (stamped **GUESSED**). To read every profile straight from X, deploy the small lookup server in [`worker/`](worker/README.md). It holds your X API key (X charges about $0.01 per profile; each profile is remembered for a day, so rematches are free), and only your site can use it. Then set `PROXY_URL` near the top of the script in `index.html` to the Worker's address.

With it on, both cards show **LIVE FROM X**, a handle that doesn't exist gets a "Couldn't find @… on X" message, and the paste boxes hide themselves. If the lookup ever fails, the game falls back to guesses rather than stopping.

Never put the API key in this repository: GitHub Pages serves every file publicly.

## Media kit

The press page lives at `/press/` (https://cleeroysfightclub.victorianuestra.com/press/): a 36-second trailer recorded from real gameplay, a fact sheet, short, medium and long descriptions with Copy buttons, the five roosters, how stats work, six screenshots, and downloads of the logo (transparent PNG), key art, banner and app icon. The profiles shown in the trailer and screenshots are made-up samples.

## Publish with GitHub Pages

1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Set **Branch** to **main** and the folder to **/ (root)**, then select **Save**.

The game is served at **https://cleeroysfightclub.victorianuestra.com** (set by the `CNAME` file). That needs a DNS record at your domain host: a `CNAME` record named `cleeroysfightclub` pointing to `yourfavwhitemex.github.io`. Every push to `main` updates the site.

The share card and the Share on X button point at that address. If the address changes, update `CNAME`, the `og:` and `twitter:` tags and `SITE` in `index.html`.

## Project layout

| Path | What it is |
| --- | --- |
| `index.html` | The whole game: screens, stats, AI, fight engine, sound (synthesized, no audio files) |
| `assets/*-base/combat/tko/wrestling.webp` | Rooster sprite sheets, 4 columns of 288×336 frames |
| `assets/arena-packed.webp`, `assets/arena-ropes.webp` | The packed County Fair Barn, and the rear ropes drawn over the crowd |
| `assets/arena-ambience.webp` | 12 frames of pulsing lamps, drifting dust and Ferris wheel lights |
| `assets/crowd.webp` | 9 audience pairs (18 animal types) × 4 poses; 21 seats in three tiers bob, then cheer on big moments |
| `assets/props.webp` | Popcorn, foam fingers, straw hats and plush roosters, 8 spin angles each, tossed from the stands |
| `assets/intro.webp` | Title reveal and loading loop: 24 frames of 576×324, 4 columns |
| `assets/logo.webp`, `assets/share.jpg` | Title sign and the share card image |
| `assets/hose-*.webp` | Rubber Hose UI lettering, stars, puffs and sparks |
| `vendor/` | Rubber Hose UI controls: text field, button, thermometer, tabs and star rating |
| `apple-touch-icon.png`, `icon-*.png`, `manifest.webmanifest` | Home-screen icon and app manifest |
| `press/` | Media kit: the press page, trailer, logo, key art, banner, icon and screenshots |
| `worker/` | The X profile lookup server (Cloudflare Worker) and its setup steps |
| `tests/playtest.js` | Automated playtest |

## Testing

```sh
npm install
npx playwright install chromium
npm test
```

The playtest serves the game, waits for the loading screen and taps in, scans two handles on a phone-size and a desktop-size screen, watches a full AI fight at 16x and checks that a winner and a share link appear, with no page errors or missing files. Screenshots go to `tests/shots/`.

## Credits and licenses

- Game design and code: Meddleware.
- Rooster fighters, the packed County Fair Barn, its crowd, ambience and props: the Cleeroy's Complete Asset Pack made for this game.
- Title sign, intro reveal and loading loop: Cleeroy's Cock Fight Club logo and the Cleeroy's Intro and Loading Pack, made for this game.
- Controls, sound-effect lettering, stars, puffs and sparks: [Rubber Hose UI](https://github.com/finktheartist/rubber-hose-ui) by Justin Finkelman, MIT License. See `vendor/RUBBER-HOSE-UI-LICENSE.txt`.
- Font: [Patrick Hand](https://fonts.google.com/specimen/Patrick+Hand) by Patrick Wagesreiter, SIL Open Font License 1.1. See `assets/PATRICK-HAND-OFL.txt`.

X is a trademark of X Corp. This game is not affiliated with or endorsed by X Corp.

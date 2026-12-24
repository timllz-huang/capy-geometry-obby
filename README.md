# Chloe's Study Obby

Eleven lands on two trails. The geometry trail covers turns, triangles, polygons, symmetry and solids. The number and word trail covers ratios, number patterns, equations, mean/median/mode/range and vocabulary. 56 rules in all, each with several question variants.

A capybara obstacle-course game for practising Year 5 and 6 geometry facts: turns and angle types, angles in triangles and polygons, lines of symmetry, and faces, edges and vertices of 3D solids.

## How it works

- Six obstacle courses on an adventure map. Each opens when the one before is cleared.
- Every course starts with a short scroll of the rules. At each checkpoint the player picks one of four answer doors. A wrong door shows the rule and gives a new question on it.
- Lantern Catch is the daily warm-up: the question sits in the top-left corner and the player jumps into the lantern showing the right answer.
- A right answer on the first try earns a lucky basket with a surprise: bonus yuzu, yuzu rain, double yuzu, a super jump or a friend who joins the line following the runner.
- The Fact Book shows a mastery level for all 31 rules, and missed rules come back in later rounds.
- 28 capybara friends to run as, each the same capybara in a different costume (bunny hood, astronaut, wizard, chef and more). They join by clearing courses, earning stars, mastering rules, keeping a daily streak or spending yuzu. Yuzu also buys hats.
- Every game has three hearts: a wrong answer or a fall in the water costs one, and none left ends the game. A lucky basket can give a heart back.
- Every course ends with a boss fight: three right answers send the Crab King packing before the finish line. The boss re-asks whatever was missed on the way.
- An optional 10-minute timer on the map counts down while you play and shows what you earned when it ends.

## Controls

- Move: arrow keys or A / D
- Jump: Space
- Pick a door: E
- Pick a lucky basket: 1, 2 or 3
- Touch screens get on-screen buttons. Hold phones sideways.
- The sound button cycles through music on, music off (sound effects only) and sound off. The tune is original and generated in the browser, so there are no audio files.

## Files

- `index.html`: page and styles
- `data.js`: zones, rules and question bank
- `figs.js`: small diagrams for the rule cards
- `art.js`: the capybara and all the costumes
- `engine.js`: obstacle-course engine and drawing
- `app.js`: screens, progress, rewards and accounts
- `config.js`: address of the accounts API (empty = accounts off)
- `worker/`: accounts API for Cloudflare (optional)

## Saving progress

- Without an account, progress is saved in the browser (localStorage), so play on the same device and browser to keep it.
- With friend accounts switched on, players sign in with an email and password and their progress follows them to any device.

## Friend accounts (optional, free)

The `worker/` folder holds a small Cloudflare Worker with a D1 database. It stores, per account: email, nickname, a salted password hash and one saved-progress record. No emails are sent.

Set-up, once:

1. In Cloudflare, create a D1 database named `capy-geometry` and run `worker/schema.sql` in its console.
2. Put the database id in `worker/wrangler.toml`, then deploy the Worker from the `worker/` folder (`npx wrangler deploy`, or connect this repository in Workers and set the root directory to `worker`).
3. Put the Worker address in `config.js` (`window.CAPY_API = 'https://...workers.dev'`) and push.

Settings in `worker/wrangler.toml`:

- `ALLOWED_ORIGINS`: the sites allowed to call the API.
- `MAX_USERS`: registration closes at this many accounts (50 to start).

Password reset: there is no reset email. Either delete the row in the `users` table so the player can register again, or set an `ADMIN_KEY` secret on the Worker and call `POST /api/admin/reset` with header `X-Admin-Key` and body `{"email": "...", "newPassword": "..."}`.

Players can delete their own account and saved progress from the account dialog in the game.

## Feedback

- Signed-in players press **Send feedback** on the map screen: pick a face, pick a topic and add an optional note (up to 10 a day each).
- The game owner sees an **Open feedback inbox** button, with every note, filters for to do and done, and delete.
- The first account ever created is the owner. To make another account an owner, run this in the D1 console: `UPDATE users SET is_owner = 1 WHERE email = 'name@example.com';`
- Upgrading an older database: `ALTER TABLE users ADD COLUMN is_owner INTEGER NOT NULL DEFAULT 0;` then run the `feedback` table and index statements from `worker/schema.sql`.

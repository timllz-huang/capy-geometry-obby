# Capy's Geometry Obby

A capybara obstacle-course game for practising Year 5 and 6 geometry facts: turns and angle types, angles in triangles and polygons, lines of symmetry, and faces, edges and vertices of 3D solids.

## How it works

- Six courses on an adventure map. Each opens when the one before is cleared.
- Every course starts with a short scroll of the rules. At each checkpoint the player picks one of four answer doors. A wrong door shows the rule and gives a new question on it.
- A daily warm-up review brings back the rules missed most recently, and the Fact Book shows a mastery level for all 31 rules.
- Right doors earn yuzu for hats. Clearing courses unlocks new capybara friends to run as.

## Controls

- Move: arrow keys or A / D
- Jump: Space
- Pick a door: E
- Touch screens get on-screen buttons. Hold phones sideways.

## Files

- `index.html`: page and styles
- `data.js`: zones, rules and question bank
- `figs.js`: small diagrams for the rule cards
- `engine.js`: obstacle-course engine and drawing
- `app.js`: screens, progress and rewards

Progress is saved in the browser (localStorage), so play on the same device and browser to keep it.

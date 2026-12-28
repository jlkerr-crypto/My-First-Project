# Hudson Night Express

A cartoon brawler about getting one hot birthday pizza from Grand Central to Poughkeepsie. Seven painted stops, seven bosses, four arcade modes, and a stereo 3D mode for XREAL and similar glasses.

**Play it:** https://jlkerr-crypto.github.io/My-First-Project/hudson-night-express/

![Hudson Night Express](cover.jpg)

## Controls

| | Keyboard | Touch |
| --- | --- | --- |
| Move | A / D or arrows | Left side of the screen |
| Swing the peel | J | Red button |
| Jump, twice for a double | Space | Yellow button |
| Dash | K | Teal button |
| Call the Express | L | Train button, when it glows |
| Uppercut | W + J | Stick up + red |
| Belly flop | S + J in the air | Stick down + red in the air |

A gamepad works too. The pizza is your health: lose a slice and you have five seconds to grab it back.

## 3D glasses

Tap **3D** on the title screen and choose **XREAL**, turn the phone sideways, then set the glasses to 3D Mode, Half SBS. Red-cyan paper glasses work as well.

## Code

Plain HTML, CSS and JavaScript with no build step. All art, sound and music is generated in code.

| File | What it holds |
| --- | --- |
| `js/core.js` | Saved settings, input, sound and music |
| `js/gfx.js` | Rendering, lighting, particles, stereo 3D |
| `js/chars.js` | Hero, hats, enemies, bosses |
| `js/world.js` | The seven stops |
| `js/game.js` | Combat and enemy behaviour |
| `js/modes.js` | Story and arcade modes |
| `js/ui.js` | Menus, heads-up display, main loop |

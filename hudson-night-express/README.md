# Hudson Night Express

A cartoon brawler about getting one hot birthday pizza from Grand Central to Poughkeepsie. Nico is the courier. Frankie is his sister, on a night shift, texting. Seven painted stops, seven bosses, four arcade modes, and a stereo 3D mode for XREAL and similar glasses.

**Play it:** https://jlkerr-crypto.github.io/My-First-Project/hudson-night-express/

![Hudson Night Express](cover.jpg)

## Controls

| | Touch, right side | Keyboard |
| --- | --- | --- |
| Move | Slide anywhere on the left side | A / D or arrows |
| Swing the peel | Tap, or hold | J |
| Jump, twice for a double | Flick up | Space |
| Dash | Flick left or right | K |
| Call the Express | Tap with two fingers, when it is ready | L |
| Uppercut | Hold, then flick up | W + J |
| Belly flop | Flick down in the air | S + J in the air |
| Pause | Three fingers | P |

The moves work anywhere on the right side, so you never need to look at your thumbs. Prefer buttons? Settings, Right thumb, Buttons.

A gamepad works too. The pizza is your health: lose a slice and you have five seconds to grab it back.

## Things to come back for

- **The texts.** You choose Nico's replies: tell Frankie the truth or cover for him. Each kind of answer gives a different perk, and the last stop has two endings.
- **Seven peels.** They change how you fight, from a fast pizza cutter to a frozen sturgeon. Buy them with tips in the Locker; one has to be given to you.
- **Detours.** Between some stops you can take a side trip for a reward.
- **Daily delivery.** Three stops with one odd rule, the same for everyone that day. Your first run is the one that counts.

The daily board has no server. It travels inside the link you send, so each friend adds a score and passes it on. That also means a determined friend could fake one.

## 3D glasses

Tap **3D** on the title screen and choose **XREAL**, turn the phone sideways, then set the glasses to 3D Mode, Half SBS. Red-cyan paper glasses work as well.

## Code

Plain HTML, CSS and JavaScript with no build step. All art is drawn in code. Drawing runs on WebGL2, with a slower Canvas version for older browsers.

| File | What it holds |
| --- | --- |
| `js/core.js` | Saved settings, input and sound |
| `js/band.js` | The live band: songs, players and the bandleader |
| `js/gl.js` | The WebGL2 drawing engine |
| `js/gfx.js` | Lighting, particles, stereo 3D |
| `js/chars.js` | Hero, hats, enemies, bosses |
| `js/world.js` | The seven stops |
| `js/game.js` | Combat and enemy behaviour |
| `js/story.js` | Every text message, choice and spoken line |
| `js/modes.js` | Story and arcade modes |
| `js/ui.js` | Menus, heads-up display, main loop |
| `js/phone.js` | The phone: chats, inbox, endings |
| `js/daily.js` | Daily delivery, the board, detours, the Locker |
| `snd/` | Sound effects, music and voices |

## Sound credits

- Sound effects: CC0 recordings from the `game-sound-effects` package.
- Music: there are no recorded songs. The game carries sampled instruments and writes each bar as you play: it picks the next section, who takes the tune, when to change key, and it answers big hits. Instruments sampled from the GeneralUser GS soundfont by S. Christian Collins.
- Voices: all AI-generated; no real person was recorded or imitated on purpose. Frankie uses Supertonic 3 by Supertone (OpenRAIL-M). Everyone else uses Kokoro-82M (Apache 2.0).

# Hudson Night Express

A cartoon brawler about a pizza courier and a river. Three nights, 21 painted stops, 27 kinds of vermin, 21 bosses, four arcade modes, and a stereo 3D mode for XREAL and similar glasses.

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

## Three nights

1. **The Birthday Pizza.** Grand Central to Poughkeepsie. Frankie is on a night shift, texting.
2. **The Water.** Sal's dough won't rise. Follow the city's tap water back to the Catskills: Croton, Bannerman's Island, the Gunks, Kingston, Bethel, Kaaterskill Falls and the bottom of the Ashokan Reservoir.
3. **The Source.** An order from 1931, paid for and never delivered. Hudson, Albany, Troy, Saratoga, Lake George, Lake Placid and Lake Tear of the Clouds.

## The true parts

Every stop has three blue roadside signs. Whack one to read it. The signs state real history; the remarks underneath belong to Mike, who is a microwave. Everything you find is kept in the Pocket Guide, with a wildlife page. Where a story is only a legend, the sign says so. Most were looked up in December 2026; some of the well-known ones were written from general knowledge, so tell us if one is off.

## Things to come back for

- **The texts.** You choose Nico's replies: tell Frankie the truth or cover for him. Each kind of answer gives a different perk, and each night has two endings.
- **Thirteen peels, 22 hats, 21 toppings.** Peels change how you fight, from a fast pizza cutter to a frozen sturgeon. Buy them with tips in the Locker; three have to be given to you.
- **Detours.** Between some stops you can take a side trip for a reward: a surf, a brawl, a batting cage, an auction, or Mike's quiz.
- **Daily delivery.** Three stops with one odd rule, the same for everyone that day. Your first run is the one that counts.

The daily board has no server. It travels inside the link you send, so each friend adds a score and passes it on. That also means a determined friend could fake one.

## 3D glasses

Tap **3D** on the title screen and choose **XREAL**, turn the phone sideways, then set the glasses to 3D Mode, Half SBS. Red-cyan paper glasses work as well.

## Code

Plain HTML, CSS and JavaScript with no build step. All art is drawn in code. Drawing runs on WebGL2, with a slower Canvas version for older browsers.

| File | What it holds |
| --- | --- |
| `js/core.js` | Saved settings, input and sound |
| `js/band.js`, `js/songs2.js` | The live band: songs, players and the bandleader |
| `js/gl.js` | The WebGL2 drawing engine |
| `js/gfx.js` | Lighting, particles, stereo 3D |
| `js/chars.js`, `js/cast2.js` | Hero, hats, enemies, bosses; hazards and signs |
| `js/world.js`, `js/north.js` | The 21 stops |
| `js/game.js` | Combat and enemy behaviour |
| `js/story.js`, `js/story2.js` | Every text message, choice and spoken line |
| `js/modes.js` | Story and arcade modes |
| `js/ui.js` | Menus, heads-up display, main loop |
| `js/phone.js` | The phone: chats, inbox, endings |
| `js/daily.js` | Daily delivery, the board, detours, the Locker |
| `snd/` | Sound effects, music and voices |

## Sound credits

- Sound effects: CC0 recordings from the `game-sound-effects` package.
- Music: there are no recorded songs. The game carries sampled instruments and writes each bar as you play: it picks the next section, who takes the tune, when to change key, and it answers big hits. Instruments sampled from the GeneralUser GS soundfont by S. Christian Collins.
- Voices: all AI-generated; no real person was recorded or imitated on purpose. Frankie, Sal and the bosses north of Poughkeepsie use Supertonic 3 by Supertone (OpenRAIL-M). Everyone else uses Kokoro-82M (Apache 2.0).

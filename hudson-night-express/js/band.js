'use strict';
/* band.js: a small live band. Nothing here is a recording of a song: the game carries sampled instruments (snd/band),
   and a bandleader writes every bar just before it is played. It picks the next section, who takes the tune, when to
   change key, when to lay out, and it listens to the fight. */
const Kit = {
  meta: null, box: new Map(), used: [],
  load(n) {
    if (this.box.has(n)) return this.box.get(n).p; const o = { b: null }; this.box.set(n, o);
    return o.p = (async () => { try {
      if (!this.meta) this.meta = fetch('snd/band/band.json').then(r => r.json()).catch(() => { this.meta = null; return null; }); const M = await this.meta; if (!M) throw 0;
      const r = await fetch(`snd/band/${n}.mp3`); if (!r.ok) throw 0; const b = await Snd.dec(await r.arrayBuffer()), d = b.getChannelData(0), e = min(d.length, b.sampleRate * .3 | 0); let k = 0; for (let i = 1; i < e; i++) if (abs(d[i]) > abs(d[k])) k = i;
      Object.assign(o, M[n], { off: k / b.sampleRate - .1 + .4, b }); return o; } catch (e) { this.box.delete(n); return null; } })();
  },
  /* phones have little memory: keep what the last two songs needed, let the rest go */
  keep(list) { this.used = [list, ...this.used].slice(0, 2); const k = new Set(this.used.flat()); for (const n of [...this.box.keys()]) if (!k.has(n)) this.box.delete(n); }
};
const CHD = { m7: [0, 3, 7, 10], '7': [0, 4, 7, 10], M7: [0, 4, 7, 11], m: [0, 3, 7], M: [0, 4, 7], d: [0, 3, 6, 9], '9': [0, 4, 10, 14], m9: [0, 3, 10, 14], m6: [0, 3, 7, 9] };
const MINOR = [0, 2, 3, 5, 7, 8, 10], MAJOR = [0, 2, 4, 5, 7, 9, 11];
const PG = s => s.split(' ').map(x => { const [r, q] = x.split('.'); return [+r, q]; });
/* tunes are written as beat:step:length, one group per bar, steps counted from the home note */
const TN = L => L.map(s => s ? s.split(' ').map(w => w.split(':').map(Number)) : []);
const SONG = {
  title: { bpm: 104, sw: .16, st: 'brush', key: 38, sc: MINOR, bass: 'bass', comp: 'piano', pad: 'strings', stab: 'vibes', rv: .3, vol: 2.1, leads: [['mtpt', 2], ['vibes', 3], ['clar', 2], ['jgt', 2], ['piano', 3]],
    A: PG('38.m9 43.9 36.M7 41.M7 34.M7 40.d 33.7 38.m6'), a: TN(['0:12:1.5 1.5:10:.5 2:7:1.5', '0:5:1 1:7:.5 1.5:9:2', '0:10:1.5 1.5:9:.5 2:5:1.5', '0:3:1 1.5:5:2', '0:3:1.5 1.5:0:.5 2:7:1.8', '0:2:1 1:5:.5 1.5:8:2', '0:7:1.5 1.5:5:.5 2:-1:1.6', '0:0:3']),
    B: PG('43.m7 36.9 41.M7 34.M7 43.m7 40.d 33.7 33.7'), b: TN(['0:8:1 1:5:1 2:8:.5 2.5:12:1.3', '0:10:1.5 1.5:8:.5 2:5:1.8', '0:7:1 1:3:1 2:7:.5 2.5:10:1.3', '0:7:1.5 1.5:3:.5 2:0:1.8', '0:5:.5 .5:8:.5 1:12:1 2.5:10:.5 3:8:1', '0:8:1 1:5:1 2:2:1.8', '0:2:1 1:-1:1 2:2:.5 2.5:5:1.3', '0:7:1 2:-1:1.5']) },
  grand: { bpm: 150, sw: .17, st: 'swing', key: 36, sc: MINOR, bass: 'bass', comp: 'piano', pad: 'tbn', stab: 'brass', rv: .2, vol: 1.55, leads: [['tenor', 2], ['tpt', 2], ['alto', 2], ['clar', 3], ['tbn', 2], ['piano', 3]],
    A: PG('36.m7 36.m7 41.m7 36.m7 44.7 43.7 36.m7 43.7'), a: TN(['0:0:.5 .5:3:.5 1:5:.5 1.5:6:.5 2:7:1 3.5:10:.5', '0:7:.75 1:5:.5 1.5:3:.5 2:0:1.5', '0:12:.5 .5:10:.5 1:12:1 2.5:10:.5 3:7:.5 3.5:6:.5', '0:5:.5 .5:3:.5 1:0:2.2', '0:8:.5 .5:8:.5 1:12:1 2.5:8:.5 3:6:1', '0:7:1 1:11:.5 1.5:14:1.8', '0:12:.5 .5:10:.5 1:7:.5 1.5:6:.5 2:5:.5 2.5:3:1', '0:2:.5 .5:5:.5 1:7:2']),
    B: PG('41.m7 34.7 39.M7 44.M7 38.d 43.7 36.m7 43.7'), b: TN(['0:8:1 1:5:.5 1.5:8:1 3:12:.8', '0:10:1.5 1.5:8:.5 2:5:1.5', '0:7:1 1:3:.5 1.5:7:1 3:10:.8', '0:8:1.5 1.5:7:.5 2:3:1.5', '0:5:.5 .5:8:.5 1:11:1 2.5:8:1', '0:7:.5 .5:5:.5 1:2:.5 1.5:-1:2', '0:0:.5 .5:3:.5 1:7:1 2.5:6:.5 3:5:.5', '0:3:.5 .5:2:.5 1:-1:1.8']) },
  harlem: { bpm: 114, sw: .04, st: 'funk', key: 33, sc: [0, 2, 3, 5, 7, 9, 10], bass: 'slap', comp: 'gtr', pad: 'organ', stab: 'brass', rv: .14, vol: 2.2, leads: [['tenor', 2], ['ep', 3], ['tpt', 2], ['alto', 2], ['gtr', 2], ['flute', 3]],
    A: PG('33.m9 38.9 33.m9 38.9 41.M7 40.m7 38.m7 40.7'), a: TN(['0:0:.5 .75:3:.25 1:5:.5 2:7:.5 2.75:10:.25 3:7:.75', '0:5:.5 .75:7:.25 1:3:1 2.5:0:.5 3:2:.75', '0:12:.75 1:10:.5 1.75:7:.25 2:10:1 3.5:12:.5', '0:14:.5 .5:12:.5 1:10:.5 1.5:7:.5 2:5:1.5', '0:12:.5 .75:10:.25 1:8:1 2.5:7:.5 3:3:.75', '0:7:.75 1:5:.5 1.75:3:.25 2:2:1.5', '0:5:.5 .75:8:.25 1:12:1 2.75:10:.25 3:8:.75', '0:11:1 1.5:14:.5 2:11:.5 2.75:8:.25 3:7:1']),
    B: PG('38.m9 38.m9 33.m9 33.m9 41.9 41.9 40.7 40.7'), b: TN(['0:5:.25 .5:5:.25 1:8:.5 1.75:5:.25 2:12:1.5', '1:8:.25 1.5:7:.25 2:5:.75', '0:3:.25 .5:3:.25 1:7:.5 1.75:3:.25 2:10:1.5', '1:7:.25 1.5:5:.25 2:3:.75', '0:8:.5 .75:10:.25 1:12:1.5 3:14:.75', '0:15:.5 .75:12:.25 1:8:1.5', '0:7:.5 .75:11:.25 1:14:1.5 3:16:.75', '0:14:.5 .75:11:.25 1:7:.5 2:-1:1']) },
  bronx: { bpm: 128, sw: 0, st: 'march', key: 36, sc: MAJOR, bass: 'tuba', comp: 'organ', pad: 'horn', stab: 'brass', rv: .26, vol: 1.75, leads: [['tpt', 2], ['clar', 3], ['tbn', 2], ['organ', 3], ['flute', 3], ['accord', 2]],
    A: PG('36.M 41.M 36.M 43.7 45.m 41.M 43.7 36.M'), a: TN(['0:7:.5 .5:7:.5 1:9:.5 1.5:11:.5 2:12:1 3:7:1', '0:9:.5 .5:12:.5 1:14:.5 1.5:12:.5 2:9:2', '0:7:.5 .5:12:.5 1:16:1 2:14:.5 2.5:12:.5 3:11:1', '0:14:.5 .5:11:.5 1:7:1 2:12:1.6', '0:9:.5 .5:12:.5 1:16:1 2:14:.5 2.5:12:.5 3:9:1', '0:9:.5 .5:5:.5 1:9:.5 1.5:12:.5 2:17:1.5', '0:19:.5 .5:17:.5 1:14:.5 1.5:11:.5 2:7:1 3:11:1', '0:12:1 1:7:.5 1.5:7:.5 2:12:1.5']),
    B: PG('41.M 41.M 36.M 36.M 38.7 38.7 43.7 43.7'), b: TN(['0:9:1 1:12:1 2:17:1.5 3.5:16:.5', '0:14:1 1:12:1 2:9:1.8', '0:7:1 1:12:1 2:16:1.5 3.5:14:.5', '0:12:1 1:7:1 2:4:1.8', '0:6:.5 .5:9:.5 1:14:1 2:12:.5 2.5:9:.5 3:6:1', '0:9:1 1:14:2.5', '0:11:.5 .5:14:.5 1:17:1 2:14:.5 2.5:11:.5 3:7:1', '0:7:.5 1:7:.5 2:9:.5 3:11:.9']) },
  river: { bpm: 160, sw: 0, st: 'surf', key: 40, sc: [0, 1, 4, 5, 7, 8, 10], bass: 'pick', comp: 'gtr', pad: 'organ', stab: 'gtr', rv: .42, vol: 2.0, leads: [['gtr', 2], ['mute', 2], ['organ', 3], ['tenor', 1], ['whis', 3]],
    A: PG('40.M 40.M 38.M 38.M 36.M 36.M 35.7 35.7'), a: TN(['0:0:.25 .25:0:.25 .5:0:.25 .75:0:.25 1:1:.25 1.25:1:.25 1.5:4:.25 1.75:4:.25 2:5:.5 2.5:4:.5 3:1:1', '0:0:.25 .25:0:.25 .5:0:.25 .75:0:.25 1:-2:.5 1.5:0:2.2', '0:7:.25 .25:7:.25 .5:7:.25 .75:7:.25 1:8:.25 1.25:8:.25 1.5:7:.5 2:5:.5 2.5:4:.5 3:5:1', '0:4:.25 .25:4:.25 .5:4:.25 .75:4:.25 1:1:1 2:-2:1.7', '0:8:.25 .25:8:.25 .5:8:.25 .75:8:.25 1:12:.5 1.5:8:.5 2:5:1 3:4:1', '0:3:.5 .5:5:.5 1:8:2.5', '0:7:.25 .25:7:.25 .5:7:.25 .75:7:.25 1:11:.5 1.5:7:.5 2:5:.5 2.5:2:.5 3:-1:1', '0:2:.5 .5:5:.5 1:7:2.5']),
    B: PG('33.m 33.m 40.M 40.M 33.m 33.m 35.7 35.7'), b: TN(['0:12:1.5 1.5:10:.5 2:8:1.8', '0:5:1 1:8:.5 1.5:12:2', '0:4:.5 .5:5:.5 1:7:1 2:8:.5 2.5:7:1.3', '0:4:3', '0:12:.5 .5:13:.5 1:12:.5 1.5:10:.5 2:8:1 3:10:1', '0:12:3', '0:11:.25 .25:11:.25 .5:11:.25 .75:11:.25 1:14:1 2:11:.5 2.5:7:1', '0:11:3.5']) },
  hollow: { bpm: 112, sw: .05, st: 'tango', key: 37, sc: [0, 2, 3, 5, 7, 8, 11], bass: 'bass', comp: 'pizz', pad: 'strings', stab: 'accord', rv: .4, vol: 1.6, leads: [['violin', 2], ['clar', 2], ['accord', 2], ['whis', 3], ['cel', 3], ['flute', 3]],
    A: PG('37.m 38.M 37.m 43.d 45.M 44.7 37.m 44.7'), a: TN(['0:0:1 1:3:.5 1.5:2:.5 2:0:.5 2.5:-1:1.3', '0:1:1 1:5:.5 1.5:3:.5 2:1:1.8', '0:7:1 1:8:.5 1.5:7:.5 2:3:.5 2.5:2:1.3', '0:0:.5 .5:-1:.5 1:-3:.5 1.5:-6:2.2', '0:8:1 1:12:.5 1.5:11:.5 2:8:1.8', '0:7:1 1:11:.5 1.5:8:.5 2:7:1.3', '0:3:.5 .5:2:.5 1:0:.5 1.5:3:.5 2:7:1.5', '0:5:.5 .5:2:.5 1:-1:1 2:-5:1.8']),
    B: PG('42.m 42.m 37.m 37.m 38.M 38.M 44.7 44.7'), b: TN(['0:12:2 2:13:.5 2.5:12:.5 3:8:1', '0:5:3', '0:7:2 2:8:.5 2.5:7:.5 3:3:1', '0:0:3', '0:1:1 1:5:1 2:8:1 3:13:1', '0:13:1 1:8:1 2:5:1.8', '0:11:1.5 1.5:12:.5 2:11:1 3:7:1', '0:-1:1 1:-4:1 2:-5:1.8']) },
  bear: { bpm: 124, sw: .12, st: 'sleigh', key: 38, sc: MAJOR, bass: 'bass', comp: 'piano', pad: 'strings', stab: 'horn', rv: .34, vol: 1.65, leads: [['flute', 3], ['cel', 3], ['clar', 2], ['horn', 2], ['glock', 3], ['harp', 3]],
    A: PG('38.M7 35.m7 43.M7 45.7 42.m7 35.m7 40.m7 45.7'), a: TN(['0:4:.5 .5:7:.5 1:9:1 2:7:.5 2.5:4:1.3', '0:2:.5 .5:4:.5 1:7:1.5 3:9:.8', '0:12:.5 .5:9:.5 1:7:1 2:9:.5 2.5:7:.5 3:4:.9', '0:2:.5 .5:4:.5 1:-1:2.5', '0:11:1 1:7:.5 1.5:4:.5 2:7:1.8', '0:9:.5 .5:12:.5 1:14:1 2.5:12:.5 3:9:1', '0:5:.5 .5:9:.5 1:14:1 2:12:.5 2.5:9:1', '0:11:.5 .5:9:.5 1:7:2.5']),
    B: PG('43.M7 43.m6 38.M7 35.7 40.m7 45.7 38.M7 45.7'), b: TN(['0:9:1 1:5:.5 1.5:9:.5 2:12:1 3:14:1', '0:12:1 1:8:.5 1.5:5:2', '0:7:1 1:4:.5 1.5:7:.5 2:11:1.8', '0:9:1 1:7:.5 1.5:4:.5 2:1:1.8', '0:2:.5 .5:5:.5 1:9:1 2:14:1.5', '0:11:1 1:7:1 2:5:1.5', '0:4:2 2:2:.5 2.5:0:1', '0:-1:1 1:2:1 2:5:1.5']) },
  pough: { bpm: 136, sw: 0, st: 'drive', key: 33, sc: MINOR, bass: 'synb', comp: 'saw', pad: 'strings', stab: 'brass', rv: .3, vol: 2.1, leads: [['horn', 2], ['square', 3], ['violin', 3], ['tpt', 2], ['saw', 3], ['piano', 4]],
    A: PG('33.m 41.M 36.M 43.M 33.m 41.M 38.m 40.M'), a: TN(['0:0:1.5 1.5:3:.5 2:7:1.8', '0:8:1 1:7:.5 1.5:5:.5 2:3:1.8', '0:10:1.5 1.5:12:.5 2:10:1 3:7:.9', '0:5:1 1:7:1 2:2:1.8', '0:12:1.5 1.5:10:.5 2:7:1 3:3:.9', '0:8:1.5 1.5:12:.5 2:15:1.8', '0:12:1 1:8:.5 1.5:5:.5 2:8:1.8', '0:11:2 2:14:1 3:11:.9']),
    B: PG('41.M 43.M 33.m 33.m 41.M 43.M 36.M 40.7'), b: TN(['0:12:2 2:15:1 3:12:1', '0:14:2 2:17:1 3:14:1', '0:15:1.5 1.5:14:.5 2:12:1.8', '0:7:1 1:10:1 2:12:1.8', '0:12:2 2:15:1 3:19:1', '0:17:2 2:14:1 3:10:1', '0:15:1.5 1.5:12:.5 2:10:1.8', '0:11:1 1:14:1 2:17:1 3:19:1']) }
};
/* drum grooves: letters are drums (see samp), three strengths of each, the leader picks among them bar by bar */
const GROOVE = {
  brush: { soft: ['B:..x...x. p:..x...x.', 'B:..x...x. p:..x...x. R:x.......'], mid: ['B:..x...x. R:x.xox.xo p:..x...x.', 'B:..x..ox. R:x.xxx.xo p:..x...x.', 'B:.ox...xo R:x.xox.xx p:..x...x.'], hot: ['R:x.xxx.xx p:..x...x. s:..o...oo k:x...o...', 'R:x.xox.xx p:..x...x. s:...o..o. k:x..o..o.'] },
  swing: { soft: ['p:..x...x. R:x...x...', 'p:..x...x. k:o...o...'], mid: ['k:o...o... R:x.xxx.xx p:..x...x.', 'k:o...o... R:x.xxx.xx p:..x...x. s:...o....', 'k:o...o.o. R:x.xxxoxx p:..x...x. s:......o.'], hot: ['k:x.o.x..o R:x.xxx.xx p:..x...x. s:..x...x.', 'k:x..ox.o. R:x.xxx.xx s:..x..ox. C:o.......', 'k:x.x.x..x o:x.xxx.xx s:..x...xo'] },
  funk: { soft: ['h:x.x.x.x.x.x.x.x. k:x.........x.....', 'a:x.xxx.xxx.xxx.xx k:x..x............ r:....x.......x...'], mid: ['k:x..x..x.x....... s:....x..o.o..x..o h:x.xxx.xxx.xxx.xx', 'k:x.....x.x.x..... s:....x..o....x.oo h:x.xxx.x.x.xxx.xx o:..............x.', 'k:x..x....x..x..x. s:....x.......x..o h:xxxxxxxxxxxxxxxx'], hot: ['k:x..x..x.x..x.... s:....x..o.o..x..o h:x.xxx.xxx.xxx.xx t:..x...x...x...x. c:....x.......x...', 'k:x.x...x.x..x..x. s:....x..oo...x.xo R:x...x...x...x... b:x.x...x...x.x...', 'k:x..x..x..x.x.... s:....x..o....x.oo h:xxxxxxxxxxxxxxxx c:....x.......x... b:x...x.x...x...x.'] },
  march: { soft: ['k:x...x... h:..x...x.', 's:o.ooo.oo k:x...x...'], mid: ['k:x...x... s:..x...x. h:x.x.x.x.', 'k:x...x... s:..x.xxx. h:x.x.x.x.', 'k:x..xx... s:..x...xo h:x.x.x.x.'], hot: ['k:x...x... s:x.xxx.xxx.xxx.xx c:..x...x. C:o.......', 'k:x...x..x s:..x.xxx. c:x.x.xxx. t:.x.x.x.x', 'k:x.x.x.x. s:x.xxxxx.x.xxxxxx c:..x...x.'] },
  surf: { soft: ['k:x...x... R:x.x.x.x.', 'f:x..x..x. k:x...x...'], mid: ['k:x...x.x. s:..x.x... R:xxxxxxxx', 'k:x...x... s:..x..xx. R:xxxxxxxx', 'k:x..xx... s:..x.x.x. h:xxxxxxxx'], hot: ['k:x...x.x. s:..x.x..x R:xxxxxxxx t:.x.x.x.x', 'f:xx.xx.x. k:x...x... s:..x...x. t:x.x.x.x.', 'k:x.x.x.x. s:..xx..xx o:x.x.x.x.'] },
  tango: { soft: ['r:..x...x. a:x.x.x.x.', 'w:x..x..x. k:x.......'], mid: ['k:x..x..x. r:..x...x. a:x.x.x.x.', 'k:x..x..x. w:..x.x... W:......x. a:xxxxxxxx', 'k:x..xx.x. r:x.....x. h:..x...x.'], hot: ['k:x..x..x. s:....x..x T:x..x.... a:xxxxxxxx', 'k:x..xx.x. s:x..xx.x. h:x.x.x.x.', 'k:x..x..x. s:...x..xx f:x.......  t:x.x.x.x.'] },
  sleigh: { soft: ['j:x.x.x.x.', 'j:xoxoxoxo B:..x...x.'], mid: ['k:o...o... B:..x...x. j:xoxoxoxo', 'k:o...o.o. B:..x..ox. j:xoxoxoxo r:......x.', 'k:o...o... B:..x...x. R:x.xox.xo'], hot: ['k:x...x.o. s:..x...x. j:xoxoxoxo h:x.x.x.x.', 'k:x..xx... s:..x...xo j:xoxoxoxo t:..x...x.', 'k:x...x.x. s:..x...x. R:x.xxx.xx j:x.x.x.x.'] },
  drive: { soft: ['k:x.......x....... h:..o...o...o...o.', 'h:x.o.x.o.x.o.x.o.'], mid: ['k:x...x...x...x... s:....x.......x... h:..x...x...x...xx', 'k:x...x..xx...x... s:....x.......x..o h:x.x.x.x.x.x.x.x.', 'k:x.....x.x....... s:....x.......x... h:xxxxxxxxxxxxxxxx'], hot: ['k:x...x...x...x... s:....x.......x... o:..x...x...x...x. h:xxxxxxxxxxxxxxxx', 'k:x..xx...x..xx.x. s:....x.......x.xo o:..x...x...x...x. c:....x.......x...', 'k:x...x...x...x... s:....x..x....x.xx R:x.x.x.x.x.x.x.x.'] }
};
const FILL = ['s:....x.xx T:..xx....', 'T:....xx.. f:......xx s:..x.....', 's:....xxxxxxxx.x.x f:..............x.', 'k:x..x..x. s:.x..x..x', 'T:xx...... m:..xx.... f:....xx.. s:......xx', 's:......xxx.xxxxxx', 'k:x.x.x... s:.......x'];
const DV = { k: 96, s: 88, r: 62, c: 76, h: 50, o: 54, p: 58, R: 54, C: 72, T: 90, m: 92, f: 94, t: 50, b: 40, a: 42, B: 46, j: 44, w: 62, W: 62 };
const CELL = { sw: ['x.x.x...', 'xxxx..x.', 'x..xx.x.', '..xxxxx.', 'xxx.x...', 'x...x.xx', '.xxxx...', 'xx.xx.x.', 'x...x...'], st: ['x.x.x.x.', 'x...x.x.', 'x.xxx...', 'x..x..x.', 'x...x...', 'xxxxx...', '..x.xxx.'], fk: ['x..x..x.x.......', '..x.xxx.x..x....', 'x.xx..x...x.xx..', 'x...x..x..x.....', '....x.xxx.x.....', 'xxx.x..x........', '......x.x.xxx...'] };
const rr = (a, b) => a + Math.random() * (b - a), any = a => a[Math.random() * a.length | 0], odds = p => Math.random() < p, mod12 = n => ((n % 12) + 12) % 12;

class Group {
  constructor(ctx, out, id, boss) {
    this.c = ctx; this.id = id; this.S = SONG[id]; this.boss = boss; this.E = 1; this.bus = ctx.createGain(); this.bus.gain.value = this.S.vol; this.bus.connect(out);
    const n = ctx.sampleRate * 1.5 | 0, ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let e = 0; for (let i = 0; i < n; i++) { d[i] = (Math.random() * 2 - 1) * Math.exp(-7 * i / n); e += d[i] * d[i]; } e = Math.sqrt(e); for (let i = 0; i < n; i++) d[i] /= e; }
    const cv = ctx.createConvolver(); cv.normalize = false; cv.buffer = ir; this.send = ctx.createGain(); this.send.gain.value = this.S.rv * .8; this.send.connect(cv); cv.connect(this.bus);
    this.ch = {}; this.live = new Set(); this.log = null; this.bars = 0; this.key = 0; this.t = 0; this.hist = []; this.lead = null; this.grid = []; this.lastS = -9; this.sec = null; this.mem = null; this.p = 0; this.since = 0;
  }
  static need(id) { const S = SONG[id]; return [...new Set(['drums', S.bass, S.comp, S.pad, S.stab, ...S.leads.map(l => l[0])])]; }
  chan(ins) { let o = this.ch[ins]; if (!o) { const S = this.S, pan = ins === S.comp ? -.35 : ins === S.pad ? .35 : ins === S.stab ? .22 : ins === S.bass || ins === 'drums' ? 0 : -.08, c = this.c; o = this.ch[ins] = c.createGain(); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; o.connect(p); p.connect(this.bus); } else o.connect(this.bus); o.connect(this.send); } return o; }
  start(t) { this.t = t; }
  step(now) { if (this.done) return; if (this.t < now - .05) this.t = now + .06; let k = 0; while (this.t < now + .5 && k++ < 4) this.bar(); }
  end() { this.done = 1; const t = this.c.currentTime; this.bus.gain.setTargetAtTime(0, t, .14); setTimeout(() => { for (const s of this.live) try { s.stop(); } catch (e) {} this.bus.disconnect(); }, 1200); }
  /* ---- one sampled note ---- */
  note(ins, t, d, m, v) {
    if (this.log) this.log.push([ins, +(t).toFixed(3), +(d).toFixed(3), m, v | 0]); const I = Kit.box.get(ins); if (!I || !I.b) return; const c = this.c, k = clamp(Math.round((m - I.lo) / I.st), 0, I.n - 1), rate = Math.pow(2, (m - I.lo - k * I.st) / 12), s = c.createBufferSource(), g = c.createGain(), rel = ins === 'strings' || ins === 'horn' ? .28 : .1, T = t + rr(0, .009);
    s.buffer = I.b; s.playbackRate.value = rate; const L = min(I.len / rate, d + rel * 2.5); g.gain.value = I.g * Math.pow(clamp(v * rr(.94, 1.06), 8, 122) / 100, 2); if (d < I.len / rate) g.gain.setTargetAtTime(0, T + d, rel * .5); s.connect(g); g.connect(this.chan(ins)); s.start(T, I.off + k * I.slot, L * rate); this.live.add(s); s.onended = () => { this.live.delete(s); g.disconnect(); };
  }
  hit(k, t, v) { if (this.log) this.log.push(['drums', +(t).toFixed(3), 0, k, v | 0]); const I = Kit.box.get('drums'); if (!I || !I.b) return; const i = I.keys.indexOf(k); if (i < 0) return; const c = this.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = I.b; s.playbackRate.value = rr(.985, 1.015); g.gain.value = I.g * Math.pow(clamp(v * rr(.88, 1.08), 6, 124) / 100, 2); s.connect(g); g.connect(this.chan('drums')); s.start(t + rr(0, .006), I.off + i * I.slot, I.len); this.live.add(s); s.onended = () => { this.live.delete(s); g.disconnect(); }; }
  drums(pat, k = 1) { for (const w of pat.split(' ')) { if (!w) continue; const p = w.slice(2), n = p.length; for (let i = 0; i < n; i++) if (p[i] !== '.') this.hit(w[0], this.at(i * 4 / n), DV[w[0]] * k * (p[i] === 'x' ? 1 : .6)); } }
  at(b) { const f = b % 1, sw = this.S.sw; return this.t + (b + (f > .4 && f < .6 ? sw : f > .2 && f < .8 ? sw * .5 : 0)) * this.spb; }
  /* ---- harmony ---- */
  scale(r, q) { const cp = CHD[q].map(x => mod12(r + x)), S = new Set(this.S.sc.map(x => mod12(this.S.key + this.key + x))); for (const p of cp) if (!S.has(p)) { for (const n of [mod12(p + 1), mod12(p - 1)]) if (!cp.includes(n)) S.delete(n); S.add(p); } return S; }
  fit(m, r, q, long) { const S = this.scale(r, q), cp = CHD[q].map(x => mod12(r + x)), ok = x => S.has(mod12(x)) && !(long && !cp.includes(mod12(x)) && cp.includes(mod12(x - 1))); for (let d = 0; d < 6; d++) { if (ok(m - d)) return m - d; if (ok(m + d)) return m + d; } return m; }
  tone(m, r, q) { const cp = CHD[q].map(x => mod12(r + x)); for (let d = 0; d < 7; d++) { if (cp.includes(mod12(m + d))) return m + d; if (cp.includes(mod12(m - d))) return m - d; } return m; }
  walk(m, r, q, n) { const S = this.scale(r, q), s = n < 0 ? -1 : 1; for (let k = 0; k < abs(n); k++) do m += s; while (!S.has(mod12(m))); return m; }
  /* ---- players ---- */
  tune(line, who, r, q, v, o = {}) {
    const [ins, oc] = who, K = this.S.key + this.key + 12 * oc; let prev = null;
    for (const [b, st, d] of line) { if (o.from && b < o.from || o.to && b >= o.to) continue; if (o.drop && b % 1 && d <= .5 && odds(o.drop)) continue; const long = d >= 1; let m = this.fit(K + st, r, q, long); if (o.flip && b >= 2) m = this.fit(m + (st > 6 ? -5 : 5), r, q, long); if (o.harm) m = this.fit(this.walk(m, r, q, -2), r, q, long); const lag = o.lag || 0;
      if (o.grace && d >= .5 && prev !== null && odds(.22)) this.note(ins, this.at(b + lag) - .055, .06, m - 1, v * .7); if (o.turn && d >= 1.5 && odds(.4)) { const h = d / 2; this.note(ins, this.at(b + lag), h * this.spb * .92, m, v); this.note(ins, this.at(b + lag + h), .5 * this.spb * .9, this.walk(m, r, q, 1), v * .86); if (h > .5) this.note(ins, this.at(b + lag + h + .5), (h - .5) * this.spb * .9, m, v * .9); } else this.note(ins, this.at(b + lag), d * this.spb * .93, m, v * (b % 1 ? .92 : 1)); prev = m; }
  }
  solo(who, r, q, v, i) {
    const [ins, oc] = who, st = this.S.bs || this.S.st, C = CELL[st === 'funk' ? 'fk' : /brush|swing/.test(st) ? 'sw' : 'st'], base = this.S.key + this.key + 12 * oc, lo = base - 3, hi = base + 17; let m = this.p && this.p >= lo - 4 && this.p <= hi + 4 ? this.p : base + 7;
    const end = i % 4 === 3, M = this.mem, reuse = M && !end && i % 2 && odds(.55), cell = reuse ? M.cell : end ? any(['x.......', 'x.x.....', 'x..x....']) : any(C), n = cell.length, on = [...cell].map((c, k) => c === 'x' ? k * 4 / n : -1).filter(b => b >= 0), steps = []; let dir = m > base + 9 ? -1 : m < base + 3 ? 1 : odds(.5) ? 1 : -1;
    on.forEach((b, k) => { const nx = on[k + 1] === undefined ? min(b + (end ? 2.2 : 1), 4) : on[k + 1], d = min(nx - b, 1.6), strong = b % 2 === 0; let s = reuse ? M.steps[k] || 0 : any([1, 1, 1, 2, 2, 3]) * dir; if (!reuse && (m > hi - 3 && s > 0 || m < lo + 3 && s < 0)) { dir = -dir; s = -s; } if (!reuse && odds(.24)) dir = -dir; m = k || reuse ? this.walk(m, r, q, s) : m; if (strong || d >= 1) m = this.tone(m, r, q); if (m > hi) m -= 12; if (m < lo) m += 12; m = d >= .75 ? this.fit(m, r, q, 1) : m; steps.push(s);
      if (odds(.1) && d >= .5) this.note(ins, this.at(b) - .06, .06, m - 1, v * .66); this.note(ins, this.at(b), d * this.spb * (odds(.2) ? .5 : .92), m, v * (strong ? 1.04 : .9)); });
    this.mem = { cell, steps }; this.p = m;
  }
  bassline(r, q, nr, i, k) {
    const S = this.S, st = S.bs || S.st, c = CHD[q], B = S.bass, s = this.spb, n = (b, m, d, v) => this.note(B, this.at(b), d * s, m < 28 ? m + 12 : m > 54 ? m - 12 : m, v * k), fifth = q === 'd' ? 6 : 7;
    if (/brush|swing|sleigh/.test(st)) { if (this.thin && odds(.7)) { n(0, r, 1.8, 88); n(2, r + fifth, 1.5, 78); return; } let m = r; const goal = nr + (nr - r > 6 ? -12 : r - nr > 6 ? 12 : 0); n(0, m, .92, 92); const mid = any([c[1], fifth, 12, c[2] > 10 ? 10 : c[2]]); n(1, r + mid, .92, 84); n(2, r + any([fifth, c[1], mid === 12 ? 10 : 12, -5]), .92, 88); n(3, goal + any([1, -1, -1, 2, -2, 7 - 12]), .9, 84); if (odds(.16)) n(any([1.5, 2.5, 3.5]), r + fifth, .3, 60); }
    else if (st === 'funk') { const L = any([[[0, 0, .4], [.75, 12, .2], [1.5, 0, .3], [2, 10, .2], [2.5, 12, .2], [3, fifth, .3], [3.5, 10, .3]], [[0, 0, .6], [1.75, 0, .2], [2.25, fifth, .2], [2.5, 10, .3], [3.25, 12, .2]], [[0, 0, .3], [.5, 0, .2], [1.25, fifth, .2], [1.5, 10, .3], [2.75, 12, .2], [3, 10, .2], [3.5, fifth, .3]], [[0, 0, 1.2], [2.5, 12, .2], [2.75, 10, .2], [3, fifth, .2], [3.5, 5, .3]]]); for (const [b, x, d] of L) n(b, r + x, d, b ? 82 : 102); }
    else if (st === 'march') { n(0, r, .6, 100); n(2, odds(.6) ? r - 5 : r, .6, 94); if (!this.thin) { n(1, r + fifth, .35, 78); n(3, odds(.3) ? nr - 1 : r + fifth, .35, 78); } }
    else if (st === 'surf') { const p = any([[0, 0, 7, 0, 12, 7, 0, 7], [0, 0, 0, 0, 7, 7, 12, 7], [0, 12, 0, 12, 7, 12, 7, 5]]); for (let j = 0; j < 8; j++) if (!this.thin || j % 2 === 0) n(j / 2, r + p[j], .42, j % 2 ? 86 : 98); }
    else if (st === 'drive2') { const p = any([[[0, 0, 1.9], [2, 0, 1.4], [3.5, fifth, .4]], [[0, 0, 1.4], [1.5, 0, .4], [2, fifth, 1.8]], [[0, 0, .9], [1, 0, .4], [1.5, 0, .4], [2, 12, .9], [3, fifth, .8]], [[0, 0, 3.6]]]); for (const [b, x, d] of p) if (!this.thin || b % 2 === 0) n(b, r + x, d, b ? 82 : 98); }
    else if (st === 'surf2') { n(0, r, .7, 98); n(1, r + fifth, .4, 78); n(2, r + c[1], .7, 90); n(3, odds(.4) ? nr - 1 : r + fifth, .4, 80); }
    else if (st === 'tango') for (const [b, x] of any([[[0, 0], [1.5, 7], [2, 0], [3, 7]], [[0, 0], [1.5, 0], [2, 7], [3, 0]], [[0, 0], [.75, 0], [1.5, 7], [3, 12]]])) n(b, r + (x === 7 ? fifth : x), .42, b ? 84 : 96);
    else { const p = any(['x.xxx.xxx.xxx.xx', 'xxxxxxxxxxxxxxxx', 'x..x..x.x..x..x.', 'xxx.xxx.xxx.xxx.']); for (let j = 0; j < 16; j++) if (p[j] === 'x' && (!this.thin || j % 4 === 0)) n(j / 4, r + (j % 4 === 2 && !this.thin ? 12 : 0), .2, j % 4 ? 76 : 96); }
  }
  comp(r, q, i, k) {
    const S = this.S, I = S.comp, c = CHD[q], st = S.cs || S.st, up = r > 41 ? 12 : 24, H = (L, d, v) => { for (const b of L) for (const x of c) this.note(I, this.at(b), d * this.spb, r + up + x, v * k); };
    if (st === 'pads') { H(any([[0], [0, 2], [0, 1.5]]), 1.8, 50); if (!this.thin && odds(.6)) for (let j = 0; j < 8; j++) if (odds(.7)) this.note(I, this.at(j / 2), .4 * this.spb, r + up + c[j % c.length] + (j > 3 ? 12 : 0), 46 * k); }
    else if (st === 'grass') { for (let j = 0; j < 8; j++) { if (j % 4 === 2 || j % 4 === 3 && odds(.5)) for (const x of c) this.note(I, this.at(j / 2), .2 * this.spb, r + up + x, 60 * k); else if (odds(.7)) this.note(I, this.at(j / 2), .3 * this.spb, r + up + any(c), 54 * k); } }
    else if (st === 'bossa') H(any([[0, 1.5, 2.5], [0, 1, 2.5, 3.5], [.5, 1.5, 3]]), .32, 58);
    else if (st === 'brush') H(any([[0, 2.5], [1.5, 3], [.5], [1.5], [0, 1.5]]), .9, 50); else if (st === 'swing') H(any([[.5, 2.5], [1.5, 3.5], [1.5], [0, 1.5], [2.5, 3.5], [.5, 2]]), .25, 70); else if (st === 'sleigh') H(any([[.5, 2, 3.5], [1.5, 3], [0, 2.5]]), .4, 56);
    else if (st === 'funk') { const p = any(['x..x.x..x.xx.x..', '..x...x...x..x..', 'xx.x..x.xx.x..x.', '....x..x....x.x.']); for (let j = 0; j < 16; j++) if (p[j] === 'x') for (const x of c.slice(1)) this.note(I, this.at(j / 4), .12 * this.spb, r + 24 + x, 58 * k); }
    else if (st === 'march') H(any([[1, 3], [1, 2.5, 3], [1, 3, 3.5]]), .3, 72); else if (st === 'surf') H(any([[1, 1.5, 3], [1, 2.5, 3], [.5, 1.5, 2.5, 3.5]]), .28, 66); else if (st === 'tango') H(any([[0, .5, 1.5, 2.5], [0, 1, 1.5, 3], [.5, 1.5, 2, 3]]), .2, 72);
    else { const a = any([[0, 1, 2, 3, 2, 1], [0, 2, 1, 2], [3, 2, 1, 0, 1, 2], [0, 1, 2, 1]]); const cc = [...c, c[0] + 12]; for (let j = 0; j < 16; j++) if (j % 2 === 0 || !this.thin) this.note(I, this.at(j / 4), .18 * this.spb, r + 24 + cc[a[j % a.length] % cc.length], (j % 4 ? 52 : 62) * k); }
  }
  pad(r, q, v) { const I = this.S.pad, u = r > 40 ? 12 : 24; for (const x of CHD[q].slice(I === 'tbn' ? 1 : 0)) this.note(I, this.at(0), 3.7 * this.spb, r + u + x, v); }
  stabs(r, q, L, v) { const I = this.S.stab, u = r > 41 ? 12 : 24; for (const b of L) for (const x of CHD[q]) this.note(I, this.at(b), .24 * this.spb, r + u + x, v); }
  /* ---- the bandleader: what comes next? ---- */
  who(solo) { const L = this.S.leads.filter(l => { const o = Kit.box.get(l[0]); return this.log || o && o.b; }), F = L.filter(l => !this.hist.slice(0, 2).includes(l[0]) || L.length < 3); const w = any(F.length ? F : L) || this.S.leads[0]; this.hist.unshift(w[0]); return w; }
  next() {
    const E = this.E, p = this.sec && this.sec.k, W = {}; if (!this.sec) W.intro = 1;
    else if (this.boss) { W.riff = p === 'riff' ? 0 : 5; W.shout = p === 'shout' ? 0 : 3; W.solo = p === 'solo' ? 0 : 4; W.bridge = p === 'bridge' ? 0 : 2; W.trade = p === 'trade' ? 0 : 2; }
    else { W.theme = p === 'intro' ? 9 : this.since >= 3 ? 5 : 0; W.bridge = p === 'bridge' ? 0 : 3; W.solo = p === 'solo' ? 0 : E > 1 ? 5 : 3; W.trade = p === 'trade' ? 0 : E > 1 ? 3 : 1.5; W.shout = E > 2 && p !== 'shout' ? 4 : 0; W.rest = p === 'rest' || p === 'intro' ? 0 : E < 2 ? 4 : this.id === 'title' ? 2.5 : .8; }
    let s = 0, k = 'solo'; for (const n in W) s += W[n]; s *= Math.random(); for (const n in W) if ((s -= W[n]) < 0) { k = n; break; } this.since = k === 'theme' || k === 'shout' ? 0 : this.since + 1;
    /* a new key now and then, like a band lifting the room */
    if (this.sec && k !== 'intro' && (this.lift || this.bars > 20 && odds(.3))) { const o = [2, -2, 3, -3, 5, -5, 1].map(d => this.key + d).filter(x => x >= -4 && x <= 5); this.key = this.lift && this.key < 4 ? this.key + any([1, 2]) : any(o); this.lift = 0; }
    this.sec = { k, i: 0, n: k === 'intro' ? 4 : k === 'rest' ? any([4, 8]) : 8, w: this.who(), w2: this.who(), B: k === 'bridge' || (k === 'solo' || k === 'trade' || k === 'rest') && odds(.4), o: { drop: odds(.4) ? .25 : 0, grace: odds(.6), turn: odds(.5), lag: odds(.14) ? .5 : 0, flip: odds(.2) } }; this.mem = null; this.p = 0;
  }
  bar() {
    if (!this.sec || this.sec.i >= this.sec.n) this.next(); const S = this.S, s = this.sec, i = s.i, G = GROOVE[S.st], E = this.boss ? max(3, this.E) : this.E, last = i === s.n - 1; this.spb = 60 / (S.bpm * (this.boss ? 1.07 : 1));
    const pr = s.B ? S.B : S.A, tn = s.B ? S.b : S.a, [r0, q] = pr[i % 8], r = r0 + this.key, nr = (last ? S.A[0][0] : pr[(i + 1) % 8][0]) + this.key, k = s.k; this.thin = k === 'rest' || k === 'intro' && i < 2; this.grid = [...this.grid.slice(-3), { t: this.t, r, q, spb: this.spb }];
    /* drums */
    const lay = this.id === 'title' ? min(E, 2) : E, g = this.thin ? G.soft : lay >= 3 || k === 'shout' ? G.hot : lay >= 1 ? G.mid : G.soft; if (!s.g || i % 2 === 0 && odds(.5) || s.gs !== g) { s.g = any(g); s.gs = g; } const fill = last && !this.thin || i % 4 === 3 && lay > 1 && odds(.4);
    if (k === 'rest' && i === 0 && odds(.4)) this.hit('C', this.t, 44); else if (i === 0 && this.bars && lay > 1 && !this.thin) this.hit('C', this.t, S.st === 'brush' ? 46 : 74); const D = this.id === 'title' ? .82 : 1; if (fill) { this.drums(s.g.split(' ').map(w => w.slice(0, 2) + [...w.slice(2)].map((c, j, a) => j >= a.length / 2 && /[sc]/.test(w[0]) ? '.' : c).join('')).join(' '), D); this.drums(any(FILL).replace(/([a-zA-Z]):(\S+)/g, (m, a, b) => a + ':' + [...b].map((c, j) => j < b.length / 2 ? '.' : c).join('')), D * .85); } else this.drums(s.g, D);
    /* bass and chords */
    if (!(k === 'rest' && s.n === 8 && i < 2 && odds(.5))) this.bassline(r, q, nr, i, k === 'rest' ? .84 : 1); if (!this.thin || i % 2) this.comp(r, q, i, k === 'solo' ? .92 : 1); if ((lay >= 2 || k === 'bridge' || k === 'rest') && k !== 'riff') this.pad(r, q, k === 'rest' ? 44 : 48);
    /* the front line */
    const v = [72, 82, 92, 98, 102][clamp(E, 0, 4)] * (this.id === 'title' ? .9 : 1), L = tn[i % 8];
    if (k === 'theme' || k === 'bridge') { this.tune(L, s.w, r, q, v, s.o); if (E >= 3 && s.w2[0] !== s.w[0]) this.tune(L, [s.w2[0], s.w[1]], r, q, v * .62, { ...s.o, grace: 0, turn: 0, harm: 1 }); }
    else if (k === 'solo') this.solo(s.w, r, q, v, i); else if (k === 'trade') this.solo((i >> 1) % 2 ? s.w2 : s.w, r, q, v, i);
    else if (k === 'shout') { this.tune(L, s.w, r, q, v * 1.04, { grace: 1 }); this.tune(L, [s.w2[0], s.w2[1]], r, q, v * .8, {}); if (i % 2 || last) this.stabs(r, q, any([[3.5], [1.5, 3], [.5], [1.5, 2, 3.5], [0, 3]]), 88); }
    else if (k === 'riff') { const R = S.a[(i % 4 < 2 ? 0 : 1) + (i % 2 ? 1 : 0)] || S.a[0], low = [S.stab, 1]; this.tune(R, low, r, q, 98, {}); this.tune(R, [s.w[0], s.w[1] - 1 < 1 ? 1 : s.w[1] - 1], r, q, 78, {}); if (i % 4 === 3) this.solo(s.w2, r, q, 94, 1); }
    else if (k === 'rest' && i % 2 === 1 && odds(.6)) this.tune(L, s.w, r, q, v * .7, { from: 2 });
    if ((k === 'solo' || k === 'trade') && E >= 3 && odds(.4)) this.stabs(r, q, any([[3.5], [1.5], [0, 1.5], [2.5, 3.5]]), 72);
    s.i++; this.bars++; this.t += 4 * this.spb;
  }
  /* ---- a big moment in the fight: the horns answer, on the next half beat, in the right chord ---- */
  sting(big) {
    const now = this.c.currentTime + .03; if (this.done || now - this.lastS < (big ? 1 : 3.2)) return; const g = this.grid.find(q => now >= q.t - .01 && now < q.t + 4 * q.spb); if (!g) return; this.lastS = now; const b = Math.ceil((now - g.t) / g.spb * 2) / 2, t = g.t + b * g.spb, u = g.r > 41 ? 12 : 24;
    for (const x of CHD[g.q]) this.note(this.S.stab, t, big ? .5 : .16, g.r + u + x, big ? 100 : 84); this.hit('k', t, 96); if (big) { this.hit('C', t, 80); this.lift = 1; }
  }
}
const Mus = {
  lvl: 1, id: null, want: null, boss: false, cur: null,
  async play(id, boss = false) {
    this.want = [id, boss]; this.boss = boss; if (!Snd.c) return; if (this.id === id && this.cur) { if (boss && !this.cur.boss) this.cur.sec = this.cur.sec && { ...this.cur.sec, i: 99 }; this.cur.boss = boss; return; }
    this.fade(); this.id = id; const tk = this.tk = {}, L = Group.need(id), S = SONG[id], c = Snd.c; Kit.keep(L); const all = L.map(n => Kit.load(n)); await Promise.all(['drums', S.bass, S.comp, S.leads[0][0]].map(n => Kit.load(n)));
    if (this.tk !== tk || this.id !== id || this.cur || Snd.c !== c) return; const g = this.cur = new Group(c, Snd.mus, id, boss); g.E = this.lvl; g.start(c.currentTime + .08); this.tick();
  },
  /* fetch the next stop's instruments while the chat is up */
  prep(id) { if (Snd.c && SONG[id]) for (const n of Group.need(id)) Kit.load(n); },
  fade() { const o = this.cur; this.cur = null; if (o) o.end(); },
  stop() { this.want = null; this.tk = null; this.fade(); this.id = null; },
  duck(on) { if (Snd.c) Snd.musF.frequency.setTargetAtTime(on ? 520 : 18000, Snd.c.currentTime, .09); },
  tick() { const g = this.cur; if (!g || !Snd.c || Snd.c.state !== 'running') return; g.E = this.id === 'title' ? 2 : clamp(this.lvl, 0, 4); g.step(Snd.c.currentTime); },
  sting(big) { if (this.cur && Snd.c && Snd.c.state === 'running') this.cur.sting(big); }
};
setInterval(() => Mus.tick(), 120);

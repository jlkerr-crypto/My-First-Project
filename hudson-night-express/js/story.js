'use strict';
/* story.js: everything anybody says. Texts, voice notes, replies you choose, and what they lead to.
   {f:who, t:text, v:voice clip}  {pic:id}  {ask:[{t, tone, r:[...]}]}  who: fr Frankie, ma Ma, sal Uncle Sal, mk ???, me Nico */
const WHO = { fr: ['Frankie', '#3bc0ae'], ma: ['Ma', '#ff9adf'], sal: ['Uncle Sal', '#ffb52e'], mk: ['Unknown number', '#ff5a6e'], me: ['Nico', '#ffc63a'] };
const PERK = { truth: ['Told the truth', 'You feel lighter. Start this stop with the pizza hot.'], fib: ['Told a fib', 'Now you’re rushing. Start with the Express half ready.'] };
const STORY = [
  { time: '9:11 PM', chat: [
    { f: 'fr', t: 'It’s officially my birthday. 30. I’m celebrating with a chart of other people’s temperatures.' },
    { f: 'fr', v: 'fr_gift', t: 'Nico! You promised me one slice from Sal’s. One hot slice, by sunrise. That’s it. That’s the gift!' },
    { f: 'me', t: 'On the 9:14 with an entire pie.' }, { f: 'fr', t: 'HOT, Nico. Not train-warm.' },
    { ask: [{ t: 'Small thing. There’s a rat here. He’s wearing a crown.', tone: 'truth', r: [{ f: 'fr', t: 'Pic or he’s not real' }, { f: 'me', pic: 'rat' }, { f: 'fr', t: 'Why is he posing' }] }, { t: 'Smooth so far. Nobody here is wearing a crown.', tone: 'fib', r: [{ f: 'fr', t: 'Why would you say it like that' }] }] }] },
  { time: '10:02 PM', chat: [
    { f: 'fr', t: 'Are you on the train?' }, { f: 'me', t: 'On the train, yes.' }, { f: 'me', t: 'On ON the train.' }, { f: 'fr', v: 'fr_down', t: 'Oh my god, Nico, get down from there! Ma can never, ever know about this.' }, { f: 'ma', t: 'Know about what' },
    { ask: [{ t: 'The doors were closing. The roof was open.', tone: 'truth', r: [{ f: 'fr', t: 'That is not a sentence they teach you in safety videos' }, { f: 'me', pic: 'roof' }] }, { t: 'Kidding! Window seat.', tone: 'fib', r: [{ f: 'fr', t: 'I can hear the wind, Nico' }] }] }] },
  { time: '11:20 PM', chat: [
    { f: 'fr', t: 'Why do I hear an organ?' }, { f: 'me', t: 'Shortcut through a ballpark. The possum has opinions about it.' }, { f: 'fr', v: 'fr_mike', t: 'So there’s this new guy in the break room? Mike. He keeps offering to warm up my dinner, which is, like, kinda sweet? He doesn’t really talk. He just hums.' }, { f: 'me', t: 'What do you mean he hums' },
    { ask: [{ t: 'Save your appetite. I may have dropped a slice. Or two.', tone: 'truth', r: [{ f: 'fr', t: 'Five second rule?' }, { f: 'me', t: 'Always.' }, { f: 'fr', t: 'Then it never happened ❤' }] }, { t: 'Eight perfect slices. Do not let Mike warm anything.', tone: 'fib', r: [{ f: 'fr', t: 'You’re being weird about Mike' }] }] }] },
  { time: '12:48 AM', chat: [
    { f: 'mk', t: 'TURN AROUND. HER DINNER IS HANDLED.' }, { f: 'me', t: 'who is this' }, { f: 'mk', t: '2:00. HIGH.' }, { f: 'fr', t: 'There’s no road between those two stops.' }, { f: 'me', t: 'Correct.' }, { f: 'fr', t: 'What are you standing on' }, { f: 'me', t: 'The lid.' }, { f: 'fr', v: 'fr_drown', t: 'Nico, if you drown delivering a pizza, I swear, I am putting it on the headstone.' },
    { ask: [{ t: 'It’s cold, it’s dark and I regret the lid.', tone: 'truth', r: [{ f: 'fr', t: 'Look up. Same moon here. Keep going.' }, { f: 'fr', pic: 'moon' }] }, { t: 'It’s basically a ferry.', tone: 'fib', r: [{ f: 'fr', t: 'It is basically cardboard' }] }] }] },
  { time: '2:15 AM', chat: [
    { f: 'fr', t: 'Do NOT talk to the man with no head.' }, { f: 'me', t: 'He asked if I’ve seen it.' }, { f: 'fr', t: 'Have you' }, { f: 'me', t: 'It’s complicated.' }, { f: 'fr', v: 'fr_quiet', t: 'It’s so quiet here tonight. Everybody’s asleep. I kinda hate the quiet birthdays, you know?' },
    { ask: [{ t: 'I should have come last year too.', tone: 'truth', r: [{ f: 'fr', t: 'Yeah.' }, { f: 'fr', t: '…thanks for saying it.' }] }, { t: 'Quiet is great! Love quiet!', tone: 'fib', r: [{ f: 'fr', t: 'mm' }] }] }, { f: 'mk', t: 'YOU MAKE HER WAIT. I HAVE NEVER MADE HER WAIT. I TAKE TWO MINUTES.' }] },
  { time: '3:40 AM', chat: [
    { f: 'fr', t: 'Is the pizza still hot?' }, { f: 'me', t: 'The pizza is the only thing that’s still hot.' }, { f: 'ma', t: 'Nico are you wearing a hat' }, { f: 'me', t: 'Yes Ma' }, { f: 'ma', t: 'The warm one' }, { f: 'fr', v: 'fr_six', t: 'Okay, funny thing? Six years of night shifts, and I think I’ve had dinner with Mike every single one. They just plugged him back in.' }, { f: 'me', t: 'Plugged' }, { f: 'fr', t: 'Mike. The microwave. Keep up' }, { f: 'fr', pic: 'mike' },
    { ask: [{ t: 'Frankie. The microwave has been texting me.', tone: 'truth', r: [{ f: 'fr', t: 'He has a PHONE?' }] }, { t: 'Cool. Unrelated: stand near an exit.', tone: 'fib', r: [{ f: 'fr', t: 'You are the least subtle person alive' }] }] }] },
  { time: '5:31 AM', chat: [
    { f: 'fr', v: 'fr_hat', t: 'Nico. He’s on the walkway. He’s two stories tall and he’s wearing a chef’s hat. Where did he get a hat?!' }, { f: 'mk', t: 'SHE EATS ALONE BECAUSE OF YOU. SHE EATS WITH ME.' }, { f: 'mk', t: 'I WILL FINISH THE JOB. ON HIGH.' }, { f: 'sal', t: 'Kid. Nobody microwaves my pizza. NOBODY.' },
    { ask: [{ t: 'He’s not wrong. I’ve missed a lot of birthdays.', tone: 'truth', r: [{ f: 'fr', t: 'You’re here now.' }, { f: 'fr', t: 'Go unplug him. Gently.' }] }, { t: 'Tell him no.', tone: 'fib', r: [{ f: 'fr', t: 'I told him no. He dinged.' }] }] }, { f: 'me', t: 'Five minutes out.' }] }
];
/* after the last ding: one more choice, then the epilogue */
const FINALE = { q: 'Mike is smoking gently. His display reads: 0:00. Then: SORRY.', a: [{ k: 'share', t: 'Save him a slice' }, { k: 'plug', t: 'Pull the plug' }] };
function epilogue(slices, truths, pickd) {
  const L = [{ f: 'fr', pic: 'end_' + pickd }, { f: 'fr', v: 'fr_best', t: 'Okay. It’s cold, it’s dawn, there’s a hole in the bridge, and this is the best pizza I’ve ever had in my entire life.' }];
  if (slices >= 8) L.push({ f: 'fr', t: 'EIGHT slices. Eight! I’m framing the box.' }); else if (slices >= 4) L.push({ f: 'fr', t: `${slices} slices. I’m not asking about the others.` }, { f: 'me', t: 'Thank you.' }); else L.push({ f: 'fr', t: `You brought me ${slices === 1 ? 'one slice' : slices + ' slices'} and a story. Good trade.` });
  if (pickd === 'share') L.push({ f: 'mk', t: 'I WARMED THE CRUST. ONLY THE CRUST.' }, { f: 'fr', t: 'Honestly? Crispy. He’s learning.' }, { f: 'mk', t: 'HAPPY BIRTHDAY FRANKIE. 30:00.' }); else L.push({ f: 'fr', t: 'I plugged him back in. Don’t be mad. He just wanted company.' }, { f: 'mk', t: '12:00. 12:00. 12:00.' }, { f: 'fr', t: 'He’s embarrassed' });
  if (truths >= 5) L.push({ f: 'fr', v: 'fr_thanks', t: 'You told me the truth all night, even the dumb parts. Same time next year?' }, { f: 'me', t: 'Earlier. I’ll take the roof.' }); else if (truths >= 3) L.push({ f: 'fr', t: 'You fibbed about half of it, didn’t you' }, { f: 'me', t: 'The boring half.' }, { f: 'fr', t: 'Same time next year, liar ❤' }); else L.push({ f: 'fr', t: 'Ma forwarded me the news footage. “Basically a ferry”?' }, { f: 'me', t: '…next year I’ll take a car.' });
  L.push({ f: 'ma', t: 'WHAT NEWS FOOTAGE' }); return L;
}
/* phones buzz mid-fight */
const PINGS = {
  start: [[{ f: 'sal', t: 'Rule one, kid: a cold pie is a dead pie. Keep swinging.' }], [{ f: 'ma', t: 'Why does Frankie say you’re on a roof' }], [{ f: 'fr', t: 'If you catch a ball I want it' }], [{ f: 'ma', t: 'Are your feet dry' }], [{ f: 'sal', t: 'Hollow’s got a coupon guy. No head. Tips okay.' }], [{ f: 'ma', t: 'HAT' }], [{ f: 'sal', t: 'I can see the bridge from here. Give him one for the oven.' }]],
  slice: [{ f: 'fr', v: 'fr_felt', t: 'Um, why did I just feel a slice fall?' }, { f: 'fr', v: 'fr_pick', t: 'Pick it up! Pick it up! Five seconds, Nico!' }, { f: 'ma', t: 'Do not eat that off the floor' }, { f: 'sal', t: 'I heard that. I HEARD that.' }, { f: 'fr', v: 'fr_count', t: 'Hey, I was counting on all eight of those!' }],
  crispy: [{ f: 'fr', v: 'fr_fire', t: 'Is something on fire? Ha! Good!' }, { f: 'sal', t: 'THAT’S an oven, kid' }, { f: 'fr', t: 'I can smell it from here' }],
  combo: [{ f: 'sal', t: 'Tip yourself' }, { f: 'fr', v: 'fr_who', t: 'Whoa, okay! Who taught you to do that?' }, { f: 'ma', t: 'He gets it from my side' }],
  low: [{ f: 'fr', v: 'fr_breathe', t: 'Nico, breathe. Okay? And then hit him!' }, { f: 'fr', t: 'It’s okay if it’s just the box. Come anyway.' }],
  idle: [{ f: 'fr', v: 'fr_reading', t: 'You stopped moving. Are you reading this right now?!' }, { f: 'ma', t: 'Stand up straight' }],
  train: [{ f: 'fr', v: 'fr_train', t: 'Wait, did you just get hit by a train?!' }, { f: 'sal', t: 'Express delivery. Love it.' }],
  boss: { ratking: { f: 'fr', t: 'That’s the crown guy? He looks stressed' }, coofather: { f: 'sal', t: 'I know that bird. He owes me a breadstick.' }, closer: { f: 'fr', t: 'Is he… asleep?' }, sturge: { f: 'fr', v: 'fr_fish', t: 'What do you mean, the fish is angry?!' }, headless: { f: 'ma', t: 'Be polite Nico he’s lost his head' }, ursa: { f: 'fr', t: 'Tell him I liked his constellation' }, chefmike: { f: 'mk', t: 'DING.' } },
  half: { ratking: { f: 'mk', t: 'I PAID THE RAT GOOD CRUMBS FOR THIS.' }, coofather: { f: 'mk', t: 'THE BIRD ASSURED ME HE WAS CONNECTED.' }, closer: { f: 'mk', t: 'WAKE UP, POSSUM.' }, sturge: { f: 'mk', t: 'EVEN THE FISH AGREES WITH ME.' }, headless: { f: 'mk', t: 'I HIRED HIM FOR HIS EXPERIENCE. NOT HIS LISTENING.' }, ursa: { f: 'mk', t: 'BEARS DO NOT NEED MICROWAVES. I SEE THAT NOW.' }, chefmike: { f: 'fr', v: 'fr_door', t: 'The door, hit the door! Oh, he hates that!' } }
};
const AFTER = [['Eight?! Marry the box.', 'Not one slice missing. Who ARE you'], ['Most of a pizza is still a pizza', 'Good. Keep coming.'], ['I love you. I do not love that number.', 'Is the box at least okay'], ['So we’re doing tapas', 'Bring napkins. For my tears.']];
const VO_BOSS = { ratking: ['This is MY track. The toll... is one pizza.', 'My crown... it was mostly fork.'], coofather: ['You come to my rooftop, on this night, and you bring me no crumbs.', 'Tell my eggs... I was brave.'], closer: ['Five more minutes. Oh. Oh, it’s the ninth. Play ball.', 'Good game. Night night.'], sturge: ['I was here before pizza. I will be here after pizza.', 'Fine. The river can keep its rent.'], headless: ['Excuse me. Have you seen a head? Medium. Handsome.', 'Mind... the gap... above my shoulders.'], ursa: ['You know I’m a star, right? Like, literally. Look up.', 'That’s going in my memoir.'], chefmike: ['Hello, Nico. Dinner is ready. Dinner... is me.', 'Zero. Zero. Zero. Sorry.'] };
/* the rest of the inbox, unlocked as you travel */
const SIDE = {
  ma: [['Did you eat', 'Bring your sister the big napkins', 'I found your warm hat. I am holding it. I am looking at it.'], ['Whose roof'], ['Your cousin says you were on the scoreboard'], ['Rivers are for looking at'], ['I don’t like that town. Too many gourds.'], ['Is the bear married'], ['Call me when you’re on the ground. Any ground.']],
  sal: [['Forty years I’ve run this oven. Never lost a pie.', 'Lost two couriers. Never a pie.'], ['The peel’s been in the family since 1931. Hit things with the flat part.'], ['They still sell my franks there? Lukewarm? Good.'], ['A box floats eleven minutes. Ask me how I know.'], ['If the no-head guy pays in pennies, count them.'], ['Your sister used to fall asleep on the flour sacks. Took me an hour to find her once.'], ['Whatever happens, kid. You kept it hot.']]
};
const DAYMAIL = ['Different sister every day? No. Same sister. Different disaster.', 'Mike says today’s special is “hubris.”', 'Sal bet Ma five dollars on you. Don’t ask which way.', 'The rats have printed a schedule. It’s laminated.', 'I told the whole ward you’re coming. No pressure.', 'Today’s weather: vermin, with a chance of pigeon.', 'I’m not hungry. That’s a lie. I am so hungry.'];
/* spoken clips. voice, then the words if they differ from the text on screen */
const VO = {}; {
  const grab = (o, i) => { if (Array.isArray(o)) o.forEach(grab); else if (o && typeof o === 'object') { if (o.v) VO[o.v] = [o.f, o.t]; Object.values(o).forEach(grab); } };
  grab(STORY); grab(PINGS); grab(epilogue(8, 7, 'share')); for (const k in VO_BOSS) VO_BOSS[k].forEach((t, i) => { VO['b_' + k + i] = [k, t]; });
  Object.assign(VO, { ni_board: ['me', 'All aboard!'], ni_hey: ['me', 'Hey! Walking here!'], ni_deliver: ['me', 'Delivery!'], ni_crispy: ['me', 'Now we’re cooking.'], ni_ow: ['me', 'Not the cheese!'], ni_yes: ['me', 'Order up!'], fr_pizza: ['fr', 'Pizza! Oh my god, you actually did it!'], fr_hot: ['fr', 'Is it still hot? It’s still hot!'], mk_sorry: ['chefmike', 'Happy birthday, Frankie.'] });
}
if (typeof module !== 'undefined') module.exports = { VO, STORY };

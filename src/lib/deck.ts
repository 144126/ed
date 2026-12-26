// the deck: 13 hearts, 13 clubs, 13 spades, 13 diamonds, 2 jokers. exactly 54.
// i = id (face is /c/{i}.webp), r = rank, s = suit, n = name, c = caption, d = story
// v = film (/v/{v}.mp4 + .webp), p = page to run in a frame, g = pictures, u = link, l = link text
export type suit = 'h' | 'c' | 's' | 'd' | 'j';
export type piece = {
	i: string;
	n: string;
	c: string;
	d: string;
	v?: string;
	p?: string;
	g?: string[];
	u?: string;
	l?: string;
};
export type card = piece & { r: string; s: suit };

const ranks = ['a', 'k', 'q', 'j', '10', '9', '8', '7', '6', '5', '4', '3', '2'];

export const words: Record<string, string> = {
	a: 'ace',
	k: 'king',
	q: 'queen',
	j: 'jack',
	'10': 'ten',
	'9': 'nine',
	'8': 'eight',
	'7': 'seven',
	'6': 'six',
	'5': 'five',
	'4': 'four',
	'3': 'three',
	'2': 'two'
};

export const suits: { s: suit; n: string; t: string }[] = [
	{ s: 'h', n: 'hearts', t: 'things people use' },
	{ s: 'c', n: 'clubs', t: 'machines that think, or try to' },
	{ s: 's', n: 'spades', t: 'things that move' },
	{ s: 'd', n: 'diamonds', t: 'things to look at' },
	{ s: 'j', n: 'jokers', t: 'the two that don’t behave' }
];

const w = (...n: string[]) => n.map((x) => `/w/${x}.webp`);
const k = (s: string, ...n: number[]) => n.map((x) => `/work/${s}-${x}.webp`);

const hearts: piece[] = [
	{
		i: 'both',
		n: 'both',
		c: 'can i take these together?',
		d: 'type in your medicines and it tells you which ones don’t mix, and why. it knows about 576,000 pairs, all from public data. it’s free, and it works with no internet.',
		p: 'https://both.red9.me',
		g: w('both')
	},
	{
		i: 'e4',
		n: 'e4',
		c: 'a chess coach you can talk to',
		d: 'play the computer, ask about any move in plain english, and it answers. you can do the whole thing out loud. if you’ve never played before, that’s fine.',
		u: 'https://e4.apexlinks.org',
		g: w('e4')
	},
	{
		i: 'apexlinks',
		n: 'apexlinks',
		c: 'find someone who can do it',
		d: 'find a person near you who does what you need, or list what you do. i’ve been building this one, breaking it and building it again since 2020.',
		p: 'https://apexlinks.org',
		g: w('apexlinks')
	},
	{
		i: 'devcircles',
		n: 'devcircles',
		c: 'one community, 43 companies',
		d: '43 companies built by people in one developer community, sorted into 9 kinds. the bigger the circle, the more of them there are. every link was checked.',
		p: 'https://devcircles.apexlinks.org',
		g: w('devcircles')
	},
	{
		i: 'calm',
		n: 'calm',
		c: 'a résumé that stays whole',
		d: 'it turns a public github gist into a quiet résumé, and it never cuts a job in half at the bottom of a page. mine runs on it. it’s also a package anyone can install.',
		p: 'https://calm.red9.me',
		g: w('calm')
	},
	{
		i: 'red9',
		n: 'red9',
		c: 'talk to someone new',
		d: 'press one button and you’re on a call with a stranger who likes what you like. if nobody’s around, there’s an ai to talk to. this site lives in its house, so of course it got the red 9.',
		p: 'https://red9.me',
		g: w('red9')
	},
	{
		i: 'rope',
		n: 'rope',
		c: 'notes made of lines',
		d: 'every note is a line, and one line can live in many places at once. write a thing one time and find it everywhere it matters.',
		u: 'https://rope.red9.me',
		g: w('rope')
	},
	{
		i: 'can',
		n: 'can',
		c: 'the bible on an endless table',
		d: 'open any two passages, or twenty, and lay them next to each other on a canvas that never runs out.',
		p: 'https://can.red9.me',
		g: w('can')
	},
	{
		i: 'unde',
		n: 'unde',
		c: 'reading, with someone to ask',
		d: 'a quiet page for reading long things. when a sentence loses you, select it and ask.',
		u: 'https://unde.red9.me',
		g: w('unde')
	},
	{
		i: 'mesh',
		n: 'mesh',
		c: 'a hockey league that isn’t real',
		d: 'the home of a simulated hockey league. the games are played overnight inside nhl 25, and by morning the standings are here.',
		p: 'https://mesh.apexlinks.workers.dev',
		g: w('mesh')
	},
	{
		i: 'c6',
		n: 'c6',
		c: 'where did the cement go?',
		d: 'a ledger for building sites. every bag of cement and every length of iron is followed from the order to the wall, so you hear about the missing ones early.',
		p: 'https://c6.apexlinks.workers.dev',
		g: w('c6')
	},
	{
		i: 'hype',
		n: 'hype',
		c: 'it posts so you don’t have to',
		d: 'ai writes the posts, and hype puts them on x, linkedin, instagram and youtube. check each one first, or let it run on its own.',
		p: 'https://hype.apexlinks.workers.dev',
		g: w('hype')
	},
	{
		i: 'first',
		n: 'my first portfolio',
		c: 'from 2021. still up.',
		d: 'blue links on a black page. it says “i’m a web developer. love to invent and try new things”, which is still true, so i’ve left it exactly as it was.',
		p: 'https://edge37.netlify.app',
		g: w('first')
	}
];

const clubs: piece[] = [
	{
		i: 'tess',
		n: 'tess',
		c: 'make a pixel cartoon',
		d: 'describe a character and a small model draws it on your own device, one pixel at a time. put it on a stage, move it around, and save the video.',
		u: 'https://tess.red9.me',
		g: w('tess')
	},
	{
		i: 'iota',
		n: 'iota',
		c: 'a chatbot under one megabyte',
		d: 'it’s smaller than most photos on your phone, so it doesn’t know anything. it looks everything up, and shows you where it read it.',
		p: 'https://iota.red9.me',
		g: w('iota')
	},
	{
		i: 'blim',
		n: 'blim',
		c: 'grammar without the words',
		d: 'tiny models that learned english grammar from sentences with no real nouns, verbs or adjectives in them. they can still tell you which of two sentences is wrong.',
		g: w('blim')
	},
	{
		i: 'pocket',
		n: 'pocket',
		c: 'an ai that lives in a tab',
		d: 'a small ai that runs inside your browser. it’s 167 mb the first time, and after that it’s just there. no account, no cloud.',
		u: 'https://pocket.red9.me',
		g: w('pocket')
	},
	{
		i: 'exam',
		n: 'the exam',
		c: '600 questions, some of them traps',
		d: 'a 600-question exam for an ai that teaches trading. each square is a question and the red ones are what it got wrong. it passed five of its nine marks and failed four, so it stayed in school.'
	},
	{
		i: 'haiku',
		n: 'why haiku fails',
		c: '26 tasks it never got right',
		d: 'claude haiku 5.5 tried 26 hard computer tasks five times each and never passed one of them. here is what it said, what the grader saw, and the real reason, for every single one.',
		p: 'https://tb4.red9.me/haiku-fails',
		g: w('haiku')
	},
	{
		i: 'frontier',
		n: 'llm frontier',
		c: 'how smart, for how much',
		d: 'the big ai models on one chart: how clever they are against what they cost. the only ones worth your money sit on the edge.',
		p: 'https://lf.red9.me',
		g: w('frontier')
	},
	{
		i: 'onerule',
		n: 'one rule',
		c: 'dots that evolve while you watch',
		d: 'each dot has a single number that says how hard it chases its nearest neighbour, or runs from it. a dot that ends up alone dies. nobody tunes anything. just watch the number climb.',
		p: '/play/one-rule.html'
	},
	{
		i: 'copier',
		n: 'the copier',
		c: 'life out of noise',
		d: 'it starts as random code. pieces of it meet, get glued together, and run. nobody writes a program that copies itself, but wait a bit and one turns up.',
		p: '/play/copier.html'
	},
	{
		i: 'bigo',
		n: 'big o',
		c: 'how does the work grow?',
		d: 'the scary part of computer science, starting from nothing: what happens to the work when the pile gets bigger.',
		p: 'https://r.red9.me',
		g: w('bigo')
	},
	{
		i: 'abx',
		n: 'abx',
		c: 'lending my browser to an ai',
		d: 'a tool that lets an ai agent use my real browser, logins and all. when it reaches a password it hands the browser back to me, waits, and then carries on.'
	},
	{
		i: 'gold',
		n: 'the gold bot',
		c: 'it has not made me rich',
		d: 'i’ve trained more than 30 small neural nets to trade gold. so far none of them reliably beats the cost of trading. i know exactly why, which is annoying.'
	},
	{
		i: 'snake',
		n: 'snake',
		c: 'with far too much power',
		d: 'snake, written in bend, a language made to run on thousands of cores at once. snake needs about one. arrow keys, or swipe.',
		p: '/play/snake/index.html'
	}
];

const spades: piece[] = [
	{
		i: 'clash',
		n: 'clash',
		c: 'water, fire, nine seconds',
		d: 'there’s no camera here and nobody drew it. every pixel is worked out by about 1,200 lines of python.',
		v: 'clash'
	},
	{
		i: 'moth',
		n: 'moth vs lamp',
		c: 'a love story, sort of',
		d: 'a moth, a lamp and a bad idea. the whole cartoon is drawn by code in a browser, and so are the sound effects.',
		v: 'moth'
	},
	{
		i: 'moon',
		n: 'the late moon',
		c: 'otto walks the moon home',
		d: 'one night otto finds the moon on his street and walks it home. some nights it still rises a little late. it is not ready to say goodbye to otto.',
		v: 'moon'
	},
	{
		i: 'citypop',
		n: 'city pop',
		c: 'a web page in 1986',
		d: 'the sun, the sea and the car are a web page. i filmed it for nine seconds.',
		v: 'citypop'
	},
	{
		i: 'jinx',
		n: 'jinx',
		c: 'a fan edit. turn it up.',
		d: 'jinx from arcane, cut to the music. the footage belongs to riot games and fortiche. the timing is mine.',
		v: 'jinx'
	},
	{
		i: 'tender',
		n: 'the tender',
		c: 'a comic that moves',
		d: 'a builder wants a big contract, and they want his accounts audited and signed. one minute of moving pencil comic, made for evac.',
		v: 'contractor'
	},
	{
		i: 'prowler',
		n: 'prowler',
		c: 'a fan edit. turn it down.',
		d: 'the prowler, from sony’s spider-verse films, given the entrance he deserves. the footage is theirs.',
		v: 'prowler'
	},
	{
		i: 'beat',
		n: 'on the beat',
		c: 'every cut lands on it',
		d: 'an edit where every cut and every word lands on the beat. watch it with sound or there’s no point.',
		v: 'beat'
	},
	{
		i: 'about',
		n: 'about you',
		c: 'eighteen seconds, no colour',
		d: 'black and white photographs, cut to about you by the 1975.',
		v: 'about'
	},
	{
		i: 'glass',
		n: 'the glass',
		c: 'you know what happens',
		d: 'a cat, a glass, and eye contact. i drew the storyboard and ai painted the movement.',
		v: 'glass'
	},
	{
		i: 'desire',
		n: 'desire is the moat',
		c: 'five seconds of gold',
		d: 'five seconds, one figure, and a lot of gold light. made with ai.',
		v: 'desire'
	},
	{
		i: 'again',
		n: 'again',
		c: 'what if it falls?',
		d: '“what if it falls?” “then we make another.” a very short film about a paper plane, with pictures made by ai.',
		v: 'again'
	},
	{
		i: 'evac9',
		n: 'nine-second ad',
		c: 'is your bank overcharging you?',
		d: 'an ad for evac, built and lit in blender. it has nine seconds to make you check your bank charges.',
		v: 'evac9'
	}
];

const diamonds: piece[] = [
	{
		i: 'oktai',
		n: 'oktai',
		c: 'six arms, one mind',
		d: 'a logo for an ai startup: an octopus with a screen for a face.',
		g: k('oktai', 0, 1, 2)
	},
	{
		i: 'chicklet',
		n: 'chicklet',
		c: 'a square chicken',
		d: 'a chiclet is a small square sweet, so the chick is one too. its crest is the dot on the i. then came the tent, the cups, the menu and the stickers.',
		g: k('chicklet', 0, 1, 2, 3)
	},
	{
		i: 'geo',
		n: 'geo dominance',
		c: 'my brother’s novel, as a comic',
		d: 'my brother wrote the novel. i turned its first nine chapters into a 36-page comic, set in abuja, with giant monsters. the pictures are made with ai.',
		g: w('geo1', 'geo2', 'geo3', 'geo4', 'geo5')
	},
	{
		i: 'drafts',
		n: 'drafts',
		c: 'nine years, never sent',
		d: 'eric has written to his missing brother for nine years and never sent a word. then, at 3:12 in the morning, somebody signs in to his brother’s account. eleven pages, pictures made with ai.',
		p: 'https://comics.red9.me/drafts',
		g: w('drafts1', 'drafts2', 'drafts3')
	},
	{
		i: 'domus',
		n: 'domus',
		c: 'find the heart',
		d: 'student housing. the logo is the building’s own windows at night, and the lights that are on make a heart.',
		g: k('domus', 0, 1)
	},
	{
		i: 'evac',
		n: 'evac',
		c: 'one line spells it',
		d: 'the name of an accounting firm, drawn as one line that never lifts. it went on their cards and their sign.',
		g: w('evac1', 'evac2'),
		u: 'https://evac.ng'
	},
	{
		i: 'bioburger',
		n: 'bio burger',
		c: 'the logo is the burger',
		d: 'the name is the filling. it works on the shopfront, the bag, and branded into the bun. ai made those three photos.',
		g: k('bioburger', 0, 1, 2, 3, 4)
	},
	{
		i: 'watch',
		n: 'watch worthy films',
		c: 'a logo in widescreen',
		d: 'for a film review channel. the name plays on a cinema screen, and “films” sits in the black bar, right where the subtitles go.',
		g: k('watch-worthy', 0, 1, 2)
	},
	{
		i: 'nikkan',
		n: 'nikkan auto',
		c: 'two nuts, one shop',
		d: 'japanese parts and korean parts under one roof, so the mark is two hex nuts linked together. i named the shop too.',
		g: k('nikkan', 0, 1, 2, 3)
	},
	{
		i: 'orange',
		n: 'orange creative',
		c: 'an idea getting out',
		d: 'the o of orange breaks open and becomes the c of creative.',
		g: k('orange', 0, 1, 2)
	},
	{
		i: 'beyond',
		n: 'beyond boundaries',
		c: 'the blue one gets through',
		d: 'for a youth mentoring programme. the black piece is the mentor, and the blue one is the kid who breaks through the line.',
		g: k('beyond', 0)
	},
	{
		i: 'flyers',
		n: 'your first move',
		c: 'two flyers for e4',
		d: 'one pawn, one move, one address. the second flyer has strips you can tear off and take home.',
		g: k('e4', 0, 1)
	},
	{
		i: 'xxx',
		n: 'xxx',
		c: 'or 666. look again.',
		d: 'a poster that says one thing until you blink. made with ai.',
		g: w('xxx1', 'xxx2')
	}
];

const jokers: piece[] = [
	{
		i: 'slick',
		n: 'slick',
		c: 'a drift racing game',
		d: 'a whole racing game in one 48 kb file. every car, tree and cone is a stack of flat pictures, a trick i learned from danielwh2. go on, drive.',
		p: '/play/slick.html'
	},
	{
		i: 'deck',
		n: 'this deck',
		c: 'the card you’re holding',
		d: 'a full pack with both jokers is 54 cards. my site was already called 54. it took me far too long to notice. the code is open if you want to see how the cards are done.',
		u: 'https://github.com/144126/ed',
		l: 'see the code'
	}
];

const deal = (s: suit, p: piece[]) => p.map((x, n) => ({ ...x, s, r: ranks[n] }));

export const deck: card[] = [
	...deal('h', hearts),
	...deal('c', clubs),
	...deal('s', spades),
	...deal('d', diamonds),
	...jokers.map((x) => ({ ...x, s: 'j' as const, r: 'joker' }))
];

export const say = (c: card) =>
	c.s === 'j'
		? c.i === 'slick'
			? 'the red joker'
			: 'the black joker'
		: `the ${words[c.r]} of ${suits.find((x) => x.s === c.s)!.n}`;

// made, liked, and one card too many
export const spare: piece[] = [
	{
		i: 'x-trinh',
		n: 'cơm tấm cô trinh',
		c: 'a shop sign',
		d: 'the sign for a broken-rice kitchen, in ivory and jade. ai made the storefront photo.',
		g: k('trinh', 0, 1)
	},
	{
		i: 'x-cd',
		n: 'custom prints & designs',
		c: 'a logo',
		d: 'the p and the d are one shape, turned upside down. the c weaves through both.',
		g: k('cd', 0)
	},
	{
		i: 'x-fernhaven',
		n: 'fernhaven',
		c: 'three marks',
		d: 'a fern, a leaf and a pine, for a community of people over 55.',
		g: k('fernhaven', 0, 1, 2)
	},
	{
		i: 'x-playe',
		n: 'playe money',
		c: 'a logo',
		d: 'a pinwheel is a p on a stick. for an app that lets you give kids money.',
		g: k('playe', 0)
	},
	{
		i: 'x-meridian',
		n: 'meridian trade',
		c: 'a whole system',
		d: 'they already had a logo they liked. this is everything around it: cover, card, social and letterhead.',
		g: k('meridian', 0, 1, 2, 3, 4)
	},
	{
		i: 'x-mischief',
		n: 'mischief',
		c: 'a film',
		d: 'another cat, another glass. made with ai.',
		v: 'mischief'
	},
	{
		i: 'x-caterer',
		n: 'the caterer',
		c: 'a moving comic',
		d: 'a caterer finds out her company is marked inactive. pencil comic, made for evac.',
		v: 'caterer'
	},
	{
		i: 'x-reel',
		n: 'inactive?',
		c: 'a reel',
		d: 'a short reel for evac about companies that are quietly marked inactive on the public register.',
		v: 'reel'
	},
	{
		i: 'x-jane',
		n: 'jane',
		c: 'a fan edit',
		d: 'patrick jane reading a room. the footage is from the mentalist, by warner bros.',
		v: 'jane'
	},
	{
		i: 'x-rsa',
		n: 'is rsa broken?',
		c: 'a thirty-second short',
		d: 'a rumour about broken encryption went round. this asks for the proof.',
		v: 'rsa'
	},
	{
		i: 'x-noca',
		n: 'noca',
		c: 'an explainer',
		d: 'nvidia gave away a computer-use agent. this explains it before you scroll past. the agent is theirs, the video is mine.',
		v: 'noca'
	}
];

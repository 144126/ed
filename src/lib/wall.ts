// everything that isn't a card, oldest first. one per line: name | what it is
const raw: Record<string, string> = {
	'2020': `
apexlnx|the first go at the marketplace that later became apexlinks
marketlnx|the second go at it, in python
marketlinks|the third go. simple shopping, chat with the seller
real_world_vue|learning vue by building somebody else’s app
sh7-20|an online grocery shop, from the farm to you
awcc|a school’s website, results and all
the_truth|a searchable library of religious articles
coc|the same library, rebuilt
photon|a 3d scene in the browser
apexlinks-api|the server behind it all, in flask`,
	'2021': `
x369.live|chat rooms anyone could open
xbot|a telegram bot for getting around it
gomobileautosms|sent text messages from a phone so nobody had to
hackademy|a place to learn to code together
students|a student records server
task|a to-do list where a task can live under many others
xa|flight booking, for my frontend training
learn|notes that link to each other
q|a trip planner
vweb|a react site from the same year
elite-api|a server for sign-in and payments
aw|scripts that clicked through a website for me
longrich|a page for selling longrich products`,
	'2022': `
soda|turned a school’s word documents into data
wis|the front page of a property site, by hand
near-test|a first smart contract, on near
apexquiz|a quiz app written in rust
quiz|the same idea on the web, with an assistant
call|video calls in the browser
peer-server|the small server that lets two browsers find each other
read|one word at a time, very fast, out of the king james bible
flash-reading|the same trick for any text
images|squeezes pictures, in rust compiled for the web
nft|minted a few, to see how it worked
stuff|chat, image generation and a drawer of experiments`,
	'2023': `
agro|a site for a farm
transcribe|sound in, subtitles out
srt|the server version
christian-articles|articles, searchable by meaning
search-bible|find a verse when you only remember the idea
football_predict|tried to call bundesliga matches from old seasons
wgi|an index of whatsapp groups
unimart|a marketplace for universities
beeeproject|a site for a schools programme
free|describe yourself, find people like you
embed|turns sentences into numbers
rsf|a rust tool that sorts balances
xv|rust that wrote the tweets for my video chat app
qhf|make up a character, then chat with it
svelte-utils|small parts i kept copying
paystack-utils|payments, minus the pain
redis-utils|the same, for the database
util|the same, for everything else
sveltekit-carbon-utils|and one more, for ibm’s design system`,
	'2024': `
passport|takes the background out of a passport photo and prints a sheet
fundusai|a start on an app for eye scans
jbf|a fitness tracker for windows, in c#
planb|a desktop app in rust
organizer|a desktop organiser in rust
we|a bible reader for the desktop
rps|rock, paper, scissors, straight from one browser to another
screentime|counts the hours i’d rather not count
vid_from_pics|a folder of pictures becomes a film
qdrant-actix|search by meaning, served from rust
fastembedserver|the bit that does the meaning
plug|simple shopping. meet the seller, chat, buy
fees|school fees, worked out from a spreadsheet
crypto-arbitrage|looks for the same coin at two prices
new link|an obsidian plugin that makes a linked note in one key
shift line|an obsidian plugin that moves a line up or down`,
	'2025': `
apexlinks.org|the one that finally stuck
r126|trades on gate.io, from rust
i144|the bible as numbers, so you can search it by feeling
aq|exam questions for a whole school
pictext|a picture goes in, its text comes out
tts|text to speech, in rust
gcf|a chrome extension that saves grok chats
tab data tracker|a chrome extension that shows which tab eats your data
report card|report cards for a whole class at once
student report|the version before that
school|the version after, with everybody in it
descutz|a barber’s site
taskify|small tasks, shared out
chatroom|a chat room on cloudflare’s edge
summarize vid|a youtube video in a paragraph
zia|a page for a design studio
tta|an essay with its own page
arb|the coin thing again, better
score scribe|grades and comments for teachers`,
	'2026': `
beee|a site for a chess championship in schools
vorte|a streetwear shop
sinc|tap on the beat, cut on the beat. a video editor in the browser
beat edits|the python version that came before it
tweet-bot|posts so i don’t have to
18|talk to your notes, out loud
ve|runs a youtube channel
ver|the literal bible, searched by meaning
mt5 experts|trading robots, written in mql5
line|draws support and resistance on a chart
gold data|pulls gold prices out of metatrader, for training
replace|swaps a space for one that looks the same
tldr|anything long, made short. comes with an extension
kekong|a shop for an author’s books
igt|lets an ai post to instagram and linkedin
hogan and crown|a law firm’s site, rebuilt
the textboard|a board where nobody has a name
evac.ng|a site for an accounting firm
wounds to wings|web pages for an author’s book
skills|instructions i’ve written for ai agents
cvk|drives an obsidian canvas from the keyboard
dotfiles|my computer’s settings
pi-config|my agent’s settings
flux|a picture generator
min|a very small ai agent, in rust
ind9|a trading indicator that thinks it’s clever
dump|a page for sharing odds and ends
jot|write by talking, then edit by talking
grow|a youtube channel that posts itself
hitcut|every hit in a song on a timeline, next to the video
tint|swaps one word for a better one
sift|search your notes by meaning, on your own device
zai|a site that answers its own questions
runa|send someone to run an errand, with a wallet inside
want|a list of things i want
claude-pareto|the best claude for the money, on one chart
x-saver|saves a post, then tells you what it said
search|every bit of research i’ve done, kept
the scanner|watches prices and shouts
class|a patient tutor for kids
here|a whole ai in one tab. 229 mb, no server
ink|a language model i run on borrowed graphics cards
evmail|a small inbox
tori|a trading coach that has to show its work
ptr|sends old addresses to new ones
subq-proxy|one door in front of a pile of api keys
delphi|calls whether bitcoin goes up in the next five minutes
eddie|an ai agent in a box it can’t get out of
iri|a second box
webhook router|one payment, sent to the right app
elder|asks a wiser model before doing something silly
models|which ai to use, in one table
write|fixes writing without changing the voice
ctrldraw|hold ctrl and move to draw
duo5|practise sending money without sending money
sfc drill|questions to drill the night before an exam
say|an android app that reads things out
rope for android|the notes, in your pocket, in rust
bet|a prediction market with play money
bookflow|a bot that trades one market on paper
markout|can a small account beat the fees? tested with no money
candle9|reads 144 tiny candles and guesses the next nine
cadence|a chat page for a model i host
dub|every reply in two voices at once. pick one
live voice|call an ai from the browser
jabber|models raised on jabberwocky. blim came out of this
fns|can fractals shrink a model better than plain rounding?
flowbot|watches which way a market leans. paper only
fl|a freelance marketplace with no bidding`
};
export const wall = Object.entries(raw).map(([y, t]) => ({
	y,
	l: t
		.trim()
		.split('\n')
		.map((x) => x.split('|') as [string, string])
}));
export const total = wall.reduce((n, y) => n + y.l.length, 0);

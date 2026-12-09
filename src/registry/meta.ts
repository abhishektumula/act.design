export const categories = ["Controls", "Actions", "Text", "Motion", "AI"] as const;

export type Category = (typeof categories)[number];

export type RegistryItem = {
  slug: string;
  name: string;
  category: Category;
  description: string;
  deps: string[];
  isNew?: boolean;
};

const M = "motion";
const L = "lucide-react";
const V = "class-variance-authority";

export const registry: RegistryItem[] = [
  // Controls
  { slug: "dial", name: "Dial", category: "Controls", description: "A rotary knob with a lit scale, knurled rim and real detents. Drag, scroll or use the arrow keys; Shift for fine control, double-click to reset. A level tone runs the scale blue to green to red like a volume meter, and past the danger point the glow pulses red.", deps: [M, V] },
  { slug: "dial-gallery", name: "Dial Gallery", category: "Controls", description: "A wheel of names beside a picture, with no dial drawn: just the names, set on a gentle curve like a drum seen edge on. The chosen one points at the image in [ brackets ] while three or four a side fade and blur as they turn away. Scroll, drag, use the arrow keys or click a name. Every turn pops the frame and the new image opens over the old one, as an iris from the names, a wipe in the direction you turned, or a soft fade. Image side, spacing, curve, depth, brackets and their colour are yours to set.", deps: [M] },
  { slug: "value-bar", name: "Value Bar", category: "Controls", description: "A value as a bar you drag, the way settings panels want it: label and readout inside, a fill that follows the thumb on a spring and fine ticks along the way. Pull past either end and the bar stretches before it lets go; double-click puts it back. Name stretches of the range and the name under it changes as you go.", deps: [M] },
  { slug: "fader", name: "Fader", category: "Controls", description: "A slider drawn as a ruler. Ticks swell around the thumb like a magnifier and pulling past either end stretches it on an elastic.", deps: [M] },
  { slug: "segmented-control", name: "Segmented Control", category: "Controls", description: "A raised cap that glides between options and sinks a touch under your finger. Full arrow-key support.", deps: [M, L, V] },
  { slug: "stepper", name: "Stepper", category: "Controls", description: "A number field whose digits roll in the direction you count. Hold to repeat with acceleration; hit a limit and it shakes its head.", deps: [M, L] },
  { slug: "code-input", name: "Code Input", category: "Controls", description: "A one-time-code field. Digits rise into their slots behind a blinking caret, paste and SMS autofill fill it in one go, and on the last digit it checks: a ripple while it waits, a pop when it passes, a shake and clear when it doesn't.", deps: [M, L] },
  { slug: "compare-slider", name: "Compare Slider", category: "Controls", description: "Two views of one thing split by a divider you drag: before and after, light and dark, old and new. It takes anything, an image or a live component. The divider bends with the speed you move it, the views smear with motion blur as they go, and when you let go they glitch for a beat: bands tear sideways and the colour splits before it snaps clean. Click anywhere to glide it there, or use the arrow keys.", deps: [M, L] },

  // Actions
  { slug: "button", name: "Button", category: "Actions", description: "A pill call to action in two tones. Glass is clear: what sits behind shows through and bends at the rim like light through a lens, splitting faintly into colour at the edges, with a bright edge, a highlight across the top and a glint that crosses on hover. Gloss is a lit lozenge in any accent colour, glossy on top and deep underneath, with a soft glow. Bind a hotkey and the key is printed inside it, and pressing it on the keyboard clicks the button.", deps: [M, L, V] },
  { slug: "capsule-button", name: "Capsule Button", category: "Actions", description: "A button in a glass capsule: a frosted pill with a lit top edge and a hairline rim. Now and then a soft strip of colour passes through it behind the label and the rim lights up where it crosses. Hover sends a strip through at once while the capsule lifts and a trailing icon nudges forward; press and it sinks. Four sizes, a leading or trailing icon, a palette or your own colours.", deps: [L], isNew: true },
  { slug: "hold-to-confirm", name: "Hold to Confirm", category: "Actions", description: "For actions that deserve intent. A fill sweeps across and inverts the label; let go early and it springs back with a shake.", deps: [M, L, V] },
  { slug: "command-palette", name: "Command Palette", category: "Actions", description: "A keyboard-first command menu with fuzzy filtering, groups and shortcuts.", deps: [M, L] },
  { slug: "trash-bin", name: "Trash Bin", category: "Actions", description: "Delete by hand. Hold a file and the sheet crumples into a ball under your finger; drag it over the bin and the rim lifts to meet it, let go and it drops in with a wobble. Miss and it rolls home and smooths back out. Delete on the keyboard throws it in an arc. The bin is a wire-mesh can you can see the crumpled files through; Empty flings them all into the corner of the screen, where they burn away to a little heap of ash.", deps: [M] },

  // Text
  { slug: "typeset", name: "Typeset", category: "Text", description: "A headline that is made in front of you. The words type in behind a blinking caret, then a cursor glides over and clicks them into a design-tool selection, takes the corner handle and drags the text up to full size with the scale read out beside it, and lets go. Plays once as it scrolls into view; with reduced motion it simply arrives finished.", deps: [M] },
  { slug: "text-focus", name: "Text Focus", category: "Text", description: "Text you read by pointing. Every word sits blurred until the pointer finds it: that word sharpens and a frame glides over to hold it, reshaping to fit each word, so the line gives itself up a word at a time. Corner marks like a viewfinder, or a design-tool selection with handles. Blur, dimness, colour and a memory that leaves read words half clear are yours to set; the arrow keys do the same from the keyboard.", deps: [M] },
  { slug: "wordmark", name: "Wordmark", category: "Text", description: "An icon and a word set as one lockup, for a product name, a section mark or a logo. The icon is sized from the type, so the pair scales together from a nav item to a poster, and takes your accent colour. Five icons come drawn in, each with a small motion of its own: a click with flashing rays, a twinkling spark, a flickering bolt, an orbiting moon and a sound wave, on hover, on a loop or still. Size, weight, spacing, font and a solid or soft tile are yours to set; any other icon works too.", deps: [], isNew: true },
  { slug: "badge", name: "Badge", category: "Text", description: "A label in a glass capsule: a frosted pill with a lit top edge and a hairline rim. Every few seconds a soft strip of colour passes through it behind the text, and the rim lights up in the same colours where the strip crosses. Give it a leading label for a two-part badge, pick a palette or your own colours, set the pace and stagger neighbours so they pass one after another. With reduced motion the strip holds still.", deps: [], isNew: true },
  { slug: "layer-text", name: "Layer Text", category: "Text", description: "Bold type where every letter is its own layer. Point at one and it turns to a clean outline and takes a design-tool selection: a hairline frame hugs its ink with a square handle on each corner and its size underneath, and as you move along the word the frame glides from letter to letter, reshaping to fit each one. Size, weight, tracking, outline, padding, handles and colour are all yours to set.", deps: [M] },

  // Motion
  { slug: "burst", name: "Burst", category: "Motion", description: "Everything spreading out of a single point. Rings of cards are thrown from the centre in every direction, growing as they travel while the gaps between them widen, then fade at the edges and are thrown again. Point at it to hold it still. Rings, cards per ring, speed and card size are yours to set.", deps: [M] },
  { slug: "card-stack", name: "Card Stack", category: "Motion", description: "A deck you deal by hand. Fling the top card and it tucks itself under the pile while the rest rise to meet you.", deps: [M, L] },
  { slug: "number-ticker", name: "Number Ticker", category: "Motion", description: "Numbers that arrive at speed. When the value changes every digit from the first one that moved races up through the count, smeared sideways with motion blur and trailing afterimages, then locks in one at a time from left to right with a spark.", deps: [M] },
  { slug: "drift-canvas", name: "Drift Canvas", category: "Motion", description: "An endless canvas that drifts one way, like a marquee in two dimensions: sideways, up, down or on any diagonal. Grab it and move it anywhere; let go and it carries on with momentum, then eases back into its drift. Only the cards on screen are rendered, so it costs the same however long it runs.", deps: [M] },
  { slug: "infinite-grid", name: "Infinite Grid", category: "Motion", description: "A canvas that goes on forever in every direction. Drag it and it carries on with momentum, scroll it with a trackpad or step it with the arrow keys. Only the cells on screen are rendered, staggered like bricks so the same item rarely sits beside itself.", deps: [M] },
  { slug: "focus-canvas", name: "Focus Canvas", category: "Motion", description: "A camera that tours an endless canvas on its own. It rests on one card, sharp and centred while everything around it goes soft, then pulls back, crosses the canvas in one smooth arc and closes in on the next. The blur and the sharpening follow the zoom, so they always happen together.", deps: [M] },
  { slug: "timeline", name: "Timeline", category: "Motion", description: "Milestones on a line that rises into a hill under the one you are on. Move the cursor along it or scroll over it and the hill follows, while the card for the nearest milestone pops up over the peak; let go and it settles there. Touch drags it and the arrow keys step it. The line is a gradient you choose, rainbow by default, and at either end the wheel hands the page back.", deps: [M] },
  { slug: "folder-card", name: "Folder Card", category: "Motion", description: "A folder you can peek into. Hover or focus it and the front flap tips open while the papers inside slide up and fan out. Tap toggles it on touch screens.", deps: [M] },
  { slug: "prune-reveal-animation", name: "Prune Reveal Animation", category: "AI", description: "An AI image that arrives by being pruned into view. While the model works the frame pulses with the prompt; when the image is ready the surface is touched at a random spot and burns away from there along a path of its own, never the same twice, with a soft glowing edge, the picture heating orange ahead of it and embers and ash rising off it. Regenerate and the pulse fades back in over the old image.", deps: [M] },

  // AI
  { slug: "orb", name: "Orb", category: "AI", description: "A fluid orb drawn by a small WebGL shader: colour folds through itself like ink in water. Idle, listening, thinking and speaking each flow differently and melt into one another. Liquid and halo variants, and it reacts to real microphone input.", deps: [M, L] },
  { slug: "bot-avatar", name: "Bot Avatar", category: "AI", description: "Six fuzzy creatures to stand in for your bots: an orb, a bean, a block, a cloud, a flame and a mop, each drawn in code from thousands of hairs with glossy button eyes. Three states, each played in character: resting sags and breathes with drifting z's; active has a personality, bouncy, focused, precise, floaty, intense or shy; working shows the job, thinking, searching, syncing, writing, on a call or replying. Only the creature's outline is the hit area: its eyes follow the pointer, it reacts in its own way on hover, and a click, Enter or Space pokes it into its own reaction. Canvas drawn, no dependencies.", deps: [], isNew: true },
  { slug: "thinking-orb", name: "Thinking Orb", category: "AI", description: "A small orb of dots to put where a spinner would go while an assistant thinks. Nine states, each its own choreography: working tumbles a knot in 3D with light running along it, searching scans a turning globe, solving snaps loose dots into place, listening sweeps arcs of sound into a core that flares as each one lands, connecting passes packets between nodes, weaving braids three strands, composing types out lines, breathing swells and shaping runs through eleven outlines, from heart and star to infinity and crescent, its corners glowing. Switching state morphs every dot to its new place. Tuned separately for a chat avatar at 64px and inline text at 20px, with light and dark tunings, a speed and a pause. Canvas drawn, no dependencies.", deps: [], isNew: true },
  { slug: "prompt-input", name: "Prompt Input", category: "AI", description: "An agent composer with model, effort and access pickers, attachments, auto-growing textarea and a send button that morphs into stop.", deps: [M, L] },

];

export function getItem(slug: string) {
  return registry.find((item) => item.slug === slug);
}

export function getNeighbours(slug: string) {
  const index = registry.findIndex((item) => item.slug === slug);
  return {
    prev: index > 0 ? registry[index - 1] : undefined,
    next: index < registry.length - 1 ? registry[index + 1] : undefined,
  };
}

/** Packages every component and block needs on top of React. */
export const baseDeps = ["clsx", "tailwind-merge"];

export function installCommand(deps: string[], code?: string) {
  const all = [...new Set([...deps, ...baseDeps, ...(code?.includes("class-variance-authority") ? ["class-variance-authority"] : [])])];
  return `npm i ${all.join(" ")}`;
}

/* ---------------------------------- blocks --------------------------------- */

export const blockCategories = ["Hero", "Bento", "Features", "How it works", "Pricing", "Social proof", "Status", "Conversion", "Utility"] as const;

export type BlockCategory = (typeof blockCategories)[number];

export type BlockItem = {
  slug: string;
  name: string;
  category: BlockCategory;
  description: string;
  deps: string[];
  /** Registry components this block imports from `@/components/ui`. */
  uses: string[];
  isNew?: boolean;
};

export const blocks: BlockItem[] = [
  { slug: "hero-monitor", name: "Sales Intent Hero", category: "Hero", description: "A hero for a sales tool, built around a live account dashboard. Its chart tracks buying interest, and when an account turns hot, a call card appears and becomes a booked meeting. Plays while on screen; with reduced motion it shows the booked meeting.", deps: [M, L], uses: ["button", "stepper"] },
  { slug: "hero-horizon", name: "Horizon Hero", category: "Hero", description: "A hero for an online store, with a sales chart under the headline. Each city's orders are drawn as a ridge, so busy hours stand out as peaks and the headline names the busiest one. Hover a ridge or use the arrow keys to explore, and switch between 24 hours, 7 days and 30 days.", deps: [M, L], uses: ["button", "segmented-control"] },
  { slug: "hero-sweep", name: "Radar Hero", category: "Hero", description: "A hero for a social listening tool, built around a radar that shows where people are talking about you. Each sweep updates the map and the mentions feed, and a rising city appears as a trending alert. With reduced motion it shows the alert, still.", deps: [M, L], uses: ["button", "stepper"] },
  { slug: "hero-sky", name: "Sky Hero", category: "Hero", description: "A hero set on an animated sky that moves from dawn to noon, dusk and night on its own. Drag across it to change the time of day; the headline shows the current time and the text stays readable in every light. Drawn in code, with no images.", deps: [M, L], uses: [] },
  { slug: "hero-dunes", name: "Dunes Agent Hero", category: "Hero", description: "An AI agent hero over a field of dunes in black and white drawn by a WebGL shader: the ridges roll toward you like slow waves and fade into the page at the foot. The agent's desktop app stands in the sand, its lower edge dissolving into the page: a request, a moment of thinking, steps ticking off with the tool each used, a short write-up with the drafts attached, and Review or Send all. The buttons have real depth, with a highlight and a shade inside.", deps: [M, L], uses: [], isNew: true },
  { slug: "hero-curl", name: "Curl Bots Hero", category: "Hero", description: "A minimal hero for a bot subscription over a wave of celadon and persimmon drawn by a WebGL shader: it curls in from the left on load and keeps rolling to the right. One solid panel sits on the wave, the plan with its bots switching on one after another. Everything is flat colour given depth by shadows and inner shadows: buttons, bot faces and toggles.", deps: [M, L], uses: [], isNew: true },
  { slug: "bento-focus", name: "Meeting Bento", category: "Bento", description: "A six-tile feature grid for an AI meeting notes app. Each tile shows one feature with a small animation: shortcuts, live transcription, speaker tracking, action items, privacy and search.", deps: [M, L], uses: [] },
  { slug: "incident-flow", name: "Agent Run", category: "How it works", description: "A how-it-works section that follows a coding agent as it fixes a bug in four steps: reproduce, find, fix and merge. A progress line fills as each step completes. Click a step to jump to it, or press R to replay.", deps: [M, L], uses: ["stepper"] },
  { slug: "feature-bots", name: "Bot Bento", category: "Features", description: "A dark feature bento for a team of bots. Every card is the same quiet frame, title and copy at the top and a fragment of the product running off its foot, acting the feature out while on screen: a bot ticking off renewals unasked, two bots handing work over in a channel, a bot offering to make a habit routine as a cursor says yes, the whole cast of bots bobbing on one plan, a live call with a moving waveform, and an activity log that keeps filling in.", deps: [M, L], uses: [], isNew: true },
  { slug: "feature-agent", name: "Agent Features", category: "Features", description: "Three features for an AI agent in black and white, each acted out by a small line drawing over a faint dot grid: a plan that branches before one path through it lights up, the agent reaching out to one tool at a time, and an action that waits until a cursor approves it and it's stamped. Made to sit under Dunes Agent Hero.", deps: [M, L], uses: [], isNew: true },
  { slug: "feature-illustrations", name: "Illustrated Features", category: "Features", description: "Three feature cards for a shared workspace, each with a small illustration that animates on hover or tap: files fanning out of a folder, teammates' cursors in a shared design, and a stack of saved versions.", deps: [M], uses: [] },
  { slug: "feature-rack", name: "Wiring Features", category: "Features", description: "A simple feature section for an AI support agent: three features beside a diagram showing how your channels connect to the agent and the agent to your tools, with pulses of light travelling along the lines.", deps: [M], uses: [] },
  { slug: "pricing-meter", name: "Blueprint Pricing", category: "Pricing", description: "A three-plan pricing table styled like a technical drawing. Switch between monthly and yearly billing, and the recommended plan is highlighted with a light moving around its border. A row below covers larger teams.", deps: [M, L], uses: [] },
  { slug: "testimonials-deck", name: "Testimonial Deck", category: "Social proof", description: "A customer quotes section shown as a deck of cards you can swipe through. Each card leads with the result the customer got, next to an overall review score and customer names.", deps: [M, L], uses: ["card-stack"] },
  { slug: "cta-check", name: "Trip Search CTA", category: "Conversion", description: "A closing call to action for an AI travel app, set on photographs of sky and cloud. Type your home city and it suggests four upcoming weekend trips as boarding passes, with a button to book. Opens on an example search, and every photo can be replaced.", deps: [M, L], uses: [] },
  { slug: "not-found", name: "Not Found", category: "Utility", description: "A 404 page that helps people find their way. It searches the site for the missing address, then suggests the closest page that exists, ready to open with Enter. Plain links below lead back to the main sections.", deps: [M, L], uses: [] },
];

export function getBlock(slug: string) {
  return blocks.find((b) => b.slug === slug);
}

export function getBlockNeighbours(slug: string) {
  const index = blocks.findIndex((b) => b.slug === slug);
  return { prev: blocks[index - 1], next: blocks[index + 1] };
}

# Reger

Reger is a node-based music table that runs in the browser. Drag sound nodes onto the canvas and they wire themselves to the master output in the center. Open a node to edit its loop in a sequencer. It's inspired by the Reactable and by rotor-style circular sequencers.

Everything runs in one page with the Web Audio API: no build step, no server-side code and no dependencies beyond two Google Fonts.

## Features

- **Drums**: a kit of 15 synthesized 909-style voices: kick, snare, clap, rimshot, hi-hats, ride, crash, toms, cowbell, shaker, tambourine and conga. Each voice has its own step sequencer with velocity and per-step chance.
- **Instruments**: ten synths and samplers modeled on Ableton Live's, each with its settings on its Device page.
  - **Drift**: two oscillators and noise. Oscillator 1 is sine, triangle, shark tooth, saturated, saw, pulse or rectangle, with a shape control. Oscillator 2 is sine, triangle, saw or rectangle, with octave and detune. A 12 or 24 dB filter with its own envelope.
  - **Analog**: two oscillators (sine, saw, rectangle or noise) with octave, semitone and detune. A lowpass, highpass or bandpass filter with its own envelope.
  - **Operator**: FM synthesis with four operators (A to D) in six routings, each with a frequency ratio and level, plus a modulation envelope and a filter.
  - **Wavetable**: two wavetable oscillators (Basics, Harmonics, Formant or Digital) with position, Classic or Shimmer unison, and a filter with its own envelope.
  - **Meld**: two engines, each one of Basic Shapes, Swarm Saw, Harmonic FM, Square Sync or Bitgrunge, with two macros, and a filter.
  - **Simpler**: plays one sample across the keyboard, in Classic or One-Shot mode, with start, length, loop, root note, transpose and a filter.
  - **Sampler**: maps several samples to key zones, each with a root, low and high key. A filter with its own envelope, and an LFO to pitch and filter.
  - **Collision**: a mallet striking a resonator: beam, marimba, string, membrane, plate, pipe or tube, with decay, material, brightness and inharmonics.
  - **Tension**: a string played by a bow, hammer or plectrum, with damping, inharmonics and a piano, guitar, violin or generic body.
  - **Electric**: an electric piano, with mallet, tine, damper and pickup controls.

  Every instrument has an amp envelope (except the physical models: Collision, Tension and Electric) and Volume, Pan, Send A and Send B knobs. Drift, Analog, Operator, Wavetable and Meld can also play mono with glide. Velocity sets how loud each note is, and how far the filter envelope opens on instruments that have one. Any drum pad can use an instrument in place of its Drum Synth.
- **Clips**: each instrument has a piano-roll clip. Pick a root, an octave and one of ten scales (Minor, Major, Dorian, Phrygian, Mixolydian, Harmonic minor, Minor pentatonic, Major pentatonic, Blues and Chromatic), and notes stay in the scale. Stack notes on one step for chords. Set the grid to 1/8, 1/16 or 1/32 notes and the loop to 1 to 8 bars, and edit each note's length, velocity and chance.
- **Instrument and drum screens**: the bottom bar has Close, then Play/Stop (the same button as the controller's), the pencil and the Clip and Device tabs. The **S** button at the top left solos the instrument or drum: while any sound is soloed, only soloed sounds play (tap S again to unsolo). In the linear view the clip stays where you scrolled it while the playhead moves; it doesn't scroll to follow it. A clip never leaves empty space: when its bars are too few to fill the screen width, its steps get wider until they do.
- **Samples**: six built-in samples (Kalimba, Felt Keys, Vox Ah, Glass, Brass Stab and Warm Pad), plus your own audio files, which Simpler and Sampler can play. Your files are saved in the browser.
- **Returns**: as in Live, the master has two return tracks, A (reverb) and B (delay). Every sound has Send A and Send B knobs in its Device page that set how much of it goes to each return, after its own effects. Double-tap the master to set the reverb's decay and level, and the delay's time (1/16 to 1/4 note, following the tempo), feedback and level. Modulators and the controller's knobs can drive the sends too.
- **Effects**: effects are nodes too. Add one from the library and drop it on a wire, and it processes what flows down that wire.
  - **Where they act**: on the main canvas, each wire runs from a node to the master, so an effect there processes the whole node. Inside a node, each wire runs from one sound to the node's center, so an effect there processes just that sound. An effect that isn't on a wire does nothing and shows as an outline.
  - **Order**: effects on a wire run in order from the sound toward the master. Drag the middle of a wire to insert, move or reorder effects. MIDI effects always go before audio effects, as in Live.
  - **Editing**: tap an effect to bypass it, double-tap it for its settings. Each has a Mix amount. Drag it to the bottom bar to remove it.
  - **FX chains**: drop one effect onto another to merge them into a chain. Open the chain to see its effects on a ring, and drag one off the ring to split it out.
  - **Audio effects**: 45, modeled on Live 12's, including some of the Max for Live devices in Live 12 Suite.
    - Dynamics: Compressor, Glue Compressor, Multiband Dynamics, Drum Buss, Limiter, Color Limiter, Gate, Re-Enveloper
    - EQ and filters: EQ Three, EQ Eight, Channel EQ, Auto Filter
    - Distortion: Saturator, Overdrive, Pedal, Amp, Cabinet, Dynamic Tube, Roar, Erosion, Redux, Vinyl Distortion
    - Delay: Delay, Echo, Filter Delay, Grain Delay, Gated Delay, Vector Delay
    - Reverb: Reverb, Hybrid Reverb, Convolution Reverb
    - Modulation: Chorus-Ensemble, Phaser-Flanger, Auto Pan-Tremolo
    - Pitch and spectral: Shifter, Pitch Hack, PitchLoop89, Spectral Blur, Spectral Resonator, Spectral Time
    - Other: Beat Repeat, Corpus, Resonators, Vocoder, Utility
  - **MIDI effects**: 7, which change the notes before they reach the sound.
    - Arpeggiator: up, down, up-down or random, at 1/32 to 1/4 notes, with gate and steps.
    - Chord: adds up to three notes, each up to 24 semitones up or down.
    - Scale: moves notes onto a root and scale.
    - Note Length: sets every note's length, from 1/32 note to 1 bar.
    - Pitch: transposes by up to 48 semitones.
    - Random: randomly shifts the pitch of some notes.
    - Velocity: reshapes velocity with drive, an output range and randomness.
- **Modulators**: six modulators modeled on Live 12's. Each one can drive up to 8 settings on nodes, effects or the master volume, each with its own amount, which can be negative.
  - **LFO**: sine, triangle, saw up, saw down, square, random or wander waves, in Hz or synced to the tempo (1/16 note to 8 bars), with depth, offset and phase.
  - **Shaper**: loops a 16-point shape you draw, in Hz or synced to the tempo.
  - **Envelope Follower**: follows the volume of a node or the master, with gain, rise and fall.
  - **Envelope MIDI**: an ADSR envelope started by each note a node plays, scaled by velocity.
  - **Shaper MIDI**: plays a drawn shape from each note, once or looped.
  - **Expression Control**: turns each note's velocity or pitch, or a random value, into a setting, with min, max and curve.

  Effects and master volume follow a modulator continuously. Instrument settings take the modulated value when each note starts.
- **Library drawer**: opened from the library button in the toolbar. A tap outside it closes it; dragging or pinching the table leaves it open. Dragging a sound or effect up or down scrolls the list at first, so a ring around the item fills while you hold it: once the ring is full, drag it in any direction to pick it up.
- **Drum rack**: the first item in the Drums library. Tap it or drag it onto the table to add a drums group with a ready kit: kick, clap, rim, closed and open hi-hat and crash, already playing a groove.
- **Groups**: a node that holds several sounds, like the Drums node, is a group, as in Live. Open one to see its sounds wired to its center. Its sounds sit evenly spaced on a circle: when you drag one to a new spot, add one or remove one, the rest spread out evenly again, keeping the dragged sound where you put it around the circle. While you're inside, the top bar shows the group's name with a settings button on the right, and the scenes bar hides. A bottom bar holds Close (which takes you back to the table) and a knob button, with the toolbar floating above it.
  - The **settings button** opens and closes the group's settings: **Name** and **Color** rename the group and recolor its node, and **Channel** puts every sound in the group on one controller channel.
  - The **knob** opens and closes the group's mixer and macros:
    - **Mixer**: Volume, Pan, Send A (reverb) and Send B (delay) for the whole group, after its effects.
    - **Mute** and **Solo**: solo one or more groups to hear only them.
    - **Macros**: four knobs. Map each to up to 8 settings of the group's sounds, each with its own amount, to turn them all at once.
- **Arrangement**: loops of 1 to 8 bars (new sounds, groups and drum racks start at 1 bar), swing grooves, quantized launching, and scenes with their own tempo.
- **Projects**: work autosaves as you go, and you can keep several projects. Demo projects open as your own copy: Downtempo (A minor, 90 BPM: swung drums with a Drum Bus on the kick, and a Drift bass through overdrive, delay and reverb, its overdrive gated by an LFO), Botanica (generative ambient) and Techno.
- **Export**: download a project as MIDI, as an Ableton Live Set (`.als`, Live 12.4 or later), as a DAWproject file (Bitwig Studio, Studio One, Cubase 14 or later), or as the Reger project itself in JSON. The JSON option has **Download .json** and **Copy JSON** (copies the text; where the browser doesn't allow the clipboard, the text shows selected in a box to copy by hand). It holds everything in the project (tempo, groups, sounds and settings, clips, effects, modulators, macros, scenes) with the app name, a format number, the project name and when it was saved. It's a backup: Reger can't open it again yet.
- **Beat bar**: a thin bar of four segments, one per beat of the bar, just under the top bar on the table, in a group and in the controller (in landscape, where the top bar is a side column, it runs down its edge). While playing, a tiny needle moves through it and the segment it's in lights up (beat 1 in amber), so you can see where each beat starts and ends.
- **Controller**: an on-screen controller, opened from the toolbar button next to Play. It has three sections, and each one plays the sounds on a channel you pick.
  - **Pads**: on a drums channel, pads play the kit's voices, each showing its voice's icon, dimmed for voices that aren't on the table. On an instrument channel, they play the notes of its scale and show the instrument's icon. Two banks of 8 (A and B). Pads play at velocity 100, or 127 with Full level on.
  - **Keys**: a piano keyboard of 13 keys in portrait and 25 in landscape, with octave − and +. Scale lock disables the keys outside the instrument's scale. The **highlight** button (a small staircase, next to Scale lock) opens a drawer with two menus: a **note** and a **scale or chord** built on it (scales: major, natural, harmonic and melodic minor, major and minor pentatonic, blues; the seven modes; chords: major, minor, diminished, augmented, sus2, sus4, dominant 7th, major 7th, minor 7th, half-diminished, add9, power chord; or Off). The note lights green and the rest of the scale or chord amber, in every octave, and the button turns on while a highlight is set. It's only a guide: every key still plays (Scale lock still greys out the instrument's own scale). Lessons start without a highlight.
  - **Knobs**: 8 knobs for the first sound on the channel. Drag a knob up or down to change it, or tap it to choose which device setting it controls. Reger remembers your choice for each sound.
  - **Channels**: like MIDI channels, numbered 1 to 16. Every drum node and instrument gets one: drums from channel 10, instruments from channel 1. Sounds that share a channel play together. Change channels in the controller, from a node's long-press menu, in a group's settings (which moves every sound in the group to one channel) or in an instrument's settings.
  - **Layout**: a toggle button at the top right switches between two layouts. One controller at a time, the default, shows one section full size, with tabs: 16 knobs, 16 pads or two rows of keys. All controllers in one screen shows knobs, pads and keys together, with one row of 4 knobs and 1–4 and 5–8 tabs to switch rows.
  - **Record**: starts playback if it's stopped, and writes what you play into the clips while the loop runs. Drum hits land on the nearest step. Instrument notes keep their length and snap to the nearest note in the scale, replacing any note at the same step and pitch.

  The controller is touch only: it doesn't take input from a hardware MIDI keyboard.
- **Learn**: guided lessons, opened from the book button in the top bar. Each chapter card shows its progress and stars, and its play button resumes at your next lesson. Tap a card to see its map: a path of lessons that unlock one after another, each with up to 3 stars. While a map is open, **All chapters** in the bottom bar goes back to the cards. Each lesson starts from the app's default view (zoom, editor and controller tabs, octave and bank), and your own view comes back when you leave.
  - **Only what the lesson asks**: during a lesson, the screen only responds to the lesson's own bubble and bar and, while a task is waiting, to its highlighted targets (and highlighted controller keys or pads; for drum steps, the whole step row). Highlights that only explain something don't respond. Everything else ignores taps, scrolls and the mouse wheel. The page itself doesn't scroll or zoom (no pinch, double-tap zoom, text selection or long-press menu), only one finger counts at a time, and keyboard shortcuts are off. When a task asks you to tap something, a tap somewhere else counts as a mistake.
  - **Lessons** point at buttons, talk in speech bubbles and wait for you to do it: tap a button, set the steps of a beat, change the tempo, drag an effect onto a wire or turn a knob. Drags are shown with a moving gesture; taps are not, so nothing covers what to read. Piano keys, drum steps and the piano roll light up themselves in a pulsing amber instead of getting a ring; a step stops pulsing once it's on. When a lesson asks for notes in a clip, it turns the pencil on first, since without it a tap scrolls the clip. Opening a group, an instrument or a modulator always asks for a double-tap. Taps outside the target are blocked while a lesson waits for one.
  - **Tempo cue**: in timed tapping tasks, the pad to tap fills up over the beat before the one it's expected on next and turns solid amber on that beat, and the other pads glow softly whenever their sound plays (the kick pad on every kick). The bubble shows a count along the bar (1 2 3 4, or 1 & 2 & 3 & 4 & for eighth notes) with the beats to tap marked and the current beat lit.
  - **Listening**: some lessons check what you play on the controller: keys or pads in order or in any order, copying a phrase the lesson plays first (Hear again replays it), or hitting a pad in time on a given step of the beat.
  - **Wavelings**: the lesson guides are Wavelings, creatures made of waves, drawn in by grooves and vibes, who get goosebumps when music plays and talk in fun music expressions. Sine is warm, cute, calm and confident (he); Triangle is cute, shy and unsure of himself; Saw up is happy, radiant and confident; Saw down is warm but tired, with a teenage "whatever…"; Square is funny, with a weird sense of humour and silly faces; Random has an identity crisis, is unpredictable and afraid of breaking things, but is very strong. A lesson can name its own Waveling (First Beat is Sine's); otherwise it's the one chosen in the character maker. At the end of every lesson, the Waveling makes a personal comment in their own voice before the lesson-complete card; the lesson already counts as done at that point.
  - **Character**: a little guide talks in a wobbly speech bubble. The bubble and the character move out of the way of highlighted areas, words never break across lines, and while a lesson waits for you, taps pass through the bubble to what is underneath. Its text types out letter by letter with a blippy voice (tap the bubble to show it all; set the voice's volume, or turn it to zero, in the character maker), and the character (by default Sine, a pink sprite) floats with its legs dangling, blinks and looks at what's highlighted, changes its eye expression with the script (a step can set `face`; otherwise cheers, exclamations and questions pick one) and with what happens (skeptical after a mistake, happy when a task is done, surprised on a skip, sleepy then blank when a task waits a long time), falling back to the character's idle eyes, and its outline ripples and swells with the music while it plays.
  - **Moving between steps**: when the guide waits for you to read on, an amber **Continue** button floats just below the speech bubble's bottom-right corner. The bubble has no arrows: tasks are done, not skipped. There's no bar at the top during a lesson; a small secondary **Skip** button floats on the right just under the top bar (under the beat bar, or under an editor's header). Pressing it asks for confirmation, with a sad Sine, that the lesson's progress will be lost: **Keep going** returns to the lesson, **Skip** leaves it for the lesson map.
  - **Help**: after a mistake or a pause, a hint appears, then a Show me button that plays the gesture. It floats below the bubble. Mistakes lower the stars.
  - **Lessons build on each other**: within a topic, each lesson starts from the setup the previous one created, and the music keeps playing through the lesson's end and into the next. Going straight to the next lesson keeps the table as it is; starting it later from the map loads the setup the previous lesson ended with (saved in the browser). Going back a step replays the lesson from the setup it started with. Leaving lessons stops the music.
  - **Lesson projects**: the first lesson of a topic starts from a built-in project that's never listed with your projects. Nothing a lesson does is saved, and your own canvas comes back when you leave, even after a reload.
  - **Reger tutorial**: one lesson for now, under a topic card showing its progress and stars:
    1. **First beat**: First Beat (show, don't tell: Sine says hi, and from an empty table at 90 BPM you add a Kick from the library while the beat bar's needle counts 1 to 4, light its steps on every beat as it loops, then answer it with a Snare on 2 and 4; each idea gets its name, four on the floor ("It gives me goosebumps"), backbeat, group, tempo, only after you've heard or seen it. You drag the Snare onto the Kick and open the node to find both inside, then push the tempo to 110).
  - **Music theory**: 31 lessons played on the controller, in seven topics:
    1. **Rhythm** (pads): Feel the pulse, The backbeat, Eighths and sixteenths, Off-beats, Call and response.
    2. **Note length & rests** (keys): Hold it, Rests, Short and long (legato and staccato), Read and play.
    3. **Solfège**: Do Re Mi, Echo, Movable Do, Dictation.
    4. **Scales**: Half and whole steps, The major scale, Major from G, The minor scale, Missing note.
    5. **Chords**: Stack thirds, Major or minor, Chords from the scale, A progression, Inversions.
    6. **Pentatonic**: Black keys only, Major pentatonic, Minor pentatonic, Licks.
    7. **Modes**: Same keys, new home, Colour notes, Bright to dark, Name the mode.
  - **Theory exercises** work like a language app: each lesson is a short run of exercises, one at a time. An exercise asks for something, often shows it first (keys and pads light amber as they sound, or stay dark for ear training; a round speaker button floating under the bubble plays it again), then gives you one try. Keys count from the moment an exercise appears, even while it's still being played to you; only rhythm and note-length exercises play through before your turn. A right answer flashes the key green and cheers; a wrong one flashes it red, says what went wrong, then shows and plays the right answer in amber. Either way **Continue** moves on, and a missed exercise comes back once at the end. Kinds of exercise:
    - **Notes**: play notes in order (a single note, an echo of a phrase, a scale, a note you hear). The first wrong note ends the try.
    - **Chords**: press all of a chord's notes, together or one by one, in any order. A note outside the chord ends the try.
    - **Rhythm**: tap pads (or a key) in time. Four metronome clicks count you in, and a strip in the bubble shows the bar (filled cells are hits, empty cells rests) with the current count outlined. The pad to hit fills amber before its beat and lights on it, unless the exercise turns the glow off. Missing a beat, a tap during a rest, a wrong pad, or a tap too early or late ends the try.
    - **Note length**: the same, on a key, with held notes joined in the strip. A held key fills green while you hold it; letting go too early or too late ends the try.
    - **Jam**: play freely on the keys the exercise allows (other keys go grey) over a metronome until the counter fills.
  - During an exercise, the controller's keys are relabelled for it (note names, solfège from a movable Do, or nothing), keep the usual two-octave keyboard from C (only the labels move, so a movable Do shows on G without changing the black-key pattern), and can grey out keys it doesn't use. Playing the right note in the wrong octave says so ("an octave too low"). Some exercises play a low drone that marks home. The controller hides its settings row to keep space for the bubble (at the top in key lessons, at the bottom in pad lessons), and several fingers can play at once (for chords).
  - **Exercises**: below the chapter cards on the Learn screen, one card per chord, scale and mode, grouped as Chords (Chords 1, all white keys: C, F, G major and D, E, A minor; Chords 2, white-black-white: D, E, A major and C, F, G minor; Chords 3, black-white-black: D♭, E♭, A♭ major and C♯, F♯, G♯ minor; Chords 4: B♭ and B major and minor; then diminished, augmented, sus2, sus4, dominant 7th, major 7th, minor 7th, half-diminished, add9, power), Scales (major, natural, harmonic and melodic minor, major and minor pentatonic, blues) and Modes (Ionian to Locrian). Each card has three levels, each with its own best stars. A level is ten random exercises on the controller keys, each on a random root note (on the Chords 1–4 cards, a random chord from the card's list, with its notes spelled for its key): Sine names a chord (play its notes in any order) or a scale or mode (play it from the root up to the root). **Super easy**: Sine plays it and lights its keys with the key highlight (the root green, the rest amber). **Easy**: Sine plays it, with no lights (the speaker button plays it again). **Normal**: only the name. Any octave counts. A miss shows and plays the answer. In every drill, the result replaces the question and tints the whole bubble: green with a cheer and the notes when right, warm red with what went wrong when not. During an exercise the controller is pared down to the keyboard (no top bar, beat bar, section headers or bottom bar, from the intro through Sine's last line), with a progress bar across the top and Skip under it. Continue is a big amber button at the bottom of the screen instead of under the bubble. In landscape the keyboard is one row, full width and twice as tall, along the bottom, and Continue sits on the right just above it. The bubble, the character and their buttons always draw in front of everything else. The bar moves on as each exercise is answered, right or wrong, in big steps at first and smaller ones near the end (it fills as 1 − (1 − done/total)²); every exercise progress bar should follow this pattern. The end card offers Exercises (back to the list) and Again, with a fresh set of ten. The key highlight normally stays off during lessons; an exercise can set its own.
  - Music theory is open from the start, with the first lesson of every topic unlocked. Add `?learn=dev` to the address to unlock everything.
- **Teaching tool**: a hidden screen for testing lessons. To open it, tap the top-right corner of the Settings top bar five times quickly (an invisible button). It holds the lesson projects list, the character maker and the chapters. It can unlock every lesson, reset progress, list every chapter, lesson and step, start a lesson at any step, and run every lesson automatically to check it still works.
  - **Character maker**: customize the built-in lesson characters (one per wave shape: Sine, Triangle, Saw up, Saw down, Square, Random). A Voice group under the canvas holds the Talk button, the voice volume (0 to 1, default 0.5, saved with each character; 0 is silent), talk pitch and voice LFO. Pick one from the list to edit it; the one you pick is the one lessons use. They share one small body (torso and legs). The main shape's outline is always a wave wrapped around a circle: pick the wave from the same shapes as the LFO (sine, triangle, saw up, saw down, square, random, wander; a preview shows it), then set how many times it repeats around the circle, its depth, the circle's size and travel (how fast the wave moves around the circle, and in which direction). On the canvas, drag the shape, body, legs, eyes or blush to move them, and zoom with the buttons, a pinch or the mouse wheel (drag the background to pan); a size slider and a reset are under the canvas. Set leg spacing, colours, outline, idle eyes (one of 15 expressions: neutral, content, sleepy, angry, peek, skeptical, squint, happy, surprised, blank, laugh, cute, sad, dizzy, side-eye), eye size, spacing, height and pupils, blush, the talk pitch of the character's voice, and a voice LFO that bends its pitch with the app's LFO shapes (sine, triangle, saw up, saw down, square, random, wander) at a set rate and depth in semitones. **Copy JSON** copies the current character (or **Copy all as JSON** every character) to the clipboard, with a text box as a fallback, so it can be pasted back as a new default. Saved in `reger.chars`.
- **Audio safety and load**: the master ends in a fast limiter just under full scale and a soft clip on the last peaks, so a loud mix never hard-clips. Reverb impulse responses stop where their tail falls below −40 dB, which saves convolution work without an audible change, and the audio context asks for a balanced (slightly larger) buffer so a busy moment doesn't become a click. Each note's nodes are disconnected once its last sound source has ended, so finished notes stop being processed.
- **Phones and tablets**: the layout works in portrait and landscape, with touch gestures.

## Running it

Serve the folder with any static web server and open it in a browser:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

Opening `index.html` straight from disk (`file://`) won't fully work, because the page loads its other scripts and stylesheets by relative path.

## Files

| File | What it does |
|---|---|
| `index.html` | The app: canvas, sequencers, sound engine, effects, scenes and projects |
| `export.js` | Export to MIDI, Ableton Live Set, DAWproject and project JSON |
| `alstpl.b64` | Gzipped Ableton Live Set template used by the `.als` export |
| `controller.js`, `controller.css` | The on-screen controller: pads, keys, knobs, channels and recording |
| `knobs.js`, `knobs.css` | Turns device sliders into knobs, matching the controls that are knobs in Live |
| `learn.js`, `learn.css` | Learn: chapters, lesson maps, the lesson engine and its lesson projects, and the teaching tool |

## Saved data

Reger saves in the browser, on your device only:

- **localStorage** keys `reger.v5`, `reger.presets`, `reger.projects` and `reger.curProject` hold the current state, presets and projects. `reger.learn` holds lesson progress and stars, and `reger.chars` the lesson characters.
- **IndexedDB** database `reger` holds the samples you've loaded.

Earlier versions used the name "nodecanvas" for these. On first run, Reger copies any data saved under the old names into the new ones and leaves the old copies in place.

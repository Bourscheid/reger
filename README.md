# Reger

Reger is a node-based music table that runs in the browser. Drag sound nodes onto the canvas and they wire themselves to the master output in the center. Open a node to edit its loop in a sequencer. It's inspired by the Reactable and by rotor-style circular sequencers.

Everything runs in one page with the Web Audio API: no build step, no server-side code and no dependencies beyond two Google Fonts.

## Features

- **Drums**: a kit of 15 synthesized 909-style voices: kick, snare, clap, rimshot, hi-hats, ride, crash, toms, cowbell, shaker, tambourine and conga. Each voice has its own step sequencer with velocity and per-step chance.
- **Instruments**: ten synth and sampler devices modeled on Ableton Live's (Drift, Analog, Operator, Wavetable, Meld, Simpler, Sampler, Collision, Tension and Electric). Each has a piano-roll clip with scales, chords, note length, velocity and chance.
- **Samples**: built-in samples, plus your own audio files loaded into Simpler or Sampler.
- **Audio effects**: about 40 effects modeled on Live's, including filters, EQs, compressors, saturation and distortion, delays, reverbs, and spectral effects. Chain them per sound or on the master. Every sound also has A (reverb) and B (delay) sends.
- **MIDI effects**: Arpeggiator, Chord, Scale, Note Length, Pitch, Random and Velocity.
- **Modulators**: six modulators modeled on Live 12's. Each one can drive up to 8 settings on nodes, effects or the master volume, each with its own amount, which can be negative.
  - **LFO**: sine, triangle, saw up, saw down, square, random or wander waves, in Hz or synced to the tempo (1/16 note to 8 bars), with depth, offset and phase.
  - **Shaper**: loops a 16-point shape you draw, in Hz or synced to the tempo.
  - **Envelope Follower**: follows the volume of a node or the master, with gain, rise and fall.
  - **Envelope MIDI**: an ADSR envelope started by each note a node plays, scaled by velocity.
  - **Shaper MIDI**: plays a drawn shape from each note, once or looped.
  - **Expression Control**: turns each note's velocity or pitch, or a random value, into a setting, with min, max and curve.

  Effects and master volume follow a modulator continuously. Instrument settings take the modulated value when each note starts.
- **Arrangement**: loops of 1 to 8 bars, swing grooves, quantized launching, and scenes with their own tempo.
- **Projects**: work autosaves as you go, and you can keep several projects.
- **Export**: download a project as MIDI, as an Ableton Live Set (`.als`, Live 12.4 or later) or as a DAWproject file (Bitwig Studio, Studio One, Cubase 14 or later).
- **Controller**: an on-screen controller with pads, keys and knobs. Play your sounds by touch and record what you play into their clips.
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
| `export.js` | Export to MIDI, Ableton Live Set and DAWproject |
| `alstpl.b64` | Gzipped Ableton Live Set template used by the `.als` export |
| `controller.js`, `controller.css` | The on-screen controller: pads, keys, knobs and recording |
| `knobs.js`, `knobs.css` | Turns device sliders into knobs, matching the controls that are knobs in Live |

## Saved data

Reger saves in the browser, on your device only:

- **localStorage** keys `reger.v5`, `reger.presets`, `reger.projects` and `reger.curProject` hold the current state, presets and projects.
- **IndexedDB** database `reger` holds the samples you've loaded.

Earlier versions used the name "nodecanvas" for these. On first run, Reger copies any data saved under the old names into the new ones and leaves the old copies in place.

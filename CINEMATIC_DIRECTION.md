# CINEMATIC DIRECTION

How to stage, light, animate and finish our films in Blender. Story rules are in [STORYTELLING_BIBLE.md](STORYTELLING_BIBLE.md).

Evidence labels: **[S]** = source in section 15. **[T]** = tested in Blender 5.3.1. **[M]** = measured in a reference video. Everything else is our craft judgement. Frame counts are for **30 fps** and are starting points.

## 1. The one rule

**Every shot answers: what does the viewer learn or feel here that they did not before?** No answer, no shot.

When choices conflict, protect them in Walter Murch's order: emotion, story, rhythm, where the eye is looking, then screen direction and space **[S1]**. On a phone with fast cuts, where the eye is looking matters more than usual.

## 2. Framing for a phone

- 1080x1920. Faces and action sit between 15% and 75% of the height. Keep text and faces away from the right 15%.
- Vertical frames are narrow. Stack depth: something near, the subject, something far.
- Two people: one near and one far, or over the shoulder. Avoid two flat profiles side by side.
- Put the eyes near the upper third. Keep the eye in the same area across fast cuts.

**Lens, real field of view at 1080x1920 (Blender default 36 mm sensor) [T]**

| Lens | Vertical | Horizontal | Use |
|---|---|---|---|
| 24 mm | 74° | 46° | Scale, chaos, a face distorted by fear |
| 35 mm | 54° | 32° | Movement, characters in their world |
| 50 mm | 40° | 23° | Neutral conversation |
| 85 mm | 24° | 14° | Emotion, isolation, soft background |

## 3. Shot vocabulary

| Shot | Says | Do |
|---|---|---|
| Wide | The world is bigger than you | Character under 15% of frame height |
| Extreme close-up | This detail matters | Eye, hand or object. Use rarely. |
| Over the shoulder | Who holds power | Large shoulder = pressure |
| Low angle | Power | Camera at knee height |
| High angle | Weakness, being watched | Leave empty floor around them |
| Dutch angle | Something is wrong | 5-15° tilt. Level it when the truth arrives. |
| Tracking | We go with them | Lag 4-8 frames behind the character |
| Slow push-in | A thought is landing | 3-8% closer over the shot |
| Pull-back | They are alone, or we see the truth | End on the new information |
| Rack focus | Attention moves | 8-15 frames, on a look or a sound |
| Point of view | You are them | Hands in frame, slight breathing |
| Empty frame | What is missing | Hold 1-2 s after they leave |

**Variety check:** never three shots in a row with the same size and angle. People talking to camera fill less than 20% of the film.

## 4. Camera movement

- The camera moves for a reason: to follow, reveal, press in or lose control. Roger Deakins is quoted saying the same **[S2]**.
- Decide per film: what does a **still** camera mean here? What does a moving one mean?
- Ease in and out. Never start and stop on the exact cut frames.
- Handheld: small, slow noise. Calm about 0.2°, fear about 0.8°.
- One showpiece move per film.

## 5. Transitions

Default is a hard cut on a look, a movement or a word. Our references also use **[M]**:

- **White flash, 3-4 frames,** into a memory with the same framing
- **Past/present match cuts,** same pose, every 0.4-0.5 s
- **Locked time-lapse,** seasons change around one place
- **Push through** an object into the next world
- **Object hold,** the person leaves and the camera stays
- **Cut to black,** one second, then the title

Pick two or three signature transitions per film. No template spins or glitches.

## 6. Light and color

1. Start with black. Add one **key** light with a reason in the scene: window, lamp, fire, moon.
2. Add a **rim** light to separate hair and shoulders.
3. Add weak **fill** only if the face cannot be read.
4. Add **haze** last, so light has shape.

- Write a **color script:** one color thumbnail per scene, in a row. The story should be readable from it.
- Give each time or state of mind its own palette. Break it once, at the reveal.
- Keep one accent color for the most important object.
- Silhouette is stronger than detail when a character hides something.

### Color theory: catching the eye

**The eye goes to what is different, not to what is colorful.** Attention research explains "pop-out" as local contrast: an item that differs from its neighbors in color, direction or movement **[S7]**. One red scarf in a blue city pulls the eye. One red scarf in a red city is invisible. What people are looking for matters too, so color guides the eye but does not force it.

**Rules for every film**

1. **70 / 25 / 5.** About 70% base color, 25% supporting color, 5% accent.
2. **The accent belongs to the story.** One object or person owns it. Nothing else in the frame may use it.
3. **Brightness first.** Check each frame in black and white. If the subject disappears, fix the light before the color.
4. **Lower the background, not just raise the subject.** Reduce background saturation and brightness around the face.
5. **Warm against cool.** Warm skin and hair on a cool background, or the reverse.
6. **Hook frame:** the strongest contrast of the first 10 seconds, in one clear shape. It must read at thumbnail size.
7. **Save one color.** Hold it back until the climax, so its arrival is an event.
8. **Change with the hero.** Palette shifts when the character changes, not only when the place does.

**Choose a scheme by feeling**

| Scheme | What it is | Use it for |
|---|---|---|
| Complementary | Opposite hues, one dominant | Conflict, action, hooks |
| Analogous | Neighbor hues, low contrast | Calm, love, memory, unease when sickly |
| Monochrome + accent | One hue and one intruder | Obsession, loss, a clue, a villain |
| Triadic | Three spaced hues, one dominant | Childhood, fantasy, comedy |
| Discordant | One hue that does not belong | Lies, danger, a wrong world |

**Starter palettes.** Contrast is the measured brightness ratio between subject and background. Above 4 separates well. Below 4, add a rim light or a darker background.

| Mood | Subject | Background | Contrast |
|---|---|---|---|
| Hope against the night | `#FFD84A` yellow | `#1B2A5C` navy | 9.9 |
| Magic, mystery | `#FFC857` gold | `#2E1F4D` violet | 9.6 |
| Adventure, action | `#FF9A3C` orange | `#0E3A46` teal | 5.8 |
| Danger in nature | `#E5383B` red | `#16302B` dark green | 3.3, needs rim light |
| Tender memory | `#1F7A7A` teal | `#F2B59A` peach | 2.9, needs rim light |
| Grief, revenge | `#E02B3A` red | `#3A3F45` gray | 2.3, needs a darker background |

**Color meanings are not fixed.** Red can be love, danger or home. The film teaches its own meaning: show the color with the same feeling twice, then break the pattern at the twist.

**Never rely on red against green alone.** Some viewers cannot tell them apart. Add a brightness difference.

**Block to include in every prompt**

```
COLOR: base [hue, 70%], support [hue, 25%], accent [hex, 5%].
The accent appears only on [object/person] and means [feeling].
Keep the area around the subject darker and less saturated.
Every key frame must still read in black and white and at thumbnail size.
Palette changes at [moment] because [the hero changes].
Color held back until the climax: [hex].
```

## 7. Acting with blocky characters

They have no fingers or nose, so posture, head angle, eyes and timing do the work.

**Body language**

| Feeling | Body |
|---|---|
| Shame | Head down, shoulders forward, feet together, looks at the ground |
| Lying | Too still, then one small movement. Answers half a beat late. |
| Fear | Weight on the back foot, short breaths, eyes move before the head |
| Anger held in | Slow turn, arms tight to the body |
| Love | Leans in, copies the other's pose, looks away first |
| Grief | Late reactions, unfinished gestures |

**Rules**

- Order of movement: **eyes, head, body.** 2-4 frames between each.
- Blink on a change of thought, and every 2-5 s. Not on a fixed timer.
- Animate **listening.** Cut to the listener on the important line.
- Keep moving holds: breathing and tiny shifts. Never a frozen pose, except on purpose.
- Every conversation has a task: cooking, packing, repairing, climbing.

**Faces:** one image sheet for eyes, one for brows, one for mouths, swapped with constant (stepped) keys. Minimum set: 8 eyes, 5 brows, 9 mouths. Change the eyes 2 frames before the mouth.

**Weight:** follow the classic principles of anticipation, timing, spacing and follow-through **[S3]**.

- Heavy: long anticipation, slow start, body settles after landing
- Light: short anticipation, quick change of direction
- Feet stay locked while they carry weight. Check from the side.
- Hair, cloth and straps arrive 2-5 frames late.

## 8. Action choreography

**A fight is a conversation.** Each exchange must change who is winning, what we know, or what it costs.

1. Write the fight as 3-5 beats in words before animating.
2. Give each fighter one readable style and one weakness.
3. Show the space first. Keep fighters on their own sides of the frame unless you show them crossing.
4. Wide for movement, close for decision, closest for pain.
5. Plan **one** biggest hit. Everything else stays below it.
6. Show the cost: breathing, torn clothes, a hand that no longer opens.

*The Strongest Battlegrounds* is our reference for short, readable signature moves. Fan descriptions of its biggest moves mention a wind-up cutscene, wind pushing people away, and lines of debris and rings **[S4]**. We found no explanation from its developers, so study recorded gameplay frame by frame and add findings here. Use the ideas, not its characters or moves.

### Anatomy of a hit

| Frames | What happens |
|---|---|
| -12 to -4 | **Anticipation.** Body coils the opposite way. Sound thins out. |
| -3 to -1 | **Smear.** Limb stretches along its path. Motion blur on. |
| 0 | **Contact.** Strongest pose, clear silhouette. |
| 0 to +1 | **Impact frame.** 1-2 high-contrast frames. Main hits only. |
| +2 to +7 | **Hit-stop.** Hold 2-3 frames for a light hit, 5-8 for the biggest. |
| +2 to +10 | **Shake,** fading out quickly |
| +8 on | **Release.** Target flies, rings and debris expand, cloth follows |
| +20 on | **Quiet.** Dust, breath, the cost |

Impact frames mark the collision. Smears describe the path **[S5]**. Masahiro Sakurai describes hit-stop as a short freeze that gives weight, longer for stronger moves and always capped **[S6]**. He discusses games, but it works in film.

**Slow motion:** once or twice per film, only for a decision or a realization. Go in and out on a movement.

## 9. Effects, and what each one must say

| Effect | Story job | Blender build |
|---|---|---|
| Aura | Emotion leaking out | Shell mesh with noise-driven emission and transparency. Few loose particles. |
| Shockwave | Size of the force | Flat ring mesh, fast scale, fading emission. Dust ring on the ground. |
| Lightning | Instability | Jagged curve with bevel and emission. New shape every 2-3 frames, plus a flashing light. |
| Explosion | A point of no return | 1-frame flash, core, smoke, sparks, debris, in that order. Smoke simulation or animated cards. |
| Speed | Urgency | Motion blur, streaks toward the viewer's focus, background stretch |
| Destruction | The world pays | Pre-broken pieces with rigid body. Large, medium and small. Cache it. |
| Dust and sparks | Contact is real | Small bursts at feet, hands and impact |

- Light from an effect must fall on faces and ground.
- Animate by hand first. Simulate only debris, smoke and cloth.
- Remove each effect once. If the scene still works, leave it out.

## 10. Tested Blender recipes

Blender 5.3.1 offers the engines `BLENDER_EEVEE`, `CYCLES` and `BLENDER_WORKBENCH`. The name `BLENDER_EEVEE_NEXT` from older tutorials no longer works **[T]**.

**Camera shake.** Uses lens shift, so the camera animation is untouched **[T]**.

```python
import random

def add_shake(cam, hit, strength=0.12, length=8, seed=1):
    rng = random.Random(seed)
    d = cam.data
    def key(x, y, frame):
        d.shift_x, d.shift_y = x, y
        d.keyframe_insert("shift_x", frame=frame)
        d.keyframe_insert("shift_y", frame=frame)
    key(0, 0, hit - 1)
    for i in range(length):
        k = strength * (1 - i / length) ** 2
        key(rng.uniform(-k, k), k if i % 2 == 0 else -k, hit + i)
    key(0, 0, hit + length)
```

Start at `0.03` for a light hit and `0.12` for the biggest.

**Impact frame.** Duplicate the scene, set the view layer's Material Override to one plain white emission material on a dark world, set the view transform to Standard, and render 1-2 frames **[T]**. Place them in the edit. Invert one for a second look. Avoid repeated full-screen flashes: they can trigger seizures. Stay under three per second.

**Hit-stop.** Do it in the edit by repeating the contact frame, so particles and debris freeze too. Example with FFmpeg, 5 extra frames at frame 10 **[T]**:

```bash
ffmpeg -i shot.mp4 -vf "loop=loop=5:size=1:start=10,setpts=N/30/TB" -r 30 shot_hit.mp4
```

This changes the shot length. Place sound after it.

## 11. Render settings to start from

| Setting | Preview | Final |
|---|---|---|
| Engine | Workbench or EEVEE | EEVEE for most shots, Cycles for hero stills or difficult light |
| Size | 540x960 | 1080x1920 |
| EEVEE samples | 16 | 64 (the default), more if noisy |
| EEVEE ray tracing | Off | On. It is off by default **[T]**. |
| Cycles samples | 16 + denoise | 128-256 + denoise, adaptive sampling on |
| Motion blur | Off | On, shutter 0.5. It is off by default **[T]**. |
| Depth of field | On | On, focused on an empty at the eyes |
| Frame rate | 30 | 30. Blender's default is 24 **[T]**. |
| Output | PNG sequence | PNG or EXR sequence, one folder per shot |
| View transform | Choose AgX or Filmic once and keep it | Same |

- Turn **Overwrite off** and **Placeholders on** to resume an interrupted render.
- **Persistent Data** speeds up animation but uses more memory.
- Finish in the compositor: glare, slight vignette, very light grain. If you notice the effect, halve it.

## 12. Sound picture

**No music in our prompts. It is added by hand later.**

- Each shot: ambience, movement and one hero sound.
- Big hit: thin out the sound before it, then low thump, mid crack, high detail, tail.
- Let a sound start 3-6 frames before its picture to pull us into the next scene.
- Use distance. Far voices lose treble and gain echo.
- Mark silences on the timeline. Silence still has a breath or a room.
- Deliver the full mix at about -14 LUFS and -1 dBTP, **plus separate voice, effects and ambience files**, and a list of emotional turns with times.

## 13. Production workflow

Each step ends with a gate. Do not pass it with known problems, because every later step costs more.

| # | Step | Output | Gate |
|---|---|---|---|
| 1 | Pitch | Pitch template | Approved, 17/20 or more |
| 2 | Script | Two-story table, script | Hole check passed |
| 3 | Shot list | Table below, color script | Every shot has a job |
| 4 | Voices | Recorded lines, rough timing | Understandable without pictures |
| 5 | Animatic | Gray boxes, real cameras, real voices | **Works muted. Someone new can retell it.** |
| 6 | Kit | Characters, faces, sets, props, light presets | Three test stills match the look |
| 7 | Blocking | Key poses, stepped keys | Each pose reads as a silhouette |
| 8 | Animation | Smooth motion, faces, secondary motion | No sliding feet or dead holds |
| 9 | Effects | Hits, debris, cloth | Each effect has a story job |
| 10 | Light | Final light per scene | Matches the color script |
| 11 | Test | Low-size render of everything, with sound | Full review, all fixes listed |
| 12 | Final | Image sequences | No flicker or missing frames |
| 13 | Finish | Edit, mix, captions, music space | Checked on a phone, with sound and muted |
| 14 | Learn | Learning log | One lesson written |

**The animatic is the most important gate.** If gray boxes are boring, beautiful lighting will not save them.

**Shot list columns:** `shot | seconds | job | size and lens | camera | action | light | sound | transition | difficulty 1-5`

Keep at most three shots of difficulty 5 per film, and build those first.

**Files**

```
film_name/
  01_story/   02_voice/   03_animatic/
  04_kit/       char_*.blend  set_*.blend  prop_*.blend  light_*.blend
  05_shots/     sh010.blend  sh020.blend
  06_render/    sh010/0001.png
  07_edit/      08_export/
```

- Number shots in tens, so new ones fit between.
- **Link** kit files into shots, and use library overrides to animate. A fix in the kit then updates every shot.
- Save versions as `sh010_v02.blend`. Keep a backup on another drive.
- On a new computer, time one finished frame first and multiply by the total. Choose quality from that number.

## 14. Final quality check

- [ ] Muted: story and emotion are clear
- [ ] Sound only: every word is clear
- [ ] No three similar shots in a row
- [ ] Feet, hands and props touch what they should
- [ ] Eyes look at the right thing
- [ ] Clothes, injuries, props and light match between shots
- [ ] One clear biggest moment
- [ ] Black-and-white test: the subject is still obvious
- [ ] Accent color appears only where the story needs it
- [ ] Hook frame reads at thumbnail size
- [ ] No music, unless added by hand
- [ ] Captions exact, outside faces and app buttons
- [ ] No unsafe flashing
- [ ] Last shot changes the meaning of the first

## 15. Sources

Most were read as search excerpts, because the sites were blocked in the research session.

- **[S1]** Murch's Rule of Six: [StudioBinder](https://www.studiobinder.com/blog/walter-murch-rule-of-six/). Eye trace in online video: [No Film School](https://nofilmschool.com/2018/08/editing-eye-trace-mind-rule-six-incorrect)
- **[S2]** Roger Deakins: [Hazlitt interview](https://hazlitt.net/node/10611811) (headline only), [ASC on lighting Sicario](https://theasc.com/blog/the-film-book/sicario-interview-with-roger-deakins-asc-bsc) for further reading
- **[S3]** Principles of animation: [Adobe](https://www.adobe.com/creativecloud/animation/discover/principles-of-animation.html), [Game Developer](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)
- **[S4]** The Strongest Battlegrounds: [fan wiki](https://the-strongest-battlegrounds.fandom.com/wiki/The_Strongest_Hero)
- **[S5]** Impact and smear frames: [80 Level](https://80.lv/articles/learn-how-to-add-accents-to-your-animations-with-impact-frames), [Bloop Animation](https://www.bloopanimation.com/the-art-of-smear-frames/)
- **[S6]** Hit-stop: [Source Gaming translation of Sakurai's column](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/)
- **[S7]** Attention and color contrast: [review of pop-out and saliency](https://pmc.ncbi.nlm.nih.gov/articles/PMC3899109), [conflicting eye-tracking results](https://pmc.ncbi.nlm.nih.gov/articles/PMC5897145). Color schemes in film: [StudioBinder](https://www.studiobinder.com/blog/how-to-use-color-in-film/). The 70/25/5 split and mood pairings are our own starting points.
- Blender: [official release notes](https://developer.blender.org/docs/release_notes/)

## 16. Technique log

| Date | Technique | Film and shot | Result | Keep or change |
|---|---|---|---|---|
| 2027-01-02 | Shake, impact frame and hit-stop recipes | Bench test only | Run correctly | Judge the look in a real shot |

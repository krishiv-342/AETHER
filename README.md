# AETHER · Electronics workbench

**Education — Practical Learning Simulator** for PromptWars × 7Blocks.

A student can recite Ohm’s law and still expect twice the current when resistance doubles. AETHER lets them predict, change one variable, and compare both readings on the same screen.

## Run locally

Download **Code → Download ZIP**, extract everything, then open **index.html** in a modern browser. Keep the files together. No installation, account, API key, or network connection is required. A static web server can also serve the repository root.

## Try a 60-second lesson

1. Open **Ohm’s law**. Pin the starting 20 mA reading. At 6 V, move resistance from 300 to 600 Ω. Compare the readings and check the circuit. The current halves to 10 mA.
2. Open **Networks**. Pin the series reading. Change to parallel. The same two 400 Ω resistors now draw 40 mA instead of 10 mA at 8 V. Ask why the factor is four.
3. Open **Zener diode**. Check the initial circuit. The heavy load pulls the output below 5.1 V. Change the load to 1000 Ω and series resistance to 550 Ω. Check again. The output reaches 5.1 V with about 7.45 mA through the diode.

Each lab has three prediction questions. Choose an answer to reveal feedback. Incorrect attempts unlock an explanation. Completed questions count once, even after review.

## Demonstrate a learning outcome

Pin 6 V and 300 Ω. Predict what happens when resistance doubles. Move R₁ to 600 Ω. The two curves beneath the pinned readings use the same axes. The dashed line shows the original circuit and the solid line shows the new one. Ask **What changed?** to explain why the current fell by 50%. If multiple variables changed, the mentor asks you to isolate one.

Open **Lab record** to see the goal, formula, current diagram, sweep, observations, target status and inference. The report includes the active setup and up to five other pins from the same topic. Use **Print / Save PDF** and choose your browser’s PDF destination. Turn off browser headers and footers before sharing to avoid including a local path. A report documents simulated measurements. It can show an unfinished goal.

The offline mentor recognises a limited set of phrases such as “double voltage”, “double resistance”, “explain”, “what changed?” and “check my goal”. It uses the current circuit and pin, with no network requests. The comparison scale is shared between the two traces and recalculated for each pair.

## Explore the workbench

- **Voltage sweep** holds resistance and topology fixed. The gold marker follows your supply voltage. The Zener view plots output voltage, so a horizontal segment shows regulation. Dots move in four speed bands based on conventional current in each path. They do not represent physical drift velocity.
- **Circuit Detective** loads a faulty setup for the selected topic. Read the target, change the controls and check your repair. Reset restores the fault. Leave this mode to return to guided goals.
- **Learning analytics** shows first-response accuracy, completed predictions, goals and repairs. Only the first choice on each presentation counts. Two missed first responses on a topic trigger review. Two consecutive correct first responses clear it. This is a practice indicator, not certification.
- **Pin readings** saves the ten most recent distinct configurations. Restore one from Learning analytics to repeat a measurement. Restoring a circuit returns to guided mode.
- **Share assignment** captures the current inputs and the selected lab’s standard goal. Open the panel again after changing inputs. On a static host, share the generated URL. Offline, send the short setup code with a copy of the app. The recipient opens Share assignment, pastes the code and chooses Load setup. No private file paths, scores or arbitrary scripts are imported.
- **தமிழ் வழிகாட்டி** adds a Tamil explanation, experiment objective and prediction prompt. Controls, answer buttons and detailed feedback remain in English.

## Approach and assumptions

- **physics.js** implements ideal DC calculations in volts and ohms. Current is displayed in mA and power in mW. Series resistances add. Parallel conductances add.
- For the shunt regulator, output is the smaller of the unloaded-by-diode divider voltage and 5.1 V. Zener current is series current minus load current, floored at zero. The 5–10 mA goal is a classroom exercise. This ideal model omits component tolerances, temperature, power limits and breakdown curvature.
- **lab.js** redraws the SVG and meters on input. Flow marks show direction qualitatively. The rule-based coach uses the selected circuit, current readings, target and retry count to suggest a next step. It runs locally. Quiz questions use fixed scenarios independent of slider positions.
- **index.html** and **lab.css** provide native keyboard controls, text equivalents for readings, status announcements, light and dark modes, and pausable motion. Reduced-motion preferences start the animation paused.
- **learning.js** contains sweep, review, assignment validation and fault rules. **instruments.js** manages the graph, local history, Tamil guide and classroom controls.
- Completion IDs, first-response counters and pinned circuit settings are stored in localStorage when available. Clear progress resets all three. Storage restrictions may limit progress to the current page. No analytics or external resources. SVG markup uses internal labels and bounded numeric inputs.

## Input handling and privacy

- **session.js** accepts compact setup codes and links to the current hosted lab. Offline copies also recognise the original AETHER Pages address. A directory URL and its index.html are equivalent. A pasted URL is parsed locally and never opened. The fragment must pass the same lab, topology, slider range and step checks as a saved pin.
- Stored progress is untrusted. Oversized or malformed entries are ignored. The app keeps up to ten distinct pins and nine prediction counters. If browser storage is unavailable, the session continues in memory.
- **render.js** draws circuits and plots using DOM and SVG nodes. The comparison calculation returns coordinates and labels separately from presentation. Dynamic labels use text nodes. The content policy permits local scripts and styles and blocks form submissions and network connections.

## Tests

Run `node --test` from the extracted project directory with Node.js 24. No packages are required.

- **physics.test.js** covers invalid inputs, zero supply, units, topology, regulation threshold, goal feasibility and current conservation over 16,146 slider combinations.
- **workflow.test.js** exercises the interface handlers using minimal DOM doubles, including comparison, retry, navigation, scoring and reset.
- **learning.test.js** checks the graph transition, assignment round trips, input rejection, review scheduling and fault targets.
- **study.test.js** checks mentor responses, comparison arithmetic, graph scaling and boundary values. **study.js** holds pure calculations. **studio.js** and **studio.css** add interactions and print formatting after the core lab loads.

For a browser check, repeat the lesson using Tab and arrow keys, try a narrow screen, pause the flow, switch themes and reload to check progress persistence where supported. The automated tests do not verify rendering or screen-reader output.

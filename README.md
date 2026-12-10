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

## Approach and assumptions

- **physics.js** implements ideal DC calculations in volts and ohms. Current is displayed in mA and power in mW. Series resistances add. Parallel conductances add.
- For the shunt regulator, output is the smaller of the unloaded-by-diode divider voltage and 5.1 V. Zener current is series current minus load current, floored at zero. The 5–10 mA goal is a classroom exercise. This ideal model omits component tolerances, temperature, power limits and breakdown curvature.
- **lab.js** redraws the SVG and meters on input. Flow marks show direction qualitatively. The rule-based coach uses the selected circuit, current readings, target and retry count to suggest a next step. It runs locally. Quiz questions use fixed scenarios independent of slider positions.
- **index.html** and **lab.css** provide native keyboard controls, text equivalents for readings, status announcements, light and dark modes, and pausable motion. Reduced-motion preferences start the animation paused.
- Only completion IDs are stored in localStorage when available. Clear progress removes the recorded achievements. Storage restrictions may limit progress to the current page. No analytics or external resources. SVG markup uses internal labels and bounded numeric inputs.

## Tests

With Node.js 24, run `node --test --test-isolation=none` from the extracted project directory. No packages are required.

- **physics.test.js** covers invalid inputs, zero supply, units, topology, regulation threshold, goal feasibility and current conservation over 16,146 slider combinations.
- **workflow.test.js** exercises the interface handlers using minimal DOM doubles, including comparison, retry, navigation, scoring and reset.

For a browser check, repeat the lesson using Tab and arrow keys, try a narrow screen, pause the flow, switch themes and reload to check progress persistence where supported. The automated tests do not verify rendering or screen-reader output.

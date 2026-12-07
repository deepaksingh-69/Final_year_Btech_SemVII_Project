# CutLedger

An offline Windows cutting-stock planner for short fabrication orders. Enter up to 16 whole-millimetre part lengths, a common stock length, blade allowance per finished piece and a price per bar. Compare a provably minimum-stock layout with first-fit decreasing and print the cutting sheet.

## Run

Open `Source/Planner.html` in a modern browser with `solver.js` in the same directory. On Windows, run `./Source/build.ps1` from PowerShell to build `CutLedger.exe` in the repository root. Double-click the executable to open the embedded planner. The launcher uses .NET Framework and the default browser. No server, sign-in or internet connection is required.

## Demonstrate

1. Start with 1,000 mm stock, zero allowance, INR 850 per stock bar, and lengths 600, 500, 300, 200, 200, 200. The exact groups use two bars. First-fit decreasing opens three.
2. Expand the comparison. The first-fit layout leaves 100 mm on each of its first two bars, so the last 200 mm piece needs a third.
3. Change the allowance to 3 mm and calculate. Demand including the allowance is 2,018 mm. Both methods use three bars.
4. Keep the 3 mm allowance and use 1,010 mm stock. Two groups now consume 1,009 mm each. Use **Print cutting sheet** for a printable record.

## Method and checks

The subset dynamic program retains the lexicographically least pair of opened bars and last-bar load, and saves a predecessor to reconstruct the layout. Complexity is O(n × 2^n) time and O(2^n) memory. The recurrence follows the elevator-rides formulation in [Competitive Programmer’s Handbook](https://cses.fi/book/book.pdf).

Run `node Source/verify.js` to compare 500 seeded small jobs with exhaustive assignment, check capacity and piece conservation, reject invalid inputs, and exercise the 16-piece boundary. An optional output path writes the 500 case records as JSON.

The blade allowance is charged once for every finished piece. Offcuts and blade loss are shown separately. Prices and all example orders are synthetic. This prototype does not schedule saw operations or value remnant inventory.

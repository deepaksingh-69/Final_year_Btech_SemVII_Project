# RecallLens

An offline product-recall investigation workbench for retail operations. Use fuzzy name matching to shortlist products, confirm a SKU and exact batch, then replay receipts, transfers and sales up to a chosen day. Export a location CSV and inspect the supporting events.

## Three-minute demo

1. Open RecallLens.exe on Windows. Alternatively open Source/Planner.html beside Source/engine.js in a modern browser. The initial fixture shows P01, batch B41, day 9. The notice misspells “steel” as “stel”. The top suggestion is the 750 ml steel flask. Choose an alternative to demonstrate that the operator controls the decision.
2. B41 has 120 received, 85 on hand and 35 already sold. The depot, Dadar, Powai and Thane hold 30, 24, 31 and 0. Open the ledger to explain the eight-unit transfer from Dadar to Powai.
3. Change to B42 and confirm the trace. Thane now holds stock. Set day 3 to show the state before sales. Type an unknown code to see why a similar code must never silently select a different batch.
4. Restore the demo. Expand **Load a local event ledger**, load its two sample rows and confirm. The 40-unit receipt is split between the depot (25) and Thane (15). Export the location list as CSV.

## Input and model

Paste the exact header `id,sku,lot,day,from,to,qty` followed by 1–5,000 simple comma-delimited rows. Use unquoted fields without commas, catalogue IDs P01–P08, lots B41–B43, days 1–9 and integer quantities from 1 to 1,000,000. Valid locations are Central depot, Dadar store, Powai store and Thane store. Supplier can originate receipts, and Sold can receive sales from a location. IDs must be unique. Equal-day events retain their file order. Invalid imports keep the last valid ledger. Refresh or reset to return to the sample. All example products and movement records are synthetic.

The blend is 65% character-trigram Jaccard similarity and 35% token-set Jaccard. Scores are retrieval features, not probabilities. The application prepares an investigation sheet; an operator verifies the product and physical stock before taking action. It does not send messages, reserve inventory, identify buyers, handle transformed or mixed batches, or connect to a live ERP.

## Build and test

Run `./Source/build.ps1` on Windows with .NET Framework to compile the portable executable. Run `node Source/verify.js` with Node 18+ for the reproducible evaluation. An optional file path exports the golden fixture, 216 snapshots and 32 text queries as JSON. The executable embeds the same local page and engine that are supplied as source.

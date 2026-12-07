# TabAtlas — Dead-Link & Tab Declutterer


## Three-minute Windows demonstration
Extract the kit and open TabAtlas.exe. The dashboard opens in your default browser. Start with the 50 synthetic tabs, filter to Forgotten (7+ days), select a tab and click Summarize article. Switch to Dead links, select a flagged tab and inspect its HTTP code. Search for “compiler”, then reset with Load 50-tab demo. Fixture mode uses recorded example outcomes and requires no network.

## Demonstrate on real tabs
Extract the Extension directory. Open chrome://extensions or edge://extensions, enable Developer mode, choose Load unpacked and select Extension (the directory containing manifest.json). Open a few ordinary web pages in that window. Click the TabAtlas toolbar action and choose Read this browser window. Search, inspect a tab, request a link check or summary, and use Apply browser groups when ready. Applying groups reorganizes eligible tabs in the current window and can replace their earlier group memberships. A selected page may request access to its origin. Only HTTP(S) tabs are included. Link checks send a credential-free HEAD request to the selected URL. Authentication, redirects and ambiguous failures are reported as uncertain.

## Method and limits
Five fixed English-language intent vocabularies define a local five-dimensional text embedding. Each coordinate is binary-token cosine similarity to one intent prototype. Highest similarity supplies the group, with weak evidence or a tie sent to Unsorted. This transparent embedding uses no pretrained transformer. The summary picks up to two source sentences using title overlap, within-document term frequency and length normalization. Browser last-access time determines the seven-day filter, when available. Link statuses describe the observed HTTP response; 404 and 410 flag a dead-link candidate. No tab is automatically closed. No backend or account is required.

## Reproduce
Run node Source/verify.js from this folder. Add an output JSON path to save all fifty predictions, embedding coordinates, link labels and summaries. On Windows, run Source/build.ps1 to rebuild the single-file demonstration from the extension assets.

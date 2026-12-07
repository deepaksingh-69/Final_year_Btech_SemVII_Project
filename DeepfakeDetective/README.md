# Deepfake Detective

An offline Windows review desk for photographs and spoken audio. Open a file, inspect the synthetic-media score, and export the explanation. The two learned detectors run on CPU. Exact-repeat checks supply a separate, narrower clue about copying.

## Run the demonstration

Extract the complete submission kit. Double-click **Deepfake Detective.exe** with **Models** and **Examples** beside it. Choose an example and click **Analyze example**, or click **Open media file**. The first analysis loads the corresponding model. The next analysis reuses it. No account, API key, network service or Python installation is needed for the packaged Windows x64 demo.

1. Compare **NASA photograph** and **Generated astronaut**. Each colored tile shows the change in score after covering one part of the model crop with its mean color.
2. Select **Edited photograph**. Locate the orange boxes on the duplicate-texture view. The generation score can stay low on a real photograph that someone edited.
3. Compare **Recorded reader** with **Synthesized speech**. Each bar covers the labelled interval. The headline is the median over usable sampled windows.
4. Choose **Repeated speech edit**. Look for the repeated quarter-second detected at two locations. Use **Export findings** to save the numeric evidence as JSON or the figure as PNG.

## Scope

Use photos and speech recordings of 1–120 seconds. Lossless files preserve more of the evidence for exact-copy matching. A score measures a learned model's response to the input. The 30% and 70% review bands are prototype settings. A low score leaves open many ordinary edits, and isolated spikes are insufficient to attribute a speaker or generator. The image crop omits borders. Audio inference samples at most eight windows; the separate exact-repeat scan reads the entire clip.

## Run from source

Install 64-bit Python 3.9 on Windows and use a virtual environment. From this folder run:

```powershell
python -m pip install -r Source/requirements.txt
python Source/setup_models.py
python Source/app.py
python Source/app.py --audit Submission/Evidence
python Source/check.py
```

Use **Source/build.ps1** to produce the executable. See **CREDITS.md** for model and sample attribution. Downloaded weights are SHA-256 checked against **Source/models.json**.

## Package contents

The local submission kit includes the executable, model weights, six example files, source code, two PowerPoint decks, report, synopsis, A4 poster, technical paper and local similarity comparison. The Evidence folder contains actual model outputs and exportable figures. The stress-test spreadsheet is a CSV. The public repository provides source and examples with a pinned weight-download script.


## Verified demo results

The packaged Windows executable reproduced the six example outputs. Scores show the models' responses on these examples. Accuracy on independently sampled media remains unmeasured.

| Example | Synthetic score | Additional evidence |
| --- | ---: | --- |
| NASA photograph | 0.039% | Centre crop and nine masking measurements |
| Generated astronaut | Above 99.99% | Centre crop and nine masking measurements |
| Edited photograph | 0.097% | Identical textured patches at two positions |
| Recorded reader | 0.130% | Scores across sampled speech windows |
| Repeated speech edit | 0.182% | Identical audio blocks at 1.00 and 3.00 seconds |
| Synthesized speech | 98.525% | Scores across sampled speech windows |

[Six-case audit](Evidence/Case%20Analysis.csv) · [Compression, noise and boundary tests](Evidence/Stress%20Analysis.csv)

![Edited photograph with tile masking and duplicate-patch boxes](Evidence/edited.png)

![Synthetic speech scores for each sampled interval](Evidence/synthesized.png)

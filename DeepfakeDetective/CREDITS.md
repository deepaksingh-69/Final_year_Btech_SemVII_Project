# Sources and attribution

- Image model: Jeongsoo Park and Andrew Owens, *Community Forensics: Using Thousands of Generators to Train Fake Image Detectors*, CVPR 2025. [Project](https://jespark.net/projects/2024/community_forensics/). ONNX conversion distributed under MIT by [Red-had1911](https://huggingface.co/Red-had1911/deepfake-detector-onnx). Revision ae9cd3258b714a4afa4766c8c4de30bbde53dc0d.
- Audio model: [Tamarillo, Voice Deepfake Guard Base](https://huggingface.co/Tamarillo/voice-deepfake-guard-base), Apache-2.0. Revision d4306e5d35c9e10eda5c2bc1496999c45664dc45. Uses a quantized wav2vec2 classifier and the publisher's temperature parameter.
- Photograph: NASA portrait of astronaut Eileen Collins, distributed by [scikit-image](https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut). The edited example copies a 96 by 96 pixel region within that photograph.
- Generated image: Hugging Face Diffusers [text-to-image documentation](https://huggingface.co/docs/diffusers/using-diffusers/conditional_image_generation) and its [published example](https://huggingface.co/datasets/huggingface/documentation-images/blob/main/diffusers/text2img-1.png).
- Reader recording: LibriSpeech utterance 5703-47212-0000 distributed through [librosa example data](https://librosa.org/data/audio/5703-47212-0000.ogg), [LibriSpeech corpus, CC BY 4.0](https://www.openslr.org/12/). The repeated example copies one second of the decoded recording.
- Synthesized speech: locally rendered project script using Windows System.Speech. The demonstration records known synthetic provenance.
- Region masking follows the perturbation principle described by Matthew Zeiler and Rob Fergus in [Visualizing and Understanding Convolutional Networks](https://arxiv.org/abs/1311.2901).
- Runtime components include Python, Tk, NumPy, Pillow, ONNX Runtime, SoundFile and libsndfile. The submission uses third-party pretrained weights. No training dataset was collected for this project.


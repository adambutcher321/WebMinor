# The pricing page's island

`public/world/pricing-hero.webp` is the original artwork (1800 x 1196). The pricing page flies close to it, so it is sharpened to four times the size and cut off its ground:

1. `sharpen.py pricing-hero.webp full.png realesrgan-x4plus`: Real-ESRGAN on the processor, about seven minutes. Needs `ncnn`, `numpy` and `pillow`, and the model files from the `realesrgan-ncnn-py` wheel unzipped into `wheel/`.
2. `cut.py full.png public/world`: writes `pricing-island.webp` and `pricing-island-m.webp`. Needs `scipy`.

Where each machine stands in the picture is in `src/app/pricing/plan-stops.ts`.

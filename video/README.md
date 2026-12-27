# Cepi ve Zuppi: deneme Shorts videoları

Karar vermek için hazırlanmış deneme sürümü.

- `src/Cepi.tsx`, `src/Zuppi.tsx`: karakter modelleri
- `src/CepiShort.tsx`, `src/ZuppiShort.tsx`: bölümler
- `audio/texts.py`: replikler; `audio/voices.py`: ses üretimi (Chatterbox, MIT); `audio/mix.py`: karakter sesi, efekt, müzik ve zaman çizelgesi

```bash
npm install
npx remotion render CepiShort ../shorts/cepi-short-1-cebimde-ne-var.mp4 --crf=17
npx remotion render ZuppiShort ../shorts/zuppi-short-1-bu-ne.mp4 --crf=17
```

Replik değişirse `audio/` içinde önce `python voices.py <id>`, sonra `python mix.py` çalıştırılır
(`pip install chatterbox-tts faster-whisper scipy "setuptools<80"`). Müzik ve efektler kodla sentezlenir.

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

## Yeni karakter adayları (Hapşu, Çilekli Squishi, Gümbür, Vıdı ile Bıdı)

- `audio/voices2.py`: her karaktere özel tınıyla replikleri üretir (`audio/raw2/`)
- `audio/mix2.py`: ses karışımı ve `src/tanitim.json` zaman çizelgesi
- `src/NewChars.tsx` modeller, `src/Tanitim.tsx` tanıtım videosu, `src/Lineup.tsx` yan yana görsel
- 1050 kareyi tek seferde işlemek tarayıcıyı bellek yüzünden çökertebiliyor; `--frames=0-238`, `239-496`, `497-750`, `751-1049` parçalarıyla `--muted` işleyip ffmpeg ile birleştirin.

## "Tık Tık Kim Geldi?" hikâyeleri

Her bölüm aynı düzenle açılır: kapı çalınır, alttaki kapakçıktan ipucu görünür, kapı açılır, misafir hikâyesiyle girer, sonda kapı yeniden çalınır.

1. `audio/voices3.py [satırlar]`: replikler (`audio/raw3/`)
2. `audio/mix3.py`: ses karışımı (`public/h1..h6.wav`) ve zaman çizelgesi (`src/hikayeler.json`)
3. `src/Kapi.tsx`: konuşan kapı, dünya, ortak açılış/kapanış; `src/Hikayeler.tsx`: altı hikâye
4. `./render.sh 1 2 3 4 5 6`: videolar `../shorts/hikaye-*.mp4`. Hikâyeyi değiştirdiyseniz önce `out/seg<n>` klasörünü silin.

## Uzun video 1: Kapı'nın Doğum Günü (1920x1080)

1. `audio/voices4.py [satırlar]`: yeni replikler (`audio/raw4/`, kelime zamanları `words.json`); Shorts replikleri `raw3/` klasöründen gelir
2. `audio/mix4.py`: ses karışımı (`public/dogum.wav`) ve zaman çizelgesi (`src/dogum.json`); bütün sahneler bu zamanlara bağlıdır
3. `src/Dogum.tsx`: parti sahnesi, kamera planları (`SHOTS`), kapak (`DogumKapak`)
4. `./render-uzun.sh`: `../videolar/bolum-1-kapinin-dogum-gunu.mp4`. Sahne değiştiyse önce `out/segD` klasörünü silin.

## Doğal ses yöntemi (onaylandı, yeni standart)

Eski sesler (`voices2/3/4.py`) yapay bulunduğu için bırakıldı; eski Shorts ve uzun video yayına uygun değildir.

1. `audio/voices5.py`: VoxCPM2 (Apache-2.0) ile replikler. Her replik için duygu tarifi, birkaç deneme ve seçim; perde oynaması yok
2. `audio/kimlik.py`: repliklerin aynı kişi gibi duyulup duyulmadığını ölçer
3. `audio/insan/`: gülme, "şşş", yutma, kapı gibi gerçek kayıtlar (CC0, kaynaklar `KAYNAKLAR.md`)
4. `audio/mix5.py` ve `./render-ornek.sh`: `../shorts/hikaye-3-cilekli-squishi-saklambac.mp4`
5. Öbür beş Shorts: `audio/sesbul.py` (karaktere ses bulma) → `audio/ref5/` → `audio/voices6.py` → `audio/mix6.py` → `./render.sh 1 2 4 5 6` (3. bölüm `render-ornek.sh` ile). Bölüm değiştiyse önce `out/seg<n>` silinir.

İsim: ekranda "Çilekli Squishi" yazılır, seslendirmede "Skuişi" okunur.

## Uzun video, doğal seslerle
`audio/voices7.py` replikleri üretir, `ADAY=aday7 sec6.py <kayıtlar>` en iyi denemeleri seçer, `audio/mix7.py` sesi ve zaman çizelgesini yazar, `render-uzun.sh` videoyu işler. (`voices4.py` ve `mix4.py` iptal edilen eski seslerdir; `mix7.py` müzik için hâlâ `mix4.py`'yi okur.)

## Yayın hazırlığı
`../yayin/gorseller/`: profil resmi (`Profil`), YouTube kapağı (`Banner`) ve Shorts kapakları (`node kapak.cjs`). `../yayin/rehber/`: takvim ve kopyalanacak metinler. Kanal adı önerisi "Kapıgiller", dizi adı "Tık Tık Kim Geldi?".

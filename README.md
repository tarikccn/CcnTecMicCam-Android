# CcnTecMic&Cam (Android)

Telefonun mikrofonunu (ve isteğe bağlı kamerasını) yerel ağ (Wi-Fi) veya USB üzerinden **CcnTecMic&Cam Windows** masaüstü uygulamasına gerçek zamanlı aktaran Android istemcisidir.

> **Windows Karşı Taraf:** Masaüstü sunucu, sanal kamera (`softcam.dll`) ve kurulum (`.exe`) bileşenleri için **CcnTecMicCam-Windows** reposuna bakın.

## Özellikler

* **Gerçek Zamanlı Ses Aktarımı:** Web Audio API ve `AudioWorklet` (`pcm-processor.js`) üzerinden düşük gecikmeli PCM ses akışı
* **Kamera Aktarımı:** Ön/arka kamera seçimi, çözünürlük (`360p` – `1080p`), FPS (`24` / `30` / `60`) ve görüntü döndürme seçenekleri
* **Bağlantı Modları:** Wi-Fi (LAN) ve USB bağlantısı desteği, ses kalitesi profilleri ve anlık sessize alma (`Mute`)
* **Açık Kaynak ve Şeffaf:** Tüm kaynak kod incelemeye ve kendi derlemenizi almaya açıktır

## Hızlı Kurulum (Kod Derlemeden — Hazır APK)

Kodla uğraşmadan doğrudan telefona kurmak için:

1. Sağdaki veya üstteki **Releases** bölümüne gidin ve en güncel sürümdeki **`.apk`** dosyasını indirin.
2. Android cihazınızda indirilen `.apk` dosyasına dokunun.
3. İlk kurulumda cihazınız **Bilinmeyen kaynaklardan yükleme** izni isterse tarayıcı veya Dosyalar uygulaması için bu izni verip kurulumu tamamlayın.
4. Uygulamayı açın; **Mikrofon**, **Kamera** ve **Bildirim** izinlerini onaylayın.
5. Bilgisayarda **CcnTecMic&Cam** masaüstü uygulamasını başlatın, görünen IP ve port bilgisini girip **Bağlan ve Başlat** deyin.

> **Not:** APK dosyası ticari bir mağaza sertifikasıyla imzalanmamışsa Android güvenlik uyarısı gösterebilir; proje açık kaynaklı olduğu için tüm kaynak kod bu repoda incelenebilir.

## Kaynak Koddan Derleme

Geliştirmek veya kodu bizzat inceleyip kendi APK'nızı üretmek için:

### Gereksinimler
* Node.js (LTS) ve npm
* JDK ve Android Studio (Android SDK + Build Tools)

## Ekran Görüntüleri

| Bağlantı Ekranı | Aktarım Ekranı |
| :---: | :---: |
| ![Bağlantı Ekranı](assets/android-home.png) | ![Aktarım Ekranı](assets/android-streaming.png) |

### Adımlar

```bash
# 1. Repoyu klonlayın
git clone [https://github.com/tarikccn/CcnTecMicCam-Android.git](https://github.com/tarikccn/CcnTecMicCam-Android.git)
cd CcnTecMicCam-Android

# 2. Bağımlılıkları yükleyin
npm install

# 3. Web arayüzünü derleyin ve Capacitor Android projesini güncelleyin
npm run build
npx cap sync android

# 4. Android Studio ile açıp APK üretin veya doğrudan cihaza kurun
npx cap open android
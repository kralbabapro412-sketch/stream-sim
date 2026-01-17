# 🎮 Streamer Simulator 3D

Sıfırdan başla, efsane yayıncı ol! 3D streamer simülasyonu oyunu.

![Streamer Sim](src/assets/start_bg.png)

## 📖 Hakkında

**Streamer Simulator 3D**, bir yayıncının hayatını simüle eden web tabanlı 3D oyundur. Küçük bir odada başlayarak, yayın yaparak, takipçi kazanarak ve ekipmanlarını geliştirerek büyük bir içerik üreticisi olmaya çalışırsın!

### ✨ Özellikler

- 🎥 **Canlı Yayın Simülasyonu** - Gerçek zamanlı izleyici, chat ve bağış sistemi
- 💻 **Bilgisayar İşletim Sistemi** - Tam fonksiyonlu masaüstü arayüzü
- 🛒 **Mağaza Sistemi** - PC parçaları, mobilya ve dekorasyon satın al
- 🎮 **Mini Oyunlar** - Snake, Clicker ve Reaction oyunları
- 🎵 **ClipTok** - Viral klip çekip takipçi kas
- 💌 **Hikaye Modu** - Gizemli bir takipçiden gelen mesajlar...
- 💾 **OPFS Save Sistemi** - Otomatik kayıt ve yükleme
- 🌈 **RGB Aydınlatma** - Dinamik oda ışıklandırması
- 📱 **Sponsor Sistemi** - Marka anlaşmaları yap

## 🚀 Kurulum

### Gereksinimler
- Node.js (v18+)
- npm veya yarn

### Adımlar

```bash
# Repoyu klonla
git clone git@github.com:KULLANICI_ADIN/baba.git

# Klasöre gir
cd baba

# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev
```

Tarayıcıda `http://localhost:5173` adresine git.

## 🎮 Kontroller

| Tuş | Aksiyon |
|-----|---------|
| **WASD** | Hareket |
| **Mouse** | Kamera kontrolü |
| **E** | Etkileşim |
| **ESC** | PC'den kalk / Menü kapat |

## 🛠️ Teknolojiler

- **Three.js** - 3D render engine
- **Vite** - Build tool
- **Vanilla JavaScript** - Oyun mantığı
- **HTML5 Canvas** - Bilgisayar OS arayüzü
- **OPFS** - Origin Private File System (Save sistemi)

## 📁 Proje Yapısı

```
baba/
├── public/
│   └── favicon.png
├── src/
│   ├── assets/
│   │   ├── story/          # Hikaye görselleri
│   │   ├── start_bg.png    # Başlangıç ekranı
│   │   └── waifu.png       # Masaüstü duvar kağıdı
│   ├── game/
│   │   ├── Game.js         # Ana oyun sınıfı
│   │   ├── Player.js       # Oyuncu hareketi
│   │   ├── Room.js         # 3D oda
│   │   ├── ComputerOS.js   # Bilgisayar arayüzü
│   │   ├── StreamManager.js # Yayın sistemi
│   │   ├── SaveManager.js  # Kayıt sistemi
│   │   └── TutorialManager.js # Rehber sistemi
│   ├── ui/
│   │   └── HUD.js          # Oyun içi arayüz
│   ├── styles/
│   │   └── main.css        # Stil dosyası
│   └── main.js             # Giriş noktası
├── index.html
├── package.json
└── vite.config.js
```

## 🎯 Oyun İpuçları

1. 💰 İlk yayınlarında az para kazanırsın, sabırlı ol
2. 🎮 Oyun oynarken izleyiciler daha çok bağış yapar
3. 🌙 Enerjin bitince yatağa git ve uyu
4. 🍕 Buzdolabından atıştırarak enerji kazanabilirsin
5. ⚠️ PC sağlığına dikkat et, çökerse tamir masrafı çıkar!

## 📜 Lisans

Bu proje eğitim amaçlıdır.

## 🤝 Katkıda Bulunma

Pull request'ler memnuniyetle karşılanır!

---

**Geliştirici:** Made with 💜 and ☕

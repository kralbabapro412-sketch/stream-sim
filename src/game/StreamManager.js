export class StreamManager {
    constructor(game) {
        this.game = game;

        // Stream state
        this.isActive = false;
        this.streamDuration = 0;
        this.energyConsumeRate = 0.2; // Reduced from 0.5 for longer streams
        this.viewers = 0;
        this.chatMessages = 0;
        this.donations = 0;
        this.bannedUsers = new Set();

        // UI elements
        this.streamUI = document.getElementById('stream-ui');
        this.viewerCount = document.getElementById('viewer-count');
        this.chatCount = document.getElementById('chat-count');
        this.donationTotal = document.getElementById('donation-total');
        this.streamProgress = document.getElementById('stream-progress-fill');
        this.streamTime = document.getElementById('stream-time');
        this.streamChat = document.getElementById('stream-chat');
        this.endStreamBtn = document.getElementById('end-stream-btn');

        // Event names for chat
        this.usernames = [
            'BabaPro', 'TürkGenci', 'KlavyeDelikanlisi', 'FPS_Canavari',
            'MatrixReis', 'YayinMüdürü', 'As bayraklari', 'OksijenIsrafi',
            'PintiGamer', 'ÇayciHüseyin', 'DonanimHaberci', 'EkşiSözlükçü',
            'Z_Kusagi', 'OldSchool_Reis', 'Twitch_Zengini', 'Bit_Operatörü',
            'Ejderha_Yürekli', 'Gamer_Kiz_34', 'Ayasli_Gamer', 'Sivasli_Yiğid',
            'VibeCheck', 'Lag_Sorumlusu', 'Ping_Bükücü', 'Kekocan',
            'PatlicanReis', 'Yorumsuz', 'HizliGamer', 'Çati_Kati',
            'Gece_Kuşu', 'Atom_Karinca', 'Yıkık_Gamer', 'Ghost_Rider',
            'Kebapçı_Celal', 'Adanalı_01', 'Laz_Gamer_61', 'Efe_Zeybek',
            'Klavye_Fatihi', 'Mouse_Ustası', 'Gölge_Savaşçı', 'Bordo_Klavyeli',
            'Yayın_Canavarı', 'Chat_Reisi', 'Donation_Baba', 'Sub_Fabrikası',
            'Bot_Avcısı', 'Noob_Dedektörü', 'Pro_Kesicisi', 'Loot_Hırsızı',
            'Cinc Bir Umut', 'Gamer_Emre', 'Piksel_Prensi', 'Joker_07',
            'Karakter_Yoksunu', 'Kule_Nöbetçisi', 'Zindan_Fatihi', 'Gök_Gürültüsü',
            'Fırtına_Gamer', 'Yalnız_Kurt', 'Gece_Gölgesi', 'Metal_Kafa',
            'Kod_Yazarı', 'Veri_Madencisi', 'Siber_Savaşçı', 'Ağ_Uzmanı',
            'Deli_Dumrul', 'Köroğlu_Reis', 'Battal_Gazi', 'Tarkan_Gamer',
            'Kurt_Pençesi', 'Kartal_Bakışı', 'Pars_Gamer', 'Aslan_Yüreği',
            'Bozkurt_61', 'Yörük_Efe', 'Zeybek_35', 'Aydın_Efesi',
            'Marmarisli', 'Bodrum_Aşığı', 'Ankaragüçlü', 'Çarşı_Grubu',
            'GencFenerbahceli', 'UltraAslan', 'BordoMavi', 'Es_Es_Reis',
            'Göztepeli', 'Karşıyakalı', 'İzmirinEfesi', 'Ege_Oğlu',
            'Akdeniz_Fırtınası', 'Karadeniz_Uşağı', 'Doğu_Beyi', 'Güneydoğu_Yiğidi',
            'Trakya_Gamer', 'Rumeli_Beyi', 'Anadolu_Kartalı'
        ];

        this.chatTexts_general = [
            'SA beyler, yayın akıyor maşallah!',
            'Bu setup kaç TL ağa? Matrix gibi olmuş.',
            'Oynuyorsun bu hayatı be reis!',
            'Yaş kaçtı senin ağa? Büyük gösteriyorsun.',
            'Kameraya bir selam çak bakalım, meşhur olalım :D',
            'Matrix boot ekranı çok havalı duruyor, helal!',
            'Abi o koltuk sana küçük gelmiyor mu? :x',
            'Yatışın yok mu bugün? Enerji az gibi.',
            'Donuyor mu yayın bende mi sorun var?',
            'Yayının kalitesi şaka mı? 4K gibi sanki.',
            'Abi sponsorluk ne zaman geliyor, zengin olunca bizi unutma.',
            'Chat çok sessiz, haydi elleri görelim! 🙌',
            'Reis bitleri nereye atıyoruz? Zengin edelim seni.',
            'Şu odayı bitirince bir room tour gelmez mi be abi?',
            'Koltuk dönmüş sonunda, boynun tutulacaktı valla.',
            'Yayıncı dediğin böyle olur işte, hem komik hem pro!',
            'Abi dün gece rüyamda seni gördüm, 1 milyon sub oluyordun.',
            'Chati biri durdursun, akıyor mübarek!',
            'Buralar değerlenir, biz yerimizi alalım.',
            'Reis bir şarkı aç da neşelenelim be.',
            'Abi senin motivasyonun nereden geliyor?',
            'Vay babayın kemüğüne!',
            'Ağabeyim be, kralsın!',
            'Yayıncıların şahı, chatın padişahı!',
            'Dolar kaç olmuş haberin var mı abi?',
            'Reis arkadaki ışıklar RGB mi?',
            'Oda çok karanlık değil mi abi, gözlerin bozulacak.',
            'Kedi nerede kedi? Yayına kedi lazım!',
            'Cayini çorbani al gel, başlıyoruz!',
            'Abi senin yayinlarin terapi gibi geliyor valla.',
            'Chatta kimler var, bir ses versin bakalım!',
            'Reis hangi sehirdesin? Hemseri cikmayalim.',
            'Oh be açtın sonunda yayını, beklemekten ağaç olduk.',
            'Abi yayın saatin belli olsun da kaçırmayalım.',
            'Su setupu bir gün bize de nasip olur mu be?',
            'Adamsın adam, kralsın kral!',
            'Abi senin enerjin bitmiyor mu hic ya?',
            'Yayın çok kaliteli abi, eline sağlık.',
            'Abi saçlar da şekil hani.',
            'Chat akıyor gece gece.',
            'Abi senin için can feda!',
            'Ooo arkaplan yakıyor ağa, kim bu kız? :D',
            'Duvar kağıdı efsaneymiş, link salar mısın?',
            'Reis waifu seçimin çok başarılı, zevkini beğendim.',
            'Arkaplanı gören chate akıyor resmen haha.'
        ];

        this.chatTexts_gaming = [
            'Abooov o nasıl vuruştu öyle, hile mi açtın naptın?',
            'KEKW bu ne biçim oyunculuk ya :D',
            'Poggers! Efsane ötesi gidiyoruz.',
            'Reis bu oyunun sonu nereye varıyor?',
            'Oynat bakalım!',
            'Abi klavyenin sesi çok tatlı geliyor, mekanik mi?',
            'Hadi be son anda kurtuldun!',
            'Bu yayın bitmez, sabaha kadar buradayız!',
            'Şu hareketi ben yapsam pc patlardı herhalde.',
            'Helal be, nasıl kaçtın ordan!',
            'Abi bu oyunun grafikleri cok hosuma gidiyor.',
            'Hadi be, o kadar yakindin!',
            'Inanilmazsin be abi, inanilmaz!',
            'Oyunun atmosferi çok iyi ya.',
            'Abi mouse sensi kaç sende?',
            'FPS kaç alıyorsun abi orada?',
            'Vay be, resmen süzülüyor yılan gibi.',
            'Tıkla abi tıkla, skor tavan yapsın!',
            'Refleksler çelik gibi maşallah.',
            'Bu oyun seni çok yordu abi ama değiyor.',
            'Hadi be, ufak bir hatayla gitti!',
            'Reis oyunun uzmanı olmuşsun resmen.'
        ];

        this.toxicTexts_general = [
            'Abi çok sıkıcısın ya, kapat şu yayını.',
            'Paraları çöpe atıyorsun resmen, o kasa ne öyle?',
            'Çoluk çocuk doluşmuş chate, yaş kitlesi 5 galiba.',
            'Senin yaptığın yayını ben telefonla daha iyi yaparım.',
            'Bot basmışsın resmen, bu kadar izleyici imkansız.',
            'Konuşma be kafa şişirdin valla.',
            'Kendi kendine konuşuyorsun resmen, deli misin nesin.',
            'Bu yayına zaman harcayanın aklından şüphe ederim.',
            'Banla beni de kurtulalım şu azaptan.',
            'Abi senin mikrofonun cızırtısından kulaklarımız kanadı.',
            'Sende yayıncı tipi yok abi, başka iş bul kendine.',
            'Hadi kış kış, başka kapıya!',
            'Abi bu ses ne? Arkada bulaşık mı yıkıyorlar?',
            'Chatin yarısı bot, kimi kandırıyorsun sen?',
            'Zamanımı geri ver be adam!',
            'Bu yayına giren aklıma tüküreyim.',
            'Sussan daha çok izlenirsin valla.',
            'Abi senin pc kasıyor mu bana mı öyle geliyor?',
            'Arkaplana bak ya, yayıncı değil animeci mübarek.',
            'O kız ne öyle abi, chatti azdırdın resmen.',
            'Yayına mı geldik waifu izlemeye mi belli değil.'
        ];

        this.toxicTexts_gaming = [
            'Leş gibi oynuyorsun, kapat şu yayını.',
            'Matrix falan hikaye, sen önce oynamayı öğren.',
            'Ezik gibi öldün yine hahahaha!',
            'Abi bu oyun baydı, başka bir şey yok mu sende?',
            'Yine mi kaybettin? Sil kanka valla sil.',
            'Grafikler çamur gibi, senin ekran kartı yanmış abi.',
            'Ne anlatıyorsun be abi, icraat görsek artık.',
            'Senin yayının ilaç gibi... uyku ilacı!',
            'Boş yapma reis, oyuna odaklan.',
            'Yine mi reklam? Bıktık valla.',
            'Senin gibi 1000 tane yayıncı var, farkın ne?',
            'Hadi be kanka, senden yayıncı olmaz.',
            'Yayının basligi ile icerigi hic uymuyor.',
            'Senin kadar sansli birini görmedim, yetenek sifir.',
            'Sıkıldım be, aksiyon yok mu aksiyon?',
            'Abi bu nasıl oynamak, gözlerim kanadı.',
            'Loot çalmaya gelmişsin resmen.',
            'Yine hüsran, yine hüsran...'
        ];

        this.donationMessages = [
            'Devam et reis! 💪',
            'Yayın için teşekkürler!',
            'Sub giftleyin!',
            'Efsane içerik!',
            'Ellerine sağlık!',
            'Hayırlı Yayınlar!',
            'Başarılarının devamını dilerim!',
            '<3 <3 <3',
            'Bir dürüm parası da benden olsun.',
            'Reis yeni monitör için bir tuğla da biz koyalım.',
            'Yayının kalitesi için küçücük bir destek.',
            'Kral geri döndü!',
            'Matrix efektine bayıldım, helal olsun.',
            'Desteğimiz seninle abi!',
            'Bu bağış sana feda olsun reis!',
            'Abi çay parası benden!',
            'Güzel yayın, devamını bekliyoruz.',
            'Seni izlemek keyif veriyor.',
            'Daha iyi bir internet için ufak bir destek.',
            'Abi bir gün beraber oyun oynayalım mı?',
            'Desteğimiz tam, yolun açık olsun!',
            'Yayınların müptelası olduk valla.',
            'Abi senin için can feda!',
            'Ufak ama kalpten bir bağış.'
        ];

        this.raidMessages = [
            'RAID GELDİİİ!!! 🎉',
            'Hoşgeldin raidçiler!',
            'SELAMLAR HERKESE!'
        ];

        this.donationSounds = [
            '/src/assets/donate_ses/ara-ara-sound-effect-127279.mp3',
            '/src/assets/donate_ses/arigato-37624.mp3',
            '/src/assets/donate_ses/cute-character-wee-1-188162.mp3',
            '/src/assets/donate_ses/infinity-castle-gate-opening-sound-muzan-463491.mp3',
            '/src/assets/donate_ses/japanese-86844.mp3',
            '/src/assets/donate_ses/senpai-37623.mp3',
            '/src/assets/donate_ses/sound-effect-twinklesparkle-115095.mp3',
            '/src/assets/donate_ses/wow-423653.mp3',
            '/src/assets/donate_ses/yada-yada-95178.mp3'
        ];

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.endStreamBtn.addEventListener('click', () => {
            this.endStream();
        });
    }

    addViewersFromMiniGame(count) {
        this.viewers += count;
        this.addSystemMessage(`🎮 Mini oyun bonusu! +${count} izleyici`);
        this.updateDisplay();
    }

    startStream() {
        this.isActive = true;
        this.streamDuration = 0;
        this.viewers = Math.floor(this.game.state.followers * 0.1) + 5;
        this.chatMessages = 0;
        this.donations = 0;
        this.followerBuffer = 0; // Accumulate fractional followers

        // Show Stream UI
        this.streamUI.classList.remove('hidden');
        this.streamChat.innerHTML = '';
        this.bannedUsers.clear(); // Reset bans per stream or keep them? Reset for now.

        // Initialize display
        this.updateDisplay();

        // Add starting message
        this.addSystemMessage('🎬 Yayın başladı!');

        // Schedule random events
        this.scheduleEvents();
    }

    update(delta) {
        if (!this.isActive) return;

        this.streamDuration += delta;

        // Update progress (now represents energy for the infinite stream)
        const progress = (this.game.state.energy / this.game.state.maxEnergy) * 100;
        this.streamProgress.style.width = `${Math.min(progress, 100)}%`;

        // Update time display (HH:MM:SS format)
        const hours = Math.floor(this.streamDuration / 3600);
        const minutes = Math.floor((this.streamDuration % 3600) / 60);
        const seconds = Math.floor(this.streamDuration % 60);
        this.streamTime.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        // Consume energy
        this.game.state.energy = Math.max(0, this.game.state.energy - this.energyConsumeRate * delta);
        if (this.game.state.energy <= 0) {
            this.addSystemMessage('☢️ Yorgunluktan bayıldın! Yayın kesildi.');
            this.endStream();
            return;
        }

        // PC Health Degradation
        let baseHealthLoss = 0.01; // Tiny base loss per second
        const ocLevel = this.game.state.overclockLevel || 0;
        const ocMultiplier = 1 + (ocLevel * 3); // Overclock significantly increases wear

        // Cooling mitigation
        let coolingEffect = 1.0;
        const coolingName = this.game.state.pcParts.cooling;
        if (coolingName.includes('Sıvı Soğutma')) coolingEffect = 0.5;
        else if (coolingName.includes('Custom S.S.')) coolingEffect = 0.2;

        const healthLoss = baseHealthLoss * ocMultiplier * coolingEffect * delta;
        this.game.state.pcHealth = Math.max(0, this.game.state.pcHealth - healthLoss);

        // Update HUD occasionally (every 1s) to show health
        this._hudUpdateTimer = (this._hudUpdateTimer || 0) + delta;
        if (this._hudUpdateTimer >= 1.0) {
            this._hudUpdateTimer = 0;
            this.game.hud.update();
        }

        // Check for crash during stream
        if (this.game.state.pcHealth <= 0) {
            this.addSystemMessage('🚨 SİSTEM HATASI: Bilgisayar havaya uçtu!');
            this.endStream();
            return;
        }

        // Random viewer fluctuation (every ~2 seconds on average)
        this.viewerTimer = (this.viewerTimer || 0) + delta;
        if (this.viewerTimer >= 2) {
            this.viewerTimer = 0;
            const pcBonus = this.game.state.pcLevel;
            const equipBonus = this.game.state.equipmentLevel;
            const gamingBonus = this.game.computerOS.miniGame ? 2 : 0;

            // Slower growth: increase chance of staying same or decreasing slightly
            // Growth is proportional to followers (Scaled more aggressively now)
            const followerInfluence = Math.sqrt(this.game.state.followers) / 10;
            const growthFactor = Math.log10(this.game.state.followers + 10) + followerInfluence;
            const change = Math.floor(Math.random() * (2 + growthFactor)) - 1;

            this.viewers = Math.max(1, this.viewers + change);
            this.updateDisplay();
        }

        // Real-time Follower Growth
        this.followerTimer = (this.followerTimer || 0) + delta;
        if (this.followerTimer >= 5) { // Every 5 seconds
            this.followerTimer = 0;
            const equipBonus = 1 + (this.game.state.equipmentLevel * 0.2);
            // Growth rate based on viewers
            const gain = (this.viewers * 0.05 * equipBonus);
            this.followerBuffer = (this.followerBuffer || 0) + gain;

            if (this.followerBuffer >= 1) {
                const wholeFollowers = Math.floor(this.followerBuffer);
                this.game.state.followers += wholeFollowers;
                this.followerBuffer -= wholeFollowers;
                this.game.hud.update();
            }
        }

        // Chat message every 3.8-6.6 seconds (Faster by 5% from 4-7)
        this.chatTimer = (this.chatTimer || 0) + delta;
        const chatInterval = 3.8 + Math.random() * 2.8;
        if (this.chatTimer >= chatInterval) {
            this.chatTimer = 0;
            this.addChatMessage();
        }

        // Check if stream should end - removed for infinite stream
        // if (this.streamDuration >= this.maxDuration) {
        //     this.endStream();
        // }
    }

    updateDisplay() {
        this.viewerCount.textContent = this.viewers;
        this.chatCount.textContent = this.chatMessages;
        this.donationTotal.textContent = `${this.donations.toFixed(0)} TL`;
    }

    addChatMessage() {
        const username = this.usernames[Math.floor(Math.random() * this.usernames.length)];
        if (this.bannedUsers.has(username)) return; // Don't allow banned users to talk

        const isToxic = Math.random() < 0.2; // 20% chance of toxic message
        const isGaming = !!this.game.computerOS.miniGame;

        let pool = [];
        if (isToxic) {
            pool = isGaming ? this.toxicTexts_gaming : this.toxicTexts_general;
        } else {
            pool = isGaming ? this.chatTexts_gaming : this.chatTexts_general;
        }

        const text = pool[Math.floor(Math.random() * pool.length)];

        const msg = document.createElement('div');
        msg.className = `chat-message ${isToxic ? 'toxic' : ''}`;
        msg.innerHTML = `<span class="username">${username}:</span> ${text}`;

        if (isToxic) {
            msg.title = "Kullanıcıyı banlamak için tıkla!";
            msg.addEventListener('click', () => {
                this.banUser(username, msg);
            });

            // Moderator Auto-Ban Logic
            // Check if moderator is hired
            if (this.game.state.staff && this.game.state.staff.moderator) {
                // Mod reacts with a delay
                const reactionTime = 1500 + Math.random() * 2000;

                setTimeout(() => {
                    // Check if stream is still active, user isn't already banned, and msg still exists
                    if (this.game.state.isStreaming && !this.bannedUsers.has(username) && msg.parentNode) {
                        this.banUser(username, msg, true); // True = auto-ban
                    }
                }, reactionTime);
            }
        }

        this.streamChat.appendChild(msg);
        this.streamChat.scrollTop = this.streamChat.scrollHeight;

        // Redirect donation points to bank balance handled in addDonation
        this.chatMessages++;
        this.updateDisplay();
    }

    banUser(username, msgElement, isAuto = false) {
        if (this.bannedUsers.has(username)) return;

        this.bannedUsers.add(username);

        // Visual feedback on the message
        msgElement.style.opacity = '0.4';
        msgElement.style.textDecoration = 'line-through';
        msgElement.innerHTML = `🚫 <i>Kullanıcı (${username}) ${isAuto ? '🛡️ [MOD] tarafından' : ''} banlandı.</i>`;

        this.addSystemMessage(`${isAuto ? '🛡️ Moderatör' : 'Yayıncı'}: ${username} süresiz banlandı! 🔨`);
        this.game.showNotification(`${username} ${isAuto ? 'moderatörce' : ''} banlandı! 🔨`);

        // Random Viewer Bonus (3-10) for cleaning chat
        const viewerBonus = Math.floor(Math.random() * 8) + 3; // 3 to 10
        this.viewers += viewerBonus;
        this.updateDisplay();
    }

    addDonation() {
        const username = this.usernames[Math.floor(Math.random() * this.usernames.length)];
        const text = this.donationMessages[Math.floor(Math.random() * this.donationMessages.length)];

        // Donation amount scales with followers and current viewers
        // Reduced base amounts for early game balance
        const baseAmount = Math.floor(Math.random() * 20) + 5; // 5 to 25 TL
        // Slower scaling: Need 5000 followers to double income instead of 1000
        const scaleFactor = 1 + (this.game.state.followers / 5000) + (this.viewers / 500);
        const amount = Math.floor(baseAmount * scaleFactor);

        const msg = document.createElement('div');
        msg.className = 'chat-message donation';

        // 5% bonus if playing a game
        let finalAmount = amount;
        if (this.game.computerOS.miniGame) {
            finalAmount = Math.floor(amount * 1.05);
            msg.innerHTML = `💎 <span class="username">${username}</span> ${finalAmount} TL bağışladı! (Oyun Bonusu! 🎮) "${text}"`;
        } else {
            msg.innerHTML = `💎 <span class="username">${username}</span> ${finalAmount} TL bağışladı! "${text}"`;
        }

        this.streamChat.appendChild(msg);
        this.streamChat.scrollTop = this.streamChat.scrollHeight;

        // ADD TO BANK BALANCE INSTEAD OF LOCAL SESSION
        this.game.state.bankBalance += finalAmount;
        this.donations += finalAmount;
        this.chatMessages++;
        this.updateDisplay();
        this.playDonationSound();
    }

    playDonationSound() {
        if (this.donationSounds.length === 0) return;
        const randomSound = this.donationSounds[Math.floor(Math.random() * this.donationSounds.length)];
        const audio = new Audio(randomSound);
        audio.volume = 0.5;
        audio.play().catch(e => console.error("Ses oynatılamadı:", e));
    }

    addRaid() {
        const raiderCount = Math.floor(Math.random() * 50) + 20;
        const text = this.raidMessages[Math.floor(Math.random() * this.raidMessages.length)];

        const msg = document.createElement('div');
        msg.className = 'chat-message raid';
        msg.innerHTML = `🚀 ${raiderCount} kişilik RAID geldi! ${text}`;

        this.streamChat.appendChild(msg);
        this.streamChat.scrollTop = this.streamChat.scrollHeight;
        this.viewers += raiderCount;
        this.chatMessages++;
        this.updateDisplay();
    }

    addSystemMessage(text) {
        const msg = document.createElement('div');
        msg.className = 'chat-message';
        msg.innerHTML = `<span style="color: #10b981;">⚡ ${text}</span>`;

        this.streamChat.appendChild(msg);
        this.streamChat.scrollTop = this.streamChat.scrollHeight;
    }

    scheduleEvents() {
        // Dynamic donation interval - gets faster as you get more popular
        const baseInterval = 20; // Starts at 20 seconds
        const popularityFactor = Math.min(0.8, (this.game.state.followers / 5000) + (this.viewers / 1000));
        const donationInterval = baseInterval * (1 - popularityFactor);

        this._donationSpawner = setInterval(() => {
            if (this.isActive) {
                // Chance to donate
                // Base chance boosted to 45% + viewer scaling
                const donationChance = 0.45 + (this.viewers * 0.005) + (this.game.state.followers * 0.0001);

                // Cap chance at 90%
                if (Math.random() < Math.min(0.9, donationChance)) {
                    this.addDonation();
                }
            } else {
                clearInterval(this._donationSpawner);
            }
        }, Math.max(1500, donationInterval * 800)); // Shorter intervals (min 1.5s)

        // Maybe a raid?
        if (Math.random() < 0.3) {
            setTimeout(() => {
                if (this.isActive) this.addRaid();
            }, 60000 + Math.random() * 120000); // 1-3 minutes in
        }
    }

    endStream() {
        if (!this.isActive) return;

        this.isActive = false;
        this.streamUI.classList.add('hidden');

        // Calculate earnings (Viewers + Chat activity)
        const baseEarnings = this.viewers * 0.5;
        const bonusFromChat = this.chatMessages * 0.1;
        const streamEarnings = baseEarnings + bonusFromChat;

        // Add to bank (Donations were already added in real-time)
        this.game.state.bankBalance += streamEarnings;

        // Calculate new followers (No longer needed to add here, but keep summary for notification)
        const summaryFollowers = Math.floor(this.viewers * 0.1);

        // Notify game - pass 0 for earnings and 0 for new followers (already added)
        this.game.endStream(0, 0);

        // TRACK STREAM COUNT
        this.game.state.streamCount = (this.game.state.streamCount || 0) + 1;

        // TRIGGER STORY (Horror/Mystery)
        // Chapter 1: First stream
        if (this.game.state.streamCount === 1) {
            this.game.state.hasStreamedOnce = true;
            if (this.game.computerOS && this.game.computerOS.unlockStory) {
                this.game.computerOS.unlockStory();
            }
        }
        // Chapter 2: Third stream -> New photo + intense story
        else if (this.game.state.streamCount === 3) {
            if (this.game.computerOS && this.game.computerOS.unlockStoryChapter2) {
                this.game.computerOS.unlockStoryChapter2();
            }
        }
    }
}

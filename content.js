// Film Resume Pro - Akıllı İnsan Modu

// --- 🛑 KARA LİSTE ---
const yasakliSiteler = [
    "instagram.com", "twitter.com", "x.com", "tiktok.com", "youtube.com/shorts"
];

const suankiAdres = window.location.href;
const siteYasakliMi = yasakliSiteler.some(yasak => suankiAdres.includes(yasak));

if (siteYasakliMi) {
    console.log("⛔ Film Resume Pro: Yasaklı site. Devre dışı.");
} else {
    console.log("✅ Film Resume Pro: Hazır (Akıllı Mod).");

    const islenenVideolar = new WeakSet();

    function getCleanKey() {
        return "vid_resume_" + window.location.hostname + window.location.pathname;
    }

    function videoYakalandi(video) {
        if (islenenVideolar.has(video)) return;
        islenenVideolar.add(video);

        const videoKey = getCleanKey();

        // --- HAFIZADAN ÇEK ---
        chrome.storage.local.get([videoKey], function(result) {
            const kayitliSure = result[videoKey];
            
            if (kayitliSure && parseFloat(kayitliSure) > 10) { // 10 saniyeden azsa hiç uğraşma
                const hedefSure = parseFloat(kayitliSure);
                console.log(`💾 KAYIT VAR: ${hedefSure.toFixed(2)} sn. (Beklemede...)`);

                // --- 1. TAKTİK: AGRESİF OLMA, BEKLE ---
                // "loadedmetadata" olayını bilerek kullanmıyoruz. Oynatıcıyı kilitliyor.
                
                // Video oynamaya başladığında devreye gir
                const akilliIsinlanma = () => {
                    // Güvenlik Kontrolü: Bu bir reklam mı?
                    // Eğer videonun toplam süresi 180 saniyeden (3 dk) kısaysa bu bir reklamdır, ışınlama yapma.
                    if (video.duration < 180) {
                        console.log("⚠️ Tespit: Bu bir reklam veya kısa video. Müdahale edilmiyor.");
                        return;
                    }

                    // Video henüz ışınlanmadıysa VE video gerçekten oynamaya başladıysa (0.1 sn geçtiyse)
                    if (!video.dataset.isinlandi && video.currentTime < 10) {
                        console.log("🚀 Video akmaya başladı, şimdi ışınlanıyor...");
                        video.currentTime = hedefSure;
                        video.dataset.isinlandi = "true"; // Bir daha elleme
                    }
                };

                // Hem 'playing' hem 'timeupdate' dinliyoruz ki kaçırmayalım
                video.addEventListener('playing', akilliIsinlanma);
                
                // En garantisi timeupdate'dir. Video saniyesi akmadan müdahale etmez.
                video.addEventListener('timeupdate', () => {
                    // Video 0.5 saniyeyi geçtiyse ve hala ışınlamadıysak yapıştır.
                    // Bu 0.5 saniye bekleme, oynatıcının reklam yükleme hatasını atlatmasını sağlar.
                    if (video.currentTime > 0.5 && video.currentTime < 5 && !video.dataset.isinlandi) {
                         akilliIsinlanma();
                    }
                });
            }
        });

        // --- SÜREKLİ KAYIT (Filtreli) ---
        let sonKayit = 0;
        video.addEventListener('timeupdate', () => {
            // REKLAM KORUMASI:
            // Eğer videonun toplam süresi 3 dakikadan (180 sn) kısaysa KAYDETME.
            if (video.duration && video.duration < 180) return;

            const simdi = Date.now();
            if (!video.paused && simdi - sonKayit > 2000) {
                sonKayit = simdi;
                let veri = {};
                veri[videoKey] = video.currentTime;
                chrome.storage.local.set(veri);
            }
        });
    }

    // --- GÖZCÜ ---
    const gozcu = new MutationObserver((mutations) => {
        mutations.forEach((m) => {
            m.addedNodes.forEach((node) => {
                if (node.tagName === 'VIDEO') videoYakalandi(node);
                if (node.querySelectorAll) {
                    node.querySelectorAll('video').forEach(videoYakalandi);
                }
            });
        });
    });

    gozcu.observe(document.body, { childList: true, subtree: true });

    setTimeout(() => {
        document.querySelectorAll('video').forEach(videoYakalandi);
    }, 1000);
}
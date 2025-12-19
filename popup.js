// Kayıtları Listele
function listeyiGetir() {
    chrome.storage.local.get(null, function(items) {
        const listeDiv = document.getElementById('liste');
        listeDiv.innerHTML = ""; // Önce temizle
        
        const keys = Object.keys(items);
        
        if (keys.length === 0) {
            listeDiv.innerHTML = "<div class='no-data'>Hiç kayıt yok.</div>";
            return;
        }

        keys.forEach(function(key) {
            // Sadece bizim eklentinin verilerini al (vid_resume_ ile başlayanlar)
            if (key.startsWith("vid_resume_")) {
                const sure = parseFloat(items[key]).toFixed(0);
                // URL'den 'vid_resume_' kısmını atıp temizleyelim
                let temizAd = key.replace("vid_resume_", "");
                // Çok uzunsa kısalt
                if(temizAd.length > 40) temizAd = "..." + temizAd.slice(-40);

                const div = document.createElement('div');
                div.className = 'video-item';
                div.innerHTML = `
                    <div>
                        <span class="site-name">${temizAd}</span>
                        <span class="video-time">Kaldığı Yer: ${sure} sn.</span>
                    </div>
                    <button class="delete-btn" data-key="${key}">Sil</button>
                `;
                listeDiv.appendChild(div);
            }
        });

        // Tekli Silme Butonlarına Tıklama Olayı
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const silinecekKey = this.getAttribute('data-key');
                chrome.storage.local.remove(silinecekKey, function() {
                    listeyiGetir(); // Listeyi yenile
                });
            });
        });
    });
}

// Tümünü Sil Butonu
document.getElementById('clearAll').addEventListener('click', function() {
    if (confirm("Tüm izleme geçmişi silinsin mi?")) {
        chrome.storage.local.clear(function() {
            listeyiGetir();
        });
    }
});

// Açılınca listeyi getir
document.addEventListener('DOMContentLoaded', listeyiGetir);
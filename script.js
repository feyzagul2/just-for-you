const tamam = document.getElementById("tamam");
const baslik = document.getElementById("baslik");
const mektup = document.getElementById("mektup");
const mektupEkrani = document.getElementById("mektupEkrani");
const buketEkrani = document.getElementById("buketEkrani");
const video = document.getElementById("buket");

const GIRIS_SANIYE = 4;   // ilk 4 saniye giriş animasyonu, sonra 11 saniyelik döngü

function buketAc() {
  mektupEkrani.classList.add("gizli");
  buketEkrani.classList.remove("gizli");
  video.currentTime = 0;
  video.play();
  requestAnimationFrame(() => requestAnimationFrame(() => buketEkrani.classList.add("acik")));
}

// Video bitince girişi atlayıp dönen buketi tekrar tekrar göster
video.addEventListener("ended", () => {
  video.currentTime = GIRIS_SANIYE;
  video.play();
});

tamam.addEventListener("click", () => {
  baslik.textContent = "Senin İçin... 💐";
  mektup.innerHTML =
    "<p>En güzel çiçekler bile<br>senin gülüşün kadar güzel değil. ❤️</p>" +
    "<p>Bu buket sana...</p>";
  tamam.style.display = "none";

  setTimeout(buketAc, 2500);
});

// Sayfa açılınca videoyu arka planda hazırla
video.load();

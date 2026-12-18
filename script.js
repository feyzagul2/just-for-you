const yumurta = document.getElementById("yumurta");
const sahne = document.getElementById("sahne");
const baslik = document.getElementById("baslik");
const ipucu = document.getElementById("ipucu");
const mektup = document.getElementById("mektup");
const tamam = document.getElementById("tamam");
const ekran = document.getElementById("ekran");
const buketEkrani = document.getElementById("buketEkrani");
const video = document.getElementById("buket");
const catlaklar = [...document.querySelectorAll("#catlaklar path")];

const TIK_SAYISI = 5;
const GOSTERILEN = [1, 2, 3, 4, 6];   // her dokunuşta kaç çatlak çizgisi görünsün
const GIRIS_SANIYE = 4;
let tik = 0;

yumurta.addEventListener("click", () => {
  if (tik >= TIK_SAYISI) return;
  tik++;

  yumurta.classList.remove("sallan");
  void yumurta.getBoundingClientRect();
  yumurta.classList.add("sallan");

  catlaklar.slice(0, GOSTERILEN[tik - 1]).forEach(p => p.classList.add("goster"));
  ipucu.textContent = tik < TIK_SAYISI ? "Biraz daha dokun... (" + (TIK_SAYISI - tik) + ")" : "";

  if (tik === TIK_SAYISI) setTimeout(kir, 450);
});

function kir() {
  yumurta.classList.add("kirildi");
  baslik.textContent = "💌 Sana Küçük Bir Mektup";
  setTimeout(() => {
    sahne.classList.add("gizli");
    mektup.classList.remove("gizli");
    tamam.classList.remove("gizli");
  }, 700);
}

function buketAc() {
  ekran.classList.add("gizli");
  buketEkrani.classList.remove("gizli");
  video.currentTime = 0;
  video.play();
  requestAnimationFrame(() => requestAnimationFrame(() => buketEkrani.classList.add("acik")));
}

video.addEventListener("ended", () => { video.currentTime = GIRIS_SANIYE; video.play(); });

tamam.addEventListener("click", () => {
  baslik.textContent = "Senin İçin... 💐";
  mektup.style.animation = "none";
  mektup.innerHTML = "<p>En güzel çiçekler bile<br>senin gülüşün kadar güzel değil. ❤️</p><p>Bu buket sana...</p>";
  tamam.style.display = "none";
  setTimeout(buketAc, 2500);
});

video.load();

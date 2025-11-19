/**
 * La Matanza Games - Tienda online profesional
 * JS modular. Filtros avanzados, ruleta con descuento global y cooldown 24h por usuario.
 */

const games = [
  // Aquí van 30+ juegos ejemplo. Se muestran los 5 primeros, añade tus favoritos!
  { nombre: "Cyberpunk 2077", plataforma: "PC", genero: "Aventura", precio: 39.99, imagen: "https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/header.jpg", top: true, new: false },
  { nombre: "Diablo IV", plataforma: "PC", genero: "RPG", precio: 49.99, imagen: "https://cdn.cloudflare.steamstatic.com/steam/apps/2344520/header.jpg", top: false, new: true },
  { nombre: "God of War: Ragnarok", plataforma: "PS5", genero: "Aventura", precio: 51.99, imagen: "https://image.api.playstation.com/vulcan/img/rnd/202110/1909/iVp9gp3JKKFadNWDv6GiLsUM.png", top: true, new: false },
  { nombre: "FIFA 23", plataforma: "Xbox", genero: "Deportes", precio: 34.99, imagen: "https://cdn.cloudflare.steamstatic.com/steam/apps/1811260/header.jpg", top: false, new: false },
  { nombre: "Mario Kart 8 Deluxe", plataforma: "Switch", genero: "Carreras", precio: 45.99, imagen: "https://assets.nintendo.com/image/upload/c_pad,f_auto,h_480,w_320/ncom/en_US/games/switch/m/mario-kart-8-deluxe-switch/hero", top: true, new: false },
  // ... RELLENA HASTA 30+ ...
];

// ============ GESTIÓN DE DESCUENTO GLOBAL =============
function getDiscountFromStorage() {
  const obj = JSON.parse(localStorage.getItem('mtg_ruleta')) || {};
  // Chequea si la fecha está dentro del cooldown 24h
  if (obj.fecha && Date.now() - obj.fecha < 24*60*60*1000) return obj;
  return {};
}
function setDiscountToStorage(descuento) {
  localStorage.setItem('mtg_ruleta', JSON.stringify({
    descuento, fecha: Date.now()
  }));
}
function clearDiscountStorage() {
  localStorage.removeItem('mtg_ruleta')
}

// =============== FILTRADO AVANZADO =====================
const gamesSection = document.getElementById("games-section");
const platformSelect = document.getElementById("platform-select");
const genreSelect = document.getElementById("genre-select");
const priceSelect = document.getElementById("price-select");
const searchInput = document.getElementById("search-input");

// Calcula si el juego pasa el rango de precio
function matchPrecio(precio, rango) {
  switch (rango) {
    case "Todos": return true;
    case "1": return precio < 20;
    case "2": return precio >= 20 && precio < 40;
    case "3": return precio >= 40 && precio <= 60;
    case "4": return precio > 60;
  }
  return true;
}

function renderCatalogo() {
  const pf = platformSelect.value, gen = genreSelect.value, pr = priceSelect.value, txt = searchInput.value.toLowerCase();
  const descuentoObj = getDiscountFromStorage();
  const descuento = descuentoObj.descuento || null;
  gamesSection.innerHTML = "";
  let filtered = games.filter(j =>
    (pf === "Todas" || j.plataforma === pf) &&
    (gen === "Todos" || j.genero === gen) &&
    matchPrecio(j.precio, pr) &&
    j.nombre.toLowerCase().includes(txt)
  );
  if (!filtered.length) {
    gamesSection.innerHTML = "<p style='color: var(--neon-pink); font-size:1.12rem'>No hay juegos que coincidan.</p>";
    return;
  }
  filtered.forEach(juego => {
    const precioFinal = descuento ? Math.round((juego.precio * (1 - descuento/100))*100)/100 : juego.precio;
    const card = document.createElement("div");
    card.className = "game-card";
    if (juego.new) card.dataset.new = "true";
    if (juego.top) card.dataset.top = "true";
    card.innerHTML = `
      <img class="game-img" src="${juego.imagen}" alt="Portada ${juego.nombre}" loading="lazy">
      <div class="game-title">${juego.nombre}</div>
      <div class="game-platform">${juego.plataforma}</div>
      <div class="game-genre">${juego.genero}</div>
      <div class="game-price">${descuento ? `<span class="game-price-old">€${juego.precio.toFixed(2)}</span>` : ""}€${precioFinal.toFixed(2)}</div>
      <button class="buy-btn">Comprar Código</button>
    `;
    card.querySelector('.buy-btn').onclick = () => compraModal(`${juego.nombre} (${juego.plataforma})`);
    gamesSection.appendChild(card);
  });
}

// Filtros
platformSelect.addEventListener("change", renderCatalogo);
genreSelect.addEventListener("change", renderCatalogo);
priceSelect.addEventListener("change", renderCatalogo);
searchInput.addEventListener("input", renderCatalogo);

// =============== MODAL COMPRA ===============
function compraModal(juego) {
  const modalBg = document.getElementById("modal-bg");
  const modal = document.getElementById("modal");
  modal.innerHTML = `
    <strong>¡Compra simulada realizada!</strong>
    <br><br>
    Has adquirido el código digital de:<br>
    <span style="color:var(--neon-purple)">${juego}</span>
    <br><br>
    <span style="font-size:2.1rem; color:var(--neon-green)">✔️</span>
    <br>
    <button class="buy-btn" onclick="closeModal()">Cerrar</button>
  `;
  modalBg.style.display = "block";
  modal.style.display = "block";
  setTimeout(()=>{modal.style.opacity=1;}, 70);
}
window.closeModal = function() {
  document.getElementById("modal-bg").style.display="none";
  document.getElementById("modal").style.display="none";
};

// ============ RULETA DE DESCUENTO =============
const rouletteBtn = document.getElementById("roulette-btn");
const rouletteResult = document.getElementById("roulette-result");
const rouletteCanvas = document.getElementById("roulette-canvas");
const rouletteCooldown = document.getElementById("roulette-cooldown");
const casinoAudio = document.getElementById("casino-sound");
const descuentos = [5,10,15,20,25,30];
const colors = [ "#1de9b6", "#e040fb", "#00d2ff", "#00ff8c", "#974efc", "#ffeb3b" ];

// Animación de ruleta tipo casino
function drawRoulette(selectedIdx = null, spinAngle = 0) {
  const ctx = rouletteCanvas.getContext("2d");
  const r = Math.min(rouletteCanvas.width, rouletteCanvas.height) / 2 - 12;
  const cx = rouletteCanvas.width / 2, cy = rouletteCanvas.height / 2;
  ctx.clearRect(0,0,rouletteCanvas.width,rouletteCanvas.height);
  const slice = 2 * Math.PI / descuentos.length;
  for (let i = 0; i < descuentos.length; i++) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, i*slice + spinAngle, (i+1)*slice + spinAngle);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = (i === selectedIdx) ? 1.0 : 0.85;
    ctx.fill();
    ctx.strokeStyle = "#191a33"; ctx.lineWidth = 2; ctx.stroke();
    // Texto
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(i*slice + slice/2 + spinAngle);
    ctx.textAlign = "center";
    ctx.font = "bold 20px Orbitron,sans-serif";
    ctx.fillStyle = "#fff";
    ctx.shadowColor = colors[i % colors.length]; ctx.shadowBlur = 8;
    ctx.fillText(`${descuentos[i]}%`, r*0.73, 14);
    ctx.restore();
  }
  // Flecha casino animada
  ctx.save();
  ctx.translate(cx, cy-r-12); ctx.rotate(Math.sin(Date.now()/320)*0.16);
  ctx.beginPath();
  ctx.moveTo(0,0); ctx.lineTo(-18,-23); ctx.lineTo(0,-13); ctx.lineTo(18,-23); ctx.closePath();
  ctx.fillStyle = "#ffeb3b"; ctx.shadowColor = "#fff"; ctx.shadowBlur = 12; ctx.fill();
  ctx.restore();
}
drawRoulette();

// Control cooldown
function controlCooldown() {
  const obj = getDiscountFromStorage();
  if (obj.descuento && obj.fecha) {
    const msLeft = 24*60*60*1000 - (Date.now() - obj.fecha);
    if (msLeft > 1000) {
      rouletteBtn.disabled = true;
      rouletteCooldown.style.display = "inline";
      const h = Math.floor(msLeft/(60*60*1000)), m = Math.floor((msLeft%(60*60*1000))/60000), s = Math.floor((msLeft%60000)/1000);
      rouletteCooldown.textContent = `Disponible en: ${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
      return true;
    }
  }
  rouletteBtn.disabled = false;
  rouletteCooldown.style.display = "none";
  return false;
}

// Gira la ruleta y aplica descuento global con cooldown 24h
rouletteBtn.onclick = () => {
  if (controlCooldown()) return;
  rouletteBtn.disabled = true;
  rouletteResult.textContent = "";
  casinoAudio.currentTime = 0; casinoAudio.play();
  let frame = 0, frames = 37;
  const resultIdx = Math.floor(Math.random() * descuentos.length);
  let targetAngle = (2*Math.PI/6)*resultIdx;
  function animateRoulette(ts) {
    frame++;
    let progress = frame / frames;
    let eased = 1 - Math.pow(1 - progress, 3);
    let spinAngle = eased*(12*Math.PI) + targetAngle;
    drawRoulette(resultIdx, spinAngle);
    if (frame < frames) requestAnimationFrame(animateRoulette);
    else {
      setDiscountToStorage(descuentos[resultIdx]);
      rouletteResult.textContent = `¡Descuento global del ${descuentos[resultIdx]}% activado por 24h!`;
      casinoAudio.pause(); casinoAudio.currentTime = 0;
      renderCatalogo(); controlCooldown();
    }
  }
  animateRoulette();
};
setInterval(()=>{drawRoulette(); controlCooldown();}, 800);

// ==== INICIALIZAR ====
renderCatalogo();
controlCooldown();
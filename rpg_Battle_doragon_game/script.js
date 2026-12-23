
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hpText = document.getElementById("hp");
const levelText = document.getElementById("level");
const expText = document.getElementById("exp");
const hpFill = document.getElementById("hpFill");
const expFill = document.getElementById("expFill");
const message = document.getElementById("message");

const W = canvas.width;
const H = canvas.height;

let player;
let enemies = [];
let fireballs = [];
let keys = {};
let moveButtons = {};
let attackHeld = false;
let lastTime = 0;
let spawnTimer = 0;
let gameOver = false;
let messageTimer = 0;

function resetGame() {
  player = {
    x: W / 2,
    y: H / 2,
    hp: 100,
    maxHp: 100,
    level: 1,
    exp: 0,
    nextExp: 30,
    speed: 3,
    direction: -Math.PI / 2,
    attackCooldown: 0,
    hitCooldown: 0
  };

  enemies = [];
  fireballs = [];
  gameOver = false;
  spawnTimer = 0;
  messageTimer = 120;

  showMessage("冒険を始めよう！");
  updateStatus();

  for (let i = 0; i < 3; i++) {
    spawnEnemy();
  }
}

function showMessage(text) {
  message.textContent = text;
  message.style.display = "block";
  messageTimer = 120;
}

function updateStatus() {
  hpText.textContent =
    `HP ${Math.ceil(player.hp)} / ${player.maxHp}`;

  levelText.textContent = `Lv.${player.level}`;

  expText.textContent =
    `EXP ${player.exp} / ${player.nextExp}`;

  hpFill.style.width =
    (player.hp / player.maxHp * 100) + "%";

  expFill.style.width =
    (player.exp / player.nextExp * 100) + "%";
}

// 敵を出現させる
function spawnEnemy() {
  if (enemies.length >= 8) return;

  let x, y;

  // 画面の端から出現
  const side = Math.floor(Math.random() * 4);

  if (side === 0) {
    x = 30;
    y = Math.random() * H;
  } else if (side === 1) {
    x = W - 30;
    y = Math.random() * H;
  } else if (side === 2) {
    x = Math.random() * W;
    y = 30;
  } else {
    x = Math.random() * W;
    y = H - 30;
  }

  enemies.push({
    x,
    y,
    hp: 30 + (player.level - 1) * 5,
    speed: 0.7 + Math.random() * 0.3,
    hitCooldown: 0
  });
}

// ドラゴンの描画
function drawDragon() {
  ctx.save();

  ctx.translate(player.x, player.y);
  ctx.rotate(player.direction + Math.PI / 2);

  // 翼
  ctx.fillStyle = "#398b67";
  ctx.strokeStyle = "#245a43";
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(-13, -5);
  ctx.lineTo(-58, -42);
  ctx.lineTo(-65, 5);
  ctx.lineTo(-38, 24);
  ctx.lineTo(-12, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(13, -5);
  ctx.lineTo(58, -42);
  ctx.lineTo(65, 5);
  ctx.lineTo(38, 24);
  ctx.lineTo(12, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 胴体
  ctx.fillStyle = "#55b982";
  ctx.beginPath();
  ctx.ellipse(0, 12, 27, 39, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // お腹
  ctx.fillStyle = "#f4d69a";
  ctx.beginPath();
  ctx.ellipse(0, 19, 19, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 首と頭
  ctx.fillStyle = "#64c88e";

  ctx.beginPath();
  ctx.ellipse(0, -22, 24, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 角
  ctx.fillStyle = "#f5e5ad";

  ctx.beginPath();
  ctx.moveTo(-15, -40);
  ctx.lineTo(-24, -61);
  ctx.lineTo(-6, -46);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(15, -40);
  ctx.lineTo(24, -61);
  ctx.lineTo(6, -46);
  ctx.fill();
  ctx.stroke();

  // 目
  ctx.fillStyle = "white";

  ctx.beginPath();
  ctx.ellipse(-9, -26, 8, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(9, -26, 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#243a2d";

  ctx.beginPath();
  ctx.arc(-9, -26, 4, 0, Math.PI * 2);
  ctx.arc(9, -26, 4, 0, Math.PI * 2);
  ctx.fill();

  // 鼻
  ctx.fillStyle = "#28734c";

  ctx.beginPath();
  ctx.arc(-5, -10, 2, 0, Math.PI * 2);
  ctx.arc(5, -10, 2, 0, Math.PI * 2);
  ctx.fill();

  // 口
  ctx.strokeStyle = "#245a43";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(0, -7, 8, 0.2, Math.PI - 0.2);
  ctx.stroke();

  ctx.restore();
}

// 敵の描画
function drawEnemy(enemy) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);

  // スライム本体
  ctx.fillStyle = "#5b9cf0";
  ctx.strokeStyle = "#27558a";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(-19, 10);
  ctx.quadraticCurveTo(-23, -17, 0, -20);
  ctx.quadraticCurveTo(23, -17, 19, 10);
  ctx.quadraticCurveTo(0, 24, -19, 10);
  ctx.fill();
  ctx.stroke();

  // 目
  ctx.fillStyle = "white";

  ctx.beginPath();
  ctx.arc(-7, 0, 5, 0, Math.PI * 2);
  ctx.arc(7, 0, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#172b45";

  ctx.beginPath();
  ctx.arc(-7, 0, 2, 0, Math.PI * 2);
  ctx.arc(7, 0, 2, 0, Math.PI * 2);
  ctx.fill();

  // HPバー
  ctx.fillStyle = "#333";
  ctx.fillRect(-18, -30, 36, 5);

  ctx.fillStyle = "#ed625c";
  ctx.fillRect(
    -18,
    -30,
    36 * Math.max(0, enemy.hp / (30 + (player.level - 1) * 5)),
    5
  );

  ctx.restore();
}

// 背景
function drawBackground() {
  ctx.fillStyle = "#86bd6b";
  ctx.fillRect(0, 0, W, H);

  // 草の模様
  ctx.fillStyle = "#73ad5c";

  for (let x = 20; x < W; x += 70) {
    for (let y = 20; y < H; y += 65) {
      ctx.beginPath();
      ctx.arc(
        x + Math.sin(y) * 12,
        y,
        3,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  // 木
  for (let i = 0; i < 8; i++) {
    const x = 70 + (i * 113) % 760;
    const y = 65 + (i * 79) % 430;

    if (Math.hypot(x - player.x, y - player.y) < 90) {
      continue;
    }

    ctx.fillStyle = "#795436";
    ctx.fillRect(x - 5, y, 10, 24);

    ctx.fillStyle = "#367d47";
    ctx.beginPath();
    ctx.arc(x, y - 5, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  // 地面の装飾
  ctx.fillStyle = "#d3c47d";

  for (let i = 0; i < 10; i++) {
    const x = 40 + (i * 97) % 820;
    const y = 40 + (i * 61) % 480;

    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// 炎を発射
function attack() {
  if (gameOver || player.attackCooldown > 0) return;

  const speed = 7;

  fireballs.push({
    x: player.x + Math.cos(player.direction) * 30,
    y: player.y + Math.sin(player.direction) * 30,
    vx: Math.cos(player.direction) * speed,
    vy: Math.sin(player.direction) * speed,
    life: 65
  });

  player.attackCooldown = 15;
}

// レベルアップ
function gainExp(amount) {
  player.exp += amount;

  while (player.exp >= player.nextExp) {
    player.exp -= player.nextExp;
    player.level++;
    player.nextExp = Math.floor(player.nextExp * 1.5);
    player.maxHp += 20;
    player.hp = player.maxHp;
    player.speed += 0.1;

    showMessage("✨ レベルアップ！ Lv." + player.level);
  }

  updateStatus();
}

// 移動
function movePlayer() {
  let dx = 0;
  let dy = 0;

  if (keys["ArrowUp"] || keys["w"] || moveButtons.up) dy--;
  if (keys["ArrowDown"] || keys["s"] || moveButtons.down) dy++;
  if (keys["ArrowLeft"] || keys["a"] || moveButtons.left) dx--;
  if (keys["ArrowRight"] || keys["d"] || moveButtons.right) dx++;

  if (dx !== 0 || dy !== 0) {
    const length = Math.hypot(dx, dy);

    dx /= length;
    dy /= length;

    player.x += dx * player.speed;
    player.y += dy * player.speed;

    player.direction = Math.atan2(dy, dx);
  }

  player.x = Math.max(45, Math.min(W - 45, player.x));
  player.y = Math.max(65, Math.min(H - 45, player.y));
}

// ゲーム更新
function update() {
  if (gameOver) return;

  movePlayer();

  if (attackHeld) attack();

  if (player.attackCooldown > 0) {
    player.attackCooldown--;
  }

  if (player.hitCooldown > 0) {
    player.hitCooldown--;
  }

  // 敵の出現
  spawnTimer++;

  if (spawnTimer > 150) {
    spawnEnemy();
    spawnTimer = 0;
  }

  // 敵の移動
  for (const enemy of enemies) {
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const distance = Math.hypot(dx, dy);

    if (distance > 1) {
      enemy.x += dx / distance * enemy.speed;
      enemy.y += dy / distance * enemy.speed;
    }

    if (enemy.hitCooldown > 0) {
      enemy.hitCooldown--;
    }

    // 接触ダメージ
    if (distance < 34 && player.hitCooldown <= 0) {
      player.hp -= 10;
      player.hitCooldown = 45;
      updateStatus();
      showMessage("ドラゴンがダメージを受けた！");

      if (player.hp <= 0) {
        player.hp = 0;
        gameOver = true;
        showMessage("ゲームオーバー！");
        updateStatus();
      }
    }
  }

  // 炎の移動
  for (const fire of fireballs) {
    fire.x += fire.vx;
    fire.y += fire.vy;
    fire.life--;

    for (const enemy of enemies) {
      if (enemy.hp <= 0) continue;

      if (
        Math.hypot(fire.x - enemy.x, fire.y - enemy.y) < 25
      ) {
        enemy.hp -= 15;
        fire.life = 0;
      }
    }
  }

  fireballs = fireballs.filter(f =>
    f.life > 0 &&
    f.x > 0 && f.x < W &&
    f.y > 0 && f.y < H
  );

  // 倒した敵の処理
  const before = enemies.length;

  enemies = enemies.filter(enemy => {
    if (enemy.hp <= 0) {
      gainExp(10);
      return false;
    }
    return true;
  });

  if (enemies.length < before) {
    showMessage("敵を倒した！ EXP +10");
  }

  if (messageTimer > 0) {
    messageTimer--;
  } else {
    message.style.display = "none";
  }
}

// 描画
function draw() {
  drawBackground();

  // 炎
  for (const fire of fireballs) {
    ctx.fillStyle = "#ffb52e";
    ctx.beginPath();
    ctx.arc(fire.x, fire.y, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff2a0";
    ctx.beginPath();
    ctx.arc(fire.x, fire.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 敵
  enemies.forEach(drawEnemy);

  // ドラゴン
  drawDragon();

  if (gameOver) {
    ctx.fillStyle = "#172b24bb";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "white";
    ctx.font = "bold 42px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", W / 2, H / 2);
    ctx.font = "20px sans-serif";
    ctx.fillText("リスタートしてください", W / 2, H / 2 + 40);
  }
}

// メインループ
function loop(time) {
  if (!lastTime) lastTime = time;

  const delta = Math.min((time - lastTime) / 16.67, 2);
  lastTime = time;

  // フレームに応じて速度を調整
  const oldSpeed = player.speed;
  player.speed = oldSpeed * delta;

  update();

  player.speed = oldSpeed;

  draw();
  requestAnimationFrame(loop);
}

// キーボード操作
document.addEventListener("keydown", e => {
  const key = e.key.toLowerCase();

  if (
    ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
    .includes(key)
  ) {
    e.preventDefault();
  }

  keys[key] = true;

  if (key === " ") {
    attackHeld = true;
  }
});

document.addEventListener("keyup", e => {
  const key = e.key.toLowerCase();
  keys[key] = false;

  if (key === " ") {
    attackHeld = false;
  }
});

// スマホ移動ボタン
document.querySelectorAll("[data-move]").forEach(button => {
  const direction = button.dataset.move;

  button.addEventListener("pointerdown", e => {
    e.preventDefault();
    moveButtons[direction] = true;
  });

  ["pointerup", "pointerleave", "pointercancel"].forEach(type => {
    button.addEventListener(type, () => {
      moveButtons[direction] = false;
    });
  });
});

// 攻撃ボタン
const attackBtn = document.getElementById("attackBtn");

attackBtn.addEventListener("pointerdown", e => {
  e.preventDefault();
  attackHeld = true;
});

["pointerup", "pointerleave", "pointercancel"].forEach(type => {
  attackBtn.addEventListener(type, () => {
    attackHeld = false;
  });
});

// リスタート
document.getElementById("restartBtn").addEventListener(
  "click",
  resetGame
);

resetGame();
requestAnimationFrame(loop);

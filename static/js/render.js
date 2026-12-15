/** Draw the maze board, cartoon pickups, obstacles, Pac-Man trail, and skill scenes. */
const ROCK_COLORS = { stone: ["#a9b0c3", "#596177"], tree: ["#9bf071", "#328a60"], thorn: ["#ff997e", "#a53f58"] };

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath(); context.roundRect(x, y, width, height, radius); context.fill();
}

function drawPacman(context, x, y, radius, angle, color) {
  const mouth = 0.34;
  context.fillStyle = color;
  context.beginPath(); context.moveTo(x, y);
  context.arc(x, y, radius, angle + mouth, angle + Math.PI * 2 - mouth);
  context.closePath(); context.fill();
  context.fillStyle = "#28243a";
  const eyeAngle = angle - 0.85;
  context.beginPath(); context.arc(x + Math.cos(eyeAngle) * radius * 0.52, y + Math.sin(eyeAngle) * radius * 0.52, Math.max(1.5, radius * 0.11), 0, Math.PI * 2); context.fill();
}

function drawCandy(context, centerX, centerY, size) {
  context.save(); context.translate(centerX, centerY); context.rotate(-0.55);
  context.fillStyle = "#ff74c9"; context.strokeStyle = "#ffe1f5"; context.lineWidth = Math.max(1, size * 0.07);
  context.beginPath(); context.moveTo(-size * .22, -size * .18); context.lineTo(-size * .48, -size * .38); context.lineTo(-size * .46, size * .22); context.lineTo(-size * .2, size * .16); context.closePath(); context.fill(); context.stroke();
  context.beginPath(); context.moveTo(size * .22, -size * .18); context.lineTo(size * .48, -size * .38); context.lineTo(size * .46, size * .22); context.lineTo(size * .2, size * .16); context.closePath(); context.fill(); context.stroke();
  const gradient = context.createLinearGradient(0, -size * .38, 0, size * .38); gradient.addColorStop(0, "#fff7b3"); gradient.addColorStop(.55, "#ff9ad8"); gradient.addColorStop(1, "#ee4b9c");
  context.fillStyle = gradient; context.beginPath(); context.ellipse(0, 0, size * .29, size * .4, 0, 0, Math.PI * 2); context.fill(); context.stroke();
  context.strokeStyle = "#fff3ba"; context.lineWidth = Math.max(1, size * .055); context.beginPath(); context.arc(-size * .035, 0, size * .16, -.8, 1.7); context.stroke();
  context.restore();
}

function drawRock(context, rock, x, y, size) {
  const half = size * .39;
  context.save(); context.translate(x, y);
  if (rock.kind === "tree") {
    context.fillStyle = "#875137"; roundedRect(context, -half * .2, half * .05, half * .4, half * .9, half * .12);
    const leaves = [[0, -.28, .62], [-.34, .04, .44], [.34, .04, .44]];
    for (const [cx, cy, scale] of leaves) {
      context.fillStyle = "#42a965"; context.strokeStyle = "#b7f28a"; context.lineWidth = Math.max(1, size * .045);
      context.beginPath(); context.arc(cx * half, cy * half, half * scale, 0, Math.PI * 2); context.fill(); context.stroke();
    }
    context.fillStyle = "#e8f4a2"; context.beginPath(); context.arc(-half * .2, -half * .36, half * .1, 0, Math.PI * 2); context.fill();
  } else if (rock.kind === "thorn") {
    context.strokeStyle = "#71c66b"; context.lineWidth = Math.max(2, size * .14); context.lineCap = "round";
    context.beginPath(); context.moveTo(-half * .68, half * .5); context.quadraticCurveTo(0, -half * .5, half * .68, half * .46); context.stroke();
    for (const [tx, ty, sign] of [[-.4, .25, -1], [-.1, -.08, 1], [.22, -.13, -1], [.48, .2, 1]]) {
      context.fillStyle = "#ff727c"; context.strokeStyle = "#ffd0a2"; context.lineWidth = 1;
      context.beginPath(); context.moveTo(tx * half, ty * half); context.lineTo((tx + sign * .25) * half, (ty - .36) * half); context.lineTo((tx + sign * .24) * half, (ty + .13) * half); context.closePath(); context.fill(); context.stroke();
    }
  } else {
    const gradient = context.createLinearGradient(-half, -half, half, half); gradient.addColorStop(0, ROCK_COLORS.stone[0]); gradient.addColorStop(1, ROCK_COLORS.stone[1]);
    context.fillStyle = gradient; context.strokeStyle = "#e2e6ee"; context.lineWidth = Math.max(1, size * .05);
    context.beginPath(); context.moveTo(-half * .9, -half * .2); context.lineTo(-half * .52, -half * .78); context.lineTo(half * .24, -half * .86); context.lineTo(half * .85, -half * .32); context.lineTo(half * .72, half * .58); context.lineTo(half * .1, half * .85); context.lineTo(-half * .72, half * .58); context.closePath(); context.fill(); context.stroke();
    context.fillStyle = "#eaf1ff"; context.beginPath(); context.ellipse(-half * .25, -half * .38, half * .22, half * .1, -.4, 0, Math.PI * 2); context.fill();
  }
  // Friendly eyes make each obstacle read as a small arcade character.
  if (rock.kind !== "thorn") {
    context.fillStyle = "#202536";
    context.beginPath(); context.arc(-half * .2, half * .08, Math.max(1.1, size * .045), 0, Math.PI * 2); context.arc(half * .2, half * .08, Math.max(1.1, size * .045), 0, Math.PI * 2); context.fill();
    context.strokeStyle = "#202536"; context.lineWidth = Math.max(1, size * .035); context.beginPath(); context.arc(0, half * .23, half * .15, .15, Math.PI - .15); context.stroke();
  }
  context.restore();
}

function cubicPoint(start, end, t, width, height) {
  const curve = Math.max(24, Math.min(height * .28, Math.abs(end.x - start.x) * .22 + Math.abs(end.y - start.y) * .22));
  const first = { x: start.x + (end.x - start.x) * .28, y: Math.max(18, start.y - curve) };
  const second = { x: start.x + (end.x - start.x) * .72, y: Math.max(18, end.y - curve) };
  const u = 1 - t;
  const x = u ** 3 * start.x + 3 * u ** 2 * t * first.x + 3 * u * t ** 2 * second.x + t ** 3 * end.x;
  const y = u ** 3 * start.y + 3 * u ** 2 * t * first.y + 3 * u * t ** 2 * second.y + t ** 3 * end.y;
  const near = Math.max(0, t - .01), far = Math.min(1, t + .01);
  const pointAt = (p) => {
    const q = 1 - p;
    return { x: q ** 3 * start.x + 3 * q ** 2 * p * first.x + 3 * q * p ** 2 * second.x + p ** 3 * end.x,
      y: q ** 3 * start.y + 3 * q ** 2 * p * first.y + 3 * q * p ** 2 * second.y + p ** 3 * end.y };
  };
  const a = pointAt(near), b = pointAt(far);
  return { x: Math.max(12, Math.min(width - 12, x)), y: Math.max(12, Math.min(height - 12, y)), angle: Math.atan2(b.y - a.y, b.x - a.x) };
}

function drawSkillScene(context, canvas, state, now, cellSize) {
  const scene = state.cinematic;
  if (!scene) return;
  const elapsed = now - scene.startedAt;
  context.fillStyle = "rgba(6, 8, 19, .72)";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const isE = scene.type === "E";
  const title = isE ? "糖果吸取" : "火力全开";
  const accent = isE ? "#78ef8c" : "#ff9138";
  context.textAlign = "center";
  context.fillStyle = accent;
  context.font = "700 14px monospace";
  context.fillText(`${scene.type} SKILL`, centerX, centerY - 58);
  context.fillStyle = "#fff8df";
  context.font = "800 30px 'Microsoft YaHei', sans-serif";
  context.fillText(title, centerX, centerY - 28);

  if (isE && elapsed >= 1200 && scene.target) {
    // The glowing Pac-Man follows the same smooth curve out to the candy and back.
    const flightElapsed = elapsed - 1200;
    const goingOut = flightElapsed < 900;
    const legProgress = Math.min(1, (goingOut ? flightElapsed : flightElapsed - 900) / 900);
    const eased = legProgress < .5 ? 2 * legProgress ** 2 : 1 - (-2 * legProgress + 2) ** 2 / 2;
    const start = { x: (scene.origin.x + .5) * cellSize, y: (scene.origin.y + .5) * cellSize };
    const destination = { x: (scene.target.x + .5) * cellSize, y: (scene.target.y + .5) * cellSize };
    const curvePoint = cubicPoint(start, destination, goingOut ? eased : 1 - eased, canvas.width, canvas.height);
    const angle = goingOut ? curvePoint.angle : curvePoint.angle + Math.PI;
    context.save();
    context.globalAlpha = .42;
    context.strokeStyle = accent;
    context.lineWidth = Math.max(2, cellSize * .16);
    context.setLineDash([cellSize * .3, cellSize * .22]);
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.quadraticCurveTo((start.x + destination.x) / 2, Math.max(8, Math.min(start.y, destination.y) - canvas.height * .2), destination.x, destination.y);
    context.stroke();
    context.restore();
    drawPacman(context, curvePoint.x, curvePoint.y, cellSize * .43, angle, accent);
    if (goingOut && legProgress > .84 && !scene.collected) context.fillText("MUNCH!", destination.x, destination.y - cellSize * .62);
    if (!goingOut && legProgress < .2) context.fillText("飞回中", curvePoint.x, curvePoint.y - cellSize * .58);
  } else {
    // Skill title and icon fly into the dimmed board during the 1.2 second cut-in.
    const progress = Math.min(1, elapsed / 1000);
    const ease = 1 - (1 - progress) ** 3;
    const iconX = centerX + (1 - ease) * canvas.width * .31;
    const iconY = centerY + 20 - Math.sin(ease * Math.PI) * 25;
    const pulse = .9 + .1 * Math.sin(now / 70);
    context.save();
    context.globalAlpha = pulse;
    drawPacman(context, iconX, iconY, cellSize * 1.05, 0, accent);
    if (isE) drawCandy(context, iconX + cellSize * .92, iconY + cellSize * .2, cellSize * .46);
    context.restore();
  }
}
function drawBoard(canvas, state, now = performance.now()) {
  const context = canvas.getContext("2d");
  const cellSize = canvas.width / state.columns;
  const size = cellSize * state.rows;
  context.clearRect(0, 0, canvas.width, canvas.height);
  const background = context.createLinearGradient(0, 0, size, size); background.addColorStop(0, "#171a30"); background.addColorStop(1, "#111322");
  context.fillStyle = background; context.fillRect(0, 0, size, size);
  context.strokeStyle = "#242943"; context.lineWidth = 1;
  for (let index = 0; index <= state.columns; index += 1) {
    context.beginPath(); context.moveTo(index * cellSize + .5, 0); context.lineTo(index * cellSize + .5, size); context.stroke();
    context.beginPath(); context.moveTo(0, index * cellSize + .5); context.lineTo(size, index * cellSize + .5); context.stroke();
  }

  // Treat the candy as a glossy wrapped arcade sweet.
  if (state.candy) {
    const cx = (state.candy.x + .5) * cellSize, cy = (state.candy.y + .5) * cellSize;
    context.save(); context.shadowColor = "#ff71cd"; context.shadowBlur = cellSize * .65;
    drawCandy(context, cx, cy, cellSize * .78); context.restore();
  }
  for (const rock of state.rocks) drawRock(context, rock, (rock.x + .5) * cellSize, (rock.y + .5) * cellSize, cellSize * .92);

  const qRemaining = state.qActiveUntil - now;
  const warningFlash = qRemaining > 0 && qRemaining <= 1500 && Math.floor(now / 135) % 2 === 0;
  state.snake.forEach((part, index) => {
    if (index === 0) return;
    const color = state.mode === "fun" && qRemaining > 0 ? (warningFlash ? "#8aff86" : "#ff9138") : "#69d998";
    const shadow = state.mode === "fun" && qRemaining > 0 ? (warningFlash ? "#39ad57" : "#b9792d") : "#328864";
    const radius = cellSize * .24;
    const gradient = context.createRadialGradient(part.x * cellSize + cellSize * .38, part.y * cellSize + cellSize * .34, 1, part.x * cellSize + cellSize * .5, part.y * cellSize + cellSize * .5, radius * 1.8);
    gradient.addColorStop(0, color); gradient.addColorStop(1, shadow); context.fillStyle = gradient;
    context.beginPath(); context.arc((part.x + .5) * cellSize, (part.y + .5) * cellSize, radius, 0, Math.PI * 2); context.fill();
  });
  if (state.snake.length && state.cinematic?.type !== "E") {
    const head = state.snake[0];
    const angle = Math.atan2(state.direction.y, state.direction.x);
    const color = state.mode === "fun" && qRemaining > 0 ? (warningFlash ? "#8aff86" : "#ff9138") : "#69d998";
    drawPacman(context, (head.x + .5) * cellSize, (head.y + .5) * cellSize, cellSize * .43, angle, color);
  }
  if (state.mode === "fun" && qRemaining > 0) {
    context.fillStyle = warningFlash ? "#a8ff6b" : "#ffe07a"; context.font = `bold ${Math.max(11, cellSize * .45)}px monospace`; context.textAlign = "left";
    context.fillText(`Q ${Math.max(0, qRemaining / 1000).toFixed(1)}s`, 12, 24);
  }
  drawSkillScene(context, canvas, state, now, cellSize);
}






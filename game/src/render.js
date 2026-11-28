// Every pixel of Gobble Run: the autumn farm, the kitchen, the forest edge,
// Tilly the turkey, Farmer Bram, the hazards, the HUD and every screen.
// All art is drawn with canvas paths, so the game needs no image files.
import { GROUND_Y, KNIFE, OVEN, RUN_LENGTH, STAGES, TURKEY, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const TITLE_FONT = 'Georgia, "Times New Roman", serif';
const HUD_FONT = 'Verdana, Geneva, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, stage, time) {
  const colours = STAGES[stage];
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, colours.sky);
  gradient.addColorStop(0.7, '#f8d08a');
  gradient.addColorStop(1, '#e8a34c');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 4);
  // Low autumn sun.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 1080, 110, 52, 52);
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ellipse(ctx, 1080, 110, 84, 84);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 360 + time * 12) % (VIEW.width + 320)) - 160;
    const cy = 70 + i * 42;
    ellipse(ctx, cx, cy, 62, 20);
    ellipse(ctx, cx + 44, cy + 6, 46, 16);
    ellipse(ctx, cx - 48, cy + 8, 40, 14);
  }
}

function drawFarmBackdrop(ctx, stage, distance) {
  const colours = STAGES[stage];
  ctx.fillStyle = colours.far;
  if (stage <= 1) {
    // The red barn, sliding past slowly.
    const bx = 900 - ((distance * 6) % 1500);
    ctx.fillRect(bx, 430, 220, 180);
    ctx.beginPath();
    ctx.moveTo(bx - 16, 432);
    ctx.lineTo(bx + 110, 350);
    ctx.lineTo(bx + 236, 432);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f8d08a';
    ctx.fillRect(bx + 88, 520, 44, 90);
    ctx.fillStyle = colours.far;
  }
  // Rolling hills and trees, two parallax layers.
  ctx.fillStyle = colours.far;
  for (let i = 0; i < 3; i += 1) {
    const hx = ((i * 520 - distance * 3) % (VIEW.width + 400)) - 200;
    ctx.beginPath();
    ctx.ellipse(hx, GROUND_Y + 10, 320, 90, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 5; i += 1) {
    const tx = ((i * 331 - distance * 9) % (VIEW.width + 240)) - 120;
    ctx.fillStyle = '#7c4a1e';
    ctx.fillRect(tx - 7, GROUND_Y - 96, 14, 100);
    ctx.fillStyle = i % 2 ? '#c96f2e' : '#d9a441';
    ellipse(ctx, tx, GROUND_Y - 130, 62, 52);
    ellipse(ctx, tx - 38, GROUND_Y - 100, 40, 32);
    ellipse(ctx, tx + 38, GROUND_Y - 100, 40, 32);
  }
}

function drawKitchenBackdrop(ctx, time) {
  // Inside the farmhouse kitchen: tiled wall, a window on the yard, pans.
  ctx.fillStyle = '#e8c9a0';
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  ctx.strokeStyle = 'rgba(140, 90, 40, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 40; y < GROUND_Y; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  for (let x = 0; x < VIEW.width; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  // Window onto the yard.
  ctx.fillStyle = '#f7b267';
  ctx.fillRect(880, 90, 260, 190);
  ctx.fillStyle = '#7c4a1e';
  ctx.fillRect(1000, 90, 12, 190);
  ctx.fillRect(880, 175, 260, 12);
  ctx.fillStyle = '#5f8f3e';
  ctx.beginPath();
  ctx.ellipse(1010, 268, 120, 26, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Hanging pans and a clock.
  ctx.fillStyle = '#4a4a4a';
  ctx.strokeStyle = '#9a9a9a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    const px = 150 + i * 90;
    ellipse(ctx, px, 120, 34, 34);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px, 86);
    ctx.lineTo(px, 70);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 620, 110, 34, 34);
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(620, 110);
  ctx.lineTo(620 + 18 * Math.cos(time), 110 + 18 * Math.sin(time));
  ctx.stroke();
}

function drawGround(ctx, stage) {
  if (stage === 2) {
    ctx.fillStyle = '#a4713d';
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.strokeStyle = 'rgba(60, 30, 5, 0.35)';
    ctx.lineWidth = 3;
    for (let x = 20; x < VIEW.width; x += 110) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x - 30, VIEW.height);
      ctx.stroke();
    }
    return;
  }
  ctx.fillStyle = '#8a5a28';
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = '#6f9e3f';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 18);
  ctx.fillStyle = '#5f8f3e';
  for (let i = 0; i < 26; i += 1) {
    const gx = (i * 97) % VIEW.width;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 18);
    ctx.lineTo(gx + 6, GROUND_Y + 4);
    ctx.lineTo(gx + 12, GROUND_Y + 18);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLeaves(ctx, leaves) {
  for (const leaf of leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(Math.sin(leaf.sway + leaf.y / 40) * 0.8);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawTurkey(ctx, state, hidden) {
  const t = state.turkey;
  if (hidden) {
    // Only her tail feathers poke out of the haystack.
    ctx.save();
    ctx.translate(TURKEY.x + 20, GROUND_Y - 84);
    ctx.fillStyle = '#c96f2e';
    for (let i = -1; i <= 1; i += 1) {
      ctx.save();
      ctx.rotate(i * 0.5 - 0.4);
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }
  const sliding = t.sliding > 0;
  const airborne = t.y > 0;
  const stumbling = t.stumbling > 0;
  const run = Math.sin(t.runPhase * 2);
  const baseX = TURKEY.x + TURKEY.width / 2;
  const baseY = GROUND_Y - t.y;

  ctx.save();
  ctx.translate(baseX, baseY);
  if (stumbling && Math.floor(state.time * 14) % 2 === 0) ctx.globalAlpha = 0.45;
  if (sliding) ctx.scale(1.15, 0.62);
  if (airborne) ctx.rotate(-0.12);

  // Tail fan.
  const tailColours = ['#c96f2e', '#d9a441', '#a34d1e', '#7c3315', '#e07a3f'];
  for (let i = 0; i < 5; i += 1) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.translate(-26, -46);
    ctx.rotate(angle - Math.PI / 2);
    ctx.fillStyle = tailColours[i];
    ctx.beginPath();
    ctx.ellipse(0, -30, 13, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5f2c10';
    ctx.beginPath();
    ctx.ellipse(0, -52, 5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e07a3f';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const legSwing = airborne ? 14 : run * 16;
  ctx.beginPath();
  ctx.moveTo(-8, -18);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -18);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#8b5a2b';
  ellipse(ctx, 0, -44, 36, 30);
  ctx.fillStyle = '#b07a3e';
  ellipse(ctx, 6, -38, 24, 20);
  // Wing.
  ctx.fillStyle = '#6f451f';
  ctx.beginPath();
  ctx.ellipse(-4, -44, 20, 13, -0.3, 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(22, -84, 12, 30);
  ctx.fillStyle = '#a06a35';
  ellipse(ctx, 30, -88, 15, 14);
  // Beak, wattle and eye.
  ctx.fillStyle = '#e07a3f';
  ctx.beginPath();
  ctx.moveTo(42, -90);
  ctx.lineTo(56, -85);
  ctx.lineTo(42, -80);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 34, -76, 4, 8);
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, 33, -92, 4.5, 4.5);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 34, -92, 2.2, 2.2);
  ctx.restore();
}

function drawFarmer(ctx, state) {
  // Bram's screen position follows the gap: close means on screen.
  const gapPx = state.farmerGap * 2.4;
  const x = TURKEY.x - 60 - gapPx;
  if (x < -140) return;
  const run = Math.sin(state.time * 14);
  const baseY = GROUND_Y;
  ctx.save();
  ctx.translate(x, baseY);
  // Legs and boots.
  ctx.strokeStyle = '#2e4a6b';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -58);
  ctx.lineTo(-8 + run * 18, 0);
  ctx.moveTo(10, -58);
  ctx.lineTo(10 - run * 18, 0);
  ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-14 + run * 18, -8, 18, 8);
  ctx.fillRect(4 - run * 18, -8, 18, 8);
  // Overalls and shirt.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-22, -108, 48, 52);
  ctx.fillStyle = '#2e4a6b';
  ctx.fillRect(-22, -84, 48, 30);
  ctx.fillRect(-16, -108, 10, 26);
  ctx.fillRect(8, -108, 10, 26);
  // Arms, one waving a pitchfork.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(20, -100);
  ctx.lineTo(38, -72 - run * 6);
  ctx.moveTo(-20, -100);
  ctx.lineTo(-34, -76 + run * 6);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(38, -72 - run * 6);
  ctx.lineTo(52, -148);
  ctx.stroke();
  ctx.strokeStyle = '#cfd6dd';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(52 + i * 7, -148);
    ctx.lineTo(52 + i * 9, -168);
    ctx.stroke();
  }
  // Head, beard, straw hat.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, 2, -122, 16, 15);
  ctx.fillStyle = '#e8e0cc';
  ellipse(ctx, 2, -110, 14, 9);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(2, -134, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -138, 15, 9, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Angry eyes.
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, -128);
  ctx.lineTo(2, -125);
  ctx.moveTo(12, -128);
  ctx.lineTo(4, -125);
  ctx.stroke();
  // Shout bubble when he is close.
  if (state.farmerGap < 32) {
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, -6, -196, 118, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 20px ' + HUD_FONT;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('COME BACK!', 4, -178);
  }
  ctx.restore();
}

function drawObstacle(ctx, obstacle, time) {
  const { kind, x, y, width, height } = obstacle;
  ctx.save();
  if (kind === 'fence') {
    ctx.fillStyle = '#7c4a1e';
    ctx.fillRect(x, y, 10, height);
    ctx.fillRect(x + width - 10, y, 10, height);
    ctx.fillStyle = '#a06a35';
    ctx.fillRect(x - 6, y + 8, width + 12, 12);
    ctx.fillRect(x - 6, y + 34, width + 12, 12);
  } else if (kind === 'bale') {
    ctx.fillStyle = '#d9a441';
    ellipse(ctx, x + width / 2, y + height / 2, width / 2, height / 2);
    ctx.strokeStyle = '#b07a3e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2 - 10, height / 2 - 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2 - 22, height / 2 - 22, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'mud') {
    ctx.fillStyle = '#5f3d1a';
    ellipse(ctx, x + width / 2, y + 6, width / 2, 10);
    ctx.fillStyle = '#7c4f22';
    ellipse(ctx, x + width / 2 - 20, y + 4, 22, 5);
    ellipse(ctx, x + width / 2 + 26, y + 6, 16, 4);
  } else if (kind === 'knife') {
    const swing = Math.sin(obstacle.phase);
    const drop = (1 - Math.abs(swing)) * 66;
    const angle = swing * 0.5;
    ctx.strokeStyle = '#6f451f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + width / 2, 0);
    ctx.lineTo(x + width / 2, y + drop - 20);
    ctx.stroke();
    ctx.save();
    ctx.translate(x + width / 2, y + drop + height / 2);
    ctx.rotate(angle);
    ctx.fillStyle = '#cfd6dd';
    ctx.beginPath();
    ctx.moveTo(-13, -height / 2 + 18);
    ctx.lineTo(13, -height / 2 + 18);
    ctx.lineTo(0, height / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5f2c10';
    ctx.fillRect(-6, -height / 2, 12, 22);
    ctx.restore();
  } else if (kind === 'oven') {
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = '#e07a3f';
    roundRect(ctx, x + 16, y + 34, width - 32, 54, 8);
    ctx.fill();
    ctx.fillStyle = '#ffdf8a';
    ctx.fillRect(x + 16, y + 34, width - 32, 12);
    ctx.fillStyle = '#cfd6dd';
    ctx.fillRect(x + 16, y + 16, width - 32, 8);
    for (let i = 0; i < 3; i += 1) {
      ellipse(ctx, x + 40 + i * 34, y + 12, 8, 8);
    }
    // Steam.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i += 1) {
      const sx = x + 30 + i * 44;
      ctx.beginPath();
      ctx.moveTo(sx, y - 6);
      ctx.quadraticCurveTo(sx + 8, y - 26, sx - 4 + Math.sin(time * 3 + i) * 6, y - 44);
      ctx.stroke();
    }
  } else if (kind === 'pumpkin') {
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(time * 3);
    ctx.fillStyle = '#e07a3f';
    ellipse(ctx, 0, 0, width / 2, height / 2);
    ctx.strokeStyle = '#b4552d';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(0, 0, width / 2 - 8 + i * 4, height / 2 - 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#5f8f3e';
    ctx.fillRect(x + width / 2 - 3, y - 10, 6, 12);
  }
  ctx.restore();
}

function drawPickup(ctx, pickup, time) {
  ctx.save();
  if (pickup.kind === 'corn') {
    const bob = Math.sin(time * 4 + pickup.x / 40) * 4;
    ctx.translate(pickup.x + 17, pickup.y + 22 + bob);
    ctx.fillStyle = '#f2c230';
    ellipse(ctx, 0, 0, 13, 20);
    ctx.fillStyle = '#d9a441';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(i * 6, 0, 2, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5f8f3e';
    ctx.beginPath();
    ctx.moveTo(-12, 14);
    ctx.lineTo(-20, 26);
    ctx.lineTo(-6, 22);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, 14);
    ctx.lineTo(20, 26);
    ctx.lineTo(6, 22);
    ctx.closePath();
    ctx.fill();
  } else {
    const bob = Math.sin(time * 3 + pickup.x / 30) * 6;
    ctx.translate(pickup.x + 20, pickup.y + 20 + bob);
    ctx.fillStyle = 'rgba(242, 194, 48, 0.3)';
    ellipse(ctx, 0, 0, 30, 30);
    ctx.fillStyle = '#f2c230';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 20, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, 2, -8, 3, 8);
  }
  ctx.restore();
}

function drawHaystack(ctx, hay) {
  ctx.save();
  ctx.fillStyle = hay.used ? '#c99a4a' : '#d9a441';
  ctx.beginPath();
  ctx.moveTo(hay.x, GROUND_Y);
  ctx.lineTo(hay.x + hay.width / 2, GROUND_Y - hay.height);
  ctx.lineTo(hay.x + hay.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b07a3e';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(hay.x + (hay.width * i) / 4 - 14, GROUND_Y - (hay.height * i) / 4);
    ctx.lineTo(hay.x + (hay.width * i) / 4 + 14, GROUND_Y - (hay.height * i) / 4);
    ctx.stroke();
  }
  if (!hay.used) {
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, hay.x + 18, GROUND_Y - hay.height - 34, 84, 24, 8);
    ctx.fill();
    ctx.fillStyle = '#5f2c10';
    ctx.font = 'bold 13px ' + HUD_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HIDE: ↓', hay.x + 60, GROUND_Y - hay.height - 22);
  }
  ctx.restore();
}

function drawHearts(ctx, lives, x, y) {
  for (let i = 0; i < 3; i += 1) {
    const hx = x + i * 34;
    ctx.fillStyle = i < lives ? '#c0392b' : 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.moveTo(hx, y + 8);
    ctx.bezierCurveTo(hx - 12, y - 4, hx - 22, y + 6, hx, y + 20);
    ctx.bezierCurveTo(hx + 22, y + 6, hx + 12, y - 4, hx, y + 8);
    ctx.fill();
  }
}

function drawHUD(ctx, state, best) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(60, 30, 5, 0.55)';
  roundRect(ctx, 16, 14, VIEW.width - 32, 92, 16);
  ctx.fill();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 15px ' + HUD_FONT;
  ctx.fillText('SCORE', 36, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px ' + HUD_FONT;
  ctx.fillText(String(state.score).padStart(4, '0'), 36, 66);
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 13px ' + HUD_FONT;
  ctx.fillText('BEST ' + String(Math.max(best, state.score)).padStart(4, '0'), 170, 34);

  // Distance progress in the middle.
  const barX = 330;
  const barW = 520;
  const barY = 46;
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 15px ' + HUD_FONT;
  ctx.fillText(STAGES[state.stage].name, barX, 34);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'right';
  ctx.fillText(Math.floor(state.distance) + ' m / 1000 m', barX + barW, 34);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  roundRect(ctx, barX, barY, barW, 16, 8);
  ctx.fill();
  const progress = Math.min(1, state.distance / RUN_LENGTH);
  ctx.fillStyle = '#f2c230';
  roundRect(ctx, barX, barY, Math.max(16, barW * progress), 16, 8);
  ctx.fill();
  // Stage ticks.
  ctx.fillStyle = '#ffffff';
  for (const stage of STAGES) {
    const tx = barX + (stage.from / RUN_LENGTH) * barW;
    ctx.fillRect(tx, barY - 4, 2, 24);
  }
  // The turkey marker on the bar.
  const mx = barX + barW * progress;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(mx, barY + 24);
  ctx.lineTo(mx - 6, barY + 34);
  ctx.lineTo(mx + 6, barY + 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 12px ' + HUD_FONT;
  ctx.fillText('ESCAPE AT 1000 m', barX, 92);

  // Lives and the farmer meter on the right.
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 15px ' + HUD_FONT;
  ctx.fillText('LIVES', 900, 34);
  drawHearts(ctx, state.lives, 900, 44);
  ctx.fillStyle = '#ffdf8a';
  ctx.fillText('FARMER BRAM', 1050, 34);
  const gapRatio = Math.max(0, Math.min(1, state.farmerGap / 140));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  roundRect(ctx, 1050, 48, 190, 14, 7);
  ctx.fill();
  ctx.fillStyle = gapRatio < 0.25 ? '#c0392b' : gapRatio < 0.5 ? '#e07a3f' : '#5f8f3e';
  roundRect(ctx, 1050, 48, Math.max(6, 190 * gapRatio), 14, 7);
  ctx.fill();
  if (state.farmerGap < 25) {
    ctx.fillStyle = Math.floor(state.time * 6) % 2 ? '#ff6b5e' : '#ffffff';
    ctx.font = 'bold 13px ' + HUD_FONT;
    ctx.fillText("HE'S CLOSE!", 1050, 82);
  } else {
    ctx.fillStyle = '#ffdf8a';
    ctx.font = 'bold 13px ' + HUD_FONT;
    ctx.fillText('SAFE FOR NOW', 1050, 82);
  }
  ctx.restore();
}

function drawTitle(ctx, state, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(60, 20, 5, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 26px ' + TITLE_FONT;
  ctx.fillText('THANKSGIVING MORNING ON THE FARM', VIEW.width / 2, 150);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 96px ' + TITLE_FONT;
  ctx.fillText('GOBBLE RUN', VIEW.width / 2, 248);
  ctx.fillStyle = '#f2c230';
  ctx.font = 'italic bold 30px ' + TITLE_FONT;
  ctx.fillText('The Great Thanksgiving Escape', VIEW.width / 2, 296);
  ctx.fillStyle = '#ffffff';
  ctx.font = '22px ' + TITLE_FONT;
  ctx.fillText('Tilly the turkey is on the menu tonight. Outrun Farmer Bram,', VIEW.width / 2, 352);
  ctx.fillText('dodge the oven and the carving knife, and reach the forest — 1000 m to freedom!', VIEW.width / 2, 382);

  ctx.fillStyle = 'rgba(60, 30, 5, 0.6)';
  roundRect(ctx, VIEW.width / 2 - 330, 420, 660, 150, 16);
  ctx.fill();
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 18px ' + HUD_FONT;
  ctx.fillText('HOW TO PLAY', VIEW.width / 2, 448);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px ' + HUD_FONT;
  ctx.fillText('SPACE / CLICK  —  jump (twice for a double jump)', VIEW.width / 2, 482);
  ctx.fillText('↓  —  duck under knives, hide in a haystack', VIEW.width / 2, 510);
  ctx.fillText('SHIFT / →  —  dash through danger', VIEW.width / 2, 538);
  ctx.fillStyle = '#ffdf8a';
  ctx.font = 'bold 17px ' + HUD_FONT;
  ctx.fillText('Corn +10   •   Golden feather +50 and Bram trips   •   P pauses   •   M mutes', VIEW.width / 2, 560);

  if (best > 0) {
    ctx.fillStyle = '#ffdf8a';
    ctx.font = 'bold 20px ' + HUD_FONT;
    ctx.fillText('BEST SCORE: ' + best, VIEW.width / 2, 610);
  }
  // The start prompt never blinks: it must be readable in a still frame.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px ' + HUD_FONT;
  ctx.fillText('PRESS SPACE OR CLICK TO RUN', VIEW.width / 2, 668);
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(60, 20, 5, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px ' + TITLE_FONT;
  ctx.fillText('PAUSED', VIEW.width / 2, 380);
  ctx.font = '22px ' + HUD_FONT;
  ctx.fillText('Press P or click to keep running', VIEW.width / 2, 430);
  ctx.restore();
}

function drawOver(ctx, state, best) {
  const escaped = state.over === 'escaped';
  ctx.save();
  ctx.fillStyle = escaped ? 'rgba(40, 70, 20, 0.55)' : 'rgba(70, 10, 5, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#f2c230' : '#ff6b5e';
  ctx.font = 'bold 84px ' + TITLE_FONT;
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 300);
  ctx.fillStyle = '#ffffff';
  ctx.font = '26px ' + TITLE_FONT;
  if (escaped) {
    ctx.fillText('Tilly bursts into the forest, free at last —', VIEW.width / 2, 356);
    ctx.fillText('no Thanksgiving dinner tonight!', VIEW.width / 2, 392);
  } else {
    ctx.fillText('Farmer Bram finally grabs her by the wing…', VIEW.width / 2, 356);
    ctx.fillText(state.reason ? 'Stopped by ' + state.reason.toLowerCase() + '.' : 'Thanksgiving dinner it is.', VIEW.width / 2, 392);
  }
  ctx.font = 'bold 30px ' + HUD_FONT;
  ctx.fillStyle = '#ffdf8a';
  ctx.fillText('SCORE  ' + state.score + '     •     BEST  ' + Math.max(best, state.score), VIEW.width / 2, 470);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px ' + HUD_FONT;
  ctx.fillText('Distance: ' + Math.floor(state.distance) + ' m of 1000 m', VIEW.width / 2, 512);
  // The restart prompt never blinks: it must be readable in a still frame.
  ctx.font = 'bold 26px ' + HUD_FONT;
  ctx.fillText('PRESS SPACE OR CLICK TO RUN AGAIN', VIEW.width / 2, 580);
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function draw(state, screen, best) {
    const stage = state.stage;
    if (stage === 2) drawKitchenBackdrop(ctx, state.time);
    else drawSky(ctx, stage, state.time);
    if (stage !== 2) drawFarmBackdrop(ctx, stage, state.distance);
    drawGround(ctx, stage);
    drawLeaves(ctx, state.leaves);

    for (const hay of state.haystacks) drawHaystack(ctx, hay);
    for (const pickup of state.pickups) drawPickup(ctx, pickup, state.time);
    for (const obstacle of state.obstacles) drawObstacle(ctx, obstacle, state.time);

    drawFarmer(ctx, state);
    drawTurkey(ctx, state, state.turkey.hidden > 0);

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHUD(ctx, state, best);
    if (screen === SCREEN_TITLE) drawTitle(ctx, state, best);
    if (screen === SCREEN_PAUSED) drawPaused(ctx);
    if (screen === SCREEN_OVER) drawOver(ctx, state, best);
  }

  return { draw };
}

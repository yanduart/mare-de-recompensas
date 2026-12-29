// Cenário da superfície. Todos os detalhes usam a mesma grade de pixels do jogo.
const Amanhecer = (() => {
  'use strict';
  const { sin, cos, round, floor, min, max, PI } = Math;
  const ruido = i => { const n = sin(i * 32.81) * 2945.1; return n - floor(n); };
  let costa, ondas;

  function semWebGL(c, t, linha, y, r) {
    const { width: w, height: h } = c.canvas;
    const ceu = c.createLinearGradient(0, 0, 0, linha);
    ceu.addColorStop(0, '#21205b');
    ceu.addColorStop(.4, '#9553ab');
    ceu.addColorStop(.76, '#ff6b83');
    ceu.addColorStop(1, '#ffbe5a');
    c.fillStyle = ceu;
    c.fillRect(0, 0, w, linha);
    c.save();
    c.globalCompositeOperation = 'lighter';
    Arte.brilho(c, w / 2, y, 2.7 * r, '#ff8400e0');
    Arte.brilho(c, w / 2, y, 1.6 * r, '#ffca46');
    c.restore();
    const disco = c.createLinearGradient(0, y - r, 0, y + r);
    disco.addColorStop(0, '#ffffea');
    disco.addColorStop(.6, '#fff795');
    disco.addColorStop(1, '#ffc02e');
    for (let i = -r; i <= r && y + i < linha; i++) {
      const dx = round(Math.sqrt(r*r - i*i));
      c.fillStyle = i > .24*r && (i/r - .24)*5 % 1 < .20*i/r ? '#ff9d43' : disco;
      c.fillRect(round(w/2) - dx, y + i, 2*dx, 1);
    }
    const agua = c.createLinearGradient(0, linha, 0, h);
    agua.addColorStop(0, '#b94b82');
    agua.addColorStop(.45, '#392f78');
    agua.addColorStop(1, '#0a123c');
    c.fillStyle = agua;
    c.fillRect(0, linha, w, h - linha);
    c.save();
    c.beginPath();
    c.rect(0, linha, w, h - linha);
    c.clip();
    c.globalCompositeOperation = 'lighter';
    Arte.brilho(c, w / 2, linha, 2.3 * r, '#ff6600');
    c.restore();
    // No Canvas 2D cada reflexo tem uma origem fixa. Só a oscilação e a
    // intensidade mudam com o tempo, inclusive depois de iniciar o mergulho.
    if (ondas?.length !== w*4) {
      ondas = Array.from({length:w*4}, (_,i) => {
        const z = ruido(i + 2)**1.8;
        return {z, origem:ruido(i + 91)*w, largura:4+round(19*z), altura:1+round(z*3)};
      });
    }
    for (let i = 0; i < ondas.length; i++) {
      const {z,origem,largura,altura} = ondas[i];
      const x = origem + (4+12*z) * sin(i + t * 2);
      const a = Math.abs(x - w/2) / r + 1.38*z + .23*sin(t*3 + i);
      c.fillStyle = a < .45 ? '#fff9bf' : a < .75 ? '#ffbd3c' :
        a < 1 ? '#ff7355' : i % 2 ? '#070b452b' : '#f89eff23';
      const onda = (1 + 3*z)*sin(x*.052+11*z-t*3);
      c.fillRect(round(x - 9*z), max(linha,round(linha + (h - linha)*z+onda)),largura,altura);
    }
  }

  function nuvem(c, x, y, escala, semente) {
    c.save();
    c.translate(round(x), round(y));
    c.scale(Math.sign(escala), 1);
    const s = Math.abs(escala);
    const gomo = (x, meio, raio) => Math.sqrt(max(0, raio**2 - ((x - meio)*3)**2));
    for (let i = 0; i < 41; i++) {
      const x = round(3*i*s), largura = round(3*(i+1)*s) - x;
      const alto = max(gomo(i, 7, 16), gomo(i, 14, 24), gomo(i, 23, 12), gomo(i, 28, 8));
      const a = round((alto + 2*ruido(i + semente) + .12*(40 - i))*s);
      const medio = max(0, a - round(3*s));
      const sombra = round(max(0, a*.7 - 2*s - sin(i*.7)*s));
      c.fillStyle = '#ffbf84';
      c.fillRect(x, -a, largura, a);
      c.fillStyle = '#f87e87';
      c.fillRect(x, -medio, largura, medio);
      c.fillStyle = '#af528e';
      c.fillRect(x, -sombra, largura, sombra);
    }
    c.fillStyle = '#ffa784';
    c.fillRect(round(72*s), 3, round(24*s), 1);
    c.fillRect(round(89*s), -4, round(48*s), 1);
    c.fillRect(round(120*s), -1, round(12*s), 1);
    c.restore();
  }

  function margem(c, w, t) {
    // A maré molha a base das rochas. A sombra se quebra em faixas
    // conforme as ondas se aproximam.
    const fim = round(w*.265);
    for (let i = 0; i < fim; i+=2) {
      const y = round(8 + 1.4*sin(i*.084 - t*3) + sin(i*.19+t*4));
      const sombra = round((1-i/fim)*16 + 4*sin(i*.1+t*2));
      c.fillStyle = '#211947';
      c.fillRect(i, 4, 2, y-4);
      c.fillStyle = '#ff9a77';
      if (sin(i*.14+t*3) > -.35) c.fillRect(i, y, 2, 1);
      for (let j = 0; j < sombra; j+=3) {
        const x = i+round((2+j*.42)*sin(t*3+j*4+i*.045));
        c.fillStyle = '#1915408c';
        c.fillRect(x, y+j+1, 3, 2);
      }
    }
    for (let i = 0; i < 44; i++) {
      const u = (ruido(i*5) + .36*t)%1;
      const x = round(fim*ruido(i+17) + (6+10*u)*sin(i+t*2));
      const y = round(10+31*u*u+2*sin(x*.084-t*3));
      c.fillStyle = i%3 ? '#ffac808a' : '#ffc782';
      c.fillRect(x,y,round((4+i%15)*sin(PI*u)),1);
    }
  }

  // Só as rochas vão para a faixa em cache. A espuma, a sombra na água,
  // as palmeiras e o farol continuam sendo desenhados a cada quadro.
  const altoDaCosta = 72;
  function rochas(w) {
    const tela = document.createElement('canvas');
    tela.width = w;
    tela.height = altoDaCosta + 10;
    const c = tela.getContext('2d');
    for (const lado of [1, -1]) {
      c.save();
      c.translate(lado === 1 ? 0 : w, altoDaCosta);
      c.scale(lado, 1);
      for (let i = 0; i < w*.41; i += 2) {
        const x = i/w;
        const altura = round((1 - x/.41) * (38 + 17*sin(64*x+lado) + 5*cos(140*x) + ruido(i)*5));
        c.fillStyle = '#ac4c70';
        c.fillRect(i, -altura, 2, altura);
        if (x > .32) continue;
        const a = round((1 - x/.32) * (38 + 9*cos(60*x) + ruido(i)*4));
        c.fillStyle = '#653a73';
        c.fillRect(i, -a, 2, a + 3);
      }
      for (let i = 0; i < w*.265; i += 2) {
        const topo = min(1, (.265 - i/w) * 10);
        const a = round(topo * (21 + 5*ruido(i*4) + 2*sin(i*.2)));
        c.fillStyle = '#3d245b';
        c.fillRect(i, -a, 2, a+9);
        c.fillStyle = '#211947';
        c.fillRect(i, -a+4, 2, a+1);
        if (i % 10 === 2) {
          c.fillStyle = '#945069';
          c.fillRect(i, -a, 2, 2 + round(ruido(i)*6));
        }
      }
      c.restore();
    }
    return tela;
  }

  function ilhas(c, w, linha, t) {
    if (costa?.width !== w) costa = rochas(w);
    c.drawImage(costa,0,linha-altoDaCosta);
    const pos = round(.15*w);
    for (const lado of [1, -1]) {
      c.save();
      c.translate(lado === 1 ? 0 : w, linha);
      c.scale(lado, 1);
      margem(c,w,t+lado);
      c.translate(pos, -20);
      if (lado === 1) farol(c, t);
      else {
        palmeira(c, 0, 0, 41, 1, t);
        palmeira(c, -6, 1, 30, -1, t);
        palmeira(c, 22, 6, 21, 1, t);
      }
      c.restore();
    }
  }

  function farol(c, t) {
    const escuro = '#231b47';
    c.save();
    c.translate(0,-47);
    const giro = cos(t*1.64);
    c.scale(giro,1);
    const feixe = c.createLinearGradient(0,0,114,0);
    feixe.addColorStop(0,'#fff5acb5');
    feixe.addColorStop(1,'#ffd98b00');
    c.fillStyle = feixe;
    c.beginPath();
    c.moveTo(0,-2);
    c.lineTo(114,-15);
    c.lineTo(114,16);
    c.lineTo(0,2);
    c.fill();
    c.restore();
    c.fillStyle = escuro;
    c.fillRect(-15, -11, 14, 10);
    c.fillRect(-17, -10, 18, 2);
    for (let i = 0; i < 4; i++) {
      const x = 9 - i, y = -10*(i+1);
      c.fillStyle = escuro;
      c.fillRect(-x, y, x*2, 10);
      c.fillStyle = i%2 ? '#db4853' : '#f7c199';
      c.fillRect(-x+4, y, x*2 - 5, 10);
      c.fillStyle = i%2 ? '#ff8367' : '#fff5bb';
      c.fillRect(x-4, y, 3, 10);
      c.fillStyle = escuro;
      c.fillRect(-1, y+3, 2, 4);
    }
    c.fillStyle = escuro;
    c.fillRect(-9,-43,18,4);
    c.fillRect(-6,-52,12,10);
    c.fillRect(-8,-53,16,2);
    for (let i = 0; i < 6; i++) c.fillRect(i-6, -54-i, 13-i*2, 1);
    c.fillRect(0,-62,1,5);
    c.fillStyle = '#fc705e';
    for (let i=0; i<9; i++) c.fillRect(i,-62+round(i*.18*sin(i*.6-t*7)),1,3);
    c.fillRect(1,-56,3,3);
    c.fillStyle = '#fff3a2';
    c.fillRect(-4,-51,8,7);
    c.save();
    c.globalCompositeOperation = 'lighter';
    Arte.brilho(c, 1, -47, 15 + 5*sin(t*4), '#ffae30');
    c.restore();
    Arte.estrela(c, 1, -47, round(3 + 2*sin(t*4)));
  }

  function palmeira(c, x, y, altura, lado, t) {
    c.fillStyle = '#251947';
    for (let i = 0; i < altura; i++) {
      c.fillRect(x + round(lado * (i/altura)**2*10), y-i, 4 - floor(i/14), 2);
    }
    x += 10 * lado;
    y -= altura;
    for (let folha = 0; folha < 7; folha++) {
      const angulo = folha * PI/6 + .13 * sin(t*3 + folha*.52);
      const n = round(altura*.58);
      for (let i = 0; i < n; i++) {
        const u = i/n;
        const px = x + i * cos(angulo);
        const py = y + n * (u*u*.67 - u*(sin(angulo) + .26)) + 2*u*u*sin(5*t+folha);
        c.fillRect(round(px), round(py), 2, 1 + round(sin(u*PI)*(i%4 ? 4 : 1)));
      }
    }
  }

  function pintar(c, gl, t, fase) {
    const { width: w, height: h } = c.canvas;
    const linha = round(h*.53), r = round(min(w*.222, h*.174));
    const y = linha - round(r * (.08 + .93 * (1 - (1 - fase)**2)));
    if (!gl?.pintar(c, t, linha, y, r)) semWebGL(c, t, linha, y, r);
    for (let i = 0; i < 65; i++) {
      const x = ruido(i+71)*w, py = ruido(i+3)*linha*.48;
      if (Math.abs(x-w/2) < r*1.1 && py > y - r) continue;
      c.globalAlpha = (.62+.33*sin(t*2+i))*(1 - fase*.48);
      Arte.estrela(c, x, py, i%11 === 0 ? 2 : 0);
    }
    c.globalAlpha = 1;
    const escala = min(1.55, w / 525);
    nuvem(c, -22 + t*6, linha*.57, escala, 5);
    nuvem(c, w + 39 - t*7, linha*.63, -escala*1.23, 9);
    nuvem(c, w*.18 + t*9, linha*.78, .58*escala, 7);
    nuvem(c, w*.77 - t*8, linha*.33, -.46*escala, 2);
    ilhas(c, w, linha, t);
    // Gaivotas em formação.
    for (let i = 0; i < 5; i++) {
      const x = round(w*.30 + t*11 + i*11);
      const py = round(linha*.53 + 7*sin(i*1.6) + 3*sin(t*1.8+i));
      c.fillStyle = '#4a2555';
      const asa = 4 + i%3;
      for (let j = -asa; j <= asa; j++) {
        const u = Math.abs(j/asa);
        const a = round(u*(sin(4*t+i)*2 - 2) - 2*sin(u*PI));
        c.fillRect(x+j, py+a, 1, Math.abs(j)<3 ? 2 : 1);
      }
    }
    for (let i = 0; i < 13; i++) {
      const luz = sin(i*12 + t*3);
      if (luz < .57) continue;
      Arte.estrela(c, w/2 + (ruido(i)-.5)*r*2.5, linha + 4 + ruido(i+83)*h*.23, round(3*luz));
    }
  }
  return { pintar };
})();

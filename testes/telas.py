"""Exercita a versão de toque do jogo em celular e tablet com Chrome ou Edge."""
from pathlib import Path
import subprocess

from testar import OCULTO, RAIZ, navegador, pasta_de_teste


# O canal privado do navegador permite girar o mesmo aparelho sem recarregar a página.
ROTEIRO = r"""
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as esperar} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const chrome = spawn(process.argv[2], ['--headless=new', '--remote-debugging-pipe',
  '--disable-extensions', '--no-first-run', '--disable-background-networking', '--disable-webgl',
  '--user-data-dir='+process.argv[3], 'about:blank'],
  {windowsHide:true, stdio:['ignore','ignore','ignore','pipe','pipe']});
const fim = once(chrome, 'exit');
let id = 0, sessionId, buffer = '';
const pedidos = new Map();
chrome.stdio[4].setEncoding('utf8').on('data', trecho => {
  const partes = (buffer+trecho).split('\0');
  buffer = partes.pop();
  for (const parte of partes) {
    const msg = JSON.parse(parte);
    pedidos.get(msg.id)?.(msg);
    pedidos.delete(msg.id);
  }
});
function enviar(method, params={}) {
  return new Promise((ok, falha) => {
    pedidos.set(++id, m => m.error ? falha(Error(m.error.message)) : ok(m.result));
    chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
    setTimeout(()=>falha(Error('Tempo excedido em '+method)), 12000).unref();
  });
}
async function avaliar(fn, contextId, argumento) {
  const {result,exceptionDetails} = await enviar('Runtime.evaluate',
    {expression:'('+fn+')('+JSON.stringify(argumento)+')', returnByValue:true, awaitPromise:true, contextId});
  if (exceptionDetails) throw Error(exceptionDetails.exception?.description?.split('\n')[0] || exceptionDetails.text);
  return result.value;
}
async function aguardar(fn, mensagem) {
  for (let i=0; i<100; i++) {
    if (await avaliar(fn)) return;
    await esperar(80);
  }
  throw Error(mensagem);
}
const toque = (type,...touchPoints) => enviar('Input.dispatchTouchEvent',{type,touchPoints});
async function conferirBloqueio() {
  await aguardar(()=>document.querySelector('#girarTela')?.open, 'Sem aviso de rotação');
  assert(await avaliar(()=>{
    const aviso = document.getElementById('girarTela');
    return aviso.matches(':modal') && aviso.offsetWidth > 0 &&
      !document.getElementById('vertical') &&
      !aviso.dispatchEvent(new Event('cancel',{cancelable:true}));
  }), 'O jogo permite continuar na vertical');
  for (const type of ['keyDown','keyUp'])
    await enviar('Input.dispatchKeyEvent',{type,key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  await pintar();
  assert(await avaliar(()=>document.getElementById('girarTela').open),'Esc fechou o aviso de rotação');
}
// Os gestos devem atingir o quadro já pintado, inclusive em máquinas lentas.
const pintar = () => avaliar(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))));

// Teste o ganho e o limitador sem depender da placa de som da máquina.
async function conferirVolume() {
  const niveis = await avaliar(async () => {
    const ctx = new OfflineAudioContext(1,4096,32000);
    const saida = SaidaAudio.criar(ctx);
    const fonte = ctx.createBufferSource();
    fonte.buffer = ctx.createBuffer(1,ctx.length,ctx.sampleRate);
    const sinal = fonte.buffer.getChannelData(0);
    sinal.fill(.1);
    sinal.fill(1,1024,2048);
    sinal.fill(-1,2048,2560);
    saida.nivel.setValueAtTime(.5,3072/ctx.sampleRate);
    saida.nivel.setValueAtTime(0,3584/ctx.sampleRate);
    fonte.connect(saida.entrada);
    fonte.start();
    const onda = (await ctx.startRendering()).getChannelData(0);
    return [onda[512],onda[1536],onda[2304],onda[3328],onda[3840]];
  });
  const [baixo,pico,vale,metade,mudo] = niveis;
  assert(baixo>.25 && baixo<.4,'O áudio baixo não foi reforçado');
  assert(pico>.85 && pico<1 && Math.abs(pico+vale)<.001,'Picos fora do limite');
  assert(Math.abs(metade-baixo/2)<.001 && mudo===0,'Volume ou modo mudo incorreto');
}

// O Chrome bloqueia window.close() nas abas comuns que já navegaram.
// Exercite a confirmação com toque e mouse e confira o destino real.
async function clicar(id, celular) {
  const ponto=await avaliar(id=>{
    const el=document.getElementById(id);
    const r=el.getBoundingClientRect();
    const p={x:Math.floor(r.x+r.width/2),y:Math.floor(r.y+r.height/2)};
    if (!el.contains(document.elementFromPoint(p.x,p.y))) throw Error('Botão inacessível: '+el.id);
    return p;
  },undefined,id);
  if (celular) {
    await toque('touchStart',ponto);
    await esperar(75);
    await toque('touchEnd');
  } else {
    for (const type of ['mousePressed','mouseReleased'])
      await enviar('Input.dispatchMouseEvent',{type,...ponto,button:'left',clickCount:1});
  }
}
async function sair(celular) {
  await aguardar(()=>document.querySelector('#menu')?.hidden===false,'Menu indisponível para sair');
  await pintar();
  await clicar('configurar',celular);
  await aguardar(()=>document.getElementById('janela').open,'Configurações não abriram');
  await clicar('sair',celular);
  await aguardar(()=>document.getElementById('confirmarSaida').open,'Sem confirmação de saída');
  await clicar('encerrarJogo',celular);
}

async function conferirSaida(tamanho) {
  const jogo=pathToFileURL(process.argv[4]).href+'#menu';
  // A rotação ao deixar a tela cheia não pode prender o jogador no aviso.
  await tamanho(667,290);
  await pintar();
  await avaliar(()=>{
    window.close = history.back = () => {};
  });
  await sair(true);
  await tamanho(390,844);
  await pintar();
  assert(await avaliar(()=>!document.getElementById('despedida').hidden &&
    !document.getElementById('girarTela').open),'O aviso de rotação cobriu a saída');
  await avaliar(()=>document.getElementById('acao').click());
  await conferirBloqueio();
  for (const celular of [true,false]) {
    await enviar('Emulation.setTouchEmulationEnabled',{enabled:celular});
    if (celular) await tamanho(844,390);
    else await enviar('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
    const anterior='data:text/html,<title>Anterior</title>';
    await enviar('Page.navigate',{url:anterior});
    await aguardar(()=>document.title==='Anterior','Página anterior ausente');
    await enviar('Page.navigate',{url:jogo});
    await sair(celular);
    await aguardar(()=>document.title==='Anterior','A saída não voltou à página anterior');
  }

  // Uma janela aberta diretamente pelo jogo deve fechar, sem mexer na aba anterior.
  const principal=sessionId;
  sessionId=undefined;
  const {targetId}=await enviar('Target.createTarget',{url:jogo});
  ({sessionId}=await enviar('Target.attachToTarget',{targetId,flatten:true}));
  await sair(false);
  sessionId=undefined;
  for (let i=0; i<80; i++) {
    const {targetInfos}=await enviar('Target.getTargets');
    if (!targetInfos.some(t=>t.targetId===targetId)) break;
    await esperar(50);
  }
  assert(!(await enviar('Target.getTargets')).targetInfos.some(t=>t.targetId===targetId),'A janela própria ficou aberta');
  sessionId=principal;
  assert(await avaliar(()=>document.title==='Anterior'),'A saída afetou a aba original');
}

// Mede o documento em execução, incluindo recortes, sobreposições e rolagem nos diálogos.
function conferir() {
  const $ = id=>document.getElementById(id);
  const verificar = (condicao, texto) => {
    if (!condicao) throw Error(innerWidth+' × '+innerHeight+' • '+texto);
  };
  function elementos(...ids) {
    const caixas = [];
    for (const id of ids) {
      const r = $(id).getBoundingClientRect();
      verificar(r.width && r.height && r.top>=-.5 && r.left>=-.5 &&
        r.bottom<=innerHeight+.5 && r.right<=innerWidth+.5, id+' fora da tela');
      for (const [outro,s] of caixas)
        verificar(r.left>=s.right || r.right<=s.left || r.top>=s.bottom || r.bottom<=s.top,
          id+' cobre '+outro);
      caixas.push([id,r]);
    }
  }
  verificar(!$('girarTela').open,'Aviso de rotação em paisagem');
  verificar(Math.abs($('mar').width/$('mar').height-innerWidth/innerHeight)<.02,'Proporção do oceano');
  elementos('recorde','catalogo','som','configurar','titulo','seletor','iniciar','ajuda','assinatura','correio');
  for (const [botao,balao] of [['assinatura','creditos'],['correio','noticias']]) {
    $(botao).click();
    elementos('iniciar','ajuda',botao,balao);
    $(botao).click();
  }
  function dialogo(id, nome) {
    const janela = $(id);
    verificar(janela.open && janela.scrollWidth<=janela.clientWidth+1 &&
      janela.scrollHeight<=janela.clientHeight+1, 'Janela de '+nome+' cortada ('+
        janela.scrollWidth+'×'+janela.scrollHeight+' em '+janela.clientWidth+'×'+janela.clientHeight+')');
    elementos(...[...janela.querySelectorAll('h2,button,input')].filter(el=>el.offsetWidth).map(el=>el.id));
  }
  for (const [abrir,fechar] of [['ajuda','voltar'],['catalogo','acao'],['configurar','acao'],['iniciar','acao']]) {
    $(abrir).click();
    if (abrir==='iniciar') {
      elementos('placar','tempo','pausa','configurar','analogico');
      $('pausa').click();
      verificar(!$('analogico').offsetWidth,'Analógico visível na pausa');
    }
    dialogo('janela',abrir);
    if (abrir==='configurar') {
      elementos('gerir','sair');
      $('gerir').click();
      dialogo('dadosJogo','progresso');
      $('fecharDados').click();
      verificar(!$('dadosJogo').open && $('janela').open,'Progresso não retornou aos ajustes');
    }
    $(fechar).click();
  }
  const r = $('analogico').getBoundingClientRect();
  return {x:r.x+r.width/2,y:r.y+r.height/2};
}
try {
  const pagina = (await enviar('Target.getTargets')).targetInfos.find(t=>t.type==='page');
  ({sessionId} = await enviar('Target.attachToTarget',{targetId:pagina.targetId,flatten:true}));
  await enviar('Emulation.setTouchEmulationEnabled',{enabled:true});
  const tamanho = (width,height) => enviar('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
  await tamanho(390,844);
  await enviar('Page.navigate',{url:pathToFileURL(process.argv[4]).href+'#menu'});
  await aguardar(()=>document.querySelector('#menu')?.hidden===false, 'Menu não abriu');
  for (const [w,h] of [[390,844],[844,390],[667,290],[568,320],[768,1024],[1024,768]]) {
    await tamanho(w,h);
    await pintar();
    if (w<h) {
      await conferirBloqueio();
      continue;
    }
    const ponto = await avaliar(()=>{
      const r = document.getElementById('proxima').getBoundingClientRect();
      const ponto = {x:r.x+r.width/2,y:r.y+r.height/2};
      if (document.elementFromPoint(ponto.x,ponto.y)?.id !== 'proxima')
        throw Error('A seta foi coberta após a rotação');
      return ponto;
    });
    // Separe o toque na seta do arraste anterior para o navegador reconhecer o clique.
    await esperar(300);
    await toque('touchStart',ponto);
    await esperar(90);
    await toque('touchEnd');
    await aguardar(()=>document.getElementById('outraFase').open,'Toque na seta não abriu a fase 2 em '+w+' × '+h);
    let gruta;
    for (let i=0; i<50 && !gruta; i++) {
      const {frameTree} = await enviar('Page.getFrameTree');
      gruta = frameTree.childFrames?.find(f=>f.frame.url.endsWith('fase-2/index.html') || f.frame.url.startsWith('data:text/html'));
      if (!gruta) await esperar(50);
    }
    assert(gruta,'Página da fase 2 não carregou');
    const {executionContextId} = await enviar('Page.createIsolatedWorld',{frameId:gruta.frame.id});
    const dimensoes = await avaliar(async () => {
      if (document.readyState!=='complete') await new Promise(ok=>addEventListener('load',ok,{once:true}));
      const voltar = document.getElementById('voltar');
      for (const el of [voltar,...document.querySelectorAll('main > *')]) {
        const r = el.getBoundingClientRect();
        if (!r.width || r.left<0 || r.right>innerWidth || r.top<0 || r.bottom>innerHeight)
          throw Error('Fase 2 cortada em '+innerWidth+' × '+innerHeight);
      }
      voltar.click();
      return [innerWidth,innerHeight];
    },executionContextId);
    assert.deepEqual(dimensoes,[w,h],'A gruta não ocupa a tela');
    await aguardar(()=>!document.getElementById('outraFase').open,'A gruta não voltou ao menu');
    // O toque emulado deve mover o analógico e soltá-lo ao levantar o dedo.
    const {x,y} = await avaliar(conferir);
    await pintar();
    await toque('touchStart',{x,y});
    await toque('touchMove',{x:x+32,y});
    await aguardar(()=>Analogico.direcao()?.dx>.8,'Analógico não respondeu ao toque');
    await toque('touchEnd');
    await aguardar(()=>Analogico.direcao()===null,'Analógico travou após soltar');
    if (w===844 || w===1024) {
      const tempo = () => document.getElementById('tempo').textContent;
      await tamanho(h,w);
      await conferirBloqueio();
      const antes = await avaliar(tempo);
      await esperar(1250);
      assert.equal(await avaliar(tempo),antes,'Relógio avançou em retrato');
      await tamanho(w,h);
      await pintar();
      assert(await avaliar(()=>!document.getElementById('girarTela').open),'Aviso ficou aberto em paisagem');
      assert.equal(await avaliar(tempo),antes,'Tempo em retrato descontado da partida');
      await aguardar(()=>document.getElementById('tempo').textContent!=='' &&
        document.getElementById('analogico').offsetWidth, 'O analógico não voltou');
      await esperar(1100);
      assert.notEqual(await avaliar(tempo),antes,'Relógio não voltou em paisagem');
    }
    await avaliar(()=>document.getElementById('pausa').click());
    if (w===844) {
      await tamanho(h,w);
      await conferirBloqueio();
      await tamanho(w,h);
      await pintar();
      assert(await avaliar(()=>document.getElementById('janela').open &&
        !document.getElementById('girarTela').open), 'Girar desfez a pausa manual');
    }
    await avaliar(()=>document.getElementById('voltar').click());
  }
  await conferirVolume();
  await conferirSaida(tamanho);
} catch (erro) {
  console.error('Falha no teste de telas • '+erro.message);
  process.exitCode = 1;
} finally {
  sessionId = undefined;
  await enviar('Browser.close').catch(()=>chrome.kill());
  await fim;
  await esperar(250); // O Windows pode demorar a liberar o perfil.
}
"""


def testar_telas():
    from portatil import montar
    with pasta_de_teste("mare-telas-") as pasta:
        # A cópia fica fora da árvore do projeto, como ao transferir só o HTML.
        pagina = Path(pasta)/"portatil.html"
        pagina.write_text(montar(), encoding="utf8")
        processo = subprocess.run(
            ["node", "--input-type=module", "-", navegador(), str(Path(pasta)/"perfil"), str(pagina)],
            input=ROTEIRO.encode("utf-8"), cwd=RAIZ, creationflags=OCULTO, timeout=90)
        if processo.returncode:
            raise SystemExit(processo.returncode)
    print("Toque, rotação, controles, volume e saída pelo menu no celular e computador OK.")


if __name__ == "__main__":
    testar_telas()

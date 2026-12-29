"""Grava o áudio da abertura ou um ciclo do vulto na gruta."""
import argparse
import base64
import re
import subprocess
import wave
from tempfile import TemporaryDirectory
from pathlib import Path

from testar import RAIZ, OCULTO, navegador


def gravar(gruta=False):
    # O navegador fornece o relógio, os efeitos e a faixa originais do jogo.
    controle = """
    <script>
      window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 25);
      const consultar = window.matchMedia.bind(window);
      window.matchMedia = q => q.includes('prefers-reduced-motion') ? {matches:false} : consultar(q);
      window.addEventListener('DOMContentLoaded', () => {
        const eventos = [];
        let tema, inicio;
        Trilha.compor = async avancar => { await avancar(1); };
        const tocarTema = Trilha.tocar;
        Trilha.tocar = (audio, faixa) => {
          tema = faixa;
          inicio = performance.now();
        };
        const tocar = SonsAbertura.tocar;
        SonsAbertura.tocar = (_,tipo) => eventos.push([tipo,(performance.now()-inicio)/1000]);
        const menu = document.getElementById('menu');
        const gravador = new MutationObserver(async () => {
          if (menu.hidden) return;
          gravador.disconnect();
          if (!tema || !eventos.some(([tipo]) => tipo === 'imersao')) throw Error('Sem mergulho');
          const fim = eventos.at(-1)[1] + 1.4;
          const ctx = new OfflineAudioContext(2,Math.ceil(32000*fim),32000);
          const saida = SaidaAudio.criar(ctx);
          const mistura = ctx.createGain();
          mistura.connect(saida.entrada);
          tocarTema(ctx,tema,0,true,mistura);
          for (const [tipo,t] of eventos) {
            if (tipo === 'onda') SonsAbertura.abrirEspaco(mistura,t);
            tocar(ctx,tipo,t,saida.entrada);
          }
          await exportar(ctx,saida,fim,eventos);
        });
        gravador.observe(menu,{attributes:true,attributeFilter:['hidden']});
      });
    </script>
    """
    if gruta:
        controle = """
        <script defer src="interface/audio.js"></script>
        <script defer src="fase-2/ambiente.js"></script>
        <script>
          window.addEventListener('DOMContentLoaded', async () => {
            const fim = 14;
            const ctx = new OfflineAudioContext(2,32000*fim,32000);
            const saida = SaidaAudio.criar(ctx);
            AmbienteGruta.tocar(ctx,saida.entrada);
            await exportar(ctx,saida,fim,['Gruta',fim]);
          });
        </script>
        """
    controle += """
    <script>
        // A animação continua consultando os botões durante a exportação.
        // Guarde o resultado em um elemento separado para preservar o menu.
        const registro = document.createElement('output');
        registro.id = 'gravacao';
        registro.hidden = true;
        document.addEventListener('DOMContentLoaded', () => document.body.append(registro));
        let falha;
        function avisar(erro) {
          falha ??= String(erro);
          registro.textContent = falha;
        }
        window.addEventListener('unhandledrejection', e => avisar(e.reason));
        window.addEventListener('error', e => avisar(e.message));
        async function exportar(ctx,saida,fim,eventos) {
          saida.nivel.setValueAtTime(1,fim-.6);
          saida.nivel.linearRampToValueAtTime(0,fim);
          // Com tempo virtual o navegador pode terminar antes do processamento de áudio.
          const espera = setInterval(() => { registro.textContent = falha ?? ('Renderizando '+ctx.currentTime); }, 4);
          const faixa = await ctx.startRendering().finally(() => clearInterval(espera));
          const l = faixa.getChannelData(0), r = faixa.getChannelData(1);
          const amostras = new Int16Array(2*l.length);
          for (let i=0; i<l.length; i++) {
            if (Math.max(Math.abs(l[i]),Math.abs(r[i]))>=1) throw Error('Estouro de áudio');
            amostras[2*i]=Math.round(l[i]*32767);
            amostras[2*i+1]=Math.round(r[i]*32767);
          }
          const bytes = new Uint8Array(amostras.buffer);
          let texto = '';
          for (let i=0;i<bytes.length;i+=8192)
            texto+=String.fromCharCode(...bytes.subarray(i,i+8192));
          registro.textContent = falha ?? ('PCM=' + btoa(texto) + ';' + JSON.stringify(eventos));
        }
    </script>
    """
    base = f'<base href="{RAIZ.as_uri()}/">'
    html = '<!doctype html><html><head></head><body></body></html>' if gruta else (
        RAIZ / 'index.html').read_text(encoding='utf8')
    with TemporaryDirectory(prefix='mare-audio-') as tmp:
        pagina = Path(tmp) / 'mergulho.html'
        pagina.write_text(html.replace('<head>', '<head>'+base+controle, 1),encoding='utf8')
        resultado = subprocess.run([
            navegador(), '--headless=new', '--disable-extensions', '--no-first-run',
            '--autoplay-policy=no-user-gesture-required', '--disable-webgl',
            '--disable-background-networking', f'--user-data-dir={tmp}/perfil',
            '--window-size=960,540', '--virtual-time-budget=1200000' if gruta else '--virtual-time-budget=13000',
            '--dump-dom', pagina.as_uri()
        ],capture_output=True,creationflags=OCULTO,timeout=60,check=True)
    trecho = re.search(rb'>PCM=([a-zA-Z0-9+/=]+);([^<]+)<', resultado.stdout)
    if not trecho:
        motivo = resultado.stdout.decode('utf8',errors='replace').split('id="gravacao"')[-1][:180]
        raise RuntimeError(f'O navegador não entregou a gravação. {motivo}')
    dados = base64.b64decode(trecho[1], validate=True)
    print(trecho[2].decode())
    nome = 'eco-da-gruta.wav' if gruta else 'agua-do-mergulho.wav'
    destino = RAIZ / 'previas/gravacoes' / nome
    destino.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(destino),'wb') as arquivo:
        arquivo.setparams((2,2,32000,0,'NONE','not compressed'))
        arquivo.writeframes(dados)
    print(destino)
    try:
        import soundfile as sf
    except ImportError:
        print('Instale soundfile para gerar também o MP3.')
        return
    amostras, taxa = sf.read(destino)
    mp3 = destino.with_suffix('.mp3')
    sf.write(mp3, amostras, taxa, format='MP3', subtype='MPEG_LAYER_III', compression_level=.18)
    copia, taxa_mp3 = sf.read(mp3)
    if taxa != taxa_mp3 or abs(len(amostras)-len(copia)) > 1152:
        raise RuntimeError('Duração incorreta no MP3.')
    print(mp3)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--gruta', action='store_true', help='Gravar o ambiente da Maré de Diamante')
    gravar(parser.parse_args().gruta)

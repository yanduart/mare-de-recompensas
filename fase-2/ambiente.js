// Acústica da gruta. A água, as gotas e as pinças passam pelo mesmo eco.
const AmbienteGruta = (() => {
  'use strict';
  const {sin, cos, exp, PI, round} = Math;
  const ciclo = 14, duracao = ciclo*2, taxa = 24000;
  let paisagem, resposta;

  function criarAmbiente(ctx) {
    const n = duracao*taxa;
    const som = ctx.createBuffer(2,n,taxa);
    const canais = [som.getChannelData(0),som.getChannelData(1)];
    let semente = 1729;
    const ruido = () => (semente = semente*16807 % 2147483647) / 1073741824 - 1;

    // Corrente grave sob a rocha, com uma faixa mais clara de água distante.
    // O ruído cresce junto com a sombra e atravessa suavemente a emenda.
    const fusao = taxa/2;
    for (const canal of canais) {
      let fundo = 0, meio = 0, agua = 0, subgrave = 0, pressao, onda;
      for (let i=0; i<n+fusao; i++) {
        const x = ruido();
        if (i%32 === 0) {
          const fase = 2*PI*i/n;
          pressao = .18-.092*cos(2*fase+.8*PI);
          onda = .009+.003*sin(5*fase)+.002*sin(9*fase);
        }
        agua += .33*(x-agua);
        meio += .082*(agua-meio);
        fundo += .037*(meio-fundo);
        subgrave += .014*(fundo-subgrave);
        const v = (fundo-subgrave)*pressao + (meio-fundo)*.037 + (agua-meio)*onda;
        if (i<n) canal[i]=v;
        else {
          const u=(i-n)/fusao;
          canal[i-n]=canal[i-n]*u+v*(1-u);
        }
      }
    }

    function evento(t,lado,tempo,amostra) {
      const inicio = round(t*taxa);
      const esq = Math.sqrt(.5-.5*lado), dir = Math.sqrt(.5+.5*lado);
      for (let i=0; i<tempo*taxa; i++) {
        const v=amostra(i/taxa), j=(inicio+i)%n;
        canais[0][j]+=v*esq;
        canais[1][j]+=v*dir;
      }
    }

    // Gotas espaçadas, em pontos diferentes da caverna. A segunda queda é menor.
    function gota(t,lado,tamanho) {
      const f = 295/tamanho;
      evento(t,lado,.28, s => {
        const impacto = ruido()*exp(-320*s);
        const bolha = sin(2*PI*f*s*(1.11-.49*exp(-61*s)));
        return .14*tamanho*(.38*impacto+bolha*exp(-32*s))*(1-exp(-1800*s));
      });
    }
    for (const t of [.68,3.72,6.2,8.84,9.16,12.37,14.9,17.52,21.72,24.25,26.81]) {
      const lado=.82*ruido(), tamanho=.93+.36*ruido();
      gota(t,lado,tamanho);
      if (tamanho>.98) gota(t+.087,lado*.91,tamanho*.51);
    }

    // Duas batidas de carapaça quando as pinças se fecham perto da luz.
    for (const volta of [0,ciclo]) {
      for (const lado of [-1,1]) {
        const t = volta+(PI/2-lado+(lado>0 ? 2*PI : 0))*ciclo/(6*PI);
        for (const atraso of [0,.082]) {
          let grave=0;
          evento(t+atraso,lado*.57,.35,s => {
            grave+=.19*(ruido()-grave);
            return (atraso ? .067 : .15)*(1-exp(-1100*s))*
              (grave*exp(-46*s)+.37*sin(2*PI*s*(103+71*exp(-38*s)))*exp(-22*s));
          });
        }
      }
    }
    return som;
  }

  function criarEco(ctx) {
    // Reflexos nas paredes, seguidos por uma cauda difusa de quase três segundos.
    const eco = ctx.createBuffer(2,round(2.9*ctx.sampleRate),ctx.sampleRate);
    for (let lado=0; lado<2; lado++) {
      const canal=eco.getChannelData(lado);
      let abafado=0;
      for (let i=0; i<canal.length; i++) {
        const t=i/ctx.sampleRate;
        abafado+=.34*(Math.random()*2-1-abafado);
        if (t>.052) canal[i]=abafado*.039*exp(-2.12*t)*Math.sqrt(48000/ctx.sampleRate);
      }
      for (const [t,forca] of [[.071,.39],[.28,.67],[.54,.43],[.815,.26],[1.12,.15]]) {
        const atraso = t+(lado ? .032 : 0);
        canal[round(atraso*ctx.sampleRate)]+=forca;
      }
    }
    return eco;
  }

  function tocar(ctx,destino=ctx.destination,posicao=0) {
    paisagem ??= criarAmbiente(ctx);
    if (resposta?.sampleRate!==ctx.sampleRate) resposta=criarEco(ctx);
    const fonte=ctx.createBufferSource(), eco=ctx.createConvolver();
    const distancia=ctx.createBiquadFilter(), saida=ctx.createGain();
    fonte.buffer=paisagem;
    fonte.loop=true;
    eco.normalize=false;
    eco.buffer=resposta;
    distancia.type='lowpass';
    distancia.frequency.value=2150;
    fonte.connect(saida);
    fonte.connect(distancia).connect(eco).connect(saida);
    saida.connect(destino);
    const inicio=ctx.currentTime;
    saida.gain.setValueAtTime(0,inicio);
    saida.gain.linearRampToValueAtTime(.77,inicio+.65);
    fonte.start(inicio,posicao%duracao);
    return () => {
      const t=ctx.currentTime;
      const volume=saida.gain.value;
      saida.gain.cancelScheduledValues(t);
      saida.gain.setValueAtTime(volume,t);
      saida.gain.linearRampToValueAtTime(0,t+.28);
      fonte.onended=()=>{ eco.disconnect(); saida.disconnect(); };
      fonte.stop(t+.30);
    };
  }
  return { tocar };
})();

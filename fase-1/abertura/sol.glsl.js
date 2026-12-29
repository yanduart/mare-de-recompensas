// GLSL ES 3.00 fica em strings para a abertura funcionar até pelo file://.
const SolGLSL = (() => {
  'use strict';
  const vertice = `#version 300 es
    void main() {
      // Um triângulo que cobre a tela inteira.
      vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
      gl_Position = vec4(p, 0.0, 1.0);
    }`;

  const fragmento = `#version 300 es
    precision highp float;
    uniform vec2 tela;
    uniform float tempo, horizonte, centroY, raio;
    out vec4 pixel;

    float sorte(vec2 p) {
      vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973));
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }

    // Interpolação apenas horizontal, deixando as ondas em faixas de pixels.
    float onda(vec2 p) {
      vec2 i = floor(p);
      return mix(sorte(i), sorte(i + vec2(1, 0)), smoothstep(.0, 1., fract(p.x)));
    }

    vec3 ceu(vec2 p) {
      float h = p.y / horizonte;
      float dia = (horizonte - centroY) / raio;
      vec3 cor = mix(vec3(.095,.085,.30), vec3(.48,.30,.68), smoothstep(-.1,.57,h));
      cor = mix(cor, vec3(1.,.40,.52), smoothstep(.27,.80,h));
      cor = mix(cor, vec3(1.,.74,.36), smoothstep(.66,1.,h));
      cor *= .79 + .21 * dia;
      vec2 d = vec2(p.x, p.y - centroY) / raio;
      float r = length(d);
      float halo = exp(-.61 * r * r);
      cor += vec3(.84,.31,.013) * halo + vec3(.38,.27,.08) * exp(-5.*abs(r-1.));
      float arco = 1. - smoothstep(1.17,1.19,r);
      cor += vec3(.025,.033,.018) * arco;
      if (r <= 1.) {
        cor = mix(vec3(1.,1.,.89),vec3(1.,.78,.26),smoothstep(-.52,.98,d.y));
        // Os traços se alargam no lado do disco mais próximo do mar.
        if (d.y > .24 && fract((d.y-.24)*5.) < .20*d.y)
          cor = vec3(1.,.61,.25);
      }
      return cor;
    }

    vec3 mar(vec2 p) {
      float z = (p.y - horizonte)/(tela.y - horizonte);
      float x = p.x/raio;
      float linha = floor(35. * log(1. + 3.6*z));
      float fase = tempo * 1.6 + linha * 2.7;
      float vento = sorte(vec2(linha, 137.0))*80.;
      float a = onda(vec2(p.x/(7.+30.*z) + vento + .64*sin(fase), linha));
      float b = onda(vec2(p.x/(4.+12.*z) + vento - tempo*.65, linha+47.));
      float crista = a*.70+b*.30;
      vec3 fundo = mix(vec3(.61,.26,.53),vec3(.15,.14,.40),smoothstep(.0,.54,z));
      fundo = mix(fundo,vec3(.026,.054,.19),smoothstep(.39,1.,z));
      vec3 cor = fundo + (floor(crista*5.)-2.) * vec3(.038,.031,.064);
      if (crista > .74) cor += vec3(.09,.08,.14)*(1.-z);
      float reflexo = exp(-abs(x)*1.5) * (1.-z);
      cor = mix(cor,vec3(1.,.31,.31),reflexo*.94);
      float luz = crista + .58 * reflexo - abs(x)*.19 - z*.25;
      if (luz > .48) cor = mix(cor,vec3(1.,.42,.27),1.-z*.86);
      if (luz > .62) cor = mix(cor,vec3(1.,.75,.29),1.-z*.65);
      if (luz > .83) cor = vec3(1.,.985,.72);
      if (p.y-horizonte < 1.) cor = vec3(1.,.83,.57);
      return cor;
    }

    void main() {
      vec2 p = vec2(gl_FragCoord.x - tela.x*.5, tela.y - gl_FragCoord.y);
      vec3 cor = p.y < horizonte ? ceu(p) : mar(p);
      pixel = vec4(floor(cor*64.)/64., 1.);
    }`;

  function criar() {
    const tela = document.createElement('canvas');
    const gl = tela.getContext('webgl2', { alpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    const programa = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, vertice], [gl.FRAGMENT_SHADER, fragmento]]) {
      const parte = gl.createShader(tipo);
      gl.shaderSource(parte, fonte);
      gl.compileShader(parte);
      gl.attachShader(programa, parte);
      gl.deleteShader(parte);
    }
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
      console.warn('O céu usará Canvas 2D.', gl.getProgramInfoLog(programa));
      gl.deleteProgram(programa);
      return null;
    }
    gl.useProgram(programa);
    const local = nome => gl.getUniformLocation(programa, nome);
    const tamanho = local('tela'), tempo = local('tempo'), horizonte = local('horizonte');
    const centro = local('centroY'), raio = local('raio');
    return {
      pintar(ctx, t, linha, y, r) {
        if (gl.isContextLost()) return false;
        const { width, height } = ctx.canvas;
        if (tela.width !== width || tela.height !== height) {
          tela.width = width;
          tela.height = height;
          gl.viewport(0, 0, width, height);
          gl.uniform2f(tamanho, width, height);
        }
        gl.uniform1f(tempo, t);
        gl.uniform1f(horizonte, linha);
        gl.uniform1f(centro, y);
        gl.uniform1f(raio, r);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        ctx.drawImage(tela, 0, 0);
        return true;
      },
      liberar() {
        gl.useProgram(null);
        gl.deleteProgram(programa);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  }
  return { criar };
})();

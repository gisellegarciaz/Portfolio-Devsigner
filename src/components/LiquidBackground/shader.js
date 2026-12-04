// Fundo "seda líquida": degradê da paleta com faixas de cor que escorrem devagar.
// Tudo é gerado aqui (sem imagem nem vídeo), então pesa poucos KB e fica nítido em qualquer tela.

export const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse; // -0.5..0.5, suavizado no JS

// Paleta (Pantone)
const vec3 PERI  = vec3(0.400, 0.404, 0.671); // Very Peri
const vec3 SAT   = vec3(0.271, 0.220, 0.604); // roxo saturado do degradê
const vec3 DEEP  = vec3(0.141, 0.102, 0.322); // roxo da lupa
const vec3 NIGHT = vec3(0.047, 0.031, 0.110); // quase preto arroxeado
const vec3 LAV   = vec3(0.686, 0.643, 0.808); // Lavender
const vec3 AQUA  = vec3(0.522, 0.808, 0.820); // Aqua Splash
const vec3 MAG   = vec3(0.733, 0.149, 0.286); // Viva Magenta
const vec3 PEACH = vec3(1.000, 0.745, 0.596); // Peach Fuzz

// Simplex noise 2D (Ashima Arts / Stefan Gustavson, licença MIT)
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;          // 0..1, origem embaixo à esquerda
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  p += uMouse * 0.06;                         // as dobras acompanham o mouse de leve
  float t = uTime * 0.12;

  // Base: o mesmo degradê diagonal do site (Very Peri -> roxo saturado -> roxo da lupa)
  float d = clamp(uv.x * 0.62 + (1.0 - uv.y) * 0.38, 0.0, 1.0);
  vec3 col = mix(PERI, SAT, smoothstep(0.0, 0.4, d));
  col = mix(col, DEEP, smoothstep(0.4, 1.0, d));

  // Gira o plano para as curvas varrerem a tela na diagonal
  float a = -0.55;
  vec2 rp = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
  float n = snoise(rp * 0.55 + vec2(0.6 * t, -0.4 * t));

  // Três "folhas" de seda sobrepostas. Cada uma tem uma borda curva que ondula devagar:
  // brilho fino na borda, luz que se apaga para dentro e sombra suave do lado de fora.
  // Uma faixa escura (quase preta) larga, que ondula entre as folhas e dá profundidade
  float darkEdge = 0.05 + 0.28 * sin(rp.x * 0.9 - t * 0.8 + 1.3) + 0.12 * n;
  float dark = exp(-pow((rp.y - darkEdge) * 2.6, 2.0));
  col = mix(col, NIGHT, dark * 0.72);

  vec3 sheetCol[3];
  sheetCol[0] = LAV;
  sheetCol[1] = AQUA;
  sheetCol[2] = MAG;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float edge = -0.42 + fi * 0.34
      + 0.20 * sin(rp.x * (1.25 + 0.35 * fi) + t * (1.0 + 0.25 * fi) + fi * 2.1)
      + 0.10 * sin(rp.x * 2.6 - t * 0.7 + fi)
      + 0.10 * n;
    float dd = rp.y - edge;                    // > 0: dentro da folha
    float inside = smoothstep(-0.004, 0.004, dd);
    float light = inside * exp(-dd * 3.2);     // mais clara perto da borda
    float rim = exp(-abs(dd) * 70.0);          // reflexo fino na borda
    float shade = (1.0 - inside) * exp(dd * 9.0); // sombra logo abaixo da borda
    float strength = (i == 2) ? 0.28 : 0.38;
    col = mix(col, NIGHT, shade * 0.45);
    col = mix(col, sheetCol[i], light * strength);
    col += mix(sheetCol[i], PEACH, 0.35) * rim * 0.22;
  }

  // Mantém o canto da lupa e a parte de baixo mais escuros, para o texto continuar legível
  col = mix(col, DEEP, smoothstep(0.55, 1.1, d) * 0.3);
  col = mix(col, NIGHT, smoothstep(0.7, 1.15, d) * 0.45); // canto inferior direito quase preto

  gl_FragColor = vec4(col, 1.0);
}
`;

// Leaf UVs retain the botanical silhouette; the shared world-space scan makes
// the canopy read as one projection rather than separate blinking objects.
export const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vLeafUv;
  varying float vWorldY;
  varying vec3 vViewNormal;
  varying vec3 vViewDirection;

  void main() {
    vec4 localPosition = vec4(position, 1.0);
    #ifndef LOGO
    float flutter = sin(uTime * 1.5 + position.y * 1.8) * sin(uv.y * 3.14159265);
    localPosition.z += flutter * abs(uv.x - 0.5) * 0.14;
    #endif
    vec3 transformedNormal = normal;



    vec4 worldPosition = modelMatrix * localPosition;
    vec4 viewPosition = viewMatrix * worldPosition;
    #ifdef LOGO
      vLeafUv = position.xy;
    #else
      vLeafUv = uv;
    #endif
    vWorldY = worldPosition.y;
    vViewNormal = normalize(normalMatrix * transformedNormal);
    vViewDirection = -viewPosition.xyz;
    gl_Position = projectionMatrix * viewPosition;
  }
`;

export const fragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vLeafUv;
  varying float vWorldY;
  varying vec3 vViewNormal;
  varying vec3 vViewDirection;

  void main() {
    #ifdef LOGO
    vec2 gridUv = vec2(vLeafUv.x + 0.28 * vLeafUv.y, vLeafUv.y - 0.28 * vLeafUv.x) * 13.0;
    float outline = 0.0;
    #else
    vec2 uv = clamp(vLeafUv, 0.0, 1.0);
    float edgeDistance = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    float outline = 1.0 - smoothstep(0.012, 0.045, edgeDistance);

    // Angle the filaments out from the midrib on both halves of each leaf.
    float fromVein = abs(uv.x - 0.5);
    vec2 gridUv = vec2(uv.x * 10.0, (uv.y - fromVein * 0.29) * 23.0);
    #endif
    vec2 cellDistance = abs(fract(gridUv + 0.5) - 0.5);
    vec2 pixelWidth = max(fwidth(gridUv), vec2(0.0001));
    vec2 lines = 1.0 - smoothstep(vec2(0.0), pixelWidth * 1.1, cellDistance);
    float grid = max(lines.x, lines.y);

    vec3 normalDirection = normalize(vViewNormal);
    vec3 viewDirection = normalize(vViewDirection);
    float rim = pow(1.0 - abs(dot(normalDirection, viewDirection)), 2.0);

    // The reset occurs outside the visible canopy, without a flash or glitch.
    float scanCenter = mod(uTime * 1.28 + 1.0, 5.5) - 2.75;
    float scanDistance = abs(vWorldY - scanCenter);
    float scan = 1.0 - smoothstep(0.015, 0.09, scanDistance);
    float scanHalo = 1.0 - smoothstep(0.09, 0.28, scanDistance);

    vec3 mint = vec3(0.025, 0.58, 0.19);
    vec3 paleMint = vec3(0.64, 0.90, 0.74);
    vec3 paleGold = vec3(0.79, 0.68, 0.33);
    vec3 color = mix(mint, paleMint, clamp(outline * 0.9 + scan * 0.85 + rim * 0.25, 0.0, 1.0));
    color = mix(color, paleGold, grid * 0.2 + scanHalo * 0.3);

    float alpha = clamp(0.26 + outline * 0.6 + grid * 0.28 + rim * 0.24 + scan * 0.44 + scanHalo * 0.14, 0.0, 0.96);
    #ifdef LOGO
      #ifdef GOLD
        vec3 base = vec3(0.95, 0.53, 0.075);
        vec3 glow = vec3(1.0, 0.91, 0.55);
      #else
        vec3 base = vec3(0.025, 0.55, 0.255);
        vec3 glow = vec3(0.56, 1.0, 0.84);
      #endif
      color = mix(base, glow, clamp(grid * 0.60 + scan + rim, 0.0, 1.0));
      alpha = clamp(0.39 + grid * 0.41 + scanHalo * 0.35 + rim, 0.0, 1.0);
    #endif
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

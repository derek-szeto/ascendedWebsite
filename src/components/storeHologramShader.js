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
    localPosition.z += sin(uTime * 0.5 + position.y * 1.8) * sin(uv.y * 3.14159265) * 0.045;
    vec3 transformedNormal = normal;

    #ifdef USE_INSTANCING
      localPosition = instanceMatrix * localPosition;
      mat3 instanceNormal = mat3(instanceMatrix);
      transformedNormal /= max(vec3(
        dot(instanceNormal[0], instanceNormal[0]),
        dot(instanceNormal[1], instanceNormal[1]),
        dot(instanceNormal[2], instanceNormal[2])
      ), vec3(0.00001));
      transformedNormal = instanceNormal * transformedNormal;
    #endif

    vec4 worldPosition = modelMatrix * localPosition;
    vec4 viewPosition = viewMatrix * worldPosition;
    vLeafUv = uv;
    vWorldY = worldPosition.y;
    vViewNormal = normalize(normalMatrix * transformedNormal);
    vViewDirection = -viewPosition.xyz;
    gl_Position = projectionMatrix * viewPosition;
  }
`;

export const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vLeafUv;
  varying float vWorldY;
  varying vec3 vViewNormal;
  varying vec3 vViewDirection;

  void main() {
    vec2 uv = clamp(vLeafUv, 0.0, 1.0);
    float edgeDistance = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    float outline = 1.0 - smoothstep(0.012, 0.045, edgeDistance);

    vec2 gridUv = uv * vec2(6.0, 16.0);
    vec2 cellDistance = abs(fract(gridUv + 0.5) - 0.5);
    vec2 pixelWidth = max(fwidth(gridUv), vec2(0.0001));
    vec2 lines = 1.0 - smoothstep(vec2(0.0), pixelWidth * 1.1, cellDistance);
    float grid = max(lines.x, lines.y);

    vec3 normalDirection = normalize(vViewNormal);
    vec3 viewDirection = normalize(vViewDirection);
    float rim = pow(1.0 - abs(dot(normalDirection, viewDirection)), 2.0);

    // The reset occurs outside the visible canopy, without a flash or glitch.
    float scanCenter = mod(uTime * 0.55 + 4.5, 9.0) - 4.5;
    float scanDistance = abs(vWorldY - scanCenter);
    float scan = 1.0 - smoothstep(0.015, 0.09, scanDistance);
    float scanHalo = 1.0 - smoothstep(0.09, 0.28, scanDistance);

    // Linear-light values for mint (#8be9bc), pale mint, and restrained gold.
    vec3 mint = vec3(0.258, 0.815, 0.503);
    vec3 paleMint = vec3(0.64, 0.90, 0.74);
    vec3 paleGold = vec3(0.79, 0.68, 0.33);
    vec3 color = mix(mint, paleMint, clamp(outline * 0.65 + scan * 0.75 + rim * 0.25, 0.0, 1.0));
    color = mix(color, paleGold, grid * 0.12 + scanHalo * 0.08);

    float alpha = clamp(0.12 + outline * 0.24 + grid * 0.045 + rim * 0.13 + scan * 0.20 + scanHalo * 0.035, 0.0, 0.62) * uOpacity;
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

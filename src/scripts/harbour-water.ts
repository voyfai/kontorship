import { gsap } from 'gsap';

const desktop = { width: 3840, height: 1707, waterline: 1169 };
const portrait = { width: 1440, height: 2560, waterline: 1896 };
const duration = 4.12;
const thresholds = Array.from({ length: 101 }, (_, index) => index / 100);
const clamp = (value: number) => Math.min(1, Math.max(0, value));

const vertex = `
  attribute vec2 corner;
  varying vec2 uv;
  void main() {
    uv = vec2(corner.x * .5 + .5, .5 - corner.y * .5);
    gl_Position = vec4(corner, 0., 1.);
  }`;

const fragment = `
  precision highp float;
  varying vec2 uv;
  uniform sampler2D water;
  uniform vec2 size;
  uniform float camera, reach, phase, envelope;
  void main() {
    float depth = smoothstep(0., .61, uv.y);
    float edge = smoothstep(0., 22., min(uv.x, 1.-uv.x)*size.x);
    float contact = smoothstep(0., .055, uv.y);
    float nearEdge = smoothstep(0., .05, 1.-uv.y);
    float diagonal = .087*(uv.x-.52) + .019*sin(uv.x*6.8+.5);
    float distance = uv.y-(.106+.485*phase+diagonal);
    float packet = exp(-distance*distance/.0136);
    float angle = distance*36. + .58*sin(uv.x*9.);
    float slope = sin(angle)+.18*sin(1.86*angle+1.);
    float swell = envelope*packet*smoothstep(0., .135,uv.y);
    float refraction = min(8.5, size.y*.032)*swell*slope;
    vec2 shift = camera*vec2(reach*(.07*depth+.93*depth*depth), .118*reach*depth*depth);
    shift += refraction*vec2(.36, 1.);
    vec3 base = texture2D(water, uv).rgb;
    vec3 displaced = texture2D(water, uv + shift*edge*nearEdge/size).rgb;
    vec3 light = swell*(.024*cos(angle)+.007)*(.58+base*1.45);
    vec3 delta = (displaced-base+light)*contact*nearEdge;
    // Hard light applies this signed change to the actual exposure underneath.
    // The film, the lamps and the original high-resolution grain remain in the page.
    vec3 range = mix(max(base,vec3(.01)), max(1.-base,vec3(.01)),step(vec3(0.),delta));
    vec3 gain = .5+.5*delta/range;
    float alpha = smoothstep(0., .004, max(max(abs(delta.r),abs(delta.g)),abs(delta.b)));
    // Premultiplied, with premultipliedAlpha: true below. Safari composited the old unpremultiplied
    // output as if it were premultiplied: wherever the change was nearly transparent (alpha a few
    // levels) but its gain far from neutral, the colour exceeded its alpha and the hard-light blend
    // drew white specks across the whole water (owner's Safari screenshots, 10 Dec 2026). Chrome
    // composites both forms the same, so its picture does not change.
    gl_FragColor = vec4(clamp(gain,0.,1.)*alpha,alpha);
  }`;

function createSurface(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', {
    antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'low-power',
  });
  if (!gl) return;
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const texture = gl.createTexture();
  if (!program || !buffer || !texture) return;
  function compile(kind: number, source: string) {
    const shader = gl!.createShader(kind);
    if (!shader) return false;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    gl!.attachShader(program!, shader);
    gl!.deleteShader(shader);
    return true;
  }
  const dispose = () => {
    gl.deleteBuffer(buffer);
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
  };
  if (!compile(gl.VERTEX_SHADER, vertex) || !compile(gl.FRAGMENT_SHADER, fragment)) { dispose(); return; }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return; }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const loc = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = { size:loc('size'), reach:loc('reach'), camera:loc('camera'), phase:loc('phase'), envelope:loc('envelope') };
  gl.uniform1i(loc('water'), 0);
  return {
    maxTextureEdge: Math.min(5120, gl.getParameter(gl.MAX_TEXTURE_SIZE)),
    upload(image: HTMLCanvasElement, width: number, height: number, reach: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.uniform2f(uniforms.size, width, height);
      gl.uniform1f(uniforms.reach, reach);
    },
    draw(camera: number, seconds: number) {
      const intro = clamp(seconds / .52);
      const outro = clamp((duration-seconds) / 1.06);
      gl.uniform1f(uniforms.envelope, intro*intro*(3-2*intro)*outro*outro*(3-2*outro));
      gl.uniform1f(uniforms.phase, clamp((seconds-.12)/3.7));
      gl.uniform1f(uniforms.camera, camera);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose,
  };
}

export function mountWater(
  frame: HTMLElement, travel: HTMLElement, allowed: () => boolean,
  media: MediaQueryList[], connection?: EventTarget,
) {
  const image = frame.querySelector<HTMLImageElement>('img.dusk');
  if (!image) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'foreground-water';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  frame.append(canvas);
  const events = new AbortController();
  const options = { signal: events.signal };
  const time = { seconds: duration };
  let surface: ReturnType<typeof createSurface>;
  let wave: gsap.core.Tween | undefined;
  let played = false;
  let inView = false;
  let hasTexture = false;
  let contextLost = false;
  let camera = 0;
  let range = travel.getBoundingClientRect().height;
  let registeredImage = '';
  let registration = '';
  let contact = 0;

  const permitted = () => allowed() && !document.hidden && inView && !contextLost;
  const paint = () => {
    canvas.hidden = !permitted() || !hasTexture || (camera === 0 && !wave);
    if (!canvas.hidden) surface?.draw(camera, time.seconds);
  };
  const stopWave = () => {
    wave?.kill();
    wave = undefined;
    time.seconds = duration;
  };
  // Sample only the displayed strip, at its actual cover crop, from the image the
  // browser has already fetched. This keeps 2x/3x screens sharp without a full-frame GPU texture.
  const register = () => {
    if (!surface || !image.complete || image.naturalWidth < 2) return false;
    const box = frame.getBoundingClientRect(), art = image.getBoundingClientRect();
    const isPhone = media[2].matches;
    const plate = isPhone ? portrait : desktop;
    // During a crop change the old decoded take can still be on screen for a frame.
    if (Math.abs(image.naturalWidth/image.naturalHeight - plate.width/plate.height) > .02) return false;
    const scale = Math.max(art.width/plate.width, art.height/plate.height);
    const left = art.left-box.left + (art.width-plate.width*scale)/2;
    const top = art.top-box.top + (art.height-plate.height*scale)/2;
    contact = Math.max(0, Math.ceil(top+plate.waterline*scale+2));
    const height = box.height-contact-2;
    if (height < 2 || box.width < 2) return false;
    const density = Math.min(devicePixelRatio || 1, 3, surface.maxTextureEdge / Math.max(box.width, height));
    const key = [box.width, height, left, top, scale, density].join('/');
    if (hasTexture && key === registration && image.currentSrc === registeredImage) return true;
    const sample = document.createElement('canvas');
    sample.width = Math.max(1, Math.round(box.width*density));
    sample.height = Math.max(1, Math.round(height*density));
    const ctx = sample.getContext('2d', { alpha: false });
    if (!ctx) return false;
    ctx.setTransform(sample.width/box.width, 0, 0, sample.height/height, 0, 0);
    ctx.drawImage(image, left, top-contact, plate.width*scale, plate.height*scale);
    canvas.width = sample.width;
    canvas.height = sample.height;
    Object.assign(canvas.style, { top: contact+'px', width: box.width+'px', height: height+'px' });
    surface.upload(sample, box.width, height, isPhone ? 8 : 20.5);
    sample.width = sample.height = 1;
    registeredImage = image.currentSrc;
    registration = key;
    return true;
  };
  const update = () => {
    if (!permitted()) { stopWave(); canvas.hidden = true; return; }
    camera = clamp(window.scrollY / Math.max(1,range));
    if (camera <= 0) { stopWave(); canvas.hidden = true; return; }
    if (!surface) {
      surface = createSurface(canvas);
      if (!surface) { dispose(); return; }
    }
    try { hasTexture = register(); }
    catch { dispose(); return; }
    const box = frame.getBoundingClientRect();
    if (!hasTexture || box.top+contact+8 >= innerHeight || box.bottom <= 2) { canvas.hidden = true; return; }
    if (!played) {
      played = true;
      time.seconds = 0;
      wave = gsap.to(time, { seconds: duration, duration, ease: 'none', onUpdate: paint,
        onComplete: () => { wave=undefined; paint(); } });
    }
    paint();
  };
  const presence = new IntersectionObserver(([entry]) => { inView=entry.isIntersecting; update(); },
    { rootMargin: '0px', threshold: [0,.02,.1,.2,.4,.6,.8,1] });
  const position = new IntersectionObserver(update, { threshold: thresholds });
  const geometry = new ResizeObserver(() => { range=travel.getBoundingClientRect().height; update(); });
  function dispose() {
    stopWave();
    presence.disconnect();
    position.disconnect();
    geometry.disconnect();
    events.abort();
    surface?.dispose();
    canvas.remove();
  }
  presence.observe(frame);
  position.observe(travel);
  geometry.observe(frame);
  geometry.observe(image);
  geometry.observe(travel);
  image.addEventListener('load', update, options);
  for (const setting of [...media, connection]) setting?.addEventListener('change', update, options);
  document.addEventListener('visibilitychange', update, options);
  window.addEventListener('pageshow', update, options);
  window.addEventListener('pagehide', event => { if (!event.persisted) dispose(); else { stopWave(); canvas.hidden=true; } }, options);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    contextLost = true;
    hasTexture = false;
    stopWave();
    canvas.hidden = true;
  }, options);
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    surface = undefined;
    update();
  }, options);
}

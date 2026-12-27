// 장면 → 맞닿은 그늘 → 초점 흐림 → 빛 번짐 → 필름 색
import * as THREE from 'three';
const v = value => ({ value }), VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const H = 'varying vec2 vUv; float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }\n';
const Z = 'uniform sampler2D tDepth; uniform mat4 uInv; vec3 at(vec2 u){ vec4 p = uInv*vec4(vec3(u, texture2D(tDepth, u).x)*2.-1., 1.); return p.xyz/p.w; }\n';
const COC = 'uniform float uFocus, uAp; float coc(vec2 u){ float z = texture2D(tDepth, u).x*2.-1., d = -(uInv[2][2]*z+uInv[3][2])/(uInv[2][3]*z+uInv[3][3]); return d>24.? .0065 : clamp((d-uFocus)/d*uAp, -.011, .014); }\n';

export function makePost(renderer, scene, camera) {
  const deep = ['EXT_color_buffer_float', 'EXT_color_buffer_half_float'].some(n => renderer.extensions.has(n)); // 밝은 빛을 못 담는 기기는 보통 색으로 그린다
  const rt = o => new THREE.WebGLRenderTarget(4, 4, { type: deep ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false, ...o }), main = rt({ depthBuffer: true, samples: 4 }), ao = rt({ type: THREE.UnsignedByteType }), ao2 = ao.clone(), dof = rt(), half = rt(), chain = Array.from({ length: 6 }, () => rt()), ups = Array.from({ length: 5 }, () => rt());
  main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const lens = { tDepth: v(main.depthTexture), uInv: v(new THREE.Matrix4()), uFocus: v(4), uAp: v(.02), aspect: v(1) }, mat = (f, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: H + f, uniforms: u, depthTest: false, depthWrite: false });
  const mAo = mat(Z + `uniform float aspect, uK; uniform vec2 px; void main(){ vec3 P = at(vUv); float d = -P.z; if(d > 16.){ gl_FragColor = vec4(1.); return; }
 vec3 l = P-at(vUv-vec2(px.x,0.)), r = at(vUv+vec2(px.x,0.))-P, b = P-at(vUv-vec2(0.,px.y)), t = at(vUv+vec2(0.,px.y))-P; vec3 N = normalize(cross(abs(l.z)<abs(r.z)?l:r, abs(b.z)<abs(t.z)?b:t));
 float R = .2, q = min(R*uK/d, .12), s = 0.; vec2 g = mod(floor(gl_FragCoord.xy), 4.); float a0 = (g.x*4.+g.y)*2.39996, j = h21(g+3.);
 for(float i=0.;i<12.;i++){ float k = (i+.3+.6*j)/12., a = a0+i*2.39996; vec3 Q = at(vUv+vec2(cos(a)/aspect, sin(a))*q*k)-P; float e = dot(Q,Q); s += max(0., dot(Q,N)-.0016*d)*max(0., 1.-e/(R*R*2.))/(e+.0009); }
 gl_FragColor = vec4(vec3(max(.18, 1.-1.7*R*s/12.)), 1.); }`, { ...lens, uK: v(1), px: v(new THREE.Vector2()) });
  const mSoft = mat('uniform sampler2D t; uniform vec2 px; void main(){ gl_FragColor = (texture2D(t, vUv+px*vec2(-1.,-1.))+texture2D(t, vUv+px*vec2(1.,-1.))+texture2D(t, vUv+px*vec2(-1.,1.))+texture2D(t, vUv+px))*.25; }', { t: v(ao.texture), px: v(new THREE.Vector2()) });
  // 반 크기로 줄이며 흐림 정도를 함께 담아, 흐릴 때 한 번에 읽는다
  const mHalf = mat(Z + COC + 'uniform sampler2D t; void main(){ gl_FragColor = vec4(min(texture2D(t, vUv).rgb, vec3(9.)), coc(vUv)); }', { ...lens, t: v(main.texture) });
  const mDof = mat(`uniform sampler2D t; uniform float aspect; void main(){ vec4 o = texture2D(t, vUv); float c0 = o.a, w = 1., m = abs(c0); vec3 s = o.rgb; float a0 = h21(gl_FragCoord.xy)*6.283;
 for(float i=1.;i<18.;i++){ float r = sqrt(i/18.)*.014, a = a0+i*2.39996; vec2 u = vUv+vec2(cos(a)/aspect, sin(a))*r; vec4 e = texture2D(t, u); float c = e.a, k = c > c0+.002 ? min(abs(c), abs(c0)*1.2) : abs(c), q = smoothstep(r-.0022, r+.0006, k); s += e.rgb*q; w += q; m = max(m, k*q); } gl_FragColor = vec4(s/w, m); }`, { aspect: lens.aspect, t: v(half.texture) });
  const mDown = mat('uniform sampler2D t; uniform vec2 px; uniform float cut; void main(){ vec3 c = vec3(0.); for(float y=-1.;y<2.;y++) for(float x=-1.;x<2.;x++) c += min(texture2D(t, vUv+vec2(x,y)*px).rgb, vec3(14.))*(x==0.?2.:1.)*(y==0.?2.:1.); c /= 16.; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c*(cut > 0. ? smoothstep(cut*.6, cut*1.8, l) : 1.), 1.); }', { t: v(null), px: v(new THREE.Vector2()), cut: v(0) });
  const mUp = mat('uniform sampler2D t, t2; uniform vec2 px; void main(){ vec3 c = vec3(0.); for(float y=-1.;y<2.;y++) for(float x=-1.;x<2.;x++) c += texture2D(t, vUv+vec2(x,y)*px).rgb*(x==0.?2.:1.)*(y==0.?2.:1.); gl_FragColor = vec4(texture2D(t2, vUv).rgb+c/16.*.82, 1.); }', { t: v(null), t2: v(null), px: v(new THREE.Vector2()) });
  const mOut = mat(Z + COC + `uniform sampler2D t, tAo, tDof, tBloom; uniform float uTime, uFade, aspect; vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
void main(){ vec3 c = texture2D(t, vUv).rgb; float o = texture2D(tAo, vUv).r; vec4 b = texture2D(tDof, vUv); float k = smoothstep(.0012, .0042, max(abs(coc(vUv)), b.a)); c = mix(c*mix(o, 1., smoothstep(.7, 2., max(c.r, c.g))), b.rgb*mix(o, 1., .4), k);
 c += texture2D(tBloom, vUv).rgb*vec3(.082,.07,.048); vec2 q = (vUv-.5)*vec2(min(aspect,1.2), 1.); c *= 1.-smoothstep(.32, .91, length(q))*.42; c = film(c*.78);
 float l = dot(c, vec3(.2126,.7152,.0722)); c = mix(vec3(l), c, 1.04); c *= mix(vec3(.97,.985,1.06), vec3(1.025,1.,.95), smoothstep(.02,.5,l)); c = pow(max(c, 0.), vec3(1./2.2)); c += (h21(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.025; gl_FragColor = vec4(c*uFade, 1.); }`, { ...lens, t: v(main.texture), tAo: v(ao2.texture), tDof: v(dof.texture), tBloom: v(ups[0].texture), uTime: v(0), uFade: v(1) });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.Scene(), cam = new THREE.Camera(); quad.frustumCulled = false; flat.add(quad); const pass = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(flat, cam); };
  return {
    fade: mOut.uniforms.uFade, focus: lens.uFocus, aperture: lens.uAp,
    size(w, h, samples = 0) { if (main.samples !== samples) { main.samples = samples; main.dispose(); } main.setSize(w, h); const a = w >> 1, b = h >> 1; for (const r of [ao, ao2, half, dof]) r.setSize(a, b); chain.forEach((r, i) => r.setSize(Math.max(2, a >> i + 1), Math.max(2, b >> i + 1))); ups.forEach((r, i) => r.setSize(Math.max(2, a >> i + 1), Math.max(2, b >> i + 1))); lens.aspect.value = w / h; mAo.uniforms.px.value.set(1 / a, 1 / b); mSoft.uniforms.px.value.set(1 / a, 1 / b); },
    dispose() {
      for(const resource of [main,ao,ao2,half,dof,...chain,...ups,mAo,mSoft,mHalf,mDof,mDown,mUp,mOut,quad.geometry])resource.dispose();
      flat.clear();
    },
    render(time) {
      renderer.setRenderTarget(main); renderer.render(scene, camera); lens.uInv.value.copy(camera.projectionMatrixInverse); mAo.uniforms.uK.value = camera.projectionMatrix.elements[5] / 2; const shadows = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; pass(mAo, ao); pass(mSoft, ao2); pass(mHalf, half); pass(mDof, dof);
      let src = dof; chain.forEach((r, i) => { mDown.uniforms.t.value = src.texture; mDown.uniforms.px.value.set(1 / src.width, 1 / src.height); mDown.uniforms.cut.value = i ? 0 : 1.15; pass(mDown, r); src = r; });
      for (let i = 4; i >= 0; i--) { const low = i === 4 ? chain[5] : ups[i + 1]; mUp.uniforms.t.value = low.texture; mUp.uniforms.t2.value = chain[i].texture; mUp.uniforms.px.value.set(1 / low.width, 1 / low.height); pass(mUp, ups[i]); }
      mOut.uniforms.uTime.value = time; pass(mOut, null); return shadows;
    }
  };
}

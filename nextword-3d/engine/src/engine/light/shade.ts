// NW3D LIGHT LAYER (1/2): stylised shading shared by the world and the character cards.
// Idea (docs/lighting-design.md): a shadow is a COLOUR, not a darker grey. Everything the key light does not reach takes
// the preset's shade colour (violet at night, warm by day); local lights (headlights, dash glow, red) stay physical and
// add on top as colour pools. Characters keep a bright floor (faces always readable) and take the scene tint.
// Uniform objects are module-level and shared by every material; a story sets them once per frame through applyLook().
import * as THREE from 'three';

const v3 = (x = 1, y = 1, z = 1) => ({value: new THREE.Vector3(x, y, z)});
/** world: shade colour (linear, multiplies albedo), up-facing gets a little more of it, local lights scaled */
export const TONE = {uShadeCol: v3(0.05, 0.045, 0.12), uSkyK: {value: 0.7}, uLocalK: {value: 1}};
/** cards: per group (people vs the entity) */
const card = () => ({uCharTint: v3(1, 1, 1), uFloor: {value: 0.86}, uLocalK: {value: 0.6}, uFaceTint: {value: 0.45}, uMax: {value: 1.15}});
export const CHAR = card(), ENT = card();

/** MeshToon -> two-tone: indirect light (ambient + hemisphere) is replaced by the shade colour */
export function twoTone<T extends THREE.MeshToonMaterial | THREE.MeshLambertMaterial>(m: T): T {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TONE);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uShadeCol; uniform float uSkyK; uniform float uLocalK;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  {
    vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
    float skyK = mix( uSkyK, 1.0, 0.5 + 0.5 * dot( normal, upV ) );
    reflectedLight.indirectDiffuse = diffuseColor.rgb * uShadeCol * skyK;
    reflectedLight.directDiffuse *= uLocalK;
  }`);
    if (!sh.fragmentShader.includes('uShadeCol * skyK')) throw new Error('light/shade.ts: three lights_fragment_end chunk changed');
  };
  m.customProgramCacheKey = () => 'nw3d-twoTone1';
  return m;
}

/** character card: bright floor x scene tint (faces take less tint) + the real lights that reach the card, capped */
export function cardMat(o: THREE.MeshLambertMaterialParameters, face: boolean, ent: boolean): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial(o), U = ent ? ENT : CHAR;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uCharTint; uniform float uFloor; uniform float uLocalK; uniform float uFaceTint; uniform float uMax;')
      .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',
        `vec3 tint = ${face ? 'mix( vec3( 1.0 ), uCharTint, uFaceTint )' : 'uCharTint'};
  vec3 outgoingLight = min( diffuseColor.rgb * tint * uFloor + reflectedLight.directDiffuse * uLocalK, diffuseColor.rgb * uMax );`);
    if (!sh.fragmentShader.includes('uFloor + reflectedLight')) throw new Error('light/shade.ts: three meshlambert outgoingLight line changed');
  };
  m.customProgramCacheKey = () => `nw3d-card1-${face ? 1 : 0}-${ent ? 1 : 0}`;
  return m;
}

export type LookState = {shade: [number, number, number]; skyK: number; worldLocal: number;
  people: {tint: string; floor: number; local: number; face: number}; entity: {tint: string; floor: number; local: number; face: number}};
export function applyLook(L: LookState) {
  TONE.uShadeCol.value.set(...L.shade); TONE.uSkyK.value = L.skyK; TONE.uLocalK.value = L.worldLocal;
  for (const [U, s] of [[CHAR, L.people], [ENT, L.entity]] as const) {
    const c = new THREE.Color(s.tint); U.uCharTint.value.set(c.r, c.g, c.b); U.uFloor.value = s.floor; U.uLocalK.value = s.local; U.uFaceTint.value = s.face;
  }
}

// <ID> LIGHT PLAN (engine/light/presets.ts, rules in docs/STYLE.md §3): one preset + key direction per take, frozen per take.
// az 0 = backlight (silhouette, reveals), 90 = side (faces), avoid 180 (flat front). intensity.ts slides calm -> dread.
import type {LightPlan} from '../../engine/light/presets';
export const LIGHT: LightPlan = {
  base: {preset: 'night-moon', az: 30, el: 20},
  takes: {
    // hook:  {preset: 'night-moon', az: 15, el: 18},
    // scare: {preset: 'scare-red', az: 10, el: 8},
  },
};

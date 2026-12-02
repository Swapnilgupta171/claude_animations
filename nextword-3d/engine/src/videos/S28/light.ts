// S28 LIGHT PLAN (NW3D light layer, engine/light/presets.ts). One preset + one key direction per take, frozen per take.
// az: 0 = key straight ahead of the take's first camera (backlight: the figure is a silhouette with headlight spill),
// 90 = screen right, 180 = behind the camera (flat front light: avoid). The darkness curve (intensity.ts) slides every
// preset from calm to dread, so the night closes in without crushing the picture to black.
import type {LightPlan} from '../../engine/light/presets';

export const LIGHT: LightPlan = {
  base: {preset: 'night-moon', az: 30, el: 20},
  takes: {
    dash:     {preset: 'night-dashcam', az: 15, el: 22},   // moon ahead over the road: the runner is backlit, the headlights fill it
    chase:    {preset: 'night-moon', az: 20, el: 14},      // low backlight: a sprinting silhouette with the truck's lights behind it
    dash2:    {preset: 'night-dashcam', az: 15, el: 22},
    cab:      {preset: 'night-cab', az: 100, el: 24},      // side key: half-lit faces, the dash glow does the rest
    relief:   {preset: 'night-relief', az: 140, el: 30, lift: 0.3},   // false relief: the most open light of the film
    road:     {preset: 'night-dashcam', az: 15, el: 22},
    turn:     {preset: 'night-cab', az: 60, el: 20},
    scare:    {preset: 'scare-red', az: 10, el: 8},        // red replaces every shadow
    clips:    {preset: 'night-cab', az: 120, el: 24},
    callback: {preset: 'night-dashcam', az: 15, el: 22},
  },
};

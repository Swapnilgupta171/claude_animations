import { ctx, QA, clamp } from '../core/lib.js';
import { T, L } from '../core/timing.js';
import { startLightFrame, finishLightFrame } from './chest-light.js';
import { depth } from './layers.js';
import { draw as nameScene } from './name/scene.js';
import { draw as card } from './door/scene.js';
import { draw as sort } from './sort/scene.js';
import { brand, portrait, star, extra, tag } from './studio.js';
import { trial } from './trial/scene.js';
import { connect, showcase, officeInsert, camera, lockCamera } from './direction.js';

connect({brand, portrait, tag});
const nameVariants = ['paragraph', 'parent', 'tears', 'phone', 'heavy', 'friend'];
const namePalettes = ['dusk', 'olive', 'plum', 'ink', 'amber', 'teal'];
const cardPalettes = {qa:'amber', st:'teal', sc:'plum', dt:'dusk'};
const sortPalettes = {table:'teal', lantern:'amber', envelope:'dusk', sponge:'teal', curtain:'plum'};
const cameraSeconds = [7,7,7,7,3,8,7,7,8,8.1,8,6,8,8,7,7,7,6];
const centre = [1,540,960];

function paint(sh, elapsed, seconds, absolute, script) {
  const id = sh.scene, opt = sh.options || {};
  const index = Number(id.slice(1));
  const progress = clamp(elapsed / seconds);
  const isCard = id.startsWith('D-') || id === 'C10';
  const isTag = id === 'TAG' || id === 'C07';
  const time = progress * (cameraSeconds[index - 1] || 7);
  const customCamera = !!(opt.cameraStart || opt.cameraEnd);
  QA.canvasStar = opt.star;
  QA.canvasPalette = sh.palette;
  QA.canvasDepth = opt.depth;
  lockCamera(false);
  ctx.save();
  try {
    const draw = () => {
      if (isCard) {
        const variant = id === 'C10' ? 'qa' : id.slice(2).toLowerCase();
        const openDuration = seconds - opt.holdSeconds;
        brand(cardPalettes[variant]);
        card(2.56 * clamp(elapsed / openDuration), variant, opt.cardText);
        QA.canvasLabels++;
        return;
      }
      if (id.startsWith('C') || isTag) {
        if (id === 'C18') officeInsert(time);
        else if (isTag) {
          showcase(6,progress * 7);
          const delay = T.lines.at(-1).end + 0.6;
          const local = absolute - Math.max(absolute - elapsed, delay);
          if (local > 0) {
            const {number, name, chip} = script.canvasTag;
            tag(local, name, chip, String(number).padStart(2,'0'));
            QA.canvasLabels++;
          }
        } else showcase(index - 1, time);
        return;
      }
      startLightFrame();
      if (id.startsWith('TR-')) {
        const pal = opt.palette || 'teal';
        brand(pal);
        trial(id, elapsed, seconds, absolute, opt);
      } else if (id.startsWith('N')) {
        brand(namePalettes[index]);
        nameScene(progress * 7.6, nameVariants[index]);
      } else if (id.startsWith('T-')) {
        const prop = (opt.prop || id.slice(2)).toLowerCase();
        brand(sortPalettes[prop]);
        sort(progress * 7, prop);
      } else if (id.startsWith('S-')) {
        star(progress * 3, id.slice(2).toLowerCase());
      } else if (id.startsWith('H')) {
        brand('rose');
        extra(index, progress * 7);
      } else throw Error('Unknown canvas scene ' + id);
      finishLightFrame();
    };
    if (customCamera) {
      const end = isCard ? seconds - opt.holdSeconds : seconds;
      camera(elapsed, 0, end, opt.cameraStart || centre, opt.cameraEnd || opt.cameraStart || centre, () => {
        lockCamera(true);
        draw();
      });
    } else draw();
    if (opt.depth && !isCard && !isTag && !QA.hideFront) depth(absolute, opt.depth, 1);
  } finally {
    ctx.restore();
    lockCamera(false);
    QA.canvasStar = QA.canvasPalette = QA.canvasDepth = undefined;
  }
}

export function canvasSpec(spec, script) {
  const cues = [];
  const shots = spec.shots.map((sh,i) => {
    const at = i ? L(sh.lines[0]) - (sh.lead ?? 0.3) : 0;
    const scene = sh.scene;
    const isCard = scene.startsWith('D-') || scene === 'C10';
    const type = isCard ? 'rustle' : scene === 'C05' || scene.startsWith('S-') ? 'heartbeat' : 'swish';
    cues.push({t:at + (isCard ? .45 : .12), type, gain:isCard ? .42 : .25});
    if (['TAG','C07'].includes(scene)) cues.push({t:T.lines.at(-1).end + .77,type:'rustle',gain:.25});
    return {
      id:'C' + (i+1), canvas:true, scene, note:scene, at,
      capY:sh.capY ?? (isCard ? 1500 : 1470),
      holdSeconds: isCard ? sh.options?.holdSeconds : undefined,
      transitionIn: sh.transition === 'soft' ? {type:'soft',dur:.45} : null,
      draw:(lt,d,t) => paint(sh,lt,d,t,script)
    };
  });
  return {shots,cues,chapters:[]};
}
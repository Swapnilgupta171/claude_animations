// NW3D CAST CATEGORIES: every character in a Next Word story belongs to one category. The category decides how it looks,
// how it may act, how the camera treats it and what the corrector checks. A story's cast lives in src/videos/<id>/cast.ts.
import type {Who, Expr} from './charparts';
import type {ActName} from './rig';

export type Role = 'you' | 'loved' | 'entity' | 'witness' | 'extra';

export type RoleRule = {
  what: string;
  /** colours: protagonists stay muted/warm, red is reserved for the threat */
  palette: string;
  /** expressions this role may use (anything else is a corrector warning) */
  exprs: Expr[];
  acts: ActName[];
  /** camera: the shot sizes this role normally gets and how often it may address the lens */
  sizes: string[]; lens: 'never' | 'end-only' | 'allowed';
  /** light: how this role is lit (faces always readable except the entity) */
  light: string;
};

export const ROLES: Record<Role, RoleRule> = {
  you: {what: 'The viewer\'s stand-in ("you"). Every rule is addressed to them; their face carries the fear.',
    palette: 'warm muted (flannel brown, denim); never red', exprs: ['neutral', 'worried', 'surprised', 'shock', 'tired', 'sad'],
    acts: ['idle', 'drive', 'lookSide', 'tired', 'slump', 'reach'], sizes: ['MS', 'MCU', 'CU'], lens: 'never', light: 'dash glow + moon; face always readable'},
  loved: {what: 'The person the viewer must protect (brother, child, partner). Usually unaware. Danger to them is the stake.',
    palette: 'soft greens / greys, smaller scale', exprs: ['closed', 'neutral', 'tired', 'surprised'],
    acts: ['sleep', 'stir', 'idle'], sizes: ['MS', 'MCU', 'CU'], lens: 'never', light: 'cool moonlight, softer than "you"'},
  entity: {what: 'The threat. Wrong proportions (tall, thin, long egg head), pale, faceless until the one scare.',
    palette: 'bone white / grey; turns red only with the threat track', exprs: ['neutral', 'grin', 'shock', 'creep'],
    acts: ['run', 'walk', 'idle', 'reach'], sizes: ['WS', 'FS', 'MS', 'ECU'], lens: 'allowed', light: 'rim / headlight spill only, red at the scare'},
  witness: {what: 'Someone who sees part of it and is not believed (ranger, caller, neighbour).',
    palette: 'any muted', exprs: ['neutral', 'worried', 'surprised', 'sad'], acts: ['idle', 'talk', 'point', 'walk'], sizes: ['MS', 'MCU'], lens: 'never', light: 'normal'},
  extra: {what: 'Background people; never framed as a subject.', palette: 'desaturated', exprs: ['neutral'], acts: ['idle', 'walk'], sizes: [], lens: 'never', light: 'normal'},
};

export type CastMember = {id: string; who: Who; role: Role; label?: string;
  /** the entity only: the real-time window (s) where its face may show (the scare) */
  faceWindow?: [number, number]};

/** corrector lint: one person in a stage frame against its role rules */
export function castLint(m: CastMember, p: {expr?: Expr; act?: ActName; noFace?: boolean}, rt: number): string | null {
  const R = ROLES[m.role];
  if (p.expr && !R.exprs.includes(p.expr)) return `${m.id} (${m.role}) uses expression "${p.expr}" (allowed: ${R.exprs.join(', ')})`;
  if (p.act && !R.acts.includes(p.act)) return `${m.id} (${m.role}) uses act "${p.act}" (allowed: ${R.acts.join(', ')})`;
  if (m.role === 'entity' && !p.noFace && !(m.faceWindow && rt >= m.faceWindow[0] && rt <= m.faceWindow[1])) return `${m.id} shows its face outside the scare window`;
  return null;
}

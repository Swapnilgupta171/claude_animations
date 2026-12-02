// solids for the checkers: the back wall (camera must stay in front of it) + the sofa
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [[-30, 36, 0, 12, -2.4, -2.2, 'wall'], [9.2, 10.8, 0, 0.9, -0.9, -0.3, 'sofa']];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];

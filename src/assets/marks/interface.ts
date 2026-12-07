import { opticalCuts, type OpticalSize } from './four-posts.ts';

export const interfaceStates = ['arrow', 'chevron', 'external', 'close', 'play', 'pause', 'copy', 'check'] as const;
export type InterfaceState = (typeof interfaceStates)[number];

// Keep cut ends square and corners bevelled. Compact cuts leave enough
// space between the two sheets of Copy and between the stems of Pause.
export function drawInterface(state: InterfaceState, size: OpticalSize) {
  const { stroke } = opticalCuts[size];
  const [edge, inset] = {
    12: [4, 4.5],
    16: [4.5, 4],
    24: [5, 3.5],
    32: [5.25, 3.25],
  }[size];
  const end = 24 - edge;
  const paths: Record<InterfaceState, string> = {
    arrow: `M${edge} 12H${end}M${end - 6} 6l6 6-6 6`,
    chevron: `M${edge} ${12 - (12 - edge) / 2}l${12 - edge} ${12 - edge} ${12 - edge} ${edge - 12}`,
    external: `M13 ${edge}H${end}V11M${end} ${edge}l-9 9M9 ${edge + 1}H${edge}V${end}H${end - 1}V15`,
    close: `M${edge + 1} ${edge + 1}L${end - 1} ${end - 1}M${end - 1} ${edge + 1}L${edge + 1} ${end - 1}`,
    play: `M7 ${edge}L${end} 12 7 ${end}Z`,
    pause: `M${12 - inset} ${edge}V${end}M${12 + inset} ${edge}V${end}`,
    copy: `M${edge} ${end - inset - 2}V${edge}H${end - inset - 2}M${edge + inset} ${edge + inset}H${end - 2}l2 2V${end}H${edge + inset}Z`,
    check: `M${edge} 12l5 5L${end} ${17 - (end - edge - 5)}`,
  };
  return { lines: paths[state], stroke };
}

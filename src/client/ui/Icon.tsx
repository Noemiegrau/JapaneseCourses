/* Icon.tsx — les icônes (traits SVG, 24 × 24), les mêmes que l'ancienne version, plus « map » (carte pliée).
   <Icon name="check" />  →  <svg class="i" …> ; la couleur suit le texte (currentColor). */
const IC = {
  home: '<path d="M3 10.5 12 3l9 7.500V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  path: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7.500a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16"/>',
  cards: '<rect x="3" y="7" width="13" height="14" rx="2.5"/><path d="M8 7V5.500A2.5 2.5 0 0 1 10.5 3h8A2.5 2.5 0 0 1 21 5.500v9a2.5 2.5 0 0 1-2.5 2.500H16"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17.5 14.500a4.8 4.8 0 0 1 4 5"/>',
  map: '<path d="M9 4.5 3.5 6.500v13L9 17.500l6 2 5.5-2v-13L15 6.500z"/><path d="M9 4.500v13M15 6.500v13"/>',
  loop: '<path d="M4 11a8 8 0 0 1 14.3-4.500L20 8.5"/><path d="M20 3.500v5h-5"/><path d="M20 13a8 8 0 0 1-14.3 4.500L4 15.5"/><path d="M4 20.500v-5h5"/>',
  book: '<path d="M12 6.500C10 5 7 4.5 3.5 4.500v13.500c3.5 0 6.5.500 8.5 2 2-1.5 5-2 8.5-2V4.500C17 4.5 14 5 12 6.500z"/><path d="M12 6.500V20"/>',
  bolt: '<path d="M13.5 2.5 4.5 13.500H11l-1 8 9-11h-6.500z"/>',
  chat: '<path d="M3 6a2.5 2.5 0 0 1 2.5-2.500h8A2.5 2.5 0 0 1 16 6v4.500a2.5 2.5 0 0 1-2.5 2.500H8.500L5 16v-3.100A2.5 2.5 0 0 1 3 10.500z"/><path d="M19 9.500a2.5 2.5 0 0 1 2 2.400V15a2.5 2.5 0 0 1-2 2.400V20.500L15.5 17.500H12"/>',
  head: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2.5" y="14" width="5" height="7" rx="2"/><rect x="16.5" y="14" width="5" height="7" rx="2"/>',
  check: '<path d="m5 12.5 4.5 4.500L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  play: '<path d="M7.5 4.500v15l12-7.500z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  spk: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18.3 6.200a8 8 0 0 1 0 11.6"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.500v4l2.5 2"/><path d="M9.5 2.500h5"/>',
  dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.1" fill="currentColor"/>',
  pen: '<path d="M4 20l1-4.500L16.5 4a2.1 2.1 0 0 1 3 3L8 18.500z"/><path d="m14.5 6 3 3"/>',
  trash: '<path d="M4 7h16M9.5 7V4.500h5V7M6.5 7l1 13h9l1-13"/>',
  eye: '<path d="M2 12s3.6-6.5 10-6.500S22 12 22 12s-3.6 6.5-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-1.8.800-3 1.8-4 .300 1.5 1.2 2.3 2 2.500C10.5 9 11 5.5 12 3z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13.500V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5.5"/>',
  swap: '<path d="M7 4 3.5 7.5 7 11M3.5 7.500H17M17 13l3.5 3.500L17 20M20.5 16.500H7"/>',
  score: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  redo: '<path d="M20 11a8 8 0 1 0-2.3 5.6"/><path d="M20 4.500V11h-6.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.100"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.500h2"/>',
} as const;

export type IconName = keyof typeof IC;

/** Icône en ligne (classe « i », 1,25 em). Contenu fixe, écrit ici : jamais de texte venu de l'extérieur. */
export function Icon({ name }: { name: IconName }) {
  return <svg className="i" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: IC[name] }} />;
}

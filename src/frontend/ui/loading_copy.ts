/** Keep implementation diagnostics in state/datasets, not in the waiting screen. */
export function loadingCopy(message: string): string {
  const text=message.toLowerCase();
  if (/fehler|error|timeout|fehlgeschlagen|nicht erreichbar/.test(text)) return "Die Verbindung braucht etwas länger. Dein Projekt wird vorbereitet.";
  if (/inventory|inventar|library|vplib|bibliothek/.test(text)) return "Bauteile und Materialien werden vorbereitet.";
  if (/terrain|gelände|chunk|world|welt|umgebung/.test(text)) return "Die Umgebung und Gebäude werden geladen.";
  if (/render|scene|szene|viewport|ansicht/.test(text)) return "Deine 3D-Ansicht wird aufgebaut.";
  if (/ready|bereit|fertig|abgeschlossen/.test(text)) return "Fast geschafft. Dein Projekt wird geöffnet.";
  return "Dein Projekt wird vorbereitet.";
}

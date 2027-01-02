// Persönlicher Link: Workouts und Termine stecken gepackt in der Adresse, hinter dem #.
// Dieser Teil bleibt auf dem Gerät und wird nie an einen Server geschickt. Gelesen wird er wie eine Sicherung.
export const ANFANG = '#/uebernehmen/';

const durch = async (bytes, strom) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(strom)).arrayBuffer());

// In Stücken, denn sehr viele Werte auf einmal verträgt der Browser nicht
export function alsBase64(bytes) {
  let text = '';
  for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
}

export async function packe(daten) {
  const bytes = await durch(new TextEncoder().encode(JSON.stringify(daten)), new CompressionStream('deflate-raw'));
  return alsBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Nimmt den ganzen Link, nur den hinteren Teil oder die ganze Sicherungsnotiz aus Obsidian. Ergibt den Text einer Sicherung.
export async function entpacke(link) {
  const code = (String(link).match(/```(?:text)?([^`]+)```/)?.[1] ?? String(link)).replace(/\s/g, '').split(ANFANG).at(-1).replace(/[>)]+$/, '');
  if (!/^[\w-]{20,}$/.test(code)) throw new Error('Kein Trainingslink');
  if (code.length > 4e6) throw new Error('Zu gross');
  const roh = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  const text = new TextDecoder().decode(await durch(Uint8Array.from(roh, (z) => z.charCodeAt(0)), new DecompressionStream('deflate-raw')));
  if (text.length > 40e6) throw new Error('Zu gross');
  return text;
}

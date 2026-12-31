// Persönlicher Link: Workouts und Termine stecken gepackt in der Adresse, hinter dem #.
// Dieser Teil bleibt auf dem Gerät und wird nie an einen Server geschickt. Gelesen wird er wie eine Sicherung.
export const ANFANG = '#/uebernehmen/';

const durch = async (bytes, strom) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(strom)).arrayBuffer());

export async function packe(daten) {
  const bytes = await durch(new TextEncoder().encode(JSON.stringify(daten)), new CompressionStream('deflate-raw'));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Nimmt den ganzen Link oder nur den hinteren Teil. Ergibt den Text einer Sicherung.
export async function entpacke(link) {
  const code = String(link).replace(/\s/g, '').split(ANFANG).at(-1).replace(/[>)]+$/, '');
  if (!/^[\w-]{20,60000}$/.test(code)) throw new Error('Kein Trainingslink');
  const roh = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  const text = new TextDecoder().decode(await durch(Uint8Array.from(roh, (z) => z.charCodeAt(0)), new DecompressionStream('deflate-raw')));
  if (text.length > 5e6) throw new Error('Zu gross');
  return text;
}

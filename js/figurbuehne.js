// Es gibt nur eine 3D-Figur. Sie zieht dorthin um, wo sie gerade gebraucht wird. Das spart Akku und Speicher.
let figur;

// Ohne Bühne reicht sie für Standbilder
export function ladeFigur() {
  figur ??= import('./figur.js').then(({ erstelleFigur }) => erstelleFigur(document.createElement('div')));
  return figur;
}

export async function holeFigur(buehne, beiPhase) {
  const f = await ladeFigur();
  f.setzeBuehne(buehne, beiPhase);
  return f;
}

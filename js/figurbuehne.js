// Es gibt nur eine 3D-Figur. Sie zieht dorthin um, wo sie gerade gebraucht wird. Das spart Akku und Speicher.
let figur;

export async function holeFigur(buehne, beiPhase) {
  figur ??= import('./figur.js').then(({ erstelleFigur }) => erstelleFigur(buehne));
  const f = await figur;
  f.setzeBuehne(buehne, beiPhase);
  return f;
}

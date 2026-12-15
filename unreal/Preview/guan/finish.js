import { activeArt } from '../../roster.mjs';

// Small studio softboxes give the raised gilt, lacquer and fabric different highlight widths.
export function finish(model) {
  model.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 base=diffuseColor.rgb;
      float gilded=step(2.3*base.b,base.g)*step(1.28*base.g,base.r)*step(.035,base.g);
      float silk=step(base.r,base.g)*step(base.b,base.g);
      float hair=1.0-smoothstep(.04,.09,base.r);
      float blade=smoothstep(.048,.095,base.r)*smoothstep(.64*base.r,.82*base.r,base.b);
      float skin=step(.34*base.g,base.b)*step(.18,base.g)*step(base.g*1.52,base.r);
      float sheen=pow(max(0.,dot(normal,normalize(vec3(-.38,.55,.80)))),mix(14.,62.,gilded));
      float top=max(0.,dot(normal,normalize(vec3(-.36,.81,.47))));
      float rim=pow(1.-abs(normal.z),3.);
      float side=pow(max(0.,dot(normal,normalize(vec3(.86,.27,.43)))),32.);
      float edge=pow(max(0.,dot(normal,normalize(vec3(-.88,.33,.28)))),14.);
      vec3 tint=mix(vec3(1.),vec3(1.,.87,.49),gilded);
      float bounce=.46+.76*top+.18*normal.y+.23*normal.z;
      float contact=min(1.,base.r*1.5+base.g*1.7+.04);
      outgoingLight=base*bounce*vec3(1.04,1.,1.02);
      outgoingLight+=tint*(.34*side+.65*edge+sheen)*(.063+1.05*gilded+.036*silk+.026*hair)*(.23+.77*contact);
      outgoingLight+=rim*(vec3(.075,.052,.046)+.33*base)*(.52+.48*normal.y);
      outgoingLight+=gilded*contact*(.20*pow(max(0.,normal.y),6.)+.1*normal.z)*vec3(1.,.63,.25);
      outgoingLight+=silk*top*vec3(.06,.075,.034)+skin*vec3(.085,.046,.018);
      outgoingLight+=hair*vec3(.123,.097,.095)*pow(max(0.,dot(normal,normalize(vec3(-.58,.36,.72)))),17.);
      outgoingLight+=blade*vec3(.22,.20,.20)*(.13+pow(max(0.,1.-abs(normal.z)),.36));
      #include <opaque_fragment>`,
    );
  };
}

const baked = import.meta.glob('../../Content/Runtime/*-ao.bin', { eager: true, query: '?url', import: 'default' });
const shadows = new Map();
export async function preloadShadows() {
  await Promise.all(
    Object.entries(baked).map(async ([file, url]) => {
      const key = file.split('/').at(-1).slice(0, -7);
      if (!activeArt(key)) return;
      try {
        const response = await fetch(url);
        if (response.ok) shadows.set(file, new Uint8Array(await response.arrayBuffer()));
      } catch {
        // A missing shadow map leaves the hero's original vertex colours intact.
      }
    }),
  );
}

export function shade(model, bytes, key) {
  const jade = key === 'char-guan-yu';
  bytes ??= shadows.get('../../Content/Runtime/' + (jade ? 'guan' : key) + '-ao.bin');
  if (!bytes || bytes.length !== model.parts.reduce((sum, g) => sum + g.attributes.position.count, 0)) return;
  let i = 0;
  for (const g of model.parts) {
    const { color } = g.attributes;
    if (g === model.parts.at(-1)) break;
    for (let j = 0; j < color.count; j++) {
      const w = (bytes[i++] / 255) ** (model.portraitRig?.shadow ?? 0.53);
      color.setXYZ(j, color.getX(j) * w ** 0.88, color.getY(j) * w, color.getZ(j) * w);
    }
  }
}

import { Group, MathUtils } from 'three';
import { turnDelta } from '../../../packages/game-engine/src/render/city/motion';
import { unit } from '../guan/forms';
import { neck } from './face';
import { hair, fringe, tail, crown } from './hair';
import { phoenix } from './phoenix';
import { jacket, sash, skirt } from './robe';
import { shoulder, sleeve, hand, thigh, shin, shoe } from './limbs';

export function dressLiu(m, mount) {
  mount(m.hips, [578, 881, 0], skirt);
  mount(m.torso, [566, 808, 0], jacket);
  mount(m.head, neck, hair);
  mount(m.head, neck, crown);
  mount(m.plume, [533, 341, 230], fringe);
  m.ponytail = new Group();
  m.head.add(m.ponytail);
  mount(m.ponytail, [718, 590, 50], tail);
  m.hips.add(m.cape);
  mount(m.cape, [630, 882, 155], sash);
  for (const [i, d] of [-1, 1].entries()) {
    const leg = m.legs[i],
      arm = m.arms[i];
    mount(leg.thigh, [563 + d * 85, 922, 0], thigh, d);
    mount(leg.shin, [552 + d * 159, 1150, 3], shin, d);
    mount(leg.boot, [543 + d * 195, 1326, 0], shoe, d);
    mount(arm.shoulder, d < 0 ? [464, 690, 47] : [657, 690, 0], shoulder, d);
    mount(arm.elbow, d < 0 ? [385, 720, 113] : [750, 752, 90], sleeve, d);
    const grip = d < 0 ? [226, 681, 308] : [887, 718, 258];
    mount(arm.wrist, grip, hand, d);
    arm.sword = new Group();
    arm.wrist.add(arm.sword);
    mount(arm.sword, grip, phoenix, d);
  }
  m.normal.setRGB(1, 1, 1);
  // Separate soft silk reflections from the hard glints of the crown and clasps.
  m.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 p=diffuseColor.rgb;
      float metal=step(1.31*p.g,p.r)*step(2.45*p.b,p.g);
      float hair=step(3.5*p.g,p.r)*(1.-metal);
      float silk=step(1.4*p.r,p.g)*step(p.b,p.g);
      float key=max(0.,dot(normal,normalize(vec3(-.46,.75,.62))));
      float soft=pow(max(0.,dot(normal,normalize(vec3(-.39,.57,.79)))),15.);
      float glint=pow(max(0.,dot(normal,normalize(vec3(-.47,.51,.76)))),46.);
      float edge=pow(max(0.,dot(normal,normalize(vec3(.81,.31,.48)))),16.);
      float side=pow(max(0.,dot(normal,normalize(vec3(-.91,.14,.37)))),14.);
      float contact=min(1.,.1+1.5*p.r+2.*p.g);
      float rim=pow(1.-abs(normal.z),3.)*(.52+.22*normal.y);
      float light=max(.19,.36+.85*key+.20*normal.z+.20*normal.y);
      float bands=pow(max(0.,dot(normal,normalize(vec3(.29,.66,.71)))),28.);
      float white=step(.36,min(min(p.r,p.g),p.b));
      outgoingLight=p*light*vec3(1.05,1.,1.03);
      outgoingLight+=vec3(1.,.74,.24)*metal*(1.58*glint+.26*soft+.6*edge+.6*side+.32*bands)*contact;
      outgoingLight+=p*metal*(.38*normal.y+.25*normal.z)*vec3(1.,.8,.27);
      outgoingLight+=metal*(.62*bands+.67*glint)*contact*vec3(1.,.94,.74);
      outgoingLight+=p*hair*(.26*key+.095*normal.y);
      outgoingLight+=vec3(.98,.39,.32)*hair*(.17*soft+.32*glint+.15*bands)*contact;
      outgoingLight+=vec3(.58,.9,.41)*silk*(.084*soft+.048*glint+.06*bands);
      outgoingLight+=vec3(.57,.62,1.)*(.16*edge+.07*side+.21*rim)*(1.-metal);
      outgoingLight+=silk*vec3(.03,.12,.027)*max(.0,normal.y);
      outgoingLight+=vec3(1.,.62,.42)*soft*.059*white;
      outgoingLight+=rim*(p*.56+vec3(.063,.027,.025));
      outgoingLight+=vec3(1.,.95,.81)*(.1*soft+.05*glint)*contact;
      #include <opaque_fragment>`,
    );
  };
}

const ease = MathUtils.smoothstep;

export function poseLiu(m, move, time, hit, age, heading, _spin, hero, portrait) {
  const { yaw, gait, stride } = move,
    t = Math.min(1, Math.max(0, age / 0.52));
  const sweep = Math.sin(t * Math.PI) ** 2,
    step = Math.sin(stride) * gait,
    breath = Math.sin(time * 3.2);
  const f = t * 16;
  // Raise both swords together, hold the X, then send it forward at sample 8.
  const raise = ease(f, 0, 3.8) - ease(f, 4, 6.5);
  const close = ease(f, 3.5, 6.5);
  const open = ease(f, 9, 13.8);
  const cross = close - open;
  const release = ease(f, 7, 9.5) - ease(f, 10, 15);
  const twist = turnDelta(yaw, heading) * sweep;
  m.root.position.set(move.x, 0, move.z);
  m.root.rotation.y = yaw + twist;
  m.hips.position.y = 548 / unit + 1.67 * step * step - 1.3 * cross;
  m.hips.rotation.set(0.036 * gait, 0.089 * step, 0.019 * step);
  m.torso.position.y = 73 / unit + 0.38 * breath;
  m.torso.rotation.set(0.11 * gait - 0.06 * raise + 0.15 * release - (hit ? 0.09 : 0), -0.17 * step, -0.033 * step + 0.011 * breath);
  m.head.rotation.set((portrait ? 0 : -0.28) + 0.018 * breath - 0.043 * step, 0.055 * step, 0.016 * breath);
  m.plume.rotation.x = 0.034 * breath + 0.057 * gait + 0.025 * sweep;
  m.ponytail.rotation.set(0.072 * breath + 0.34 * gait + 0.29 * sweep, 0.11 * step, 0.056 * breath + 0.092 * step);
  m.cape.rotation.set(-0.02 * (breath + 1) - 0.11 * gait - 0.13 * sweep, 0.061 * step, 0.035 * step);
  for (let i = 0; i < 2; i++) {
    const d = 2 * i - 1,
      leg = m.legs[i],
      arm = m.arms[i],
      lift = gait * Math.max(0, d * Math.cos(stride));
    leg.thigh.rotation.x = 0.43 * d * step - 0.27 * lift;
    leg.shin.rotation.x = 0.71 * lift;
    leg.boot.rotation.x = -0.39 * d * step - 0.24 * lift;
    const angle = 2.91 - 2.37 * raise - 3.64 * close - (2 * Math.PI - 3.64) * open;
    const turn = -d * (0.3 * cross + 0.09 * release - 0.12 * raise);
    arm.shoulder.rotation.set(d * 0.095 * step - 0.14 * raise + 0.24 * cross, turn, 0.022 * breath + d * (0.18 * raise - 0.11 * cross));
    arm.elbow.rotation.set(-0.22 * raise + 0.13 * cross, -d * 0.12 * cross, d * 0.11 * raise);
    arm.wrist.rotation.set(0.1 + 0.18 * cross + 0.11 * release, -turn * 0.65, -d * (angle - 0.055 * breath - 0.09 * step), 'YXZ');
    arm.sword.rotation.x = 0.025 * breath + 0.08 * cross + 0.09 * release;
  }
  m.stamp(hit, hero);
}

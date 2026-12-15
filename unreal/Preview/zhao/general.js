import { Group, MathUtils } from 'three';
import { turnDelta } from '../../../packages/game-engine/src/render/city/motion';
import { unit } from '../guan/forms';
import { neck, crown, bangs } from './portrait';
import { dragon } from './dragon';
import * as armor from './armor';

export function dressZhao(m, mount) {
  mount(m.hips, [578, 964, 0], armor.skirt);
  mount(m.torso, [580, 873, 0], armor.tunic);
  mount(m.head, neck, crown);
  mount(m.plume, [610, 337, 205], bangs);
  // Resize the face and hair together at the collar, keeping the feet and hands fixed.
  m.head.scale.setScalar(0.84);
  mount(m.cape, [581, 687, -76], armor.mantle).scale(0.81, 1, 1);
  m.pole = new Group();
  m.root.add(m.pole);
  // Shorten the mesh around the grip. The throw owns the joint's animated scale.
  mount(m.pole, [400, 757, 188], dragon).scale(0.88, 0.88, 0.88);
  for (const [i, d] of [-1, 1].entries()) {
    const { thigh, shin, boot } = m.legs[i],
      { shoulder, elbow, wrist } = m.arms[i];
    mount(thigh, [575 + 112 * d, 1019, 12], armor.thigh, d);
    mount(shin, [569 + 167 * d, 1184, 17], armor.shin, d);
    mount(boot, [565 + 187 * d, 1283, 24], armor.boot, d);
    mount(shoulder, d < 0 ? [490, 704, -23] : [742, 707, 78], armor.shoulder, d);
    mount(elbow, d < 0 ? [480, 765, 42] : armor.leftElbow, armor.sleeve, d);
    mount(wrist, d < 0 ? [396, 762, 162] : armor.leftWrist, armor.hand, d);
  }
  m.normal.setRGB(1, 1, 1);
  // Keep blue reflections on the silver edging and warm highlights on chestnut hair.
  m.material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 pigment=diffuseColor.rgb;
      float metal=smoothstep(.09,.5,min(pigment.r,pigment.b));
      float contact=min(1.,.11+2.2*max(pigment.g,max(pigment.r,pigment.b)));
      float gold=step(2.*pigment.b,pigment.g)*step(.72*pigment.g,pigment.r);
      float cobalt=smoothstep(.02,.32,pigment.b-pigment.r);
      float satin=smoothstep(.03,.24,pigment.g-pigment.b);
      float hair=step(2.6*pigment.g,pigment.r)*step(1.25*pigment.b,pigment.g);
      float key=max(0.,dot(normal,normalize(vec3(-.5,.77,.6))));
      float gloss=pow(max(0.,dot(normal,normalize(vec3(-.37,.54,.82)))),mix(18.,42.,metal));
      float sky=pow(max(0.,dot(normal,normalize(vec3(.83,.41,.39)))),12.);
      float rim=pow(1.-abs(normal.z),3.);
      float edge=pow(max(0.,dot(normal,normalize(vec3(-.89,.26,.36)))),16.);
      float light=.28+.85*key+.19*normal.y+.23*normal.z;
      light=max(.17+.41*gold,light);
      float split=dot(normal,normalize(vec3(.13,.93,.29)));
      vec3 reflection=vec3(.38,.42,.55)*pow(max(0.,1.-abs(split+.15)),11.)+
            vec3(.4,.35,.31)*pow(max(0.,1.-abs(split-.87)),12.);
      outgoingLight=pigment*light*vec3(1.04,1.,1.06);
      outgoingLight+=vec3(1.,.99,.96)*gloss*(.07+metal*.98+cobalt*.15+satin*.08)*contact;
      outgoingLight+=contact*metal*reflection;
      outgoingLight+=vec3(.84,.9,1.)*edge*(.15+.42*metal+.12*cobalt)*contact;
      outgoingLight+=vec3(.63,.73,1.)*sky*(.18+.44*metal)*contact;
      outgoingLight+=rim*(vec3(.045,.047,.105)+.38*pigment)*(.62+.25*normal.y);
      outgoingLight+=hair*vec3(.14,.059,.021)*pow(key,7.)*contact;
      float bounce=pow(max(0.,dot(normal,normalize(vec3(.08,.57,.81)))),19.);
      outgoingLight+=bounce*contact*vec3(1.,.78,.56)*(.125+.19*hair);
      outgoingLight+=satin*vec3(.085,.28,.162)*pow(key,5.)*contact;
      outgoingLight+=cobalt*vec3(.045,.137,.26)*pow(max(0.,dot(normal,normalize(vec3(-.6,.33,.8)))),8.)*contact;
      outgoingLight+=(cobalt+satin)*pigment*.8*pow(max(0.,normal.y),4.);
      #include <opaque_fragment>`,
    );
  };
}

const ease = MathUtils.smoothstep;
function cast(m, frame, aim, wind, push, breath, step) {
  const right = m.arms[0];
  // Keep the prop on its own bone. Resolve the palm in character space
  // until release, without parenting the animated hand to the flying prop.
  const p = m.pole.position;
  p.set(4 / unit, 5 / unit, 26 / unit);
  for (let joint = right.wrist; joint !== m.root; joint = joint.parent) {
    p.applyQuaternion(joint.quaternion).add(joint.position);
  }
  const flight = frame >= 6 && frame <= 12;
  const travel = flight ? (frame - 6) / 6 : 0;
  if (flight) {
    p.z += travel * 208;
    p.y += 9 * Math.sin(travel * Math.PI) - travel * 17;
  }
  const spin = 0.023 * breath + 0.11 * step;
  m.pole.rotation.set(0, -Math.PI * 0.5 * aim, spin * (1 - aim) + 1.245 * aim + 0.3 * wind + 0.03 * push - 0.14 * travel, 'YXZ');
  // A short dissolve separates the outbound copy from the next ready pose.
  const size = 1 - ease(frame, 10.5, 12) + ease(frame, 13, 15.9);
  m.pole.scale.setScalar(Math.max(0.001, size));
}
export function poseZhao(m, move, time, hit, age, heading, _spin, hero, portrait) {
  const { gait, stride, yaw } = move;
  const t = Math.min(1, Math.max(0, age / 0.52)),
    strike = Math.sin(Math.PI * t) ** 2;
  const step = Math.sin(stride) * gait,
    breath = Math.sin(time * 3.2);
  const frame = t * 16;
  const wind = ease(frame, 0, 3) - ease(frame, 3, 6);
  const push = ease(frame, 3, 6) - ease(frame, 7, 13);
  const aim = ease(frame, 0, 4) - ease(frame, 12, 15);
  const sweep = (portrait ? 0.82 : turnDelta(yaw, heading)) * aim;
  m.root.position.set(move.x, 0, move.z);
  m.root.rotation.y = yaw + sweep;
  m.hips.position.y = 431 / unit + 1.95 * step * step - 0.89 * strike;
  m.hips.rotation.y = 0.093 * step + 0.18 * (push - wind);
  m.torso.position.y = 91 / unit + 0.37 * breath;
  m.torso.rotation.set(0.12 * gait + (0.17 * push - 0.095 * wind) - (hit ? 0.085 : 0), -0.18 * step + 0.36 * (push - wind), 0.034 * step);
  m.head.rotation.set((portrait ? 0 : -0.29) + 0.018 * breath - 0.043 * step, 0.06 * step - 0.33 * (push - wind), 0.017 * breath);
  m.plume.rotation.x = 0.026 * breath + 0.041 * gait + 0.038 * strike;
  m.cape.rotation.set(0.043 * breath + 0.51 * gait + 0.31 * strike, 0.085 * step - 0.28 * strike, 0.016 * breath);

  for (let i = 0; i < 2; i++) {
    const d = 2 * i - 1,
      leg = m.legs[i],
      arm = m.arms[i];
    const lift = gait * Math.max(0, d * Math.cos(stride));
    leg.thigh.rotation.x = 0.59 * d * step - 0.35 * lift;
    leg.shin.rotation.x = 0.82 * lift;
    leg.boot.rotation.x = -0.53 * d * step - 0.23 * lift;
    if (i) {
      // The relaxed arm stays by the hip as the torso turns through the throw.
      arm.shoulder.rotation.set(0.09 * step + 0.04 * push, 0, 0.015 * breath);
      arm.elbow.rotation.x = -0.035 * step - 0.02 * wind;
      arm.wrist.rotation.z = 0.025 * breath - 0.03 * step;
    } else {
      arm.shoulder.rotation.set(0.032 * breath - 0.86 * wind - 0.29 * push, -0.84 * wind + 0.19 * push, -0.48 * wind - 0.19 * push, 'YXZ');
      arm.elbow.rotation.set(-0.8 * wind + 0.09 * push, 0.036 * step - 0.26 * wind + 0.29 * push, 0.13 * wind);
      arm.wrist.rotation.set(-0.32 * wind + 0.3 * push, 0.33 * push, 0.38 * wind + 0.92 * push);
    }
  }
  cast(m, frame, aim, wind, push, breath, step);
  m.stamp(hit, hero);
}

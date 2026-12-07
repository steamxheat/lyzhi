import { Group, SRGBColorSpace, TextureLoader } from 'three';
import { ellipsoid as e, furTint, sculpt, union, wool } from './sculpt.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function makePug({ materials: m, oval, tube, collar }) {
  const dog = new Group();
  const head = new Group();
  head.position.set(0, 1.48, .24);
  dog.add(head);

  const torso = sculpt(dog, {
    field: union([
      e(0, .66, -.18, .64, .62, .78),
      e(0, .81, .32, .51, .45, .48),
      e(0, 1.03, .14, .47, .39, .48),
    ], .2),
    center: [0, .76, -.1], size: 1.15,
    tint: furTint('#842936', '#b74949', (_x, y) => clamp((y - .42) * .66, 0, 1)),
  });

  for (const side of [-1, 1]) {
    const paws = sculpt(dog, {
      field: union([
        e(side * .48, .32, -.46, .28, .31, .49, side * .24),
        e(side * .43, .14, -.08, .235, .167, .3),
        e(side * .295, .37, .426, .194, .36, .212, side * .092),
        e(side * .321, .14, .616, .226, .157, .278, side * .06),
      ], .095),
      center: [side * .33, .45, .06], size: .95, resolution: 42, tint: furTint('#1d171a', '#3e332f'),
    });
    wool(dog, paws, { rate: 39, hue: '#57413b', length: .019 });
    oval(dog, m.knit, [side * .289, .482, .426], [.208, .243, .23], side * .12);
    oval(dog, m.ivory, [side * .315, .344, .466], [.201, .064, .213], side * .08);
    for (const toe of [-1, 1]) {
      const x = side * .315 + toe * .065;
      tube(dog, m.fold, [[x, .106, .858], [x, .147, .868], [x, .19, .821]], .007);
    }
  }
  wool(dog, torso, { rate: 34, length: .013, hue: '#a16b68' });
  const tail = new Group();
  tail.position.set(.37, .82, -.76);
  dog.add(tail);
  tube(tail, m.fur, [[0, 0, 0], [.11, .13, -.09], [.082, .32, -.16], [-.08, .37, -.16], [-.2, .245, -.078], [-.128, .148, -.09]], .084);
  collar(dog, .48, .072, 1.065, .152, 1.16);
  oval(dog, m.ribbon, [-.23, .793, .696], [.126, .258, .047], -.27);
  for (const y of [.692, .826]) {
    oval(dog, m.ivory, [-.258, y, .738], [.056, .013, .01], .24);
    oval(dog, m.ivory, [-.258, y, .738], [.015, .048, .01], .24);
  }
  oval(dog, m.gold, [.052, .987, .731], [.064, .066, .057]);

  const volumes = [
    e(0, .04, -.03, .69, .53, .493),
    e(0, -.195, .128, .562, .411, .456),
    e(0, -.336, .39, .395, .197, .235),
    e(0, .235, .203, .45, .285, .306),
  ];
  for (const side of [-1, 1]) {
    volumes.push(
      e(side * .33, -.17, .286, .278, .247, .263, side * .24),
      e(side * .167, -.218, .477, .245, .167, .235, side * .055),
      e(side * .296, .223, .362, .265, .14, .21, -side * .2),
      e(side * .517, .239, -.021, .214, .244, .223, -side * .35),
      e(side * .657, .124, .033, .159, .25, .156, side * .54),
      e(side * .704, -.007, .138, .093, .163, .109, -side * .36),
    );
  }
  const silhouette = union(volumes, .1);
  const pockets = [e(-.332, .082, .54, .17, .175, .16), e(.332, .082, .54, .17, .175, .16)];
  const face = sculpt(head, {
    field: (x, y, z) => {
      const surface = silhouette(x, y, z);
      return Math.max(surface, -pockets[0](x, y, z), -pockets[1](x, y, z));
    },
    center: [0, .04, .1], size: .96, resolution: 68,
    tint: furTint('#211b1e', '#665954', (x, y, z) =>
      clamp((-y - .17) * 3.2, 0, 1) * clamp((z - .27) * 2.3, 0, 1) * clamp(1.7 - Math.abs(x) * 3.05, 0, 1)),
  });
  wool(head, face, { rate: 15, length: .013, hue: '#4d3e3b' });
  wool(head, face, { rate: 12, length: .021, hue: '#826c61', mask: p => p.y < -.26 && p.z > .55 && Math.abs(p.x) < .31 });

  new TextureLoader().load('./assets/pug-face.webp', texture => {
    texture.colorSpace = SRGBColorSpace;
    face.material.onBeforeCompile = shader => {
      shader.uniforms.pugAlbedo = { value: texture };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 sculptPoint;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nsculptPoint = position;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 sculptPoint;\nuniform sampler2D pugAlbedo;')
        .replace('#include <color_fragment>', `
          #include <color_fragment>
          float y = sculptPoint.y;
          float portraitY = .536 + max(0.0, y - .08) * .8
            + clamp(y - .08, -.18, 0.0) * .38 + min(0.0, y + .10) * .75;
          vec2 uvPortrait = vec2(sculptPoint.x * .665 + .5, portraitY);
          float frontal = smoothstep(.18, .46, sculptPoint.z);
          float edges = 1.0 - smoothstep(.32, .48, abs(uvPortrait.x - .5));
          float socket = smoothstep(.102, .175, distance(vec2(abs(sculptPoint.x), sculptPoint.y), vec2(.332, .08)));
          float muzzle = mix(.38, 1.0, smoothstep(.052, .145, distance(sculptPoint.xy, vec2(0.0, -.074))));
          vec3 albedo = texture2D(pugAlbedo, uvPortrait).rgb * 1.15;
          diffuseColor.rgb = mix(diffuseColor.rgb, albedo, frontal * edges * socket * muzzle * .93);
        `);
    };
    face.material.needsUpdate = true;
  });
  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new Group();
    eye.position.set(side * .332, .08, .51);
    head.add(eye);
    oval(eye, m.eye, [0, 0, 0], [.126, .125, .105]);
    oval(eye, m.catchlight, [-.036, .037, .095], [.010, .009, .006]);
    oval(eye, m.catchlight, [.035, -.028, .096], [.004, .004, .003]);
    eyes.push(eye);
    tube(head, m.ear, [[side * .134, .098, .547], [side * .204, .207, .569], [side * .346, .224, .542], [side * .481, .139, .5]], .025);
    tube(head, m.muzzle, [[side * .164, .006, .527], [side * .251, -.046, .561], [side * .375, -.059, .542], [side * .465, -.02, .492]], .016);

    tube(head, m.muzzle, [[side * .18, .279, .516], [side * .289, .308, .527], [side * .413, .278, .481], [side * .492, .21, .415]], .011);
    tube(head, m.ear, [[side * .54, .314, .151], [side * .624, .258, .18], [side * .669, .172, .233], [side * .701, .053, .242]], .02);
    tube(head, m.fold, [[0, -.157, .676], [side * .041, -.25, .697], [side * .163, -.309, .673], [side * .298, -.285, .606]], .012);
    for (let index = 0; index < 4; index++) {
      const offset = Math.sin(index * 2.6) * .025;
      oval(head, m.fold, [side * (.112 + index * .039), -.205 + offset, .687 - index * .01], [.008, .008, .003]);
    }
  }
  oval(head, m.nose, [0, -.074, .624], [.175, .104, .124]);
  for (const side of [-1, 1]) {
    oval(head, m.dark, [side * .077, -.092, .734], [.049, .024, .012], side * -.21);
  }
  tube(head, m.fold, [[-.325, .346, .437], [-.216, .385, .459], [0, .351, .505], [.23, .382, .446], [.32, .345, .437]], .011);
  tube(head, m.fold, [[-.168, .254, .521], [-.113, .266, .532], [0, .23, .56], [.112, .267, .53], [.182, .253, .515]], .011);
  const cap = new Group();
  cap.position.set(.03, .493, -.014);
  cap.rotation.z = -.13;
  head.add(cap);
  const velvet = sculpt(cap, {
    field: union([
      e(-.01, .07, 0, .477, .245, .389),
      e(.078, .216, -.037, .362, .267, .324, -.30),
      e(.258, .369, -.053, .28, .185, .231, -.24),
      e(.439, .341, -.06, .199, .13, .169, -.43),
      e(.52, .265, -.056, .103, .14, .135, -.42),
    ], .122),
    center: [.04, .22, -.021], size: .66, resolution: 51,
    tint: furTint('#8b2033', '#b63e49', (_x, y) => clamp(y * 1.5, 0, .71)),
  });
  wool(cap, velvet, { rate: 33, hue: '#c06865', length: .019 });
  collar(cap, .388, .076, .004, .011, 1.26);
  oval(cap, m.ivory, [.567, .215, -.05], [.106, .111, .107]);
  return { dog, head, eyes, tail };
}

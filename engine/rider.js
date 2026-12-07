import {
  CatmullRomCurve3, Color, Group, Mesh, MeshStandardMaterial, Shape, ExtrudeGeometry,
  Vector3,
} from 'three';
import { ellipsoid as e, furTint, sculpt, union, wool } from './sculpt.js';

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export function makeRide({ oval, tube }) {
  const ride = new Group();
  const coat = new MeshStandardMaterial({ color: '#18191e', roughness: .88 });
  const pants = new MeshStandardMaterial({ color: '#101217', roughness: .9 });
  const shoes = new MeshStandardMaterial({ color: '#e8e0d9', roughness: .62 });
  const seams = new MeshStandardMaterial({ color: '#494449', roughness: .94 });
  const skin = new MeshStandardMaterial({ color: '#b67d65', roughness: .65 });
  const lips = new MeshStandardMaterial({ color: '#74463d', roughness: .7 });
  const ivory = new MeshStandardMaterial({ color: '#dbc4aa', roughness: .46 });
  const lens = new MeshStandardMaterial({ color: '#0a0c12', metalness: .48, roughness: .25 });
  const frame = new MeshStandardMaterial({ color: '#0b090f', roughness: .53 });
  const bristle = new MeshStandardMaterial({ color: '#2a201d', roughness: .96 });
  const nose = new MeshStandardMaterial({ color: '#785e53', roughness: .69 });
  const hoof = new MeshStandardMaterial({ color: '#201719', roughness: .81 });

  const boar = sculpt(ride, {
    field: union([
      e(-.43, 1.07, 0, .78, .51, .42, -.055),
      e(.27, 1.105, 0, .72, .6, .462, -.19),
      e(.81, 1.15, 0, .52, .452, .377, -.46),
      e(1.11, 1.069, 0, .49, .328, .299, -.25),
      e(1.365, .992, 0, .34, .207, .241, -.16),
      e(1.515, 1.045, 0, .247, .16, .214, -.16),
    ], .19),
    center: [.25, 1.1, 0], size: 1.78, resolution: 66,
    tint: furTint('#2d221e', '#665140', (x, y) => clamp((y - .85) * .8 + Math.max(x - .88, 0) * .27, 0, .83)),
  });
  wool(ride, boar, { rate: 12, length: .083, hue: '#79624e' });
  for (const side of [-1, 1]) {
    const ear = sculpt(ride, {
      field: union([
        e(.91, 1.356, side * .255, .16, .177, .108, .37),
        e(.852, 1.478, side * .285, .11, .219, .058, .29),
        e(.821, 1.62, side * .27, .074, .11, .041, .32),
      ], .059),
      center: [.86, 1.47, side * .265], size: .34, resolution: 46,
      tint: furTint('#382923', '#5a3c35', (_x, y) => clamp((y - 1.38) * 2.5, 0, .5)),
    });
    wool(ride, ear, { rate: 15, length: .04, hue: '#735747' });

    oval(ride, lens, [1.124, 1.19, side * .331], [.058, .037, .033], -.15);
    oval(ride, ivory, [1.144, 1.2, side * .358], [.008, .008, .005]);
    tube(ride, bristle, [[1.029, 1.183, side * .313], [1.109, 1.229, side * .329], [1.2, 1.197, side * .322]], .019);
    const tuskPath = new CatmullRomCurve3([
      new Vector3(1.315, .888, side * .182), new Vector3(1.39, .878, side * .25),
      new Vector3(1.48, .951, side * .279), new Vector3(1.49, 1.066, side * .267),
    ]);
    for (let index = 0; index < 12; index++) {
      const t = index / 12;
      const point = tuskPath.getPoint(t);
      const girth = .045 * (1 - t) ** .68;
      const piece = oval(ride, ivory, [...point], [girth, .035 + girth * .7, girth]);
      piece.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), tuskPath.getTangent(t).normalize());
    }
  }
  oval(ride, nose, [1.714, 1.048, 0], [.067, .119, .196], -.055);
  for (const side of [-1, 1]) oval(ride, hoof, [1.768, 1.063, side * .081], [.02, .037, .036], -.15);
  tube(ride, bristle, [[-1.11, 1.135, 0], [-1.23, 1.122, 0], [-1.326, 1.174, .011], [-1.314, 1.252, .06]], .029);

  for (let i = 0; i < 29; i++) {
    const t = i / 28;
    const x = -.69 + 1.66 * t;
    const y = 1.52 + Math.sin(t * Math.PI) * .162 - Math.max(0, t - .7) * .55;
    const z = .08 * Math.sin(i * 5.3);
    const length = .092 + .105 * Math.sin(Math.PI * t);
    tube(ride, bristle, [[x, y - .11, z], [x - .056, y + length * .53, z * 1.8], [x - .102, y + length * .85, z * 2.4]], .017 + Math.sin(i * 3.2) * .008);
  }

  const legs = [];
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const upper = new Group();
      upper.position.set(end * .662, .91, side * .309);
      ride.add(upper);
      oval(upper, bristle, [0, -.098, 0], [end === -1 ? .242 : .161, .297, .151], -.13 * end);
      const shin = new Group();
      shin.position.set(.03 * end, -.297, 0);
      upper.add(shin);
      oval(shin, bristle, [0, -.16, 0], [.094, .225, .093], .11);
      oval(shin, hoof, [.047, -.325, 0], [.133, .092, .105], -.17);
      tube(shin, bristle, [[.135, -.305, 0], [.157, -.339, 0], [.13, -.38, 0]], .009);
      legs.push({ upper, shin, side, end });
    }
  }

  const rider = new Group();
  rider.position.set(.02, 1.53, 0);
  ride.add(rider);
  const clothes = sculpt(rider, {
    field: union([
      e(0, .124, 0, .22, .21, .271, -.17),
      e(.083, .39, 0, .205, .346, .231, -.24),
      e(.155, .597, 0, .202, .228, .299, -.19),
      e(.083, .67, -.029, .171, .18, .234),
    ], .088),
    center: [.082, .409, 0], size: .65, resolution: 50,
    tint: furTint('#17191e', '#343238', (_x, y) => clamp(y * .57, 0, .5)),
  });
  wool(rider, clothes, { rate: 22, length: .015, hue: '#8a7578' });
  oval(rider, coat, [.194, .389, .184], [.133, .174, .028], -.21);
  for (let index = 0; index < 8; index++) {
    const y = .37 + index * .026;
    tube(rider, seams, [[.12 + index * .006, y, .207], [.16, y + .02, .217], [.218, y + .012, .207]], .006 + (index % 2) * .004);
  }

  for (const side of [-1, 1]) {
    tube(rider, pants, [[-.04, .11, side * .138], [.048, .052, side * .276], [.257, -.093, side * .439], [.146, -.283, side * .494], [.006, -.522, side * .479]], .101);
    oval(rider, pants, [.231, -.115, side * .443], [.116, .132, .106], -.39);
    oval(rider, shoes, [.114, -.546, side * .49], [.188, .082, .08], -.09);
    oval(rider, shoes, [.123, -.598, side * .49], [.192, .035, .081], -.07);
    for (const offset of [0, .034, .068]) {
      tube(rider, ivory, [[.15 + offset, -.479, side * .47], [.15 + offset, -.478, side * .519]], .007);
    }
  }

  const arm = new Group();
  arm.position.set(.149, .632, .235);
  rider.add(arm);
  tube(arm, coat, [[-.01, -.07, 0], [-.104, .065, .141], [-.109, .259, .161], [.031, .374, .187]], .084);
  oval(arm, skin, [.042, .428, .189], [.059, .082, .035], -.3);
  for (let index = 0; index < 4; index++) {
    const x = -.010 + index * .026;
    tube(arm, skin, [[x, .467, .19], [x + .024, .509 + index * .011, .194], [x + .038, .535 + index * .01, .173]], .0135);
  }
  tube(arm, skin, [[.029, .41, .195], [-.027, .431, .219], [-.044, .453, .219]], .016);

  tube(rider, coat, [[.143, .608, -.225], [.341, .446, -.312], [.5, .302, -.243], [.645, .115, -.226]], .076);
  oval(rider, skin, [.665, .078, -.227], [.085, .047, .057], -.62);

  const head = new Group();
  head.position.set(.207, .782, .013);
  head.rotation.y = .57;
  rider.add(head);
  oval(head, skin, [0, .048, -.02], [.113, .131, .117]);
  sculpt(head, {
    field: union([
      e(0, .205, -.035, .155, .194, .146),
      e(0, .128, .002, .137, .142, .14),
      e(0, .064, .059, .094, .081, .085),
      e(0, .155, .123, .044, .061, .057),
      e(-.043, .115, .085, .068, .059, .063), e(.043, .115, .085, .068, .059, .063),
    ], .039),
    center: [0, .178, .004], size: .34, resolution: 57,
    tint: furTint('#ac745d', '#cb9678', (_x, y) => clamp(y * 2.2, 0, .85)), roughness: .67,
  });
  tube(head, lips, [[-.057, .085, .147], [-.007, .071, .155], [.037, .077, .151], [.064, .091, .124]], .008);
  oval(head, skin, [-.151, .166, -.018], [.029, .063, .033], -.13);
  oval(head, skin, [.154, .161, -.016], [.027, .063, .029], .16);

  const leather = sculpt(head, {
    field: union([
      e(0, .268, -.047, .167, .15, .16),
      e(-.055, .271, .026, .126, .135, .12, .32),
      e(.069, .282, -.034, .095, .14, .14, .46),
      e(-.115, .233, -.05, .06, .105, .122, .06),
      e(.108, .242, -.07, .058, .123, .122, -.1),
    ], .066),
    center: [0, .26, -.022], size: .26, resolution: 53,
    tint: furTint('#42302f', '#81614a', (x, y, z) => clamp((y - .24) * 3.6 + z * 1.5 + x * .44, 0, .86)),
  });
  wool(head, leather, { rate: 10, length: .037, hue: '#aa856e' });
  for (let i = 0; i < 17; i++) {
    const x = (i - 8) * .017;
    const y = .338 + Math.sin(i * 1.1) * .019;
    const puff = new MeshStandardMaterial({ color: new Color('#614739').multiplyScalar(.69 + .33 * Math.sin(i * 2.1) ** 2), roughness: .91 });
    tube(head, puff, [[x + .03, y + .03, .025], [x, y, .091], [x - .025, .28 + Math.sin(i * 2.2) * .014, .123], [x - .021, .24 + Math.sin(i * 2) * .019, .123]], .012);
  }

  function glasses(material, vertices) {
    const contour = new Shape();
    contour.moveTo(vertices[0][0], vertices[0][1]);
    for (const [x, y] of vertices.slice(1)) contour.lineTo(x, y);
    contour.closePath();
    const piece = new Mesh(new ExtrudeGeometry(contour, { depth: .012, bevelThickness: .006, bevelSize: .006, bevelSegments: 2, steps: 1 }), material);
    head.add(piece);
    return piece;
  }

  for (const side of [-1, 1]) {
    const panel = glasses(frame, [[.018, .2], [.139, .211], [.127, .158], [.103, .145], [.047, .153]].map(([x, y]) => [x * side, y]));
    panel.position.z = .121;
    const glass = glasses(lens, [[.025, .193], [.13, .203], [.117, .161], [.098, .151], [.049, .159]].map(([x, y]) => [x * side, y]));
    glass.position.z = .134;
    tube(head, frame, [[side * .139, .197, .13], [side * .153, .196, .059], [side * .154, .183, -.045]], .009);
  }
  tube(head, frame, [[-.026, .191, .14], [0, .202, .149], [.026, .191, .14]], .008);
  return { ride, legs, rider, arm, head };
}

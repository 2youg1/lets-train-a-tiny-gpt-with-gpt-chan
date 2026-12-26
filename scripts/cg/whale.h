// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "lens.h"

namespace observatory {
struct Whale {
    // Centre line height, vertical half-depth, half-beam. Thin, flat rostrum,
    // deep throat, a narrow caudal peduncle, separate horizontal tail lobes.
    static V section(float s) {
        static const V loft[] = {
            {.14, .01, .02},    {.12, .196, .297},  {.098, .303, .446},  {.066, .396, .505},
            {.03, .488, .566},  {-.011, .57, .619}, {-.056, .624, .651}, {-.093, .649, .674},
            {-.129, .627, .65}, {-.148, .58, .613}, {-.15, .517, .536},  {-.14, .431, .451},
            {-.08, .358, .361}, {.008, .287, .274}, {.118, .221, .206},  {.24, .179, .148},
            {.372, .141, .109}, {.49, .107, .089},  {.553, .061, .052},  {.578, .008, .011}};
        float u = (s + .027f * (1 - expf(-32.f * s)) * (1 - s)) * 19;
        int i = std::min(18, int(u));
        float f = u - i;
        V a = loft[max(i - 1, 0)], b = loft[i], c = loft[i + 1], d = loft[min(i + 2, 19)];
        return b + .5f * f * ((c - a) + f * ((2 * a - 5 * b + 4 * c - d) + f * (3 * b - 3 * c + d - a)));
    }
    static V body(float u, float v) {
        float a = v * tau;
        V b = section(u);
        float c = cosf(a), s = sinf(a);
        float jowls = smooth(.08f, .27f, u) * smooth(.58f, .31f, u);
        float pleat = smooth(.54f, -.14f, c) * (.006f * sinf(57 * a + 4 * u + 3 * c)) * jowls;
        return {-2.55f + 4.57f * u, b.x + (b.y + pleat) * c, b.z * s * (1.f - .035f * c + pleat)};
    }
    static V pectoral(float u, float v, float side) {
        float arch = sinf(pi * u), k = cosf(v * tau), d = sinf(v * tau);
        float width = .017f + .244f * sqrtf(arch + .001f) * (1.14f - .48f * u) + .062f * (1 - u);
        return {-1.13f + 1.40f * u + k * width - .056f * arch,
                -.237f - .38f * u - .229f * arch + .09f * k * arch + (.055f + .053f * arch) * (1 - u) * d,
                side * (.427f + 1.11f * u - .129f * u * u - .05f * k * (1 - u))};
    }
    static V fluke(float u, float v, float side) {
        float s = sinf(pi * u), c = cosf(v * tau);
        float leading = 1.782f - .46f * s + .356f * u * u;
        float notch = 2.014f + .287f * s + .126f * u;
        return {mix(leading, notch, .5f + .5f * c),
                .522f + .17f * u - .077f * s + .075f * c * s + (.084f + .043f * s) * (1 - u) * sinf(v * tau),
                side * (1.119f * u + .084f * u * s * c)};
    }
    static V dorsal(float u, float v) {
        float d = 1 - u;
        return {.45f + .405f * u + .32f * cosf(v * tau) * d * d, .236f + .205f * u,
                .065f * sinf(v * tau) * d};
    }

    float t;
    V pose(V p) const {
        float a = pi * t;
        // A wave travels from the lumbar spine to the trailing edges of the
        // flukes. Each flipper banks from its attachment to the thorax.
        float tail = smooth(-.2f, 2.28f, p.x);
        float flap = smooth(.5f, 1.8f, abs(p.z)) * smooth(.59f, -.25f, p.x);
        float side = p.z > 0 ? 1.f : -1.f;
        float beat = 9.45f * t - 1.85f * p.x - .77f;
        V q = p;
        q.y += tail * (.275f * sinf(beat) + .051f * sinf(2 * beat)) +
               flap * (.24f * sinf(6.5f * t + side * .57f) + .08f);
        q.x -= .096f * tail * cosf(beat);
        q.z += .22f * tail * cosf(beat * .74f);
        float progress = smooth(.025f, 1.1f, t);
        V pos = {1.07f - 3.0f * progress, 1.027f - .69f * progress + .106f * sinf(a),
                 -4.58f + 8.25f * progress};
        float scale = .433f + .74f * smooth(.032f, .60f, t);
        return pos + scale * rz(ry(rx(q, .22f + .251f * sinf(4.75f * t + .3f) + .405f * tail),
                                   1.04f - 1.14f * smooth(.09f, .72f, t)),
                                .026f - .239f * progress);
    }
    // The wave front eats through the animal from nose to tail, revealing
    // the same room through the gaps. No mirrored copy of the silhouette.
    float present(V p, float detail) const {
        float on = smooth(.116f, .335f, t), off = smooth(.568f, .976f, t);
        float x = (p.x + 2.55f) * .2f;
        float field = .56f * x + .48f * detail;
        return min(on * 1.46f - field, field + .27f - off * 1.48f);
    }

    void draw(Camera &frame, const Plate &back) const {
        if (t < .08f || t > .958f)
            return;
        auto bend = [&](V p) { return pose(p); };
        V moon = norm({.26f, .92f, .39f}), key = norm({.87f, .16f, -.52f});
        auto skin = [&](const Vertex &v, int idx, bool fin) {
            V p = v.rest, n = v.n;
            V view = norm(frame.eye - v.p);
            float f = noise.fbm(p * 4.4f);
            float dust = noise(p * 104.f);
            float mask = present(p, .76f * f + .24f * dust);
            if (mask <= 0)
                return V(-1);
            float facing = sat(dot(n, view)), rim = 1.f - facing;
            float day = sat(dot(n, moon)), sun = sat(dot(n, key));
            V domain = p * V(1.46f, 3.72f, 2.88f) + V(f * .82f, f * .88f, .37f * t);
            float grain = noise.fbm(domain * 1.89f);
            float mist = smooth(.28f, .73f, noise.fbm(domain * 1.23f + V(33)));
            float pool = noise.fbm(domain + V(grain * 2.55f, 1.86f * grain, 2 * grain));
            float lit = smooth(.26f, .83f, grain + .28f * mist);
            float edge = pow4(rim);
            V deep = mix(V(.0014, .008, .078), V(.012, .073, .249), day * .83f + .62f * mist);
            V stars = mix(V(.105, .028, .47), V(.008, .327, .85), smooth(.32f, .68f, pool));
            V nebula = deep + stars * ((1.45f * lit * lit + .13f * f) * (.7f + day * .6f));
            float ripples = pow4(smooth(.23f, 0.f, abs(pool - .59f))) * (.3f + grain);
            nebula += V(.046, .251, .53) * ripples;
            // Ivory baleen, the grooved underside and an inlaid lip seam.
            float under = 0.f, mouth = 0.f;
            if (!fin) {
                V b = section(v.u);
                float h = (p.y - b.x) / b.y;
                float lip = .03f + .34f * smooth(.305f, .02f, v.u) - .94f * smooth(.29f, .52f, v.u);
                float gate = smooth(.343f, .274f, v.u);
                under = smooth(.034f, -.051f, h - lip) * smooth(.86f, .4f, v.u);
                float groove = pow4(.5f + .5f * cosf(v.v * tau * 57 + 4 * v.u + 3 * h));
                V ivory = mix(V(.064, .125, .236), V(.372, .539, .615), sat(.42f - .48f * n.y + .35f * f));
                float ridge = smooth(.025f, .19f, v.u) * smooth(.57f, .305f, v.u);
                ivory *= 1.f - ridge * .52f * groove;
                nebula = mix(nebula, ivory, under * .93f);
                float delta = abs(h - lip) * b.y;
                mouth = smooth(.018f, .0035f, delta) * gate;
                nebula = nebula * (1 - .95f * mouth) +
                         V(.7, .96, 1.11) * smooth(.011f, .0f, abs(h - lip + .039f) * b.y) * gate;
                float eye = sqrtf(sq((p.x + 1.346f) / .035f) + sq((p.y - .083f) / .026f));
                float glint = smooth(.015f, .0f, sqrtf(sq(p.x + 1.36f) + sq(p.y - .092f)));
                nebula = mix(nebula, V(.007, .028, .106), smooth(1.06f, .61f, eye)) +
                         V(.33, .22, .056) * smooth(.48f, 0.f, abs(eye - 1.08f)) + V(6, 7, 6) * glint;
            } else {
                float feather = pow4(.5f + .5f * sinf(96 * v.u + 6 * grain + v.v * 4));
                nebula += V(.139, .286, .558) * (.3f + .65f * feather) * smooth(.62f, -.6f, n.y);
            }
            float pattern =
                smooth(.81f, .997f, dust) * (.49f + smooth(.4f, .64f, grain)) * (1 - .84f * under);
            nebula += mix(V(.32, .99, 2.1), V(2.64, 1.25, .38), mist) * pattern;
            float beam = sq(sat(dot(n, norm(view + key))));
            nebula += V(.064, .153, .222) * (rim * rim) + V(.073, .124, .242) * day * day +
                      V(.94, .41, .105) * (.36f * sun + .69f * pow4(beam));
            V edgeColor = mix(V(.25, .774, 1.93), V(2.7, 1.41, .638), sun);
            float trans = .12f + .17f * mist;
            V color = mix(nebula, back.pix[idx], trans) + edgeColor * (edge * 1.21f + sq(rim) * .14f) +
                      V(.29, 1.14, 2.36) * sq(smooth(.143f, 0, mask));
            return mix(back.pix[idx], color, smooth(0, .205f, mask));
        };
        auto surface = [&](const Vertex &v, int idx) { return skin(v, idx, false); };
        auto lobe = [&](const Vertex &v, int idx) { return skin(v, idx, true); };
        frame.surface(201, 146, body, bend, surface);
        frame.surface(26, 18, dorsal, bend, lobe);
        for (float side : {-1.f, 1.f}) {
            frame.surface(72, 52, [&](float a, float b) { return pectoral(a, b, side); }, bend, lobe);
            frame.surface(68, 40, [&](float a, float b) { return fluke(a, b, side); }, bend, lobe);
        }
    }
};
} // namespace observatory

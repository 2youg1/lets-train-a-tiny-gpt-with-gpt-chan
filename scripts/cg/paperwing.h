// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "lens.h"
namespace moon {
const V brass(1.43f, .71f, .18f), rose(1.36f, .32f, .206f), white(1.61f, 1.24f, .71f),
    blue(.21f, .438f, 1.29f), lilac(.67f, .321f, 1.01f);
struct Swallow {
    float t;
    float progress = sat((t - .137f) / .722f);
    float arc = pi * progress;
    float flap = tau * (progress * 3.8f + .077f * sinf(2 * arc)) + .16f;
    float size = .71f + .44f * sinf(arc);
    float twist = .64f + .164f * cosf(2 * arc + 2.94f);
    V course() const {
        static constexpr V path[] = {{-6.25f, -1.62f, .35f}, {-4.18f, -.93f, .96f}, {-2.96f, -.036f, 1.45f},
                                     {-1.69f, .32f, 1.88f},  {.38f, .52f, 2.12f},   {1.44f, .48f, 1.91f},
                                     {2.57f, .42f, 1.36f},   {4.29f, 1.26f, .61f},  {6.38f, 2.31f, -.84f}};
        return curve(path, progress) + V(.02f * sinf(flap), -.042f * cosf(flap));
    }
    V pose(V p) const {
        return course() + rz(ry(rx(p, twist), .17f * cosf(arc) + .14f),
                             .118f + .109f * cosf(2 * arc) + .092f * sinf(3 * arc + .54f)) *
                              size;
    }
    static V torso(float u, float v) {
        static constexpr V top[] = {{.716, .142}, {.58, .176},   {.495, .209},  {.394, .211}, {.275, .148},
                                    {.08, .141},  {-.196, .144}, {-.365, .112}, {-.557, .064}};
        static constexpr V base[] = {{.716, .142},  {.58, .102},   {.518, .055},  {.396, -.037}, {.23, -.129},
                                     {.046, -.161}, {-.16, -.147}, {-.37, -.086}, {-.557, -.042}};
        V p = mix(curve(base, u), curve(top, u), v);
        p.y = 1.36f * p.y - .039f;
        p.z = (.064f * min(v, 1 - v) + .014f) * smooth(0, .245f, u) + .013f;
        return p;
    }
    V wing(float u, float v, float s) const {
        float bend = .43f * sinf(flap - .61f * u - .66f) + .17f * sinf(flap + .4f) - .013f;
        float wrist = smooth(.23f, .63f, u) * (.316f * sinf(flap - 1.24f) - .03f);
        float sweep = .15f * cosf(flap - .46f) + .23f;
        static constexpr V edge[] = {{.246f, 0},    {.223f, .247},  {.117, .52},   {-.083, .788},
                                     {-.364, 1.02}, {-.685, 1.161}, {-1.03, 1.218}};
        static constexpr V back[] = {{-.31, 0},    {-.314, .264},  {-.392, .487}, {-.523, .701},
                                     {-.657, .89}, {-.808, 1.066}, {-1.03, 1.218}};
        V p = mix(curve(edge, u), curve(back, u), v);
        float crimp =
            .143f * (.53f - abs(v - .44f)) * sinf(pi * u) + .021f * sinf(pi * u) * abs(sinf(v * 13.8f));
        float angle = bend + wrist;
        float flex = (v - .5f) * sinf(pi * u) * cosf(flap - .8f) * .083f;
        return {p.x - sq(p.y) * sweep * .57f, p.y * sinf(angle) + crimp + flex,
                s * (.068f + p.y * cosf(angle))};
    }
    V tail(float u, float v, float s) const {
        float span = .29f + .06f * sinf(flap - .75f);
        float x = -.325f - (.471f + .426f * v) * u;
        float w = mix(.083f * v - .014f, -.014f + span * v, u);
        float y = -.043f + .06f * sq(u) * cosf(flap - 1.33f);
        return {x, y + .031f * sinf(pi * v) - s * w * .27f, w * s};
    }
    void draw(Camera &c, float k) const {
        if (progress <= 0 || progress >= 1)
            return;
        auto move = [&](V p) { return pose(p); };
        auto paper = [&](Vertex h, int i, float line, float ink) {
            V n = h.n, p = h.rest;
            float grain = noise.fbm(p * 118.f, 3);
            float curl = sq(dot(n, norm(V(-.72, .67, .21))));
            V rim = brass * (.69f + .45f * grain) + white * pow4(sinf(4 * p.x + 8 * t));
            V dark = V(.001f, .001f, .004f) + V(.036f, .041f, .13f) * (.07f + grain * .18f + curl * .45f);
            dark += V(.092f, .034f, .044f) * pow4(sat(1 - dot(n, V(0, 0, 1))));
            dark += V(.068f, .105f, .256f) * ink +
                    V(.17f, .079f, .067f) * pow4(sat(.51f + dot(n, V(-.49f, .34f, .008f))));
            dark *= .45f + .87f * grain;
            return mix(c.pix[i], mix(dark, rim, line), k);
        };
        for (float side : {-1.f, 1.f}) {
            c.surface(
                32, 22, [&](float u, float v) { return tail(u, v, side); }, move,
                [&](Vertex s, int i) {
                    float g = min(s.v, 1 - s.v) * (1.f + 4.f * s.u);
                    return paper(s, i, .76f * smooth(.112f, .017f, g), .35f * s.v);
                });
        }
        c.surface(92, 34, torso, move, [&](Vertex s, int i) {
            float edge = min(s.v, 1 - s.v);
            float eye = len(s.rest - V(.461f, .145f, s.rest.z));
            float throat = s.v - .23f - .072f * cosf(s.u * 16.f);
            float bib = smooth(.132f, .08f, abs(throat)) * smooth(.16f, .237f, s.u) * smooth(.41f, .35f, s.u);
            float gilding = max(bib, max(smooth(.025f, .018f, eye),
                                         .88f * smooth(.045f, .003f, edge) * smooth(.9f, .7f, s.u)));
            return paper(s, i, gilding, s.u * .2f);
        });
        for (float side : {-1.f, 1.f}) {
            c.surface(
                90, 41, [&](float u, float v) { return wing(u, v, side); }, move,
                [&](Vertex s, int i) {
                    float v = s.v, u = s.u;
                    float margin = min(v, 1 - v) * (1.f - u * .92f);
                    float line = smooth(.017f, .003f, margin) * smooth(0, .18f, u);
                    float scoring = smooth(.012f, 0, abs(v - .13f - .08f * sinf(pi * u))) *
                                    smooth(.08f, .45f, u) * smooth(.89f, .74f, u);
                    float rib = smooth(.022f, 0, abs(fract((v + .12f * u) * 6) - .5f)) * smooth(.22f, .8f, v);
                    float dust = smooth(.749f, .941f, noise(s.rest * 121.f)) * smooth(.3f, .88f, u);
                    return paper(s, i, max({.94f * line, .56f * scoring, .16f * rib, dust}),
                                 .25f * smooth(.44f, .45f, v) + .45f * u * u);
                });
        }
        // The missing little piece of the moon is caught at the beak.
        float caught = smooth(.283f, .32f, t);
        V bit = pose({.758f, .154f, .011f});
        c.surface(
            54, 6,
            [&](float u, float v) {
                return rz({cosf(u * tau) * v * .082f * caught, sinf(u * tau) * v * .086f * caught,
                           .026f * (1 - v * v)},
                          flap);
            },
            [&](V p) { return bit + ry(p, .38f * cosf(flap * .63f)); },
            [&](Vertex s, int i) {
                return mix(
                    c.pix[i],
                    brass * (.17f + .62f * noise(s.p * 86.f)) + white * (.72f * smooth(.78f, .98f, s.v)), k);
            });
        c.flare(c.project(bit + V(.037, .053, .026)), c.w * .019f, white * (k * caught * .82f), -.16f);
        V pivot = pose({-.011f, -.035f, .15f});
        c.spot(c.project(pivot), c.w * .006f, brass * (2.15f * k), 0, .027f);
        Random rng{42067};
        for (int i = 0; i < 6800; i++) {
            float age = rng();
            float when = t - .271f * age;
            Swallow then{when};
            V point = then.pose({.759f, .154f, 0});
            point += rng.puff() * (.04f + sq(age) * .58f);
            point.y -= age * (.165f + age * .89f);
            point.z -= age * 1.01f + .068f;
            point.x -= age * .19f;
            float radiance = sq(1 - age) * smooth(.287f, .36f, when) * smooth(.88f, .72f, when);
            V spark = mix(rose, brass, rng()) * (rng() * radiance);
            c.spot(c.project(point), c.w * .0012f * (.24f + rng()), spark);
        }
    }
};

} // namespace moon

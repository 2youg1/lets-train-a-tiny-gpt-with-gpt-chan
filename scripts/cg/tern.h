// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "lens.h"

namespace tide {
// Shoulder, wrist and primary feathers are swept by separate rotations.
// The trailing edge bends later than the leading edge on the upstroke.
struct Tern {
    V at;
    float size, yaw, pitch, bank, phase, glide;
    bool close;
    V pose(V p) const { return at + size * ry(rz(rx(p, bank), pitch), yaw); }
    V neck(V p) const {
        float angle = bank * (1 - .934f * smooth(.19f, .492f, p.x));
        return at + size * ry(rz(rx(p, angle), pitch), yaw);
    }
    static V torso(float u, float v) {
        // Radius and centreline from the tail coverts to the bill.
        static constexpr V profile[] = {{.045, .027, .021}, {.041, .069, .077}, {.015, .122, .118},
                                        {-.012, .17, .145}, {.004, .204, .201}, {.014, .211, .193},
                                        {.035, .198, .184}, {.057, .151, .152}, {.092, .127, .122},
                                        {.173, .162, .143}, {.198, .147, .146}, {.196, .086, .105},
                                        {.201, .024, .032}};
        V span = curve(profile, u);
        float angle = tau * v;
        return {-.696f + 1.487f * u, span.x + span.y * cosf(angle), span.z * sinf(angle)};
    }
    V wing(float u, float v, float side) const {
        // u runs from shoulder to tip, v from leading to trailing edge.
        static constexpr V outline[] = {
            {.25f, .064f, -.31f},    {.257f, .367f, -.402f},  {.182f, .561f, -.371f},
            {.272f, .788f, -.299f},  {.25f, 1.05f, -.284f},   {.126f, 1.33f, -.388f},
            {-.062f, 1.62f, -.525f}, {-.312f, 1.918f, -.66f}, {-.729f, 2.244f, -.831f}};
        V edge = curve(outline, u);
        float angle = phase - .224f * u;
        float sweep = .16f + .18f * cosf(phase - 1.36f);
        float root = .108f + glide * .153f + (.81f - .69f * glide) * sinf(angle);
        float tip = -.087f + .577f * sinf(angle - 1.29f) * (1 - glide) + .113f * glide;
        float flex = .15f * sinf(phase - .65f * u) * (1 - glide);
        float span = edge.y;
        float lower = min(span, .91f), upper = max(span - .91f, 0.f);
        float height = lower * sinf(root) + upper * sinf(root + tip);
        float width = lower * cosf(root) + upper * cosf(root + tip);
        float bend = sinf(u * pi);
        float chord = mix(edge.x, edge.z, v);
        float camber = .074f * sinf(pi * v) - .054f * v * v + flex * (.47f - v);
        return {chord - sweep * u * u + .052f * bend * cosf(angle),
                .079f + height + camber * (1.19f - u) + .034f * v * u * cosf(phase - 1.15f),
                side * (width + .042f * bend)};
    }
    V vane(float u, float v, float side, int k, int count, int layer) const {
        float along = (k + .5f) / count;
        float delta = 1.f / count;
        float tip = sqrtf(sat(1.f - pow4(pow4(u))));
        float reach = 1 - .077f * smooth(.68f, 1, along) + .047f * cosf(k * 3.88f);
        float end = along + delta * (v - .5f) * tip * 1.81f;
        float s = mix(along * (1 - .171f * along), end, u);
        float base = .08f + .085f * along;
        float scale = layer == 0 ? reach : layer == 1 ? .681f : .384f;
        float w = mix(base, scale * 1.27f, u);
        if (layer == 1)
            w = mix(.026f, .745f, u);
        if (layer == 2)
            w = mix(.006f, .42f, u);
        // A staggered fan avoids a straight, scalloped seam between coverts.
        float irregular = sinf(k * 3.94f + layer * 71.f) + .67f * cosf(k * 1.51f + layer);
        w *= 1 + (.035f + .04f * layer) * irregular * sq(u);
        V p = wing(sat(s), w, side);
        float flatten = smooth(.2f, .96f, along);
        p.x -= .103f * flatten * u * u;
        p.y += .011f * sinf(v * pi) * tip - .005f * abs(2 * v - 1);
        p.y -= .014f * layer + .012f * sq(u) * cosf(phase - 1.34f + along);
        p.z += side * (.017f * sinf(v * pi) * tip + .038f * flatten * u);
        return p;
    }
    V illuminate(Vertex h, V pigment, float gauze = 0) const {
        V p = h.p, n = h.n, view = norm(V(0, 0, 10) - h.p);
        V light = norm(V(2.61f, 4.1f, -4.6f) - p * .17f);
        float rim = pow4(sat(1 - dot(n, view)));
        float moon = sat(dot(n, light));
        float sss = abs(dot(n, light));
        float shore = pow4(sat(dot(n, norm(V(-1.0f, -.65f, .12f)))));
        float lit = smooth(-1.2f, .6f, p.y);
        V value = pigment * (V(.187f, .237f, .481f) + V(.433f, .61f, 1.17f) * (moon + .37f * sss * gauze));
        value += pigment * V(1.46f, .67f, .287f) * (.037f + .88f * shore + .136f * gauze);
        value += V(.48f, .747f, 1.61f) * (.51f * rim + .28f * pow4(moon));
        value *= .73f + .27f * lit;
        return value;
    }
    void draw(Camera &c) const {
        auto move = [&](V p) { return pose(p); };
        auto level = [&](V p) { return neck(p); };
        auto feather = [&](Vertex h, int layer, float along) {
            float rachis = expf(-sq(31 * (h.v - .43f)));
            float barbs = sinf(262.f * (h.u - .131f * abs(h.v - .43f)));
            float edge = smooth(.112f, .017f, min(h.v, 1 - h.v));
            float shade = .719f + .213f * smooth(0, .79f, h.u) + .054f * rachis + .041f * barbs;
            float tip = smooth(.8f, 1, h.u);
            float outer = smooth(.67f, 1, along);
            V down = mix(V(.873f, .91f, 1.06f), V(.592f, .619f, .872f), outer * .76f);
            V color = illuminate(h, down, .16f + .375f * tip + .11f * edge);
            float scatter = smooth(.52f, .96f, h.u);
            color += V(1.02f, .49f, .147f) * (.19f * scatter + .225f * edge * scatter + .106f * tip);
            color += V(.246f, .36f, .71f) * (.065f * edge + .095f * rachis);
            float thin = smooth(.68f, .96f, along) * smooth(.51f, 1, h.u);
            color += V(1.28f, .61f, .261f) * thin * .52f;
            color *= .93f + .116f * noise(h.rest * V(64, 45, 183));
            float shadows = .87f + .048f * abs(h.v - .49f) + .091f * h.u;
            return color * (shade * shadows * (1.03f - layer * .033f));
        };
        for (float side : {-1.f, 1.f}) {
            // Splayed rectrices. The outer pair extends the fork.
            for (int k = 0; k < 5; k++) {
                float along = k / 4.f;
                c.surface(
                    8, 5,
                    [&](float u, float v) {
                        float span = (along + .41f * sqrtf(sat(1 - pow4(u))) * (v - .5f));
                        float x = -.425f - u * (.59f + .346f * pow4(along));
                        float y = .026f + .102f * u * u * cosf(phase - .94f) + u * .043f * along;
                        return V(x, y + .041f * sinf(pi * v), side * ((.039f + .326f * u) * span));
                    },
                    move, [&](Vertex h, int) { return feather(h, 0, along); });
            }
            c.surface(
                close ? 38 : 22, 9, [&](float u, float v) { return wing(u, v * .676f, side); }, move,
                [&](Vertex h, int) {
                    float leading = smooth(.074f, 0, h.v);
                    V color = illuminate(h, V(.79f, .862f, 1.0f), .39f);
                    return color * (.88f + .134f * noise(h.rest * 51.f)) + leading * V(.57f, .84f, 1.13f);
                });
            for (int tier = 0; tier < (close ? 3 : 1); tier++) {
                int count = close ? 21 + tier * 6 : 14;
                for (int k = 0; k < count; k++) {
                    c.surface(
                        close ? 22 : 10, close ? 9 : 4,
                        [&](float u, float v) { return vane(u, v, side, k, count, tier); }, move,
                        [&](Vertex h, int) { return feather(h, tier, (k + .5f) / count); });
                }
            }
        }
        c.surface(close ? 54 : 24, close ? 32 : 12, torso, level, [&](Vertex h, int) {
            V p = h.rest;
            float crown = smooth(.192f, .261f, p.y) * smooth(.187f, .528f, p.x);
            V pigment = mix(V(.91f, .931f, 1.056f), V(.029f, .035f, .086f), .917f * crown);
            float soft = smooth(-.42f, .12f, p.x);
            float flank = noise.fbm(p * V(19, 114, 79), 3);
            V color = illuminate(h, pigment, .118f);
            color *= .57f + .196f * flank + .21f * soft;
            float contact = sq((p.x - .07f) / .43f) + sq((p.y - .022f) / .17f);
            color *= 1 - .43f * expf(-1.5f * contact);
            V normal = norm(V(0, 0, 10) - h.p);
            float edge = smooth(.78f, .066f, dot(h.n, normal));
            color += V(.291f, .472f, .795f) * (edge * (.26f + .83f * smooth(-.27f, .53f, h.n.y)));
            color += V(.73f, .237f, .074f) * (.83f * smooth(.01f, -.839f, h.n.y));
            float throat = smooth(.29f, .51f, p.x) * smooth(.13f, .033f, p.y);
            color += V(1.11f, .614f, .231f) * (.235f * throat);
            return color;
        });
        c.surface(
            11, 13,
            [&](float u, float v) {
                float r = .056f * (1 - .81f * u) * sqrtf(1 - u);
                return V(.734f + .291f * u,
                         .176f + .014f * sinf(pi * u) - .011f * pow4(u) + r * cosf(v * tau),
                         1.09f * r * sinf(v * tau));
            },
            level,
            [&](Vertex h, int) {
                V beak = mix(V(.93f, .42f, .108f), V(.09f, .061f, .045f), smooth(.47f, .94f, h.u));
                return illuminate(h, beak) * (.41f + .49f * smooth(.17f, .186f, h.rest.y));
            });
        for (float side : {-1.f, 1.f}) {
            c.surface(
                15, 10,
                [&](float u, float v) {
                    float lat = pi * (u - .5f);
                    return V(.566f, .209f, .124f * side) +
                           .029f * V(cosf(lat) * sinf(v * tau), sinf(lat), cosf(lat) * cosf(v * tau));
                },
                level,
                [&](Vertex h, int) {
                    float spec = pow4(sat(dot(h.n, norm(V(-.29f, .49f, .85f)))));
                    float gold = smooth(.77f, .07f, h.n.z);
                    return V(.006f, .007f, .019f) + V(.412f, .196f, .092f) * gold +
                           V(.61f, .91f, 1.3f) * pow4(spec);
                });
        }
    }
};
} // namespace tide

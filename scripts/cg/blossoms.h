// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "diorama.h"
namespace crossing {

struct Blossoms {
    float t;
    Model base;
    Random gen{6349};
    const Paint twig{{.107f, .019f, .015f}, .2f}, stem{{.181f, .044f, .025f}, .17f};
    void petal(Model m, float radius, float angle, float bend, float redness) const {
        auto shape = [&](float u, float v) {
            float a = v * 2 - 1;
            float notch = .18f * pow4(u) / (1 + 69 * sq(a));
            float w = sqrtf(sat(1 - sq(2 * u - 1))) * (.23f + .26f * u);
            float r = u - notch;
            V p = {a * w, r + .026f * a, .16f * sq(a) * w + .33f * sq(r) + .046f * cosf(5 * a) * r};
            return rz(rx(p * radius, bend), angle);
        };
        m.c.surface(16, 12, shape, m.frame, [&](Vertex s, int) {
            float a = s.v * 2.f - 1;
            float backlit = abs(dot(s.n, norm(V(-.23f, .27f, -1))));
            float veins = pow4(sat(.5f + .5f * cosf(16.4f * a + .77f * sinf(6 * s.u) + .22f * a)));
            float glow = smooth(.08f, .97f, s.u);
            V base = mix(V(.142f, .004f, .019f), V(1.59f, .253f, .269f), glow);
            float rim = max(smooth(.865f, .996f, s.u), smooth(.84f, .99f, abs(a)));
            V dye = mix(V(1.14f, .92f, .77f), V(.64f, .26f, .55f), redness);
            V shade = base * dye * (.26f + .95f * backlit);
            shade += sunlight * (glow * (.123f * veins + .518f * rim) + .038f * pow4(s.u));
            shade *= .71f + .41f * noise(s.rest * 311.f);
            return shade;
        });
    }
    void flower(Model m, float size) {
        float angle = gen() * tau, hue = gen();
        m.ellipse({0, 0, -.13f * size}, V(.19f * size), bronze, 8);
        for (int i = 0; i < 5; i++)
            petal(m, size * gen.range(.84f, 1.19f), angle + i * tau / 5, gen.range(-.19f, .24f), hue);
        // Golden anthers stand proud of the translucent paper petals.
        for (int i = 0; i < 12; i++) {
            float a = angle + tau * i / 12;
            float radius = .213f + .11f * cosf(i * 1.91f + angle);
            V p = V(sinf(a) * radius, cosf(a) * radius, gen.range(.34f, .49f)) * size;
            m.rod({}, p, .012f * size, brass, 5);
            m.ellipse(p, V(.032f * size), Paint{{.73f, .446f, .073f}, .66f, {1.87f, .767f, .118f}}, 6);
        }
        m.ellipse({0, 0, size * .08f}, V(.112f * size), brass, 8);
    }
    void sprig(Model m, V a, V b, float scale) {
        V mid = mix(a, b, .631f) + gen.puff() * scale * .17f;
        m.rod(a, mid, .073f * scale, twig, 7, .051f * scale);
        m.rod(mid, b, .047f * scale, stem, 7, .012f * scale);
        int count = 3 + int(4 * gen());
        for (int i = 0; i < count; i++) {
            V from = mix(mid, b, gen());
            V end = from + gen.puff() * scale * 1.71f;
            m.rod(from, end, .027f * scale, stem, 6, .015f * scale);
            if (i < 3)
                flower(m.local(end, gen.range(-1.55f, 1.34f), gen.range(-.46f, .87f)),
                       scale * gen.range(.74f, 1.f));
            else {
                m.ellipse(end, V(.19f, .29f, .19f) * scale,
                          Paint{{.674f, .078f, .087f}, .08f, {.111f, .018f, .009f}}, 9);
                m.rod(end, end + V(0, .13f, .24f) * scale, .07f * scale, bronze, 6, .026f * scale);
            }
        }
    }
    void limb(Model m, V a, V b, V c, V d, float radius, float scale, int count) {
        auto at = [&](float u) {
            float v = 1 - u;
            V p = a * (v * v * v) + b * (3 * v * v * u) + c * (3 * u * u * v) + d * (u * u * u);
            p.y += sin(7 * t + p.x) * u * u * .032f;
            p.z += cosf(7 * t + p.z) * u * .076f;
            return p;
        };
        V prev = at(0);
        for (int j = 1; j <= 29; j++) {
            float u = j / 29.f;
            V next = at(u) + gen.puff() * (radius * .15f * u);
            m.rod(prev, next, radius * (1.06f - u), twig, 9, radius * (1.037f - u));
            m.ellipse(prev, V(radius * (1.047f - u)), twig, 9);
            prev = next;
        }
        for (int j = 0; j < count; j++) {
            float u = (j + gen.range(.27f, .89f)) / count;
            V root = at(u);
            float flip = j % 2 ? -1.f : 1.f;
            V spread = V(gen.range(-.17f, .19f), flip * gen.range(.082f, .39f), gen.range(-.27f, .18f));
            sprig(m, root, root + spread, scale * gen.range(.65f, 1.32f));
        }
    }
    void frame() {
        float sweep = -(t - .5f) * 1.34f;
        auto m = base.local({sweep, .013f * cosf(t * 4), 0});
        limb(m, {-4, .33, 2.96}, {-3.31, .69, 3.29}, {-2.73, 1.69, 3.45}, {-.54, 1.954, 3.64}, .124f, .158f,
             15);
        limb(m, {-2.968, 1.02, 3.25}, {-2.79, 1.12, 3.184}, {-1.47, 1.043, 3.011}, {-1.01, 1.405, 3.01},
             .037f, .157f, 7);
        limb(m, {3.18, 1.11, 4.64}, {2.04, 1.42, 4.521}, {1.75, 1.69, 4.69}, {.931, 1.80, 4.68}, .088f, .146f,
             9);
        limb(m, {-3.19f, 1.78f, 3.41f}, {-2.6f, 1.44f, 3.22f}, {-2.36f, 1.89f, 3.1f}, {-1.72f, 1.78f, 3.35f},
             .062f, .173f, 10);
        limb(m, {-3.88f, .82f, 3.11f}, {-3.12f, 1.16f, 3.12f}, {-3.2f, .54f, 3.21f}, {-2.88f, .11f, 3.29f},
             .035f, .138f, 6);
        limb(m, {3.244, -.68, 4.81}, {2.641, -.71, 4.78}, {2.584, -1.17, 4.75}, {1.53, -1.446, 4.45}, .084f,
             .182f, 6);
    }
    void scatter() {
        Random rng{191642};
        for (int i = 0; i < 111; i++) {
            float z = rng.range(-3.9f, 4.67f), a = rng() * tau;
            float x = rng.range(-7.f, 5.7f) + t * (1.53f + .87f * rng()) + .245f * cosf(a + 9 * t) +
                      .12f * cosf(t * 17.f + a);
            float y = 7 * fract(rng() - t * rng.range(.33f, .78f)) - 3.5f + .17f * sinf(7 * t + a);
            V p = {x, y, z + .314f * cosf(11 * t + a)};
            petal(base.local(p, 1.79f * cosf(8 * t + a)), rng.range(.041f, .144f), a - 4.09f * t,
                  .69f * sinf(9.1f * t + a), rng());
        }
    }
};
} // namespace crossing

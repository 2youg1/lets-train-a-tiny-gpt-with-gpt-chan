// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "lens.h"
#include "sea.h"

namespace tide {
const V moonlight(.514f, .787f, 1.284f), lamp(1.52f, .654f, .227f);
struct Bay {
    float time;
    const Plate &coast;
    float beacon = .863f - .067f * time;
    float moon = .656f - .036f * time;
    float drift = .043f * time;
    float ridgeline(float u, int k) const {
        float x = u + drift * (.38f + k * .21f);
        float left = smooth(.646f, .044f, x);
        float range = noise.fbm({x * (7.f + k), 13.21f * k, 5}, 6);
        return .447f + .023f * k + (.44f - range) * (.117f - .023f * k) - left * (.136f - .018f * k) +
               .022f * sinf(x * 18.f + k * .504f);
    }
    void hillside(Camera &c) const {
        for (int x = 0; x < c.w; x++) {
            float u = (x + .5f) / c.w;
            for (int layer = 0; layer < 3; layer++) {
                float v = ridgeline(u, layer);
                float edge = smooth(.53f, .385f, v);
                V ink = mix(V(.011f, .029f, .082f), V(.0024f, .0051f, .019f), layer * .48f);
                float mist = expf(-sq((u - moon) * 3.77f));
                for (int y = max(0, int(c.h * v)); y <= c.h / 2; y++) {
                    float b = (y + .5f) / c.h;
                    float fade = edge * smooth(v, v + .006f, b);
                    V color = ink + moonlight * (.011f * mist + .003f * smooth(.499f, .43f, b));
                    if (layer == 2 && u < .46f) {
                        float s = u + drift;
                        V harbor =
                            coast.tex((1116 + 714 * s) / 1672.f, (556 + (b - .5f) * 828 - 54 * s) / 941.f);
                        float lamps = smooth(.443f, .21f, u) * smooth(0, .038f, b - v);
                        color = mix(color, color * .36f + harbor * V(.93f, .756f, .671f), lamps);
                    }
                    c(x, y) = mix(c(x, y), color, fade);
                }
            }
        }
        Random rng{5329};
        for (int i = 0; i < 1280; i++) {
            float u = rng() * .598f - .052f - drift;
            float opacity = smooth(.49f, .057f, u);
            float h = ridgeline(u, 2);
            float district = noise({57 * u, 8, 6});
            float v = mix(max(.316f, h + .022f), .506f, rng());
            float j = v - .497f;
            float size = rng.range(.27f, 1.38f);
            float shine = pow4(rng()) * district * .448f;
            V color = mix(lamp, moonlight, pow4(rng())) * (shine * opacity);
            V p(u * c.w, v * c.h, -65);
            if (j > .0f)
                continue;
            c.spot(p, c.w * .00175f * size, color * 1.33f);
            c.spot(p, c.w * .0074f * size, color * .16f);
            if (i % 10 == 0)
                c.flare(p, c.w * .0069f, color * .88f, .116f);
        }
    }
    void water(Camera &c) const {
        Plate mirror = c;
        sea::Swell swell{time, -1.481f};
        swell.draw(c, mirror, [&](V p, V n, V reflection, float u, float v, float k) {
            float a = (u - moon + .071f * n.x) * (.97f - .77f * (v - .5f));
            float crest = pow4(sat(.47f + 1.57f * n.y + .161f * n.x));
            float halo = 1 / (1 + sq(15 * a));
            float shaft = pow4(1 / (1 + sq(14 * a)));
            V water = V(.0017f, .0062f, .023f) + moonlight * (.005f + .012f * max(0.f, .48f + n.z));
            water += reflection * V(.17f, .224f, .317f) * (.34f + smooth(.53f, .9f, v));
            water += moonlight * (.029f * halo + .018f * shaft + .828f * shaft * crest);
            float ripple = pow4(sat(.32f + .83f * n.y + 1.22f * n.x));
            float glitter = sq(sat(.21f + n.y * 1.44f));
            float lamps = 0;
            for (float point :
                 {.028f, .107f, .162f, .211f, .288f, .353f, .398f, .714f, .779f, .914f, 1.01f}) {
                lamps += .091f / (1 + sq(145 * (u - point + drift + .035f * n.x)));
            }
            float col = (u - beacon + .026f * n.x);
            lamps += .42f / (1 + sq(88 * col)) + .043f / (1 + sq(31 * col));
            water += lamp * (lamps * (.21f + .71f * glitter + 1.72f * ripple + .43f * crest));
            return water * (.9f + .16f * glitter + .11f * ripple);
        });
        for (float u : {.028f, .107f, .162f, .211f, .288f, .353f, .398f, .714f, .779f, .914f, 1.01f}) {
            V q = {(u - drift) * c.w, .493f * c.h, -31.f};
            c.flare(q, c.w * (.009f + .005f * cosf(u * 88)), lamp * .745f, -.056f);
        }
    }
    void tower(Camera &c) const {
        V center((beacon - .5f) * 20.f, -.485f, -10.f);
        auto pos = [&](V p) { return p + center; };
        auto spire = [&](float y, float h, float r, float tip, V color) {
            c.surface(
                33, 2,
                [&](float u, float v) {
                    float radius = mix(r, tip, v);
                    return V(radius * sinf(u * tau), y + h * v, radius * cosf(u * tau));
                },
                pos,
                [&](Vertex s, int) {
                    float gold = pow4(sat(dot(s.n, norm(V(.16f, .41f, .71f)))));
                    return color * (.28f + .77f * sat(dot(s.n, norm(V(-.94f, .36f, .13f)))) +
                                    .18f * noise(s.rest * 32.f)) +
                           V(.074f, .028f, .009f) * (gold * s.v);
                });
        };
        auto stone = [](Vertex h, int) {
            return V(.008f, .012f, .034f) * (.67f + .61f * noise(h.rest * 4.11f));
        };
        c.surface(
            106, 2,
            [&](float u, float v) {
                float y = .15f * expf(-sq(u - .29f) * 24) + .1f * noise({u * 45, 2, 17});
                return V(-2.41f + 8.6f * u, (y + .136f) * v - .125f, .33f);
            },
            pos, stone);
        V ivory(.268f, .328f, .512f), slate(.029f, .041f, .088f);
        spire(.115f, .133f, .258f, .217f, slate);
        spire(.234f, .727f, .192f, .111f, ivory);
        spire(.762f, .086f, .154f, .154f, slate);
        spire(.845f, .02f, .174f, .188f, ivory);
        spire(.951f, .044f, .203f, .203f, slate);
        spire(1.f, .177f, .127f, .127f, {2.68f, 1.11f, .36f});
        spire(1.182f, .122f, .182f, .023f, slate);
        spire(1.301f, .115f, .019f, .015f, slate);
        for (int i = 0; i < 10; i++) {
            float a = tau * i / 10;
            c.surface(
                8, 1,
                [&](float u, float v) {
                    return V(.15f * sinf(a) + .008f * cosf(tau * u), .96f + .217f * v,
                             .15f * cosf(a) + .008f * sinf(tau * u));
                },
                pos, stone);
        }
        V light = pos({0, 1.077f, .193f});
        V p = c.project(light);
        float sweep = .27f * cosf(4.81f * time) + .164f;
#pragma omp parallel for
        for (int y = 0; y < c.h; y++)
            for (int x = 0; x < p.x; x++) {
                float a = (p.x - x) / c.w, b = (p.y - y) / c.w;
                float h = b - sweep * a;
                float beam = smooth(.028f + .161f * a, .013f + .034f * a, abs(h)) * expf(-6.9f * a);
                c(x, y) += V(.239f, .29f, .476f) * (1.11f * beam * (.73f + .22f * sinf(h * 76.f)));
            }
        c.flare(p, .032f * c.w, lamp * 1.28f, .037f);
        c.spot(p, .064f * c.w, V(.71f, .42f, .34f) * .185f);
        for (int i = 0; i < 17; i++) {
            V q = c.project(pos({i * .48f - 2.27f, .111f, .451f}));
            c.spot(q, c.w * .0019f, lamp * 1.57f);
            c.spot(q, c.w * .0096f, lamp * .22f);
        }
    }
    void draw(Camera &c) const {
        hillside(c);
        water(c);
        tower(c);
        Plate soft = c.half().gaussian();
        float amount = smooth(.9f, .62f, time);
#pragma omp parallel for
        for (int j = 0; j < c.h; j++)
            for (int i = 0; i < c.w; i++) {
                float u = (i + .5f) / c.w, v = (j + .5f) / c.h;
                float mixIn = .12f + .271f * amount + .239f * smooth(.53f, .344f, v);
                c(i, j) = mix(c(i, j), soft.tex(u, v), mixIn);
            }
    }
};
} // namespace tide

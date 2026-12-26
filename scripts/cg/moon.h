// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "lens.h"
#include "paperwing.h"
namespace moon {
// The paper is cut along two splines in the original illustrator's coordinates.
// The fold, rolled edges, notched tip and sequins share a single moving frame.
struct Foil {
    float time;
    float lift = smooth(.065f, .475f, time) * smooth(.965f, .745f, time);
    float depth = sinf(pi * sat((time - .078f) / .88f));
    float tilt = (.12f + .28f * sinf(9.f * time + .9f)) * lift;
    float yaw = .49f * sinf(7.9f * time - .92f) * depth;
    float roll = (-.28f + .19f * sinf(10.f * time - 1.82f)) * depth;

    static V edge(float u, int side) {
        static constexpr V outer[] = {{1046, 244}, {980, 201}, {891, 182}, {803, 188}, {724, 215},
                                      {655, 257},  {603, 319}, {572, 386}, {574, 474}, {601, 535},
                                      {660, 597},  {747, 642}, {830, 658}, {911, 650}, {983, 626},
                                      {1044, 578}, {1079, 537}};
        static constexpr V inner[] = {{1046, 244}, {1003, 227}, {955, 220}, {904, 227}, {852, 245},
                                      {812, 273},  {783, 307},  {758, 357}, {752, 410}, {766, 466},
                                      {795, 512},  {831, 545},  {893, 577}, {956, 590}, {1008, 580},
                                      {1050, 558}, {1079, 537}};
        V source = side ? curve(inner, u) : curve(outer, u);
        return V(source.x - 836, 470.5f - source.y) / 167.2f;
    }
    V shape(float u, float v, float back = 0) const {
        V a = edge(u, 0), b = edge(u, 1), p = mix(a, b, v);
        p.z = depth * ((.04f - .116f * back) + .093f * sinf(2.6f * p.y + .69f * p.x + .43f) +
                       .047f * cosf(3.1f * p.x - p.y) - .015f * pow4(2 * v - 1) + .045f * sinf(pi * v));
        return p;
    }
    V pose(V p) const {
        V pivot = {.032f, .287f, 0};
        p = p - pivot;
        p.y *= 1 + .132f * lift;
        V center = pivot + V(-.42f - .47f * time, .244f, 1.08f) * lift;
        return rz(ry(rx(p, tilt), yaw), roll) + center;
    }
    V shine(V p, V n, V c) const {
        float fleck = noise(p * 193.f);
        float grain = noise.fbm(p * 61.f, 4);
        float impression = light(c);
        float a =
            p.y * .86f - p.x * .45f + 3.62f * cosf(7.8f * time) - n.y * .73f + grain * .315f + .44f * n.x;
        float f = (.077f + 1.22f / (1 + 5 * sq(a)) + .88f / (1 + 171 * sq(a - .28f)) +
                   .71f / (1 + 24 * sq(a + 1.02f)));
        V m = V(1.14f, .94f, .78f) * (.31f + .49f * f + grain * .28f);
        V glint = white * (f * (.012f + .29f * pow4(fleck) + .19f * grain * impression));
        return mix(c, c * m + glint, depth);
    }
    void draw(Camera &c, const Plate &art, float weight) const {
        if (weight < .001f)
            return;
        auto map = [&](V p) { return pose(p); };
        auto color = [&](Vertex s, int i) {
            V p = s.rest;
            V q = {836 + 167.2f * p.x, 470.5f - 167.2f * p.y};
            float d = len(q - V(973, 217));
            if (d < 17.3f)
                return V(-1);
            V gold = art.tex(q.x / 1672, q.y / 941);
            if (gold.x < .14f)
                gold = brass * (.23f + .18f * noise.fbm(p * 44));
            float g = 167.2f * min(s.v, 1 - s.v) * smooth(0, .30f, min(s.u, 1 - s.u));
            float rim = max(smooth(3.f, .68f, g), smooth(19.1f, 17.6f, d));
            gold = shine(p, s.n, gold);
            float k = .45f + .7f * pow4(sinf(18 * s.u + 5 * time)) + .51f * noise(p * 58);
            return mix(c.pix[i], gold + white * rim * k, weight);
        };
        for (int side = 0; side < 2; side++) {
            c.surface(
                240, 2, [&](float u, float v) { return shape(u, float(side), v); }, map,
                [&](Vertex s, int i) {
                    float shine = .1f + .74f * pow4(cosf(9 * s.u - 7 * time + .52f * side));
                    shine *= .63f + .4f * noise(s.rest * 136.f);
                    V color = brass * shine + rose * .058f + white * .83f * smooth(.21f, .03f, s.v);
                    return mix(c.pix[i], color, weight);
                });
        }
        c.surface(250, 46, [&](float u, float v) { return shape(u, v); }, map, color);
    }
};

struct Shot {
    Plate table, vellum, ether;
    explicit Shot(const std::string &dir)
        : table(Plate::open(dir + "/cutthemoon.ppm")), vellum(Plate::open(dir + "/seaofstars.ppm")),
          ether(2080, 1170) {
#pragma omp parallel for
        for (int y = 0; y < ether.h; y++)
            for (int x = 0; x < ether.w; x++) {
                float u = (x + .5f) / ether.w, v = (y + .5f) / ether.h;
                V p((u - .5f) * 11, (.5f - v) * 6.1875f, 4);
                float a = noise.fbm(.83f * p + V(12, 41, 6), 6), b = noise.fbm(p * 1.67f, 7);
                float n = noise.fbm(p * 3.32f + V(a, b, 2) * 1.05f, 8);
                float vein = sq(sat(.76f + 2.f * (b - .67f) + n - .38f));
                float dust = sq(sat((a + n - .69f) * 1.31f));
                float band =
                    p.y - .49f * p.x + 1.31f * (a - .5f) + .92f * (n - .59f) + .53f * sinf(p.x * .84f - .61f);
                float strip = 1 / (1 + sq(1.44f * band));
                V cloud = mix(blue, lilac, sat(a * 2.f - .365f)) * (.018f + .155f * vein + .021f * dust);
                cloud += V(.313f, .741f, 1.56f) * (.123f * sq(dust));
                V color = V(.0021f, .0043f, .022f) + cloud * (strip + .19f);
                color += V(.043f, .117f, .324f) * (.31f * dust + .033f) * (.53f + .47f * b);
                float dye = noise.fbm({p.x * 21, p.y * 128, 3}, 3);
                V ink = vellum.tex(.5f + .81f * (u - .5f), .5f + .83f * (v - .5f));
                color = V(.82f, .97f, 1.11f) * color + ink * (.024f + .039f * dye);
                ether(x, y) = color;
            }
    }
    void sky(Camera &c, const Foil &f, float t, float dark) const {
        float r = f.depth * (t - .43f) * .094f, scale = 1 - .044f * f.depth;
        float sn = sinf(r), cs = cosf(r);
        V moon = c.project(f.pose({-.74f, .36f, 0}));
#pragma omp parallel for
        for (int y = 0; y < c.h; y++)
            for (int x = 0; x < c.w; x++) {
                float a = (x + .5f) / c.w, b = (y + .5f) / c.h;
                V desk = table.tex(a, b);
                float u = (a - .5f) * scale, v = (b - .5f) * scale;
                V night = ether.tex(.5f + cs * u + sn * v * .5625f, .5f - sn * u / .5625f + cs * v);
                float halo = sq((x - moon.x) / c.w) + sq((y - moon.y) / c.w);
                night += V(.15f, .043f, .018f) / (1 + 96.f * halo);
                float dist = sq(u - .016f) + sq(v * .5625f + .012f);
                float wash = smooth(.155f, .068f, dist) * smooth(.12f, .26f, t) * smooth(.93f, .83f, t);
                night += desk * (.037f * smooth(.062f, .228f, dist));
                c(x, y) = mix(desk, night, max(wash, dark));
            }
        Random rng{605143};
        for (int i = 0; i < 23600; i++) {
            float u = rng() - .5f, v = (rng() - .5f) * .5625f;
            float mag = rng(), hue = rng();
            float band = v - .47f * u + .071f * sinf(9.f * u);
            float fade = dark * (.25f + .85f / (1 + 107 * sq(band)));
            float z = rng.range(-19.f, -5.f);
            V at = rz({u, v}, r * (1.09f + .012f * z)) * (10 - z) / scale;
            at.z = z;
            float energy = pow4(mag) * (.12f + .96f * sq(cosf(14.f * t + tau * rng()))) * fade;
            V color = mix(mix(blue, lilac, hue), white, pow4(hue)) * energy;
            V p = c.project(at);
            if (i % 53 == 0)
                c.flare(p, c.w * (.002f + .0091f * mag), color * 1.68f, -.175f);
            else
                c.spot(p, c.w * (.00033f + .00094f * pow4(mag)), color * 1.92f);
        }
    }
    void looseGold(Camera &c, const Foil &f, float t, float dark) const {
        Random rng{86491};
        float s = c.w / 1600.f;
        for (int i = 0; i < 34800; i++) {
            float u = rng(), v = rng(), phase = rng(), tone = rng(), hue = rng();
            float age = smooth(.026f + phase * .28f, .95f, t);
            int group = i % 4;
            V q = f.pose(f.shape(u, v));
            float a = 2.f * age + u * 4.99f + 1.02f + 1.21f * phase;
            float spread = .078f + age * (3.f + 2.4f * tone);
            V wind = rng.puff();
            V far = V(0, .5f, 0) + V(cosf(a), sinf(a), 0) * (1.12f + spread);
            far.z = 1.1f + sinf(a * 2.f + tone) * 2;
            far += wind * (.18f + age);
            far.y += age * (.86f - .34f * spread) + .41f * sinf(a * 1.17f);
            if (group == 0)
                far = V(3.2f, 1.57f, -1) + wind * V(3.7f, 1.7f, 2.66f);
            if (group == 1)
                far = V(2.26f, -1.1f, 1.8f) + wind * V(3.8f, 1.96f, 1.2f);
            V p = mix(q, far, smooth(0, 1, sqrtf(age)));
            p += wind * .053f;
            p.y += age * .16f * sinf(p.x * 3.5f + v + 15 * t);
            float energy = dark * (.17f + 1.51f * pow4(cosf(13 * t + tau * hue + age + u)));
            V tint = mix(mix(rose, white, hue), brass, tone) * energy;
            float fsize = rng();
            if (i % 371 == 0) {
                float rad = .059f + fsize * .111f, height = rad * (.24f + .54f * rng());
                float swirl = a + timeForFlake(t, v, phase);
                auto chip = [&](float j, float k) {
                    return V((j - .5f + .25f * k) * rad, (k - .5f) * height, j * k * height * .56f);
                };
                auto spin = [&](V h) { return rz(ry(rx(h, a + swirl), swirl), 3 * t + 16 * v) + p; };
                c.surface(2, 2, chip, spin, [&](Vertex h, int j) {
                    float glint = pow4(dot(h.n, norm(V(-.54f, .58f, .41f))));
                    V radiance = brass * (.067f + .52f * sq(h.n.z)) + white * (.03f + 4.f * glint);
                    return mix(c.pix[j], radiance, dark);
                });
            } else if (i % 121 == 0) {
                c.flare(c.project(p), s * (5 + 18 * fsize), tint * .74f, -.19f);
            } else {
                float bokeh = sat((p.z - 1.87f) / 3.68f);
                float r = s * (.21f + 1.42f * pow4(fsize) + bokeh * 9);
                c.spot(c.project(p), r, tint * (.62f / (1 + 5 * bokeh)), bokeh, .024f);
            }
        }
        for (int i = 0; i < 140; i++) {
            float a = rng() * tau;
            float size = rng(), v = rng();
            V q = f.pose(f.shape(v, i % 2));
            float k = dark * pow4(sinf(a + 7 * t)) * (.26f + .91f * size);
            q.z += .008f;
            c.flare(c.project(q), s * (7 + 18 * pow4(size)), white * k, .177f);
        }
    }
    static float timeForFlake(float t, float a, float b) { return t * (8.f + 14.f * b) + a * tau; }
    void draw(Camera &c, float t) const {
        float dark = smooth(.041f, .317f, t) * smooth(1, .796f, t);
        Foil f{t};
        sky(c, f, t, dark);
        f.draw(c, table, smooth(.015f, .112f, t) * smooth(1, .9f, t));
        looseGold(c, f, t, dark);
        Swallow bird{t};
        bird.draw(c, dark);
        c.bloom(.254f + .49f * dark);
    }
};
} // namespace moon

// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "streetcar.h"
#include "sea.h"
#include "blossoms.h"
namespace crossing {
constexpr float waterLevel = -1.24f;
struct Shot {
    Plate paper, sky;
    explicit Shot(const std::string &dir)
        : paper(Plate::open(dir + "/twopromises.ppm")), sky(Plate::open(dir + "/harbor.ppm")) {}
    void pier(Model m) const {
        m.box({0, -1.18f, 0}, {.54f, 1.76f, 1.436f}, sandstone, .026f);
        for (int n = 0; n < 3; n++) {
            m.box({0, -.45f - n * .088f, 0}, {1.04f - .135f * n, .089f, 1.536f - .057f * n}, bronze, .018f);
            m.box({0, -1.302f - n * .102f, 0}, {.626f + .082f * n, .111f, 1.484f + .081f * n}, slate, .018f);
        }
        for (int n = 0; n < 6; n++) {
            float y = -.65f - n * .111f;
            m.box({0, y, .72f}, {.54f, .014f, .021f}, slate);
            m.box({n % 2 ? .11f : -.104f, y - .055f, .72f}, {.012f, .101f, .019f}, slate);
        }
        for (float side : {-.68f, .68f}) {
            for (float dir : {-1.f, 1.f}) {
                m.rod({dir * .26f, -.94f, side}, {dir * .944f, -.30f, side}, .041f, iron);
                m.rod({dir * .36f, -.633f, side}, {dir * .56f, -.452f, side}, .028f, bronze);
            }
        }
    }
    void mast(Model m) const {
        for (float x : {-.046f, .046f})
            m.rod({x, -.219f, 0}, {x, 2.739f, 0}, .022f, iron);
        for (int i = 0; i < 11; i++) {
            float y = -.142f + .263f * i;
            m.rod({-.042f, y, 0}, {.043f, y + .12f, 0}, .009f, bronze);
            m.rod({.043f, y + .12f, 0}, {-.042f, y + .263f, 0}, .009f, bronze);
        }
        m.rod({0, 2.395f, -.21f}, {0, 2.395f, 1.286f}, .025f, iron);
        m.rod({0, 1.943f, 0}, {0, 2.394f, .604f}, .02f, iron);
        m.rod({0, 2.675f, 0}, {0, 2.398f, 1.21f}, .013f, iron);
        for (float y : {2.24f, 2.66f}) {
            m.rod({-.238f, y, 0}, {.238f, y, 0}, .022f, iron);
            for (float side : {-.202f, .202f}) {
                m.rod({side, y, 0}, {side, y + .126f, 0}, .019f, slate);
                for (int i = 0; i < 3; i++)
                    m.ellipse({side, y + .047f + i * .024f, 0}, {.028f, .013f, .028f}, cream, 8);
            }
        }
        m.rod({0, 2.392f, .905f}, {0, 2.22f, .905f}, .023f, bronze);
        m.box({0, .251f, 0}, {.16f, .631f, .173f}, iron, .014f);
        m.box({0, .517f, 0}, {.174f, .043f, .186f}, cream);
    }
    void bridge(Model m) const {
        for (int i = -5; i < 4; i++) {
            Model b = m.local({4.24f * (i + .508f), 0, 0});
            pier(b);
            b.box({2.12f, -.212f, 0}, {4.241f, .261f, 1.286f}, iron);
            for (float side : {1.f, -1.f}) {
                float z = .669f * side;
                b.box({2.12f, -.24f, z}, {4.24f, .18f, .061f}, slate);
                b.box({2.12f, -.344f, z}, {4.24f, .074f, .132f}, iron);
                b.box({2.12f, -.131f, z}, {4.24f, .046f, .132f}, bronze);
                b.box({2.12f, .011f, side * .371f}, {4.24f, .053f, .054f}, slate);
                for (int n = 0; n < 16; n++) {
                    float x = n * 4.24f / 16;
                    b.box({x, -.244f, z * 1.063f}, {.051f, .201f, .029f}, iron);
                    if (side > 0)
                        for (float y : {-.286f, -.196f})
                            b.ellipse({x, y, .731f}, V(.012f), bronze, 8);
                }
                // Guard rails stay below the window sill.
                for (int n = 0; n < 8; n++) {
                    float x = n * 4.24f / 8;
                    b.rod({x, -.134f, z}, {x, .331f, z}, .017f, iron);
                    b.ellipse({x, .321f, z}, V(.027f), bronze, 8);
                }
                for (float y : {.142f, .313f})
                    b.rod({0, y, z}, {4.24f, y, z}, .014f, iron);
            }
            for (int n = 0; n < 23; n++)
                b.box({n * 4.24f / 23, -.053f, 0}, {.126f, .079f, 1.23f}, bronze);
            if (i % 2 == 0) {
                mast(b.local({0, 0, -.905f}));
                b.rod({0, 2.224f, 0}, {8.48f, 2.224f, 0}, .009f, iron);
                for (float z : {0.f, -.905f, -1.03f}) {
                    V last;
                    for (int n = 0; n <= 32; n++) {
                        float u = n / 32.f;
                        float y = z == 0 ? 2.58f : z < -.99f ? 2.77f : 2.35f;
                        V p(8.48f * u, y - .219f * (1 - sq(2 * u - 1)), z);
                        if (n)
                            b.rod(last, p, .007f, iron, 6);
                        if (z == 0 && n % 8 == 0)
                            b.rod(p, {p.x, 2.224f, p.z}, .005f, iron, 5);
                        last = p;
                    }
                }
            }
        }
    }
    void evening(Camera &c, float t) const {
#pragma omp parallel for
        for (int y = 0; y < c.h; y++)
            for (int x = 0; x < c.w; x++) {
                float u = (x + .5f) / c.w, v = (y + .5f) / c.h;
                float a = .459f + .171f * u + .002f * t, b = .361f + .246f * v;
                V fiber = paper.tex(a, b);
                V cloud = sky.tex(.061f + .391f * u + .006f * t, .047f + .50f * v);
                float d = sq(u - .38f) + sq((v - .326f) * .5625f);
                V bg = mix(V(.273f, .042f, .067f), V(1.344f, .561f, .127f), smooth(0, .41f, v));
                bg = bg * (V(.237f, .213f, .171f) + fiber * .694f) + cloud * V(.44f, .224f, .265f);
                bg += sunlight *
                      (.59f / (1 + 85 * d) + 1.11f / (1 + 2620 * d) + .63f * smooth(.00097f, .00083f, d));
                float hill = .395f - .14f * sq(u - .37f) + .08f * (noise.fbm({u * 6, 0, 7}, 5) - .49f);
                bg = mix(bg, V(.62f, .184f, .078f), smooth(hill - .005f, hill + .008f, v) * .54f);
                hill = .477f - .13f * sq(u - .38f) + .063f * (noise.fbm({u * 11, 2, 8}, 5) - .49f);
                bg = mix(bg, V(.35f, .081f, .054f), smooth(hill - .003f, hill + .005f, v) * .58f);
                if (v > .5f)
                    bg = V(.079f, .041f, .085f) + V(.64f, .196f, .039f) / (1 + 137 * d);
                c(x, y) = bg;
            }
    }
    void shoreline(Camera &c, float t) const {
        Random rng{87005};
        for (int i = 0; i < 480; i++) {
            float x = rng() - .5f;
            float patch = noise({30 * x, 9, 2});
            float high = (.019f + .047f * sq(patch)) * (.54f + .46f * sq(x)) * rng();
            float z = rng.range(-75, -46);
            float k = 10.f - z;
            V p = {x * k - 1.34f * t, -.008f * k, z};
            float w = rng.range(.0048f, .018f) * k;
            float height = high * k;
            float depth = (75 + z) * .033f;
            V base = mix(V(.68f, .15f, .076f), V(.221f, .049f, .068f), depth);
            c.surface(
                2, 1,
                [&](float u, float v) {
                    return p + V(w * (u - .5f), v * (height + w * (.5f - abs(u - .5f))) - .01f * k, 0);
                },
                [](V v) { return v; },
                [&](Vertex h, int) {
                    float shade = smooth(.76f, 1, h.v) * .166f;
                    float sun = smooth(.46f, 0, abs(x + .142f));
                    return base * (1 - shade) + V(.46f, .156f, .039f) * (sun * .43f);
                });
            for (float row = .008f * k; row < height; row += .0035f * k) {
                float energy = pow4(rng());
                V q = c.project(p + V(0, row - .01f * k, .045f));
                c.spot(q, c.w * .0018f, lantern * (energy * 1.47f));
            }
        }
    }
    void reflectedSea(Camera &c, const Plate &reflection, float t) const {
        sea::Swell bay{t, waterLevel};
        bay.draw(c, reflection, [&](V point, V n, V mirror, float u, float v, float k) {
            float deep = sat((v - .5f) * 2);
            float glint = (u - .38f) + n.x * (.043f + .172f * deep);
            float shaft = 1.f / (1 + sq(glint / (.029f + .036f * deep)));
            float flare = pow4(sat(.42f + 1.93f * n.y + .21f * n.x));
            float sparkle = flare / (1 + sq((u - .38f) / (.07f + deep * .19f)));
            float bridge = smooth(2.4f, .081f, abs(point.z - .402f * point.x));
            V cooler = mix(V(.223f, .101f, .126f), V(.009f, .018f, .064f), smooth(.5f, .933f, v));
            cooler += V(.054f, .063f, .127f) * max(0.f, .43f + 1.6f * n.z);
            V glow = sunlight * (.36f * shaft + .017f + 3.27f * pow4(shaft) * flare + .91f * sparkle);
            V lit = cooler * (.77f + .42f * n.y) + glow * (1 - .85f * bridge);
            lit += mirror * (.54f - .14f * deep + .064f * n.y);
            return mix(V(.69f, .294f, .103f) + V(.87f, .436f, .128f) * shaft, lit, .43f + .57f * k);
        });
    }
    void lights(Camera &c, const vector<Lamp> &lamps) const {
        for (const auto &lamp : lamps) {
            V p = c.project(lamp.at);
            float r = lamp.radius * c.w / max(1.f, 10.f - p.z);
            c.spot(p, r, lamp.color, 0, .015f);
            c.spot(p, 2.17f * r, lamp.color * .074f, 0, .02f);
        }
    }
    void draw(Camera &camera, float t) const {
        Streetcar car{t};
        float track = -.293f - .275f * sinf(pi * t);
        float drift = (t - .51f) * 4.71f;
        Basis origin{{-drift, -.315f, .216f}, ry({1, 0, 0}, track), {0, 1, 0}, ry({0, 0, 1}, track)};
        auto scene = [&](Camera &c) {
            vector<Lamp> sparks;
            Model m{c, sparks, origin, origin({car.travel, .79f, .41f})};
            evening(c, t);
            shoreline(c, t);
            Plate hazy = c.half().gaussian();
#pragma omp parallel for
            for (int y = 0; y < c.h / 2 + 4; y++)
                for (int x = 0; x < c.w; x++) {
                    c(x, y) = mix(c(x, y), hazy.tex((x + .5f) / c.w, (y + .5f) / c.h), .86f);
                }
            std::fill(c.depth.begin(), c.depth.end(), -1000.f);
            bridge(m);
            car.draw(m);
            lights(c, sparks);
        };
        Camera mirror(camera.w / 2, camera.h / 2);
        mirror.eye.y = 2 * waterLevel;
        scene(mirror);
        scene(camera);
        reflectedSea(camera, mirror, t);
        vector<Lamp> distant;
        // Foreground is premultiplied. Filter coverage as well as radiance
        // so that the petal edges go out of focus along with their centres.
        Blossoms wind{t, Model{camera, distant, {}, origin({car.travel, .79f, .41f})}};
        wind.scatter();
        Camera petals(camera.w, camera.h);
        Blossoms trees{t, Model{petals, distant, {}, origin({car.travel, .79f, .41f})}};
        trees.frame();
        Plate coverage(camera.w, camera.h);
        for (int i = 0; i < coverage.w * coverage.h; i++) {
            float z = petals.depth[i];
            coverage.pix[i] = {z > -900 ? 1.f : 0.f, z > 4.1f ? 1.f : 0.f, 0};
        }
        Plate focus = petals.gaussian(), edge = coverage.gaussian();
        Plate wide = petals.half().gaussian().half().gaussian();
        Plate mask = coverage.half().gaussian().half().gaussian();
        Plate sea = camera.half().gaussian();
#pragma omp parallel for
        for (int y = 0; y < camera.h; y++)
            for (int x = 0; x < camera.w; x++) {
                float u = (x + .5f) / camera.w, v = (y + .5f) / camera.h;
                V deep = mask.tex(u, v);
                float weight = smooth(0, .157f, deep.y);
                float veil = mix(edge(x, y).x, deep.x, weight);
                V bloom = mix(focus(x, y), wide.tex(u, v), weight);
                V scene = mix(camera(x, y), sea.tex(u, v), .78f * smooth(.766f, 1.f, v));
                camera(x, y) = scene * (1 - veil) + bloom;
            }
        // Flare from the sun is occluded by the coach and bridge.
        V sun = {camera.w * .38f, camera.h * .326f, -46};
        float light = 0;
        for (int i = 0; i < 28; i++) {
            float a = tau * i / 28;
            int x = sun.x + camera.w * .022f * cosf(a), y = sun.y + camera.w * .022f * sinf(a);
            light += camera.depth[y * camera.w + x] < -10 ? 1.f / 28 : 0;
        }
        camera.spot({sun.x, sun.y, 7}, camera.w * .39f, sunlight * (light * .245f));
        for (float k : {.49f, 1.35f, 1.94f, 2.21f, 2.27f, 2.89f}) {
            V p = mix(sun, V(camera.w / 2, camera.h / 2), k);
            p.z = 7;
            V tone = k > 1.71f ? V(.51f, .28f, .081f) : V(.16f, .38f, .48f);
            camera.spot(p, camera.w * (.042f + .031f * cosf(k * 2.31f)), tone * (.076f * light), 1);
        }
        V arc = origin({car.travel, 2.218f, .021f});
        float contact = sq(sat(.34f + .46f * sinf(18 * t) + .15f * sinf(56 * t)));
        camera.flare(camera.project(arc), .039f * camera.w, V(.665f, .96f, 1.2f) * contact, -.036f);
        Random rng{74026};
        for (int i = 0; i < 1640; i++) {
            V p = {rng.range(-5.4f, 5.4f), rng.range(-2.77f, 2.77f), rng.range(-.99f, 7.03f)};
            p.x += .64f * t + .084f * cosf(6 * t + p.z);
            p.y -= .37f * t + .064f * sinf(8 * t + p.x);
            float lens = pow4(sat((p.z - 1.39f) / 5.68f));
            float s = .00016f + .00151f * pow4(rng()) + .019f * lens;
            float e = pow4(sat(.5f + .5f * cosf(t * 7.65f + tau * rng()))) * .819f;
            camera.spot(camera.project(p), s * camera.w, sunlight * (e / (1 + 6 * lens)), lens * .95f);
        }
        // Warm backlight grazes the rails and a different mullion in
        // each window as the sun emerges behind the departing carriage.
        for (int i = -4; i <= 4; i++) {
            V tip = origin({car.travel + i * .368f, 1.334f, .622f});
            float glint = 1 / (1 + sq((tip.x + 1.22f) * 2.91f));
            camera.flare(camera.project(tip), .029f * camera.w, sunlight * (glint * .68f), .062f);
        }
        camera.bloom(.607f);
    }
};
} // namespace crossing

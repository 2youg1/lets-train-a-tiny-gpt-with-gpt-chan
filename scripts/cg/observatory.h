// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "whale.h"
namespace observatory {
const V azure(.156f, .464f, 1.17f), orchid(.56f, .302f, 1.21f), milk(.816f, 1.12f, 1.61f),
    gold(1.543f, .672f, .194f);
struct Shot {
    Plate hall, soft;
    explicit Shot(const std::string &root)
        : hall(Plate::open(root + "/projector.ppm")), soft(hall.defocus(11)) {}
    void room(Camera &camera, float t, float mood) const {
        float pulse = 1.f + .125f * sinf(9.f * t);
#pragma omp parallel for
        for (int j = 0; j < camera.h; j++)
            for (int i = 0; i < camera.w; i++) {
                float u = (i + .5f) / camera.w, v = (j + .5f) / camera.h;
                float lx = u - .698f, ly = (v - .319f) * .5625f;
                float glow = sq(lx) + sq(ly);
                float d = -lx, offset = ly - d * .178f;
                float shaft = smooth(-.003f, .036f, d) * smooth(.66f, .19f, d) /
                              (1.f + sq(offset / (.015f + .24f * max(0.f, d))));
                float ray = sinf(93.f * offset / (.19f + max(.0f, d)) + 1.1f * t);
                V art = mix(hall.tex(u, v), soft.tex(u, v), mood * (.5f + .3f * smooth(.43f, .12f, glow)));
                art = art * V(1 - mood * .43f, 1 - mood * .39f, 1 - mood * .22f);
                art += mood *
                       (V(.21, .32, .78) * (.168f + .024f * ray) * shaft +
                        V(.32, .4, 1.21) * (.265f / (1 + 173 * glow) + .465f / (1 + 5744 * glow))) *
                       pulse;
                camera(i, j) = art;
            }
        camera.flare({.698f * camera.w, .319f * camera.h, -6}, camera.w * .056f, milk * (.88f * mood),
                     -.177f);
        // A slow roll of light along the projection axis.
        Random rng{554};
        for (int i = 0; i < 12000; i++) {
            float u = rng(), r = (.025f + u * .59f) * sqrtf(rng()),
                  a = tau * rng() + t * (rng() - .54f) * 1.91f;
            float z = uniDepth(u, r, a);
            V q = {1.99f - u * (5.8f + 1.67f * t) + .034f * sinf(a + 6 * t),
                   1.015f - u * (1.27f + .236f * t) + r * cosf(a) + .044f * cosf(a + 4 * t), z};
            float flash = sq(sinf(15 * t - 8 * u + tau * rng()));
            float energy = mood * (.19f + 1.88f * flash) * smooth(1.05f, .6f, u);
            float scale = camera.w / 1600.f;
            float size = (.23f + pow4(rng()) * 1.59f) * scale;
            V p = camera.project(q);
            V color = mix(azure, milk, rng()) * energy;
            camera.spot(p, size, color);
            if (i % 127 == 0)
                camera.flare(p, (4 + 12 * rng()) * scale, color, .22f);
        }
    }
    static float uniDepth(float u, float r, float a) { return -.22f - u * 1.73f + r * sinf(a); }
    // Advect little sparks away from the advancing and receding surfaces.
    void dust(Camera &camera, const Whale &w, float t, float mood) const {
        Random rng{34033};
        float s = camera.w / 1600.f;
        for (int i = 0; i < 47800; i++) {
            float u = rng(), v = rng(), side = i % 2 ? 1.f : -1.f;
            V p = i % 10 < 7 ? w.body(u, v) : i % 10 == 7 ? w.pectoral(u, v, side) : w.fluke(u, v, side);
            float f = rng();
            float coat = w.present(p, .69f * noise.fbm(p * 4.4f) + .31f * f);
            float loose = smooth(.13f, -.54f, coat);
            float spread = .016f + .054f * pow4(f) + loose * (1.38f + f);
            float fade = smooth(-.88f, -.19f, coat);
            V vel = rng.puff();
            V pt = w.pose(p);
            pt += vel * spread + V(1.55f * loose, .113f * loose, 0);
            pt.y += loose * .48f * sinf(2.f * pt.x + 2.6f * pt.z + 5 * t);
            pt.z += loose * .34f * cosf(2.f * pt.x + 2.6f * pt.z + 5 * t);
            float size = rng();
            float k = .24f + .76f * sq(sinf(t * (7 + 14 * size) + tau * rng()));
            float radiance = mood * k * fade * (.29f + 1.02f * loose) * (1.36f - f);
            V col = (rng() > .81f ? gold : mix(azure, milk, rng())) * radiance;
            V screen = camera.project(pt);
            if (i % 144 == 0)
                camera.flare(screen, s * (5 + size * 18), col * (1.08f + 1.55f * size), .206f);
            else
                camera.spot(screen, s * (.24f + 1.57f * pow4(size)), col * 1.52f, 0, .03f);
        }
        // Thin wake from the two flukes. Each point was emitted by a
        // previous pose, then drifts in the eddy instead of following the fin.
        for (int j = 0; j < 9; j++) {
            float side = j % 2 ? 1.f : -1.f;
            float pos = .4f + .57f * rng();
            V origin = w.fluke(pos, .016f, side);
            for (int i = 0; i < 3600; i++) {
                float age = rng();
                float time = t - .368f * age;
                Whale earlier{max(0.f, time)};
                V pt = earlier.pose(origin);
                float drag = sinf(pi * age);
                pt.x += 3.86f * age;
                pt.y += age * .52f + drag * .48f * cosf(5 * age + j * .13f + 3 * t);
                pt.z += drag * .45f * sinf(6 * age + j);
                pt += rng.puff() * (.012f + age * (.09f + .48f * pow4(rng())));
                float intensity = mood * sq(1 - age) * smooth(.143f, .4f, time) * smooth(.9f, .7f, time);
                V c = mix(mix(orchid, gold, j == 3 ? .91f : .08f), azure, age);
                camera.spot(camera.project(pt), s * (.36f + 1.09f * rng()), c * (.48f * intensity));
            }
        }
    }
    void chart(Camera &camera, const Whale &w, float t) const {
        float s = camera.w / 1600.f;
        // Engraved points follow the curved flank. Light travels from head
        // to tail, just once, before the motes leave their anchor points.
        V nodes[] = {{.293, .193}, {.367, .145}, {.412, .236}, {.515, .193},
                     {.599, .29},  {.643, .176}, {.737, .23},  {.832, .152}};
        for (int i = 0; i < 8; i++) {
            float f = smooth(.246f, .45f, t - i * .023f) * smooth(.79f, .63f, t);
            if (f <= 0)
                continue;
            auto loc = [&](V uv) {
                V p = w.body(uv.x, uv.y);
                p.z += .012f;
                return camera.project(w.pose(p));
            };
            float strength = f * (.61f + .39f * sq(sinf(t * 11 + i * 3.75f)));
            V a = loc(nodes[i]);
            V tone = mix(gold, milk, .29f);
            if (i > 0)
                for (int k = 0; k < 96; k++) {
                    V p = loc(mix(nodes[i - 1], nodes[i], k / 96.f));
                    camera.spot(p, .87f * s, tone * (.45f * strength), 0, .014f);
                }
            camera.flare(a, (i % 3 == 0 ? 24 : 13) * s, tone * (2.55f * strength), .21f - .06f * t);
            camera.spot(a, 6 * s, tone * (2.7f * strength), 0, .027f);
        }
    }
    void air(Camera &camera, float t, float mood) const {
        Random rng{9188};
        float s = camera.w / 1600.f;
        for (int i = 0; i < 2900; i++) {
            V p = {rng.range(-5, 5), rng.range(-3, 3), rng.range(-2, 7.4f)};
            p.x += .13f * cosf(4 * t + 5 * p.z) - .62f * t;
            p.y += .12f * sinf(4.1f * t + p.x) + t * .58f;
            float size = rng();
            float flash = pow4(.5f + .5f * cosf(rng() * 6.3f + t * 7));
            float blur = pow4(sat(p.z / 7.4f));
            float energy = mood * flash * (1.155f - .99f * sqrtf(blur));
            float d = (.36f + sq(size) * 2.6f + 36 * blur) * s;
            V color = mix(gold, orchid, p.z < 0 ? .67f : pow4(rng())) * energy;
            camera.spot(camera.project(p), d, color * (1.25f / (1 + .21f * d)), sat(blur * .87f));
            if (i % 9 == 0)
                camera.spot(camera.project(p), d * 3.6f, color * (.09f / (1 + .4f * d)));
        }
    }
    void draw(Camera &camera, float t) const {
        float mood = smooth(0, .233f, t) * smooth(1, .816f, t);
        room(camera, t, mood);
        Plate background = camera;
        Whale whale{t};
        whale.draw(camera, background);
        chart(camera, whale, t);
        dust(camera, whale, t, mood);
        air(camera, t, mood);
        camera.bloom(.28f + .32f * mood);
    }
};
} // namespace observatory

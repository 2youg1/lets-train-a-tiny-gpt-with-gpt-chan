// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "lens.h"

namespace crossing {
const V lantern(1.56f, .63f, .122f), sunlight(1.58f, .88f, .36f);
struct Paint {
    V color;
    float polish = 0;
    V luminous = {};
};
const Paint iron{{.044f, .032f, .046f}, .24f}, bronze{{.206f, .071f, .023f}, .62f},
    copper{{.465f, .165f, .046f}, .8f}, brass{{.716f, .331f, .088f}, 1.11f},
    wine{{.322f, .026f, .024f}, .61f}, cherry{{.146f, .015f, .019f}, .68f}, cream{{.67f, .423f, .194f}, .46f},
    ebony{{.018f, .014f, .025f}, .06f}, slate{{.106f, .074f, .088f}, .19f},
    sandstone{{.295f, .152f, .11f}, .06f}, whiteLamp{{.98f, .52f, .243f}, 1.f, {4.f, 1.91f, .618f}},
    vermilion{{.68f, .068f, .019f}, .84f, {2.11f, .186f, .019f}};

// Every subassembly has its own local frame. In particular the car and
// pantograph travel together while the sleepers, piers and wire stay fixed.
struct Basis {
    V center, x = {1, 0, 0}, y = {0, 1, 0}, z = {0, 0, 1};
    V dir(V p) const { return x * p.x + y * p.y + z * p.z; }
    V operator()(V p) const { return center + dir(p); }
    Basis child(V p, float yaw = 0, float lean = 0) const {
        auto orient = [&](V v) { return dir(ry(rz(v, lean), yaw)); };
        return {(*this)(p), orient({1, 0, 0}), orient({0, 1, 0}), orient({0, 0, 1})};
    }
};

struct Lamp {
    V at, color;
    float radius;
};
struct Model {
    Camera &c;
    vector<Lamp> &sparks;
    Basis frame;
    V engine;
    Model local(V p, float yaw = 0, float lean = 0) const {
        return {c, sparks, frame.child(p, yaw, lean), engine};
    }
    V tint(Vertex h, Paint m) const {
        V n = h.n, view = norm(c.eye - h.p);
        const V sun = norm(V(-.56f, .46f, -.63f));
        const V bounce = norm(V(.62f, -.31f, .81f));
        V refl = n * (2 * dot(n, view)) - view;
        float gold = sat(dot(n, sun)), clock = sat(dot(n, bounce));
        float grazing = pow4(1.f - sat(dot(n, view)));
        float gleam = pow4(sat(dot(refl, sun)));
        float dust = noise(h.rest * 93.f), wear = noise(h.rest * 26.f);
        float low = smooth(-.91f, .16f, h.p.y);
        V base = V(.196f, .138f, .178f) + V(.84f, .34f, .108f) * gold + V(.235f, .161f, .156f) * clock +
                 V(.08f, .08f, .14f) * max(0.f, n.y);
        float coach = 1.f / (1 + sq((h.p.x - engine.x) * .75f) + sq((h.p.z - engine.z) * .61f) +
                             sq((h.p.y - engine.y) * 1.46f));
        base += V(.19f, .048f, .019f) * coach;
        V color = m.color * base;
        float band = (.025f + .09f / (1.f + sq(10 * refl.y)) + .32f * pow4(sat(refl.y)));
        V reflected = V(.55f, .166f, .067f) * (band + .13f * grazing);
        reflected += sunlight * (.034f + grazing * .41f + sq(gleam) * .293f + pow4(gleam) * 1.41f);
        reflected += V(.131f, .076f, .194f) * pow4(sat(dot(refl, bounce)));
        color += reflected * (m.polish * (.57f + .35f * wear + .14f * dust));
        color *= .78f + .125f * dust + .112f * wear;
        color *= .58f + .42f * low;
        color += m.luminous;
        float haze = smooth(-.91f, -8.8f, h.p.z);
        return mix(color, V(.81f, .232f, .061f), .32f * haze);
    }
    template <class Shape> void form(int x, int y, Paint m, Shape shape) const {
        c.surface(x, y, shape, frame, [&](Vertex h, int) { return tint(h, m); });
    }
    // Sweep each side of a filleted box over its bevels. Tiny hardware
    // only needs flat faces, with the same lighting as the larger pieces.
    void box(V p, V size, Paint m, float bevel = 0) const {
        V half = size * .5f;
        float b = min({bevel, half.x, half.y, half.z});
        int steps = b > .0005f ? 5 : 1;
        auto along = [&](float u, float wide) {
            if (steps == 1)
                return wide * (2 * u - 1);
            float t = u * 5;
            if (t < 2.5f)
                return -wide + .52f * b * t;
            return wide - .52f * b * (5 - t);
        };
        for (int side = 0; side < 3; side++) {
            float x = side == 0 ? half.x : side == 1 ? half.y : half.z;
            float y = side == 0 ? half.y : side == 1 ? half.z : half.x;
            float z = side == 0 ? half.z : side == 1 ? half.x : half.y;
            for (float sign : {-1.f, 1.f}) {
                form(steps, steps, m, [&](float u, float v) {
                    V q = {along(u, x), along(v, y), sign * z};
                    if (steps != 1) {
                        V inner = {std::clamp(q.x, b - x, x - b), std::clamp(q.y, b - y, y - b),
                                   sign * (z - b)};
                        q = inner + b * norm(q - inner);
                    }
                    return p + (side == 0 ? q : side == 1 ? V(q.z, q.x, q.y) : V(q.y, q.z, q.x));
                });
            }
        }
    }
    void rod(V a, V b, float radius, Paint m, int units = 8, float end = 0) const {
        V z = norm(b - a), x = norm(cross(z, abs(z.y) < .965f ? V(0, 1, 0) : V(1, 0, 0))), y = cross(z, x);
        form(units, 1, m, [&](float u, float v) {
            return mix(a, b, v) +
                   (x * cosf(tau * u) + y * sinf(tau * u)) * mix(radius, end > 0 ? end : radius, v);
        });
    }
    void ellipse(V p, V size, Paint m, int units = 16) const {
        form(units, max(units / 2, 4), m, [&](float u, float v) {
            float a = pi * (v - .5f);
            return p + size * V(cosf(a) * sinf(tau * u), sinf(a), cosf(a) * cosf(tau * u));
        });
    }
    void ring(V p, float radius, float width, Paint m) const {
        form(40, 7, m, [&](float u, float v) {
            float r = radius + width * sinf(v * tau);
            return p + V(sinf(u * tau) * r, cosf(u * tau) * r, width * cosf(v * tau));
        });
    }
    void glow(V p, float r, V color) const { sparks.push_back({frame(p), color, r}); }
};
} // namespace crossing

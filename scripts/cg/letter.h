// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "lens.h"

namespace letter {
// The center stays flat, so the sampled line can remain selectable native
// text. Only the corners, the deckle, the gilt and their shadows are filmed.
struct Sheet {
    float t;
    static constexpr float w = 3.64f, h = 1.74f;
    V point(float u, float v) const {
        float x = (u * 2 - 1) * w, y = (v * 2 - 1) * h;
        float jx = noise.fbm({y * 39.f, x * .2f, 12.f}, 3) - .5f;
        float jy = noise.fbm({x * 42.f, y * .2f, 19.f}, 3) - .5f;
        return {x + smooth(w - .13f, w, abs(x)) * .035f * jx, y + smooth(h - .14f, h, abs(y)) * .052f * jy};
    }
    float curvature() const {
        return .14f + 2.15f * smooth(-.057f, .285f, t) * smooth(.817f, .291f, t) +
               .172f * smooth(.742f, .837f, t) * smooth(1, .82f, t);
    }
    static constexpr V axis{.824f, -.5666f};
    static float distance(V p) { return max(0.f, dot(p - V(w, -h), axis) + 1.46f); }
    V fold(V p) const {
        float curl = curvature();
        float d = distance(p);
        float z = .038f + .006f * cosf(p.x * 3.05f + p.y * 2.16f) + .017f * pow4(abs(p.x / w)) +
                  .022f * pow4(abs(p.y / h));
        // Arc length d is conserved. The leading edge turns over and
        // rebounds once as the air escapes from under the paper.
        float a = d * curl;
        V q = p + axis * (sinf(a) / curl - d);
        q.z = z + (1.f - cosf(a)) / curl;
        float edge = pow4(sat((-p.x + .68f * p.y - 2.5f) / 2.3f));
        q.z += edge * (.12f + .085f * sinf(8.5f * t + .6f) * smooth(.99f, .33f, t));
        return rz(q, .014f + .018f * smooth(.83f, -.11f, t));
    }
};

float foil(float x, float y) {
    float dx = Sheet::w - abs(x), dy = Sheet::h - abs(y);
    if (min(dx, dy) > .76f)
        return 0;
    float corner = hypotf(max(.32f - dx, 0.f), max(.32f - dy, 0.f));
    float d = corner > 0 ? .32f - corner : min(dx, dy);
    float thread = 1.f - smooth(.003f, .009f, abs(d - .156f));
    float trace = .67f * (1.f - smooth(.001f, .005f, abs(d - .194f)));
    float h = 0;
    if (dx < .86f && dy < .86f) {
        float a = dx - .37f, b = dy - .37f, r = hypotf(a, b);
        float star = 1 - smooth(.038f, .048f, sqrtf(abs(a * b)) + .25f * (abs(a) + abs(b)));
        float dust = min(hypotf(a - .168f, b), hypotf(a, b - .168f));
        float loop = 1 - smooth(.0025f, .007f, abs(r - .221f));
        h = max(star, max(1 - smooth(.016f, .022f, dust), loop * .71f));
    }
    if (dx < .45f && dy > .78f) {
        float y1 = abs(y);
        float band = max(abs(dx - .155f) + .41f * y1, abs(dx - .155f) * .74f + .49f * y1);
        h = max(h, 1 - smooth(.063f, .076f, band));
        float head = hypotf(dx - .157f, y1 - .24f);
        h = max(h, 1 - smooth(.014f, .02f, head));
    }
    return max(h, max(thread, trace));
}

struct Shot {
    Plate wood, soft, violet, blurry;
    explicit Shot(const std::string &dir) {
        wood = Plate::open(dir + "/writetop.ppm");
        violet = Plate::open(dir + "/hushletter.ppm");
        soft = wood.half().gaussian();
        blurry = violet.half().gaussian();
    }
    static V illumination(V p, float t) {
        // A branch drifting in the lamp light, clear of the reading area.
        float u = p.x - .54f * p.y + .18f * sinf(3.6f * t);
        V uv{u * 1.7f, p.y * 1.92f - t * .21f, 2.37f};
        float shadow = smooth(.38f, .71f, noise.fbm(uv, 3)) * smooth(-1.95f, -4.4f, u);
        float sun = sat(1.f - .027f * sq(u + 2.93f) - .017f * sq(p.y - 1.62f));
        return V(.945f, .783f, .853f) + (V(.806f, .396f, .135f) * sun) * (1.f - .84f * shadow) -
               V(.243f, .17f, .128f) * shadow;
    }
    V table(V p, float t) const {
        float u = p.x * .096f + .5f, v = .5f - .17f * p.y;
        float focus = .22f + .75f * smooth(3.2f, 5.75f, abs(p.x) + .44f * abs(p.y));
        float soften = focus * (.31f + .69f * smooth(-.16f, .76f, t));
        auto a = mix(violet.tex(u, v), blurry.tex(u, v), soften);
        auto b = mix(wood.tex(.155f + u * .63f, .174f + .62f * v),
                     soft.tex(.155f + u * .63f, .174f + .62f * v), soften);
        // Retain the wisteria, nib and window frame from the original plate.
        float panel = smooth(.063f, .113f, u) * smooth(.855f + .057f * v, .845f + .013f * v, u) *
                      smooth(.055f, .123f, v) * smooth(.921f + .066f * u, .869f, v);
        return mix(a, b * V(.465f, .572f, 1.19f), panel) * illumination(p, t);
    }

    void draw(Camera &c, float t) const {
        Sheet leaf{t};
        float ease = smooth(0.f, .88f, t);
        c.focal = c.w * (1 + .024f * ease);
        c.eye = {.035f * (1 - ease), .014f * (1 - ease), 10};
        auto shape = [&](float u, float v) { return leaf.point(u, v); };
        // Render the actual deformed mesh from the direction of the lamp.
        // Three widths for the attached shadow and the lifted corner.
        Camera mask(c.w / 2, c.h / 2);
        mask.surface(
            360, 160, shape,
            [&](V rest) {
                V p = leaf.fold(rest);
                return V(p.x + .625f * p.z, p.y - .73f * p.z, 0);
            },
            [&](const Vertex &v, int) {
                float z = leaf.fold(v.rest).z;
                return V(1.f, smooth(.44f, .08f, z), 1.f);
            });
        Plate near = mask.gaussian(), mid = near.half().gaussian(),
              far = mid.half().gaussian().half().gaussian();
#pragma omp parallel for
        for (int y = 0; y < c.h; ++y)
            for (int x = 0; x < c.w; ++x) {
                V p = V(x + .5f - c.w * .5f, c.h * .5f - y - .5f) * (10 / c.focal) + V(c.eye.x, c.eye.y);
                float u = .5f + p.x * .1f, v = .5f - p.y / 5.625f;
                V col = table(p, t);
                float a = near.tex(u, v).y, b = mid.tex(u, v).x, d = far.tex(u, v).x;
                c(x, y) = col * (1.f - .44f * a - .18f * b - .23f * d);
            }
        // A dark paper edge before its fibrous, foil-stamped face.
        c.surface(
            480, 208, shape, [&](V p) { return leaf.fold(p) + V(.001f, -.005f, -.013f); },
            [](const Vertex &, int) { return V(.295f, .123f, .077f); });
        c.surface(
            480, 208, shape, [&](V p) { return leaf.fold(p); },
            [&](const Vertex &v, int) {
                V p = v.p, q = v.rest;
                V fiber = violet.tex(.151f + .675f * v.u, .84f - .685f * v.v);
                V eye = norm(c.eye - p), lamp = norm(V(-4.4f, 4.26f, 5.72f) - p);
                float f = noise({q.x * 137.f, q.y * 157.f, .76f}) - .5f;
                float g = noise({q.x * 21.f - q.y * 23.f, q.y * 118.f, 3.71f}) - .5f;
                V n = norm(v.n + V(.032f * f, .048f * g));
                float diffuse = dot(n, lamp);
                V warm = illumination(p, t);
                V base = (fiber * V(.914f, .898f, .86f) + V(.075f, .055f, .034f)) * warm;
                float sheen = sq(sq(sat(dot(n, norm(eye + lamp)))));
                base = base * (.68f + .47f * max(0.f, diffuse) + .063f * f + .029f * g) +
                       V(.046f, .021f, .007f) * sheen;
                float edge = Sheet::distance(q);
                float shadow = smooth(.91f, 2.06f, leaf.curvature());
                float theta = leaf.curvature() * edge;
                V normal = rz(V(0, 0, cosf(theta)) - Sheet::axis * sinf(theta),
                              .014f + .018f * smooth(.83f, -.11f, t));
                bool back = dot(eye, normal) < 0;
                base *= 1.f - .4f * shadow * smooth(-.05f, .31f, edge) * smooth(.75f, .34f, edge);
                if (back) {
                    float wrap = sat(.5f + .5f * dot(normal, lamp));
                    base = V(.62f, .386f, .242f) * (.65f + .093f * f + .45f * wrap);
                    base += V(.36f, .15f, .04f) * smooth(1.07f, 1.45f, edge);
                }
                float border = back ? 0.f : foil(q.x, q.y);
                if (border > 0) {
                    float sweep = p.x - .78f * p.y - 7.8f * t + 3.81f;
                    float glitter = 1 / (1 + sq(sweep * 1.7f));
                    V gilded = V(.426f, .203f, .062f) * (.59f + f * .39f + sheen) +
                               V(2.4f, 1.28f, .44f) * glitter * (.87f + 1.21f * f);
                    base = mix(base, gilded, border);
                }
                return base;
            });
        // Small pin lights catch the leading edge. They are drawn behind
        // the text area throughout the turn.
        for (int i = 0; i < 4; ++i) {
            V a = leaf.fold(
                {(i & 1 ? -1.f : 1.f) * (Sheet::w - .37f), (i & 2 ? -1.f : 1.f) * (Sheet::h - .37f)});
            float phase = a.x - .78f * a.y - 7.8f * t + 3.81f;
            float power = 1 / (1 + sq(phase * 4.2f));
            if (power > .025f)
                c.flare(c.project(a + V(0, 0, .02f)), c.w * .028f, V(1.45f, .86f, .31f) * power, .19f);
        }
        Random rnd{9271};
        for (int i = 0; i < 156; i++) {
            float x = rnd.range(-5.35f, 5.35f), y = rnd.range(-2.85f, 2.66f), z = rnd.range(.48f, 2.67f);
            V p = {x + .16f * t, y + .055f * sinf(.47f * i + 3.2f * t) + .137f * t, z};
            float a = smooth(2.85f, 4.f, abs(p.x) + .87f * abs(p.y)) * (.31f + .65f * rnd());
            a *= .61f + .36f * sinf(t * 2.8f + .77f * i);
            c.spot(c.project(p), c.w * (.00071f + .00145f * sq(z)), V(.764f, .377f, .177f) * (a / z), .8f);
        }
        c.bloom(.065f);
    }
};
} // namespace letter

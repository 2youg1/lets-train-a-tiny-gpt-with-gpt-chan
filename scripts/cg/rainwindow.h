// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "lens.h"
namespace tide {

struct RainWindow {
    float time;
    float focus = 1.f - smooth(.034f, .268f, time) + .51f * smooth(.839f, 1.f, time);
    float track = smooth(0, 1, time);
    // The room is reflected at grazing angles. A drop acts as a little
    // convex lens, with a slowly pinning upper edge, not a dot on the film.
    void bead(Camera &c, const Plate &sky, V center, float r, float stretch, float strength) const {
        float rad = r * stretch;
        int l = max(0, int(center.x - r)), end = min(c.w, int(center.x + r + 1));
        int lo = max(0, int(center.y - rad)), hi = min(c.h, int(center.y + rad + 1));
        if (l >= end || lo >= hi)
            return;
        for (int y = lo; y < hi; y++)
            for (int x = l; x < end; x++) {
                float u = (x + .5f - center.x) / r, v = (y + .5f - center.y) / rad;
                u *= 1 + .296f * max(0.f, -v);
                float d = sq(u) + sq(v);
                if (d >= 1)
                    continue;
                V normal = norm(V(u, -v / stretch, sqrtf(max(0.f, 1 - d))));
                float fresnel = .042f + .96f * pow4(1.f - normal.z);
                float mag = (.079f + .051f * (1 - d)) / (1.37f - normal.z);
                V fragment =
                    sky.tex(center.x / c.w - mag * normal.x, center.y / c.h + 1.71f * mag * normal.y);
                V reflected =
                    mix(V(.087f, .169f, .343f), V(.963f, .427f, .169f), smooth(.4f, .94f, normal.y));
                float light = sq(sat(dot(normal, norm(V(-.43f, .48f, 1)))));
                float bounce = sq(sat(dot(normal, norm(V(.23f, -.83f, .48f)))));
                V highlight = V(.713f, 1.022f, 1.831f) * pow4(pow4(light));
                highlight += V(1.281f, .651f, .31f) * pow4(bounce);
                V caustic = moonlight * (.517f * smooth(.7f, 1, d) * max(0.f, -v));
                V color = mix(fragment, reflected, fresnel) + highlight * .87f + caustic;
                float opacity = smooth(1, .877f, d) * strength;
                c(x, y) = mix(c(x, y), color, opacity);
            }
    }
    void pane(Camera &c) const {
        Plate out = c.half().gaussian().half().gaussian();
        Plate mist = out.half().gaussian().half().gaussian();
#pragma omp parallel for
        for (int j = 0; j < c.h; j++)
            for (int i = 0; i < c.w; i++) {
                float u = (i + .5f) / c.w, v = (j + .5f) / c.h;
                V blurred = mix(out.tex(u, v), mist.tex(u, v), .52f);
                V q = mix(c(i, j), blurred, pow4(focus) * .99f);
                float around = smooth(.206f, .518f, abs(u - .5f));
                float sky = 1 - smooth(.71f, .98f, v);
                float side = sq(u - .061f + .055f * track) + sq((v - .25f) * .5625f);
                V spill = lamp * (.085f / (1 + 125 * side));
                q += moonlight * (.014f * around * sky) + spill * .78f;
                q = q * V(.79f, .866f, .971f) * (.92f + .08f * focus);
                c(i, j) = q;
            }
        Random rng{325141};
        for (int i = 0; i < 2700; i++) {
            float u = rng() * 1.81f - .659f * track;
            float v = rng() * 1.71f - .511f;
            float phase = rng() * tau;
            float size = pow4(rng());
            float w = c.w;
            bool run = i % 26 == 0;
            float start = v;
            if (run) {
                float flow = time + .035f * sinf(17 * time + phase);
                v += .612f * flow * (.54f + size);
                u += .00174f * cosf(35 * v + phase);
            } else
                v += time * .0026f * size;
            float edge = max(smooth(.04f, .48f, abs(u - .5f)), smooth(.301f, .02f, v));
            float rad = .00043f + (.00146f + .00283f * edge) * size + (run ? .00199f : 0.f);
            float opacity = .46f + .293f * rng();
            V p(u * w, v * c.h, 8);
            V tone = mix(moonlight, lamp, pow4(rng()));
            float sparkle = pow4(.51f + .49f * cosf(6 * time + phase - u * 16));
            float radius = rad * w;
            float k = focus * opacity;
            if (run) {
                float span = min(.226f, v - start);
                for (int j = 0; j < int(span * c.h); j += 2) {
                    float f = j / (span * c.h);
                    float r = (.38f * radius + .76f) * sq(1 - f);
                    V trail =
                        p + V((cosf((v - j / float(c.h)) * 35 + phase) - cosf(35 * v + phase)) * .00174f * w,
                              -float(j), 0);
                    c.spot(trail, r, tone * (.127f * (1 - f) * (.14f * edge + focus)));
                }
            }
            if (u < -.05f || u > 1.05f || v < -.06f || v > 1.06f)
                continue;
            if (focus > .017f)
                bead(c, out, p, radius, run ? 1.21f + .36f * size : 1.12f, k);
            float glimmer = (.97f * focus + .111f * edge + .016f) * sparkle;
            c.spot(p, radius + w * .0066f * (1 - focus), tone * (glimmer * .37f), .86f * (1 - focus));
            if (i % 21 == 0)
                c.flare(p, radius * 4.71f, tone * (.41f * glimmer), -.083f);
        }
        // The warm sill and two sides of the window move past at a
        // faster parallax than the bay, leaving the flight path unobscured.
        float offset = .57f * track;
#pragma omp parallel for
        for (int j = 0; j < c.h; j++)
            for (int i = 0; i < c.w; i++) {
                float u = (i + .5f) / c.w, v = (j + .5f) / c.h;
                float b = .117f - offset - .007f * v;
                float d = min({abs(u - b), abs(u - b - 1.398f), .5625f * abs(v - 1.018f)});
                float blur = .016f - .012f * focus;
                float opacity = smooth(.021f + blur, .014f - blur, d);
                V wood = V(.0031f, .0034f, .0124f) +
                         V(.133f, .061f, .039f) * (1.f / (1 + sq((d - .014f) * 741))) *
                             (.27f + .74f * focus) * (.316f + pow4(sinf(7 * v + u * 9)));
                c(i, j) = mix(c(i, j), wood, .911f * opacity);
            }
    }
};
} // namespace tide

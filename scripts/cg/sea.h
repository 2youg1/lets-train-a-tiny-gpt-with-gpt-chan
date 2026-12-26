// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "lens.h"

namespace sea {
// Horizontal perspective grid. Both the printed lantern and the night bay
// reflect the scene above them, with different wind, light and wave scale.
struct Swell {
    float time, level;
    V normal(float x, float z) const {
        float t = time * 7.2f;
        V uv{x * 1.02f + .151f * t, z * 1.7f - .28f * t, t * .28f};
        float macro = noise(uv * .41f) - .5f;
        float phase = uv.x * .55f + uv.y * .81f + macro * 3.2f - .28f * t;
        float bend = .78f * sinf(phase) + .56f * cosf(1.9f * phase + .42f * t);
        V peak = V(uv.x * 1.3f, uv.y * 1.88f + bend + 2 * macro, t * .23f);
        float medium = noise(peak) - .5f;
        V crest = V(x * 3.1f, z * 9.85f + .5f * t + bend + medium, t * .41f);
        float froth = noise(crest) - .5f;
        float wind = medium + .41f * froth;
        float edge = noise(crest * V(2.16f, 2.7f, .61f) + V(0, wind + .7f * t, 8)) - .5f;
        float a = .378f * macro + .77f * wind + .32f * edge + .1f * sinf(phase * .23f + uv.x * 6.38f);
        float b =
            .18f * bend + .62f * medium + .88f * froth + .61f * edge + .1f * cosf(uv.y * 3.86f + .46f * t);
        return {a, b, macro * .4f + medium * .4f + froth * .2f};
    }

    // For distant pixels, limit the slope variance according to the projected
    // texel footprint. This suppresses moire on the horizon of the sea.
    template <class Water> void draw(Camera &c, const Plate &reflection, Water shade) const {
#pragma omp parallel for
        for (int y = c.h / 2; y < c.h; y++)
            for (int x = 0; x < c.w; x++) {
                float u = (x + .5f) / c.w, v = (y + .5f) / c.h;
                float angle = (v - .5f) * .5625f;
                if (angle < .00001f)
                    continue;
                float depth = -level / angle;
                V point = {(u - .5f) * depth, level, c.eye.z - depth};
                int i = y * c.w + x;
                if (point.z <= c.depth[i])
                    continue;
                V grad = normal(point.x, point.z);
                float k = smooth(.5f, .56f, v);
                float open = k * (.21f + .94f * smooth(.51f, 1.01f, v));
                float a = u + .037f * open * grad.x;
                float b = 1.f - v + .281f * open * grad.y;
                V mirror = reflection.tex(a, b);
                V softened =
                    .5f * (reflection.tex(a + .002f, b + .017f) + reflection.tex(a - .002f, b - .017f));
                V color = mix(mirror, softened, .31f);
                c.pix[i] = shade(point, grad, color, u, v, k);
                c.depth[i] = point.z;
            }
    }
};
} // namespace sea

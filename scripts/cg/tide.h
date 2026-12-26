// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "tern.h"
#include "bay.h"
#include "rainwindow.h"
namespace tide {

struct Shot {
    Plate clouds;
    explicit Shot(const std::string &dir) : clouds(Plate::open(dir + "/rain.ppm")) {}
    void sky(Camera &c, float t) const {
#pragma omp parallel for
        for (int y = 0; y < c.h; y++)
            for (int x = 0; x < c.w; x++) {
                float u = (x + .5f) / c.w, v = (y + .5f) / c.h;
                V night = clouds.tex(.605f + u * .379f + .013f * t, .056f + .379f * v);
                float band = .28f + .66f * smooth(.62f, .26f, v);
                V col = night * V(.132f, .198f, .386f) * band + V(.001f, .004f, .031f);
                float mood = sq(u - .656f + .036f * t) + sq((v - .183f) * .5625f);
                col += moonlight * (.165f / (1 + 285.f * mood) + .032f / (1 + 16 * mood) +
                                    .207f * smooth(.0012f, .00086f, mood));
                if (v > .54f)
                    col = V(.008f, .019f, .063f);
                c(x, y) = col;
            }
    }
    Tern lead(float t) const {
        // Center of the flight path, in camera-framing coordinates and
        // signed distance from the plane of the nearest window frame.
        static constexpr V path[] = {
            {-8.7f, -1.82f, -3.64f}, {-6.74f, -1.57f, -2.06f}, {-4.49f, -.62f, -.47f}, {-2.24f, .111f, .87f},
            {-.97f, .438f, 1.87f},   {-.158f, .438f, 2.27f},   {.317f, .56f, 1.58f},   {.99f, .97f, -.34f},
            {1.87f, 1.32f, -5.86f},  {2.54f, 1.32f, -17.32f},  {3.57f, 1.35f, -43.27f}};
        V p = curve(path, t);
        float turn = smooth(.44f, .923f, t);
        float glide = smooth(.26f, .477f, t) * smooth(.76f, .589f, t);
        float beat = tau * (t * 5.19f - 1.03f * smooth(.22f, .731f, t) + .123f);
        p.y += .054f * cosf(beat + .48f) * (1 - glide);
        V center = {p.x * (1 - p.z * .1f), p.y * (1 - p.z * .1f), p.z};
        return {center,
                .774f,
                -.29f + .37f * t + 1.28f * turn,
                .234f + .069f * cosf(6 * t - .17f) - .119f * turn,
                -.41f - .391f * sinf(3.19f * t) + 1.18f * turn,
                beat,
                glide,
                true};
    }
    void flock(Camera &c, float t) const {
        // Stagger departures. The nearest pair crosses the water low,
        // while distant birds bank and glide above the headland.
        struct Track {
            float x, y, depth, vx, vy, roll, turn;
        };
        static const Track cast[] = {
            {3.25f, 1.433f, -11.7f, 7.1f, .831f, -.42f, .58f},
            {2.19f, .476f, -6.68f, 7.2f, .73f, .41f, .32f},
            {1.57f, 1.473f, -18.44f, 7.32f, .842f, -.39f, .83f},
            {2.788f, 1.935f, -17.71f, 6.71f, .513f, .39f, .62f},
            {-3.68f, .971f, -12.12f, 7.81f, 1.397f, .711f, .19f},
            {-2.97f, -.306f, -5.122f, 8.21f, .871f, -.113f, -.039f},
            {-2.825f, 1.719f, -21.8f, 8.21f, 1.106f, -.481f, .49f},
            {1.286f, -.398f, -7.319f, 10.376f, .23f, -.36f, .61f},
            {-.36f, -1.253f, .471f, 13.84f, 1.76f, .84f, .157f},
            {-4.348f, .121f, -16.66f, 6.85f, 1.6f, .527f, .17f},
        };
        int n = 0;
        for (Track bird : cast) {
            float i = n++, age = t - .51f;
            float glide = smooth(-.71f, .62f, cosf(9 * t + i * 4.12f));
            float phase = tau * t * (6.02f + .43f * cosf(i)) - 2.53f * sinf(8 * t + i * 4.12f) + i * 4.19f;
            float u = smooth(.469f, .96f, t);
            float x = bird.x + age * bird.vx + .126f * sinf(t * 7 + i);
            float y = bird.y + age * bird.vy - .054f * cosf(phase) + .137f * sin(8 * t + 3 * i);
            float z = bird.depth + .66f * cosf(i + t * 8) - u * (8.1f + 2.5f * i);
            y += u * (.761f + .14f * cosf(17 * i));
            V at(x * (1 - .1f * z), max(-.609f, y * (1 - .1f * z)), z);
            if (x < -6.5f || x > 6.5f)
                continue;
            float bank = bird.roll + .38f * cosf(8 * t + 2.1f * i);
            float size = .421f + .138f * sinf(i * 3.77f) + .043f * cosf(i * 3.3f);
            Tern tern{at,    size, bird.turn + .77f * u, .126f + .181f * cosf(t * 6 + 2.87f * i), bank, phase,
                      glide, false};
            tern.draw(c);
        }
    }
    void draw(Camera &c, float t) const {
        sky(c, t);
        Bay{t, clouds}.draw(c);
        flock(c, t);
        Plate soft = c.half().gaussian();
#pragma omp parallel for
        for (int j = 0; j < c.h; j++)
            for (int i = 0; i < c.w; i++) {
                float u = (i + .5f) / c.w, v = (j + .5f) / c.h;
                float z = c.depth[j * c.w + i];
                float f = .15f + .37f * smooth(0, -14, z);
                if (z > -34 && z < -1.82f && v < .504f) {
                    float fog = smooth(-3, -29, z);
                    c(i, j) = mix(c(i, j), V(.056f, .12f, .27f), .315f * fog);
                }
                c(i, j) = mix(c(i, j), soft.tex(u, v), f);
            }
        // 135 degree shutter. Only the close bird needs multiple time
        // samples. Exposure is accumulated in linear light, before bloom.
        if (t > .105f) {
            vector<V> backdrop = c.pix;
            constexpr int samples = 5;
            Camera exposure(c.w, c.h);
            for (int count = 0; count < samples; count++) {
                float when = sat(t + ((count + .5f) / samples - .5f) * .375f / 216.f);
                exposure.pix = backdrop;
                exposure.depth = c.depth;
                lead(when).draw(exposure);
                if (count == 0) {
                    for (int i = 0; i < c.w * c.h; i++)
                        c.pix[i] = exposure.pix[i];
                } else {
                    for (int i = 0; i < c.w * c.h; i++)
                        c.pix[i] = mix(c.pix[i], exposure.pix[i], 1.f / (1 + count));
                }
            }
            c.depth.swap(exposure.depth);
            if (t > .758f)
                for (int i = 0; i < c.w * c.h; i++)
                    c.pix[i] = mix(c.pix[i], backdrop[i], smooth(.758f, .972f, t));
        }
        Random rng{30432};
        for (int i = 0; i < 6400; i++) {
            float u = rng() * 1.29f - .181f * t;
            float v = fract(rng() + t * (1.41f + .795f * rng()));
            float rad = (.00021f + .00068f * rng()) * c.w;
            V point = {u * c.w, v * c.h, -3 + 8 * rng()};
            float value = pow4(rng()) * (.027f + .41f * smooth(.28f, .591f, abs(u - .47f)));
            for (int j = 0; j < 8; j++) {
                V at = point + V(.19f * j * rad, j * rad, 0);
                c.spot(at, rad, moonlight * (value * (1.f - .124f * j)));
            }
        }
        RainWindow{t}.pane(c);
        c.bloom(.445f);
    }
};
} // namespace tide

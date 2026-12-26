// SPDX-License-Identifier: MPL-2.0
#pragma once
#include "diorama.h"
namespace crossing {
struct Streetcar {
    float time;
    float travel = (time - .523f) * 17.5f;
    // Some shades are half lowered. The transoms and leather straps
    // remain visible against the lit paper windows at the closest pass.
    void pane(Model m, float width, int index, bool door = false) const {
        float half = width * .5f;
        m.box({0, 0, 0}, {width + .031f, .575f, .039f}, bronze, .017f);
        m.box({0, 0, .017f}, {width, .535f, .022f}, ebony, .011f);
        float pulse = .91f + .11f * cosf(2.33f * index + .8f * time);
        float shade = sin(index * 6.71f) > .49f ? .091f : .021f;
        m.c.surface(
            1, 1, [&](float u, float v) { return V((u - .5f) * (width - .024f), (v - .5f) * .512f, .0295f); },
            m.frame,
            [&](Vertex s, int) {
                float u = s.u, v = s.v;
                float edge = smooth(0, .085f, min({u, 1 - u, v, 1 - v}));
                float glow = .138f + .87f * sat(1.22f * sqrtf(v) - .63f * sq(u - .35f));
                float shaft = pow4(sat(.47f + .53f * cosf(25 * u - 7 * v + 1.67f * index + 1.1f * time)));
                float silhouette = smooth(.22f, .17f, v + .13f * u + .08f * cosf(index + 3 * u));
                float post = smooth(.032f, .01f, abs(u - .63f - .19f * sinf(index * 3.4f)));
                V light = V(1.55f, .623f, .106f) * glow * (.72f + .28f * edge);
                light += V(.41f, .38f, .176f) * pow4(v);
                light *= pulse * (.91f + .085f * noise(s.rest * 81.f)) * (1 - .24f * post) *
                         (1 - .63f * silhouette);
                return light + V(.131f, .081f, .057f) * shaft;
            });
        m.box({0, .159f, .037f}, {width, .017f, .018f}, bronze);
        m.box({0, .237f - shade * .45f, .035f}, {width, shade, .012f}, cream);
        if (!door) {
            float x = .045f * sinf(index * 2.61f + time * 7);
            m.rod({0, .22f, .033f}, {x, .097f, .033f}, .0045f, bronze);
            m.ring({x, .073f, .034f}, .026f, .004f, bronze);
        }
        for (float side : {-1.f, 1.f}) {
            float x = half * side;
            m.rod({x, -.27f, .028f}, {x, .27f, .028f}, .006f, brass);
        }
        m.box({0, -.286f, .026f}, {width + .024f, .014f, .028f}, brass);
        m.glow({0, .088f, .072f}, width * .78f, lantern * .187f);
    }
    void underframe(Model m) const {
        for (float side : {1.f, -1.f}) {
            float x = side * 1.13f;
            m.rod({x, .182f, -.5f}, {x, .182f, .5f}, .072f, iron);
            m.box({x, .232f, .1f}, {.91f, .141f, .75f}, iron, .022f);
            for (float j : {-1.f, 1.f}) {
                auto wheel = m.local({x + j * .269f, .172f, .37f}, 0, -travel / .137f);
                wheel.ellipse({0, 0, .015f}, {.147f, .147f, .051f}, ebony);
                wheel.ring({0, 0, .052f}, .128f, .017f, slate);
                for (int k = 0; k < 7; k++) {
                    float a = tau * k / 7;
                    wheel.rod({0, 0, .058f}, {.126f * sinf(a), .126f * cosf(a), .058f}, .012f, iron);
                    wheel.ellipse({.081f * sinf(a), .081f * cosf(a), .065f}, V(.009f), bronze, 8);
                }
                wheel.ellipse({0, 0, .067f}, {.055f, .055f, .039f}, bronze);
                wheel.ellipse({0, 0, .097f}, V(.022f), brass, 8);
            }
            for (int j = 0; j < 4; j++)
                m.box({x, .247f + .024f * j, .468f}, {.485f - .052f * j, .014f, .017f}, slate);
            m.box({x, .164f, .465f}, {.37f, .084f, .037f}, iron, .014f);
        }
        m.box({0, .289f, 0}, {3.98f, .158f, .89f}, ebony, .024f);
        m.box({0, .171f, .27f}, {1.27f, .171f, .29f}, slate, .031f);
        for (int k = -6; k < 7; k++)
            m.box({k * .082f, .185f, .427f}, {.035f, .087f, .012f}, iron);
    }
    void side(Model m) const {
        m.box({0, .926f, .509f}, {3.978f, .969f, .048f}, wine, .02f);
        m.box({0, 1.043f, .542f}, {3.97f, .694f, .018f}, cream);
        for (float y : {.359f, .411f, .693f, .749f, 1.35f, 1.417f})
            m.box({0, y, .556f}, {4.013f, .018f, .024f}, y == .693f ? brass : copper, .005f);
        for (int i = 0; i < 8; i++) {
            float x = (i - 3.5f) * .368f;
            pane(m.local({x, 1.047f, .566f}), .316f, i);
            m.box({x, .561f, .538f}, {.337f, .192f, .023f}, cherry, .011f);
            m.box({x, .562f, .553f}, {.309f, .163f, .012f}, wine, .005f);
            m.box({x - .172f, .541f, .566f}, {.008f, .223f, .014f}, bronze);
        }
        for (float side : {-1.f, 1.f}) {
            auto entry = m.local({side * 1.721f, 0, .56f});
            entry.box({0, .888f, 0}, {.471f, 1.061f, .037f}, bronze, .017f);
            entry.box({0, .886f, .017f}, {.408f, .997f, .026f}, wine, .011f);
            entry.box({0, .552f, .027f}, {.339f, .258f, .015f}, cherry, .006f);
            pane(entry.local({0, 1.046f, .028f}), .334f, 9 + side, true);
            entry.rod({side * .116f, .552f, .059f}, {side * .116f, .693f, .059f}, .012f, brass);
            entry.box({0, .299f, .011f}, {.55f, .031f, .19f}, iron, .011f);
            entry.box({0, .261f, .08f}, {.51f, .023f, .128f}, brass);
            for (float x : {-.226f, .226f}) {
                entry.rod({x, .324f, .069f}, {x, .886f, .069f}, .009f, brass);
                entry.rod({x, .886f, .069f}, {x, .905f, 0}, .009f, brass);
            }
        }
        for (int i = -20; i <= 20; i++)
            for (float y : {.407f, 1.414f})
                m.ellipse({i * .094f, y, .571f}, V(.009f), brass, 8);
        // Brass compass badge.
        m.box({0, .56f, .58f}, {.55f, .218f, .021f}, cherry, .01f);
        m.ring({0, .561f, .593f}, .097f, .007f, brass);
        for (int i = 0; i < 8; i++) {
            float a = i * pi / 4, r = i % 2 ? .042f : .075f;
            m.rod({0, .56f, .599f}, {r * cosf(a), .56f + r * sinf(a), .599f}, .012f, brass, 7, .002f);
        }
        for (float s : {-1.f, 1.f})
            for (int i = 0; i < 3; i++)
                m.box({s * .176f, .576f - i * .021f, .598f}, {.112f - i * .015f, .008f, .014f}, brass);
    }
    void end(Model m, bool front) const {
        m.box({0, .81f, 0}, {1.066f, 1.11f, .122f}, wine, .056f);
        m.box({0, 1.06f, .046f}, {1.047f, .709f, .102f}, cream, .049f);
        for (int i = -1; i <= 1; i++)
            pane(m.local({.326f * i, 1.064f, .099f}), .274f, i + 15, true);
        m.box({0, .722f, .107f}, {1.1f, .035f, .043f}, brass, .017f);
        m.box({0, .32f, .091f}, {1.092f, .089f, .121f}, iron, .036f);
        m.box({0, .201f, .112f}, {.224f, .116f, .21f}, ebony, .021f);
        m.box({0, 1.467f, .114f}, {.653f, .147f, .051f}, ebony, .024f);
        m.box({0, 1.47f, .128f}, {.532f, .092f, .034f}, cherry, .013f);
        // A pair of inset gold wickets flanks the route number 07.
        for (float x : {-.169f, .169f})
            m.box({x, 1.47f, .148f}, {.113f, .005f, .011f}, brass);
        for (float y : {1.439f, 1.501f})
            m.box({-.031f, y, .154f}, {.041f, .007f, .012f}, whiteLamp);
        for (float x : {-.052f, -.011f})
            m.box({x, 1.47f, .154f}, {.007f, .067f, .012f}, whiteLamp);
        m.box({.036f, 1.501f, .154f}, {.047f, .007f, .012f}, whiteLamp);
        m.rod({.056f, 1.501f, .154f}, {.028f, 1.439f, .154f}, .0045f, whiteLamp);
        for (float x : {-.371f, .371f}) {
            m.ellipse({x, .546f, .091f}, {.111f, .111f, .062f}, bronze);
            m.ring({x, .546f, .145f}, .078f, .017f, brass);
            m.ellipse({x, .546f, .151f}, {.069f, .069f, .024f}, front ? whiteLamp : vermilion);
            if (front)
                m.glow({x, .546f, .193f}, .32f, lantern * 1.13f);
            m.rod({x, .751f, .153f}, {x - .122f, 1.089f, .161f}, .006f, ebony);
        }
        m.ring({0, .535f, .078f}, .117f, .009f, brass);
        m.ellipse({0, .535f, .078f}, {.081f, .081f, .032f}, brass);
        m.rod({-.41f, .158f, .118f}, {.41f, .158f, .118f}, .029f, iron);
    }

    void roof(Model m) const {
        m.box({0, 1.426f, 0}, {4.207f, .096f, 1.225f}, iron, .044f);
        m.box({0, 1.433f, 0}, {4.192f, .026f, 1.244f}, brass, .012f);
        m.box({0, 1.493f, 0}, {4.12f, .138f, 1.171f}, slate, .067f);
        m.box({0, 1.554f, 0}, {3.78f, .142f, .986f}, iron, .062f);
        for (int i = -12; i <= 12; i++) {
            float x = i * .15f;
            m.rod({x, 1.542f, .512f}, {x, 1.451f, .61f}, .009f, bronze);
        }
        for (float x : {-1.32f, 1.29f}) {
            m.box({x, 1.628f, 0}, {.55f, .094f, .68f}, slate, .032f);
            for (int i = -3; i <= 3; i++)
                m.box({x + .051f * i, 1.64f, .34f}, {.019f, .044f, .022f}, ebony);
        }
        float spring = .009f * sinf(time * 18 * pi);
        for (float z : {-.146f, .146f}) {
            m.rod({-.38f, 1.68f, z}, {.38f, 1.68f, z}, .019f, iron);
            for (float side : {-1.f, 1.f}) {
                float elbow = side * (.466f + spring);
                V a = {.085f * side, 1.679f, z}, b = {elbow, 1.939f, z}, d = {.056f * side, 2.204f, z};
                m.rod(a, b, .015f, bronze);
                m.rod(b, d, .016f, iron);
                m.ellipse(b, V(.024f), copper, 8);
                m.rod({.312f * side, 1.621f, z}, {.312f * side, 1.68f, z}, .027f, cream);
            }
        }
        m.rod({0, 2.209f, -.342f}, {0, 2.209f, .342f}, .021f, copper);
        for (float z : {-.34f, .34f})
            m.rod({0, 2.209f, z}, {0, 2.145f, z * 1.25f}, .012f, iron);
    }
    void draw(Model base) const {
        Model car = base.local({travel, 0, 0});
        underframe(car);
        car.box({0, .822f, 0}, {4.01f, 1.13f, 1.026f}, wine, .053f);
        side(car);
        side(car.local({}, pi));
        end(car.local({2, 0, 0}, pi * .5f), true);
        end(car.local({-2, 0, 0}, -pi * .5f), false);
        roof(car);
    }
};
} // namespace crossing

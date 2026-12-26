// SPDX-License-Identifier: MPL-2.0
// Offline camera and geometry for the four cutaways. No runtime dependency.
#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <fstream>
#include <stdexcept>
#include <string>
#include <vector>

using std::abs;
using std::max;
using std::min;
using std::vector;

constexpr float pi = 3.14159265359f, tau = 2 * pi;
float sq(float x) {
    return x * x;
}
float pow4(float x) {
    return sq(sq(x));
}
float sat(float x) {
    return max(0.f, min(x, 1.f));
}
float fract(float x) {
    return x - floorf(x);
}
float smooth(float a, float b, float x) {
    float u = sat((x - a) / (b - a));
    return u * u * (3 - 2 * u);
}
template <class T> T mix(T a, T b, float t) {
    return a + (b - a) * t;
}
struct V {
    float x = 0, y = 0, z = 0;
    V() = default;
    constexpr explicit V(float v) : x(v), y(v), z(v) {}
    constexpr V(float a, float b, float c = 0) : x(a), y(b), z(c) {}
    V operator+(V a) const { return {x + a.x, y + a.y, z + a.z}; }
    V operator-(V a) const { return {x - a.x, y - a.y, z - a.z}; }
    V operator*(V a) const { return {x * a.x, y * a.y, z * a.z}; }
    V operator*(float a) const { return {x * a, y * a, z * a}; }
    V operator/(float a) const { return *this * (1 / a); }
    V &operator+=(V a) { return *this = *this + a; }
    V &operator*=(float a) { return *this = *this * a; }
};
V operator*(float a, V b) {
    return b * a;
}
V cross(V a, V b) {
    return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
}
float dot(V a, V b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}
float len(V p) {
    return sqrtf(dot(p, p));
}
V norm(V p) {
    return p / max(1e-9f, len(p));
}
V rx(V a, float t) {
    float c = cosf(t), s = sinf(t);
    return {a.x, c * a.y - s * a.z, s * a.y + c * a.z};
}
V ry(V a, float t) {
    float c = cosf(t), s = sinf(t);
    return {c * a.x + s * a.z, a.y, c * a.z - s * a.x};
}
V rz(V a, float t) {
    float c = cosf(t), s = sinf(t);
    return {c * a.x - s * a.y, s * a.x + c * a.y, a.z};
}
float light(V p) {
    return dot(p, {.226, .695, .079});
}

template <int N> V curve(const V (&path)[N], float u) {
    float f = sat(u) * (N - 1);
    int i = min(N - 2, int(f));
    float t = f - i;
    V a = path[max(0, i - 1)], b = path[i], c = path[i + 1], d = path[min(N - 1, i + 2)];
    return b + .5f * t * (c - a + t * (2.f * a - 5.f * b + 4.f * c - d + t * (3.f * (b - c) + d - a)));
}

struct Random {
    uint32_t seed;
    float operator()() {
        seed ^= seed << 13;
        seed ^= seed >> 17;
        seed ^= seed << 5;
        return seed * (1.f / 4294967296.f);
    }
    float range(float a, float b) { return a + (*this)() * (b - a); }
    float bell() { return (*this)() + (*this)() + (*this)() - 1.5f; }
    V puff() { return {bell(), bell(), bell()}; }
};

struct Noise {
    static constexpr int n = 64;
    float grid[n * n * n];
    Noise() {
        Random r{90245};
        for (auto &s : grid)
            s = r();
    }
    float at(int i, int j, int k) const { return grid[((k & 63) * n + (j & 63)) * n + (i & 63)]; }
    float operator()(V p) const {
        int i = floorf(p.x), j = floorf(p.y), k = floorf(p.z);
        auto ease = [](float f) { return f * f * (3 - 2 * f); };
        float f = ease(p.x - i), g = ease(p.y - j), h = ease(p.z - k);
        auto row = [&](int y, int z) { return mix(at(i, y, z), at(i + 1, y, z), f); };
        return mix(mix(row(j, k), row(j + 1, k), g), mix(row(j, k + 1), row(j + 1, k + 1), g), h);
    }
    float fbm(V p, int octaves = 5) const {
        float sum = 0, amp = .52f;
        while (octaves-- > 0) {
            sum += amp * (*this)(p);
            p = {p.y * 2.03f + 4, p.z * 1.97f + 2, p.x * 2.08f + 7};
            amp *= .49f;
        }
        return sum;
    }
};
static const Noise noise;

struct Plate {
    int w = 0, h = 0;
    vector<V> pix;
    Plate() = default;
    Plate(int width, int height) : w(width), h(height), pix(w * h) {}
    V &operator()(int x, int y) { return pix[y * w + x]; }
    V at(int x, int y) const { return pix[max(0, min(h - 1, y)) * w + max(0, min(w - 1, x))]; }
    V tex(float u, float v) const {
        float x = u * w - .5f, y = v * h - .5f;
        int i = floorf(x), j = floorf(y);
        return mix(mix(at(i, j), at(i + 1, j), x - i), mix(at(i, j + 1), at(i + 1, j + 1), x - i), y - j);
    }
    // P6 sRGB material supplied by ffmpeg. Working light is scene-linear.
    static Plate open(const std::string &name) {
        std::ifstream stream(name, std::ios::binary);
        int width, height, levels;
        std::string tag;
        if (!(stream >> tag >> width >> height >> levels) || tag != "P6" || levels != 255 || width <= 0 ||
            height <= 0 || width > 8192 || height > 8192)
            throw std::runtime_error("Expected P6 material: " + name);
        stream.get();
        vector<uint8_t> data(width * height * 3);
        if (!stream.read(reinterpret_cast<char *>(data.data()), data.size()))
            throw std::runtime_error("Truncated texture");
        float srgb[256];
        for (int i = 0; i < 256; i++)
            srgb[i] = powf(i / 255.f, 2.2f);
        Plate p(width, height);
        for (int i = 0; i < width * height; i++)
            p.pix[i] = {srgb[data[3 * i]], srgb[data[3 * i + 1]], srgb[data[3 * i + 2]]};
        return p;
    }
    Plate half() const {
        Plate small(max(1, w / 2), max(1, h / 2));
#pragma omp parallel for
        for (int y = 0; y < small.h; y++)
            for (int x = 0; x < small.w; x++)
                small(x, y) = .25f * (at(2 * x, 2 * y) + at(2 * x + 1, 2 * y) + at(2 * x + 1, 2 * y + 1) +
                                      at(2 * x, 2 * y + 1));
        return small;
    }
    Plate gaussian() const {
        Plate tmp(w, h), out(w, h);
#pragma omp parallel for
        for (int y = 0; y < h; y++)
            for (int x = 0; x < w; x++)
                tmp(x, y) =
                    (6.f * at(x, y) + 4.f * (at(x - 1, y) + at(x + 1, y)) + at(x - 2, y) + at(x + 2, y)) *
                    .0625f;
#pragma omp parallel for
        for (int y = 0; y < h; y++)
            for (int x = 0; x < w; x++)
                out(x, y) = (6.f * tmp.at(x, y) + 4.f * (tmp.at(x, y - 1) + tmp.at(x, y + 1)) +
                             tmp.at(x, y - 2) + tmp.at(x, y + 2)) *
                            .0625f;
        return out;
    }
    // Near-circular aperture. Precompute the defocused far plane once.
    Plate defocus(float radius) const {
        Plate result(w, h);
        const int taps = 115;
        V disk[taps];
        for (int j = 0; j < taps; j++) {
            float a = j * 2.39996323f, r = sqrtf((j + .5f) / taps) * radius;
            disk[j] = {cosf(a) * r / w, sinf(a) * r / h};
        }
#pragma omp parallel for
        for (int y = 0; y < h; y++)
            for (int x = 0; x < w; x++) {
                V sum;
                for (V p : disk)
                    sum += tex((x + .5f) / w + p.x, (y + .5f) / h + p.y);
                result(x, y) = sum / taps;
            }
        return result;
    }
};

struct Vertex {
    V p, rest, n, screen;
    float u, v;
};
struct Camera : Plate {
    V eye = {0, 0, 10};
    float focal;
    vector<float> depth;
    Camera(int width, int height) : Plate(width, height), focal(width), depth(w * h, -1000.f) {}
    V project(V p) const {
        float scale = focal / max(.05f, eye.z - p.z);
        return {w * .5f + scale * (p.x - eye.x), h * .5f - scale * (p.y - eye.y), p.z};
    }
    // Rasterize parametric surfaces with perspective-correct attributes.
    template <class Shader> void triangle(const Vertex &a, const Vertex &b, const Vertex &c, Shader &shader) {
        V s = a.screen, e = b.screen - s, f = c.screen - s;
        float det = e.x * f.y - e.y * f.x;
        if (abs(det) < 1e-6f)
            return;
        int x0 = max(0, int(floorf(min({s.x, b.screen.x, c.screen.x}))));
        int x1 = min(w - 1, int(ceilf(max({s.x, b.screen.x, c.screen.x}))));
        int y0 = max(0, int(floorf(min({s.y, b.screen.y, c.screen.y}))));
        int y1 = min(h - 1, int(ceilf(max({s.y, b.screen.y, c.screen.y}))));
        for (int j = y0; j <= y1; j++)
            for (int i = x0; i <= x1; i++) {
                float x = i + .5f - s.x, y = j + .5f - s.y;
                float t = (x * f.y - y * f.x) / det, u = (y * e.x - x * e.y) / det;
                if (t < 0 || u < 0 || t + u > 1)
                    continue;
                float r = (1 - t - u) / (eye.z - a.p.z);
                t /= eye.z - b.p.z;
                u /= eye.z - c.p.z;
                float k = 1 / (r + t + u);
                int idx = j * w + i;
                if (eye.z - k <= depth[idx])
                    continue;
                r *= k;
                t *= k;
                u *= k;
                Vertex sample{a.p * r + b.p * t + c.p * u,       a.rest * r + b.rest * t + c.rest * u,
                              norm(a.n * r + b.n * t + c.n * u), {float(i), float(j)},
                              a.u * r + b.u * t + c.u * u,       a.v * r + b.v * t + c.v * u};
                V color = shader(sample, idx);
                if (color.x < 0)
                    continue;
                pix[idx] = color;
                depth[idx] = eye.z - k;
            }
    }
    template <class Shape, class Pose, class Shader>
    void surface(int cols, int rows, Shape shape, Pose pose, Shader shader) {
        vector<Vertex> mesh((cols + 1) * (rows + 1));
        auto point = [&](int i, int j) -> Vertex & {
            return mesh[max(0, min(rows, j)) * (cols + 1) + max(0, min(cols, i))];
        };
        for (int j = 0; j <= rows; j++)
            for (int i = 0; i <= cols; i++) {
                auto &v = point(i, j);
                v.u = i / float(cols);
                v.v = j / float(rows);
                v.rest = shape(v.u, v.v);
                v.p = pose(v.rest);
                v.screen = project(v.p);
            }
        for (int j = 0; j <= rows; j++)
            for (int i = 0; i <= cols; i++) {
                auto &v = point(i, j);
                v.n =
                    norm(cross(point(i + 1, j).p - point(i - 1, j).p, point(i, j + 1).p - point(i, j - 1).p));
                if (dot(v.n, eye - v.p) < 0)
                    v.n *= -1;
            }
        for (int j = 1; j <= rows; j++)
            for (int i = 1; i <= cols; i++) {
                auto &a = point(i - 1, j - 1);
                auto &b = point(i, j - 1);
                auto &c = point(i, j);
                auto &d = point(i - 1, j);
                triangle(a, b, c, shader);
                triangle(a, c, d, shader);
            }
    }
    // Additive point-spread function with a limb-brightened bokeh rim.
    void spot(V q, float radius, V color, float focus = 0, float depthSoft = 0) {
        if (radius <= 0 || q.z >= eye.z - .05f)
            return;
        float r = max(1.05f, radius), falloff = sq(radius / r);
        int l = max(0, int(q.x - r)), b = max(0, int(q.y - r)), right = min(w - 1, int(q.x + r)),
            top = min(h - 1, int(q.y + r));
        for (int y = b; y <= top; y++)
            for (int x = l; x <= right; x++) {
                float d = (sq(x + .5f - q.x) + sq(y + .5f - q.y)) / sq(r);
                if (d > 1)
                    continue;
                int id = y * w + x;
                if (depth[id] > q.z + depthSoft)
                    continue;
                float alpha = sq(1 - d) * (1 - d);
                if (focus > 0)
                    alpha = mix(alpha, (.39f + .44f * pow4(d)) * smooth(1, .64f, d), focus);
                pix[id] += color * (falloff * alpha);
            }
    }
    void flare(V p, float size, V tone, float tilt = 0) {
        spot(p, size * .35f, tone * 1.45f);
        spot(p, size * 1.38f, tone * .047f);
        int l = max(0, int(p.x - size)), b = max(0, int(p.y - size)), r = min(w - 1, int(p.x + size)),
            u = min(h - 1, int(p.y + size));
        float c = cosf(tilt), s = sinf(tilt);
        for (int y = b; y <= u; y++)
            for (int x = l; x <= r; x++) {
                float dx = (x + .5f - p.x) / size, dy = (y + .5f - p.y) / size;
                float i = abs(dx * c - dy * s), j = abs(dy * c + dx * s);
                if (depth[y * w + x] > p.z + .06f)
                    continue;
                float v = 1.f / (1.f + 1100 * i * j + 3 * i + 6 * j);
                pix[y * w + x] += tone * (v * sq(sat(1 - i - j)) * 1.9f);
            }
    }
    void bloom(float strength) {
        Plate small = half();
        for (auto &c : small.pix)
            c *= smooth(.22f, 1.45f, light(c));
        vector<Plate> layers;
        for (int i = 0; i < 6; i++) {
            layers.push_back(small.gaussian());
            small = layers.back().half();
        }
#pragma omp parallel for
        for (int y = 0; y < h; y++)
            for (int x = 0; x < w; x++) {
                V sum;
                for (int i = 0; i < 6; i++)
                    sum += layers[i].tex((x + .5f) / w, (y + .5f) / h) * (.21f - .022f * i);
                (*this)(x, y) += sum * strength;
            }
    }
    void output(int frame, float exposure = 1) {
        vector<uint8_t> rgb(w * h * 3);
#pragma omp parallel for
        for (int j = 0; j < h; j++) {
            Random rng{uint32_t((frame + 43670) * 397 + (j + 17) * 7289)};
            for (int i = 0; i < w; i++) {
                float u = (i + .5f) / w - .5f, v = (j + .5f) / h - .5f;
                float edge = (u * u + v * v) * 2.f;
                V c = (*this)(i, j);
                c.x = tex(u + .5f + u * edge * .00134f, v + .5f + v * edge * .00134f).x;
                c.z = tex(u + .5f - u * edge * .00115f, v + .5f - v * edge * .00115f).z;
                c *= exposure * (1 - .34f * sq(edge));
                float grain = (rng() + rng() - 1) * 2.7f;
                auto tone = [&](float a) {
                    float x = max(0.f, a);
                    if (x > .51f)
                        x = .51f + .49f * (1 - expf((.51f - x) * 2.040816f));
                    return uint8_t(std::clamp(powf(x, 1.f / 2.2f) * 255.f + grain + .5f, 0.f, 255.f));
                };
                int offset = (j * w + i) * 3;
                rgb[offset] = tone(c.x);
                rgb[offset + 1] = tone(c.y);
                rgb[offset + 2] = tone(c.z);
            }
        }
        if (fwrite(rgb.data(), 1, rgb.size(), stdout) != rgb.size())
            throw std::runtime_error("Frame write failed");
    }
};

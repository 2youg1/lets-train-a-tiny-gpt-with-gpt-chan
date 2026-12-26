// SPDX-License-Identifier: MPL-2.0
#include "observatory.h"
#include "moon.h"
#include "crossing.h"
#include "tide.h"
#include "letter.h"

template <class Shot> void reel(const std::string &dir, int width, int start, int end, int step, int count) {
    Shot shot(dir);
    for (int i = start; i <= end; i += step) {
        Camera camera(width, width * 9 / 16);
        float t = float(i) / (count - 1);
        shot.draw(camera, t);
        camera.output(i);
        fprintf(stderr, "%d / %d\n", i + 1, count);
    }
}
int main(int argc, char **argv) {
    if (argc != 9)
        throw std::runtime_error("scene texture-folder width first last step count output-format");
    std::string name = argv[1], dir = argv[2];
    int w = std::stoi(argv[3]), first = std::stoi(argv[4]), last = std::stoi(argv[5]),
        step = std::stoi(argv[6]), frames = std::stoi(argv[7]);
    if (w < 64 || w > 8192 || first < 0 || last >= frames || step < 1 || frames < 2 ||
        std::string(argv[8]) != "rgb24")
        throw std::runtime_error("Invalid frame range or format");
    if (name == "observatory")
        reel<observatory::Shot>(dir, w, first, last, step, frames);
    else if (name == "moon")
        reel<moon::Shot>(dir, w, first, last, step, frames);
    else if (name == "crossing")
        reel<crossing::Shot>(dir, w, first, last, step, frames);
    else if (name == "tide")
        reel<tide::Shot>(dir, w, first, last, step, frames);
    else if (name == "letter")
        reel<letter::Shot>(dir, w, first, last, step, frames);
    else
        throw std::runtime_error("Unknown scene");
}

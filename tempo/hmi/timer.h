#ifndef TEMPO_TIMER_H
#define TEMPO_TIMER_H
#include "viewkiln/workspace/vk_device.h"

enum { READY, PLAYING, PAUSED, DONE };
enum { FOCUS, DEEP, REST, DEMO, MODES };
typedef struct {
    uint32_t now, started, duration, left, at_start;
    int mode, phase, count, minutes, sound;
    void (*play)(unsigned frequency, unsigned length);
    uint32_t last_seconds;
    vk_device_module_t module;
} timer_service_t;

void timer_init(timer_service_t *s);
void timer_update(timer_service_t *s, uint32_t now);
#endif

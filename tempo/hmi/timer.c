/* Product service. Its only input from the platform is elapsed milliseconds.
 * Statistics cover this session. Storage, wall time and audio are not required. */
#include "timer.h"
#include "viewkiln/workspace/vk_host.h"
#include <stdio.h>

static const struct { int initial, limit, unit_ms; } presets[MODES] = {
    {25,30,60000}, {50,60,60000}, {5,30,60000}, {10,10,1000}
};

static void ready(timer_service_t *s, int n)
{
    s->phase = READY;
    s->duration = s->left = (uint32_t)n * presets[s->mode].unit_ms;
}

void timer_update(timer_service_t *s, uint32_t now)
{
    s->now = now;
    if(s->phase != PLAYING) return;
    uint32_t elapsed = now - s->started;
    if(elapsed < s->at_start) {
        s->left = s->at_start - elapsed;
        return;
    }
    s->left = 0;
    s->phase = DONE;
    if(s->sound && s->play) s->play(587, 1360);
    s->last_seconds = s->duration / 1000;
    if(s->count < INT32_MAX) s->count++;
    if((s->mode == FOCUS || s->mode == DEEP) && s->minutes <= INT32_MAX - 60)
        s->minutes += (int)(s->duration / 60000);
}

static void choose(vk_app_t *app, int32_t mode, void *user)
{
    timer_service_t *s = user;
    if((s->phase != READY && s->phase != DONE) || (unsigned)mode >= MODES) return;
    s->mode = mode;
    ready(s, presets[mode].initial);
    if(s->sound && s->play) s->play(820, 45);
}

// A common time base for all presets. A 30-minute preset has one tick per
// second. Other durations use the same fractional resolution.
enum { FRACTIONS = 30 * 60 };
static void adjust(vk_app_t *app, int32_t fraction, void *user)
{
    timer_service_t *s = user;
    if(s->phase != READY || (unsigned)fraction > FRACTIONS) return;
    int n = (fraction * presets[s->mode].limit + FRACTIONS / 2) / FRACTIONS;
    uint32_t before = s->duration;
    ready(s, n < 1 ? 1 : n);
    if(s->sound && s->play && s->duration != before) s->play(n%5 ? 820 : 1150, 45);
}

static void toggle(vk_app_t *app, int32_t unused, void *user)
{
    timer_service_t *s = user;
    if(s->sound && s->play) s->play(s->phase == PLAYING ? 392 : 659, 230);
    if(s->phase == PLAYING) { s->phase = PAUSED; return; }
    if(s->phase != PAUSED) s->left = s->duration;
    s->at_start = s->left;
    s->started = s->now;
    s->phase = PLAYING;
}

static void reset(vk_app_t *app, int32_t unused, void *user)
{
    timer_service_t *s = user;
    if(s->phase == READY) ready(s, presets[s->mode].initial);
    s->left = s->duration;
    s->phase = READY;
}

#define NUMBER(name, field) static vk_device_status_t name(void *p, vk_device_value_t *v) { \
    v->number = (int32_t)((timer_service_t *)p)->field; return VK_DEVICE_OK; }
static void toggle_sound(vk_app_t *app, int32_t unused, void *user)
{
    timer_service_t *s = user;
    s->sound = !s->sound;
    if(s->play) s->play(s->sound ? 880 : 0, 150);
}
NUMBER(sound, sound)
NUMBER(mode, mode)
NUMBER(phase, phase)
NUMBER(minutes, minutes)
NUMBER(sessions, count)

static vk_device_status_t fraction(void *p, vk_device_value_t *v)
{
    timer_service_t *s = p;
    unsigned capacity = presets[s->mode].unit_ms * presets[s->mode].limit;
    // Reduce before multiplying. All preset capacities are multiples of 200 ms.
    const unsigned denominator = capacity / 200;
    v->number = (int32_t)((s->left * (FRACTIONS / 200) + denominator / 2) / denominator);
    return VK_DEVICE_OK;
}

static void format_time(vk_device_value_t *v, unsigned seconds)
{
    snprintf(v->text, sizeof v->text, "%02u:%02u", seconds / 60, seconds % 60);
}

static vk_device_status_t countdown(void *p, vk_device_value_t *v)
{
    v->number = (int32_t)((((timer_service_t *)p)->left + 999) / 1000);
    return VK_DEVICE_OK;
}

static vk_device_status_t minute_part(void *p, vk_device_value_t *v)
{
    countdown(p, v);
    v->number /= 60;
    return VK_DEVICE_OK;
}

static vk_device_status_t second_part(void *p, vk_device_value_t *v)
{
    countdown(p, v);
    v->number %= 60;
    return VK_DEVICE_OK;
}

static vk_device_status_t goal(void *p, vk_device_value_t *v)
{
    format_time(v, ((timer_service_t *)p)->duration / 1000);
    return VK_DEVICE_OK;
}

static vk_device_status_t last(void *p, vk_device_value_t *v)
{
    timer_service_t *s = p;
    if(!s->count) return VK_DEVICE_UNAVAILABLE;
    format_time(v, s->last_seconds);
    return VK_DEVICE_OK;
}

static const vk_host_cap_t commands[] = {
    {"timer.preset", VK_HOST_CAP_ARG_I32, "Select preset", choose},
    {"timer.setProgress", VK_HOST_CAP_ARG_I32, "Preset fraction in 1/1800 units", adjust},
    {"timer.toggleSound", VK_HOST_CAP_ARG_NONE, "Toggle sound", toggle_sound},
    {"timer.toggle", VK_HOST_CAP_ARG_NONE, "Start, pause or resume", toggle},
    {"timer.reset", VK_HOST_CAP_ARG_NONE, "Reset countdown", reset}
};
static const vk_device_property_t properties[] = {
    {"timer.sound", VK_DEVICE_I32, 0, "", sound},
    {"timer.mode", VK_DEVICE_I32, 0, "", mode},
    {"timer.phase", VK_DEVICE_I32, 0, "", phase},
    {"timer.progress", VK_DEVICE_I32, 0, "1/1800", fraction},
    {"timer.seconds", VK_DEVICE_I32, 0, "s", countdown},
    {"timer.minutesPart", VK_DEVICE_I32, 0, "min", minute_part},
    {"timer.secondsPart", VK_DEVICE_I32, 0, "s", second_part},
    {"timer.focusMinutes", VK_DEVICE_I32, 0, "min", minutes},
    {"timer.sessions", VK_DEVICE_I32, 0, "", sessions},
    {"timer.goal", VK_DEVICE_TEXT, 0, "", goal},
    {"timer.last", VK_DEVICE_TEXT, 0, "", last}
};

void timer_init(timer_service_t *s)
{
    *s = (timer_service_t){.sound=1, .module = {
        .name = "timer", .user = s,
        .commands = commands, .command_count = sizeof commands / sizeof *commands,
        .properties = properties, .property_count = sizeof properties / sizeof *properties
    }};
    ready(s, presets[FOCUS].initial);
}

#ifdef VK_DEVICE_DESCRIBE
vk_host_config_t vk_device_description(void)
{
    static timer_service_t service;
    static const vk_device_module_t input = {.name = "input.touch", .inputs = VK_INPUT_TOUCH};
    static const vk_device_module_t *modules[] = {&service.module, &input};
    timer_init(&service);
    return (vk_host_config_t){.info = {.chip = "pc", .width = 800, .height = 480, .color_format = "rgb565",
        .max_bundle_bytes = UINT32_MAX},
        .catalog = {modules, 2}};
}
#endif

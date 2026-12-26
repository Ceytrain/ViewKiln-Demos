/* Native host for the interactive desktop and deterministic replay. */
#include <stdio.h>
#include <stdlib.h>
#ifdef _WIN32
#include <fcntl.h>
#include <io.h>
#endif
#include "timer.h"
#include "viewkiln/backend/vk_backend_fb_target.h"
#include "viewkiln/backend/vk_backend_effects.h"

/* The desktop Host supports dynamic compositing up to one canvas. */
enum { WIDTH=800, HEIGHT=480, LAYER_PIXELS=WIDTH*HEIGHT };
typedef struct {
    vk_device_session_t session;
    timer_service_t timer;
    vk_draw_target_t draw;
} host_t;

static void error(void *user, vk_gui_err_t err, uint32_t node, uint32_t detail)
{
    fprintf(stderr,"device error %d at %u (%u)\n", (int)err, node, detail);
    exit(2);
}
#define CHECK(x) do { if(!(x)) { fprintf(stderr, "failed: %s\n", #x); return 1; } } while(0)
static int step(void *user, uint32_t now, char kind, int x, int y)
{
    host_t *h = user;
    timer_update(&h->timer,now);
    CHECK(vk_device_session_tick(&h->session,now));
    if(kind!='-') {
        vk_backend_event_t e = {.x=x,.y=y};
        switch(kind) {
            case 'd': e.type=VK_BACKEND_EV_DOWN;break;
            case 'u': e.type=VK_BACKEND_EV_UP;break;
            case 'm': e.type=VK_BACKEND_EV_MOVE;break;
            case 'c': e.type=VK_BACKEND_EV_CANCEL;break;
            default: return 1;
        }
        (void)vk_device_session_input(&h->session,VK_INPUT_TOUCH,&e,now);
        CHECK(vk_device_session_sample(&h->session,UINT32_MAX,0));
    }
    // Unfiltered release/capture loss and presentation event. The host never
    // identifies a widget, interprets gestures or computes presentation.
    if(kind=='u'||kind=='c') CHECK(vk_app_dispatch(h->session.app, 1001, 0, now));
    CHECK(vk_app_dispatch(h->session.app, 1002, kind=='m', now));
    /* Reserve room for nested layers in the same canvas. Rotated sources
     * can exceed a band, so each render must still pass the capacity check. */
    const int band = LAYER_PIXELS / WIDTH / VK_LAYER_MAX_DEPTH;
    CHECK(band > 0);
    for(int y0=0;y0<HEIGHT;y0+=band) {
        int rows = HEIGHT-y0 < band ? HEIGHT-y0 : band;
        CHECK(vk_app_render_region(h->session.app,&h->draw,0,y0,WIDTH,rows));
    }
    return 0;
}

#ifdef TEMPO_DESKTOP
FILE *desktop_package(void);
void desktop_tone(unsigned,unsigned);
int desktop_run(uint16_t *,int,int,int (*)(void *,uint32_t,char,int,int),void *);
#endif

int main(int argc, char **argv)
{
#ifdef TEMPO_DESKTOP
    (void)argc;
    (void)argv;
    FILE *file = desktop_package();
#else
#ifdef _WIN32
    _setmode(_fileno(stdout), _O_BINARY);
#endif
    FILE *file = fopen(argc > 1 ? argv[1] : "dist-vk/tempo.vkp","rb");
#endif
    CHECK(file && fseek(file,0,SEEK_END)==0);
    long length = ftell(file);
    CHECK(length>0 && (unsigned long)length<=UINT32_MAX);
    rewind(file);
    uint32_t size = (uint32_t)length;
    uint8_t *blob = malloc(size);
    CHECK(blob && fread(blob,1,size,file)==size);
    fclose(file);
    size_t ram = vk_app_measure_ram(blob,size);
    CHECK(ram);
    void *arena = calloc(1,ram);
    uint16_t *pixels = calloc(WIDTH*HEIGHT,2);
    CHECK(arena && pixels);
    host_t h = {0};
    vk_fb_target_t fb;
    vk_fb_target_init(&fb,pixels,WIDTH,HEIGHT);
    h.draw = vk_fb_target_draw(&fb);
    vk_backend_layer_surface_t layer = {.pixels=calloc(LAYER_PIXELS,2),.alpha=calloc(LAYER_PIXELS,1),.pixel_capacity=LAYER_PIXELS};
    CHECK(layer.pixels && layer.alpha);
    vk_backend_effects_t effects = {.layer_surface=&layer};
    timer_init(&h.timer);
    const vk_device_module_t touch = {.name="input.touch", .inputs=VK_INPUT_TOUCH};
    const vk_device_module_t *modules[] = {&h.timer.module,&touch};
    vk_device_catalog_t catalog = {modules,2};
    vk_device_storage_t storage = {.property_count=h.timer.module.property_count};
    storage.properties = calloc(storage.property_count,sizeof(*storage.properties));
    CHECK(storage.properties);
    vk_app_callbacks_t callbacks = {.on_signal=vk_device_session_signal,.on_error=error};
    vk_app_t app = {0};
    CHECK(vk_app_mount(&app,arena,ram,blob,size,&h.draw,&callbacks,&h.session));
    CHECK(vk_app_width(&app)==WIDTH && vk_app_height(&app)==HEIGHT);
    vk_app_set_effects(&app,&effects);
    vk_app_set_input_mode(&app,VK_COMPONENT_INPUT_TOUCH);
    CHECK(vk_device_session_open(&h.session,&app,catalog,&storage,1));
    int rc=0;
#ifdef TEMPO_DESKTOP
    h.timer.play = desktop_tone;
    rc=desktop_run(pixels,WIDTH,HEIGHT,step,&h);
    desktop_tone(0,0);
#else
    fprintf(stderr,"ram=%zu scratch=%u bindings=%u service=%zu\n",ram,LAYER_PIXELS*3,h.session.count,sizeof(h.timer));
    unsigned now;
    char kind;
    int x, y;
    while(scanf("%u %c %d %d",&now,&kind,&x,&y)==4) {
        CHECK(step(&h,now,kind,x,y)==0);
        fprintf(stderr,"%u %c %d %d %u %d %d\n",now,kind,h.timer.mode,h.timer.phase,h.timer.left,h.timer.minutes,h.timer.count);
        CHECK(fwrite(pixels,2,WIDTH*HEIGHT,stdout)==WIDTH*HEIGHT);
        fflush(stdout);
    }
#endif
    vk_device_session_close(&h.session);
    vk_app_deinit(&app);
    free(storage.properties);free(blob);free(arena);free(pixels);free(layer.pixels);free(layer.alpha);
    return rc;
}

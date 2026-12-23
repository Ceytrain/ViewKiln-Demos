/* Win32 presentation of the software framebuffer. No rendering or controls here. */
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <windowsx.h>
#include <stdio.h>
#include <stdint.h>
#include <wchar.h>
#include <mmsystem.h>
#include <math.h>

// The Win32 preview owns audio buffers. A port without sound needs neither
// wave storage nor libm. PlaySound reads this buffer until playback is stopped.
void desktop_tone(unsigned frequency, unsigned length)
{
    enum { RATE=16000, MAX_MS=1360 };
    static struct {
        char riff[4]; DWORD size; char wave[8]; DWORD header;
        WORD format, channels; DWORD rate, bytes; WORD block, bits;
        char data[4]; DWORD count; short samples[RATE*MAX_MS/1000];
    } clip = { "RIFF", 0, "WAVEfmt ", 16, 1, 1, RATE, RATE*2, 2, 16, "data", 0 };
    PlaySoundW(NULL, NULL, 0);
    if(!frequency || length>MAX_MS) return;
    DWORD n=RATE*length/1000;
    clip.count=n*2;clip.size=36+clip.count;
    const double tau=6.283185307179586;
    for(DWORD i=0;i<n;i++) {
        double t=(double)i/RATE;
        double a=(length < 100 ? .04 : .07);
        double v=a*sin(tau*frequency*t)*exp(-6*t*1000/length);
        if(length==MAX_MS && t>=.16)
            v+=.09*sin(tau*880*(t-.16))*exp(-5*(t-.16));
        clip.samples[i]=(short)(32767*v*(t<.003 ? t/.003 : 1));
    }
    PlaySoundW((LPCWSTR)(const void *)&clip,NULL,SND_MEMORY|SND_ASYNC|SND_NODEFAULT);
}

typedef struct {
    uint16_t *pixels;
    int w, h, down, failed;
    DWORD start;
    int (*step)(void *,uint32_t,char,int,int);
    void *user;
} Display;

FILE *desktop_package(void)
{
    wchar_t file[MAX_PATH];
    DWORD n=GetModuleFileNameW(NULL,file,MAX_PATH);
    if(!n || n>=MAX_PATH) return NULL;
    wchar_t *name=wcsrchr(file,L'\\');
    if(!name || (name-file)+12 >= MAX_PATH) return NULL;
    wcscpy(name+1,L"tempo.vkp");
    return _wfopen(file,L"rb");
}

static LRESULT CALLBACK window(HWND hwnd,UINT msg,WPARAM wp,LPARAM lp)
{
    if(msg==WM_NCCREATE)
        SetWindowLongPtrW(hwnd,GWLP_USERDATA,(LONG_PTR)((CREATESTRUCTW*)lp)->lpCreateParams);
    Display *s=(Display*)GetWindowLongPtrW(hwnd,GWLP_USERDATA);
    if(!s) return DefWindowProcW(hwnd,msg,wp,lp);
    char event='-';
    switch(msg) {
    case WM_CREATE: SetTimer(hwnd,1,16,NULL); break;
    case WM_TIMER: break;
    case WM_LBUTTONDOWN: s->down=1; SetCapture(hwnd); event='d';break;
    case WM_MOUSEMOVE: if(!s->down) return 0;event='m';break;
    case WM_LBUTTONUP: if(!s->down) return 0;s->down=0;ReleaseCapture();event='u';break;
    case WM_CAPTURECHANGED: if(!s->down) return 0;s->down=0;event='c';break;
    case WM_PAINT: {
        PAINTSTRUCT paint;
        HDC dc=BeginPaint(hwnd,&paint);
        struct {BITMAPINFOHEADER hdr; DWORD mask[3];} dib={
            .hdr={.biSize=sizeof(BITMAPINFOHEADER),.biWidth=s->w,.biHeight=-s->h,
                  .biPlanes=1,.biBitCount=16,.biCompression=BI_BITFIELDS},
            .mask={0xf800,0x07e0,0x001f}};
        SetDIBitsToDevice(dc,0,0,s->w,s->h,0,0,0,s->h,s->pixels,(BITMAPINFO*)&dib,DIB_RGB_COLORS);
        EndPaint(hwnd,&paint);
        return 0;
    }
    case WM_DESTROY: KillTimer(hwnd,1);PostQuitMessage(0);return 0;
    default: return DefWindowProcW(hwnd,msg,wp,lp);
    }
    if(s->step(s->user,GetTickCount()-s->start,event,GET_X_LPARAM(lp),GET_Y_LPARAM(lp))) {
        s->failed=1;
        PostMessageW(hwnd,WM_CLOSE,0,0);
    }
    InvalidateRect(hwnd,NULL,FALSE);
    return 0;
}

int desktop_run(uint16_t *pixels,int w,int h,int (*step)(void *,uint32_t,char,int,int),void *user)
{
    SetProcessDPIAware();
    Display display={.pixels=pixels,.w=w,.h=h,.step=step,.user=user,.start=GetTickCount()};
    HINSTANCE instance=GetModuleHandleW(NULL);
    WNDCLASSW wc={.lpfnWndProc=window,.hInstance=instance,.hCursor=LoadCursor(NULL,IDC_ARROW),
                  .lpszClassName=L"ViewKilnFramebuffer"};
    if(!RegisterClassW(&wc)) return 1;
    DWORD style=WS_CAPTION|WS_SYSMENU|WS_MINIMIZEBOX;
    RECT rect={0,0,w,h};
    AdjustWindowRect(&rect,style,FALSE);
    HWND hwnd=CreateWindowW(wc.lpszClassName,L"Tempo   /   ViewKiln Runtime",style,
        CW_USEDEFAULT,CW_USEDEFAULT,rect.right-rect.left,rect.bottom-rect.top,NULL,NULL,instance,&display);
    if(!hwnd) return 1;
    ShowWindow(hwnd,SW_SHOW);
    MSG msg;
    while(GetMessageW(&msg,NULL,0,0)>0) { TranslateMessage(&msg);DispatchMessageW(&msg); }
    return display.failed;
}

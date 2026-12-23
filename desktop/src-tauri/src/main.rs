#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod near;

use std::{
    fs,
    net::{TcpStream, ToSocketAddrs},
    path::PathBuf,
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc, Mutex,
    },
    thread,
    time::Duration,
};

use serde::{Deserialize, Serialize};
use tauri::{
    ipc::CapabilityBuilder,
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    webview::{NewWindowResponse, WebviewBuilder},
    window::WindowBuilder,
    AppHandle, LogicalPosition, LogicalSize, Manager, PhysicalPosition, PhysicalSize, Url, Webview, WebviewUrl, Window, WindowEvent,
};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_window_state::StateFlags;

const BAR_HEIGHT: f64 = 40.0;
const OFFLINE_PAGE: &str = "http://tauri.localhost/offline.html";
const BROWSER_ARGS: &str = "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --disk-cache-size=33554432 --media-cache-size=33554432 --disable-gpu-shader-disk-cache --disable-component-update";
const DEFAULT_SERVER: &str = match option_env!("SOKI_SITE_URL") {
    Some(url) => url,
    None => "https://soki.awtadlabs.com",
};

#[derive(Clone, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
struct Theme {
    lang: String,
    dark: bool,
    bar: String,
    page: String,
    text: String,
    muted: String,
    line: String,
    primary: String,
    on_primary: String,
}

impl Default for Theme {
    fn default() -> Self {
        Theme {
            lang: String::new(),
            dark: true,
            bar: "#1d2022".into(),
            page: "#111416".into(),
            text: "#e1e2e5".into(),
            muted: "#bec8d0".into(),
            line: "#40484d".into(),
            primary: "#bec8d0".into(),
            on_primary: "#283238".into(),
        }
    }
}

struct Shell {
    server: Mutex<Url>,
    theme: Mutex<Theme>,
    told_tray: AtomicBool,
}

#[derive(Serialize)]
struct State {
    server: String,
    theme: Theme,
}

struct Words {
    open: &'static str,
    reload: &'static str,
    quit: &'static str,
    running: &'static str,
}

fn words(lang: &str) -> Words {
    match lang {
        "fr" => Words {
            open: "Ouvrir Soki",
            reload: "Actualiser",
            quit: "Quitter Soki",
            running: "Soki reste ouvert. Tu le trouves près de l'horloge.",
        },
        "en" => Words {
            open: "Open Soki",
            reload: "Reload",
            quit: "Quit Soki",
            running: "Soki is still running. You will find it near the clock.",
        },
        _ => Words {
            open: "فتح سوكي",
            reload: "إعادة التحميل",
            quit: "الخروج من سوكي",
            running: "سوكي ما زال يعمل. تجده قرب الساعة.",
        },
    }
}

fn config_file(app: &AppHandle, name: &str) -> Option<PathBuf> {
    let dir = app.path().app_config_dir().ok()?;
    fs::create_dir_all(&dir).ok()?;
    Some(dir.join(name))
}

fn parse_server(text: &str) -> Option<Url> {
    let text = text.trim();
    let full = if text.contains("://") { text.to_string() } else { format!("http://{text}") };
    let url = Url::parse(&full).ok()?;
    if !matches!(url.scheme(), "http" | "https") || url.host_str().is_none() {
        return None;
    }
    Url::parse(&url.origin().ascii_serialization()).ok()
}

fn load_server() -> Url {
    std::env::var("SOKI_URL")
        .ok()
        .and_then(|text| parse_server(&text))
        .or_else(|| parse_server(DEFAULT_SERVER))
        .expect("server address")
}

fn server(app: &AppHandle) -> Url {
    app.state::<Shell>().server.lock().unwrap().clone()
}

fn reachable(url: &Url) -> bool {
    let (Some(host), Some(port)) = (url.host_str(), url.port_or_known_default()) else {
        return false;
    };
    let host = host.trim_start_matches('[').trim_end_matches(']');
    (host, port)
        .to_socket_addrs()
        .map(|mut addresses| addresses.any(|address| TcpStream::connect_timeout(&address, Duration::from_secs(3)).is_ok()))
        .unwrap_or(false)
}

fn allow_site(app: &AppHandle, url: &Url) {
    let origin = url.origin().ascii_serialization();
    let id: String = origin.chars().map(|c| if c.is_ascii_alphanumeric() { c.to_ascii_lowercase() } else { '-' }).collect();
    let capability = CapabilityBuilder::new(format!("site-{id}"))
        .local(false)
        .remote(format!("{origin}/*"))
        .webview("site")
        .permission("allow-theme")
        .permission("allow-near")
        .permission("notification:default");
    if let Err(error) = app.add_capability(capability) {
        eprintln!("capability: {error}");
    }
}

fn offline_page(query: &str) -> Url {
    Url::parse(&format!("{OFFLINE_PAGE}?{query}")).expect("offline page")
}

fn connect(app: &AppHandle) {
    let app = app.clone();
    thread::spawn(move || {
        let url = server(&app);
        if let Some(site) = app.get_webview("site") {
            let origin = url.origin().ascii_serialization();
            let seen = config_file(&app, "seen.txt");
            let up = reachable(&url);
            if up {
                if let Some(file) = &seen {
                    let _ = fs::write(file, &origin);
                }
            }
            let known = seen.and_then(|file| fs::read_to_string(file).ok()).is_some_and(|text| text == origin);
            let target = if up || known { url } else { offline_page("down") };
            let _ = site.navigate(target);
        }
    });
}

fn open_outside(url: &Url) {
    if matches!(url.scheme(), "http" | "https" | "mailto") {
        let _ = open::that_detached(url.as_str());
    }
}

fn same_origin(a: &Url, b: &Url) -> bool {
    a.origin() == b.origin()
}

fn stays_inside(app: &AppHandle, url: &Url) -> bool {
    match url.scheme() {
        "about" | "blob" | "data" => true,
        "http" | "https" => {
            let host = url.host_str().unwrap_or_default();
            host == "tauri.localhost"
                || host.starts_with("accounts.google.")
                || host == "accounts.youtube.com"
                || host == "discord.com"
                || same_origin(url, &server(app))
        }
        _ => false,
    }
}

fn apply_theme(app: &AppHandle, theme: &Theme) {
    let Ok(json) = serde_json::to_string(theme) else { return };
    if let Some(bar) = app.get_webview("bar") {
        let _ = bar.eval(&format!("window.sokiTheme && window.sokiTheme({json})"));
    }
}

fn tray_menu(app: &AppHandle, lang: &str) -> tauri::Result<Menu<tauri::Wry>> {
    let words = words(lang);
    Menu::with_items(
        app,
        &[
            &MenuItem::with_id(app, "open", words.open, true, None::<&str>)?,
            &MenuItem::with_id(app, "reload", words.reload, true, None::<&str>)?,
            &MenuItem::with_id(app, "quit", words.quit, true, None::<&str>)?,
        ],
    )
}

fn layout(window: &Window) {
    let Ok(size) = window.inner_size() else { return };
    if size.width == 0 || size.height == 0 {
        return;
    }
    let bar = (BAR_HEIGHT * window.scale_factor().unwrap_or(1.0)).round() as u32;
    let app = window.app_handle();
    if let Some(view) = app.get_webview("bar") {
        let _ = view.set_position(PhysicalPosition::new(0, 0));
        let _ = view.set_size(PhysicalSize::new(size.width, bar));
    }
    if let Some(view) = app.get_webview("site") {
        let _ = view.set_position(PhysicalPosition::new(0, bar as i32));
        let _ = view.set_size(PhysicalSize::new(size.width, size.height.saturating_sub(bar)));
    }
}

fn show(app: &AppHandle) {
    let Some(window) = app.get_window("main") else { return };
    let _ = window.show();
    let _ = window.unminimize();
    for name in ["bar", "site"] {
        if let Some(view) = app.get_webview(name) {
            let _ = view.show();
        }
    }
    layout(&window);
    let _ = window.set_focus();
    if let Some(view) = app.get_webview("site") {
        let _ = view.set_focus();
    }
}

fn hide(app: &AppHandle) {
    if let Some(view) = app.get_webview("site") {
        let _ = view.hide();
    }
    if let Some(window) = app.get_window("main") {
        let _ = window.hide();
    }
    let shell = app.state::<Shell>();
    if !shell.told_tray.swap(true, Ordering::Relaxed) {
        let lang = shell.theme.lock().unwrap().lang.clone();
        let _ = app.notification().builder().title("Soki").body(words(&lang).running).show();
    }
}

fn reload(app: &AppHandle) {
    let Some(site) = app.get_webview("site") else { return };
    match site.url() {
        Ok(url) if same_origin(&url, &server(app)) => {
            let _ = site.eval("location.reload()");
        }
        _ => connect(app),
    }
}

#[tauri::command]
fn theme(app: AppHandle, theme: Theme) {
    let shell = app.state::<Shell>();
    let lang_changed = {
        let mut current = shell.theme.lock().unwrap();
        let changed = current.lang != theme.lang;
        *current = theme.clone();
        changed
    };
    if let (Some(file), Ok(json)) = (config_file(&app, "theme.json"), serde_json::to_string(&theme)) {
        let _ = fs::write(file, json);
    }
    apply_theme(&app, &theme);
    if lang_changed {
        if let (Some(tray), Ok(menu)) = (app.tray_by_id("tray"), tray_menu(&app, &theme.lang)) {
            let _ = tray.set_menu(Some(menu));
        }
    }
}

#[tauri::command]
fn get_state(app: AppHandle) -> State {
    let shell = app.state::<Shell>();
    let theme = shell.theme.lock().unwrap().clone();
    State { server: server(&app).origin().ascii_serialization(), theme }
}

#[tauri::command]
fn nav(app: AppHandle, action: String) {
    let Some(site) = app.get_webview("site") else { return };
    match action.as_str() {
        "back" => {
            let _ = site.eval("history.back()");
        }
        "reload" => reload(&app),
        "home" => connect(&app),
        _ => {}
    }
}

#[tauri::command]
async fn retry(app: AppHandle) -> bool {
    let url = server(&app);
    let up = reachable(&url);
    if up {
        if let Some(site) = app.get_webview("site") {
            let _ = site.navigate(url);
        }
    }
    up
}

#[tauri::command]
fn near(app: AppHandle, state: tauri::State<Arc<near::Near>>, op: String) {
    near::run(&app, &state, &op);
}

#[cfg(windows)]
fn watch_failures(site: &Webview, app: AppHandle) {
    use webview2_com::{Microsoft::Web::WebView2::Win32::ICoreWebView2NavigationCompletedEventArgs, NavigationCompletedEventHandler};
    use windows_core::BOOL;

    let _ = site.with_webview(move |webview| unsafe {
        let Ok(core) = webview.controller().CoreWebView2() else { return };
        let handler = NavigationCompletedEventHandler::create(Box::new(move |_, args: Option<ICoreWebView2NavigationCompletedEventArgs>| {
            let Some(args) = args else { return Ok(()) };
            let mut success = BOOL::default();
            args.IsSuccess(&mut success)?;
            if !success.as_bool() {
                let app = app.clone();
                thread::spawn(move || {
                    if !reachable(&server(&app)) {
                        if let Some(site) = app.get_webview("site") {
                            let _ = site.navigate(offline_page("down"));
                        }
                    }
                });
            }
            Ok(())
        }));
        let mut token = Default::default();
        let _ = core.add_NavigationCompleted(&handler, &mut token);
    });
}

#[cfg(not(windows))]
fn watch_failures(_site: &Webview, _app: AppHandle) {}

fn setup(app: &mut tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    let handle = app.handle().clone();
    let url = load_server();
    let saved: Theme = config_file(&handle, "theme.json")
        .and_then(|file| fs::read_to_string(file).ok())
        .and_then(|json| serde_json::from_str(&json).ok())
        .unwrap_or_default();
    let lang = saved.lang.clone();
    app.manage(Shell { server: Mutex::new(url.clone()), theme: Mutex::new(saved), told_tray: AtomicBool::new(false) });
    allow_site(&handle, &url);

    let (width, height) = app
        .primary_monitor()?
        .map(|monitor| {
            let screen = monitor.size().to_logical::<f64>(monitor.scale_factor());
            ((screen.width * 0.9).min(1280.0), (screen.height * 0.85).min(820.0))
        })
        .unwrap_or((1100.0, 700.0));

    let window = WindowBuilder::new(app, "main")
        .title("Soki")
        .inner_size(width, height)
        .min_inner_size(400.0, 480.0)
        .center()
        .decorations(false)
        .shadow(true)
        .visible(false)
        .build()?;

    window.add_child(
        WebviewBuilder::new("bar", WebviewUrl::App("titlebar.html".into())).additional_browser_args(BROWSER_ARGS),
        LogicalPosition::new(0.0, 0.0),
        LogicalSize::new(width, BAR_HEIGHT),
    )?;

    let inside = handle.clone();
    let popup = handle.clone();
    let site = window.add_child(
        WebviewBuilder::new("site", WebviewUrl::App("offline.html".into()))
            .additional_browser_args(BROWSER_ARGS)
            .initialization_script(include_str!("inject.js"))
            .zoom_hotkeys_enabled(true)
            .on_navigation(move |url| {
                let ok = stays_inside(&inside, url);
                if !ok {
                    open_outside(url);
                }
                ok
            })
            .on_new_window(move |url, _| {
                if same_origin(&url, &server(&popup)) && !url.path().starts_with("/legal") {
                    let app = popup.clone();
                    thread::spawn(move || {
                        if let Some(site) = app.get_webview("site") {
                            let _ = site.navigate(url);
                        }
                    });
                } else {
                    open_outside(&url);
                }
                NewWindowResponse::Deny
            }),
        LogicalPosition::new(0.0, BAR_HEIGHT),
        LogicalSize::new(width, height - BAR_HEIGHT),
    )?;
    watch_failures(&site, handle.clone());

    TrayIconBuilder::with_id("tray")
        .icon(app.default_window_icon().cloned().expect("icon"))
        .tooltip("Soki")
        .menu(&tray_menu(&handle, &lang)?)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id.as_ref() {
            "open" => show(app),
            "reload" => {
                show(app);
                reload(app);
            }
            "quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
                show(tray.app_handle());
            }
        })
        .build(app)?;

    show(&handle);
    connect(&handle);
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| show(app)))
        .plugin(
            tauri_plugin_window_state::Builder::new()
                .with_state_flags(StateFlags::SIZE | StateFlags::POSITION | StateFlags::MAXIMIZED)
                .build(),
        )
        .plugin(tauri_plugin_notification::init())
        .manage(Arc::new(near::Near::default()))
        .invoke_handler(tauri::generate_handler![theme, nav, retry, get_state, near])
        .setup(setup)
        .on_window_event(|window, event| match event {
            WindowEvent::Resized(_) | WindowEvent::ScaleFactorChanged { .. } => layout(window),
            WindowEvent::CloseRequested { api, .. } => {
                api.prevent_close();
                hide(window.app_handle());
            }
            _ => {}
        })
        .run(tauri::generate_context!())
        .expect("Soki could not start");
}

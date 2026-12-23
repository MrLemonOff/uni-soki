use std::{
    collections::{hash_map::RandomState, HashMap, HashSet},
    hash::{BuildHasher, Hasher},
    io::{BufRead, BufReader, Read, Write},
    net::{IpAddr, Ipv4Addr, Shutdown, SocketAddr, TcpListener, TcpStream, UdpSocket},
    sync::{
        atomic::{AtomicU64, Ordering},
        mpsc::{channel, Sender},
        Arc, Mutex,
    },
    thread,
    time::{Duration, Instant},
};

use serde_json::{json, Value};
use tauri::{AppHandle, Manager};

const PORT: u16 = 47851;
const MAX_LINKS: usize = 16;
const MAX_LINE: u64 = 3_000_000;

struct Link {
    stream: TcpStream,
    out: Sender<String>,
}

#[derive(Default)]
pub struct Near {
    generation: AtomicU64,
    next: AtomicU64,
    links: Mutex<HashMap<String, Link>>,
    dialled: Mutex<HashSet<String>>,
}

fn emit(app: &AppHandle, event: Value) {
    if let Some(site) = app.get_webview("site") {
        let _ = site.eval(format!("window.__sokiNear&&window.__sokiNear({event})"));
    }
}

fn close(app: &AppHandle, near: &Near, id: &str) {
    let link = near.links.lock().unwrap().remove(id);
    if let Some(link) = link {
        let _ = link.stream.shutdown(Shutdown::Both);
        emit(app, json!({ "e": "close", "link": id }));
    }
}

fn add(app: &AppHandle, near: &Arc<Near>, stream: TcpStream, out: bool, peer: Option<String>) {
    let _ = stream.set_nonblocking(false);
    let _ = stream.set_nodelay(true);
    let (Ok(reading), Ok(mut writing)) = (stream.try_clone(), stream.try_clone()) else { return };
    if near.links.lock().unwrap().len() >= MAX_LINKS {
        return;
    }
    let id = (near.next.fetch_add(1, Ordering::SeqCst) + 1).to_string();
    let (sender, receiver) = channel::<String>();
    near.links.lock().unwrap().insert(id.clone(), Link { stream, out: sender });
    emit(app, json!({ "e": "open", "link": id, "via": "lan", "out": out }));
    thread::spawn(move || {
        for line in receiver {
            if writing.write_all(line.as_bytes()).and_then(|_| writing.write_all(b"\n")).is_err() {
                break;
            }
        }
    });
    let app = app.clone();
    let near = near.clone();
    thread::spawn(move || {
        let mut reader = BufReader::new(reading);
        let mut line = Vec::new();
        loop {
            line.clear();
            match (&mut reader).take(MAX_LINE).read_until(b'\n', &mut line) {
                Ok(count) if count > 0 && line.last() == Some(&b'\n') => {
                    line.pop();
                    emit(&app, json!({ "e": "line", "link": id, "line": String::from_utf8_lossy(&line) }));
                }
                _ => break,
            }
        }
        if let Some(peer) = peer {
            near.dialled.lock().unwrap().remove(&peer);
        }
        close(&app, &near, &id);
    });
}

fn broadcasts() -> Vec<SocketAddr> {
    let mut list = vec![SocketAddr::from((Ipv4Addr::BROADCAST, PORT)), SocketAddr::from(([192, 168, 137, 255], PORT))];
    for probe in ["192.168.255.255:9", "10.255.255.255:9", "172.31.255.255:9"] {
        let local = UdpSocket::bind("0.0.0.0:0").and_then(|socket| socket.connect(probe).and_then(|_| socket.local_addr()));
        if let Ok(SocketAddr::V4(address)) = local {
            let [a, b, c, _] = address.ip().octets();
            let target = SocketAddr::new(IpAddr::V4(Ipv4Addr::new(a, b, c, 255)), PORT);
            if !list.contains(&target) {
                list.push(target);
            }
        }
    }
    list
}

fn stop(app: &AppHandle, near: &Near) {
    near.generation.fetch_add(1, Ordering::SeqCst);
    let ids: Vec<String> = near.links.lock().unwrap().keys().cloned().collect();
    for id in ids {
        close(app, near, &id);
    }
    near.dialled.lock().unwrap().clear();
}

fn start(app: &AppHandle, near: &Arc<Near>) {
    stop(app, near);
    let generation = near.generation.load(Ordering::SeqCst);
    let app = app.clone();
    let near = near.clone();
    thread::spawn(move || {
        thread::sleep(Duration::from_millis(1500));
        if near.generation.load(Ordering::SeqCst) != generation {
            return;
        }
        let server = TcpListener::bind("0.0.0.0:0").ok().filter(|s| s.set_nonblocking(true).is_ok());
        let radio = UdpSocket::bind(("0.0.0.0", PORT)).ok().filter(|s| s.set_broadcast(true).is_ok() && s.set_read_timeout(Some(Duration::from_millis(400))).is_ok());
        let (Some(server), Some(radio)) = (server, radio) else {
            emit(&app, json!({ "e": "state", "lan": false, "bt": "none" }));
            return;
        };
        let Ok(port) = server.local_addr().map(|a| a.port()) else { return };
        emit(&app, json!({ "e": "state", "lan": true, "bt": "none" }));
        let mut hasher = RandomState::new().build_hasher();
        hasher.write_u128(Instant::now().elapsed().as_nanos());
        let id = format!("{:016x}{:016x}", hasher.finish(), RandomState::new().build_hasher().finish());
        let beacon = format!("SOKI1 {id} {port}");
        let reply = format!("SOKI1R {id} {port}");
        let mut last: Option<Instant> = None;
        let mut buffer = [0u8; 128];
        while near.generation.load(Ordering::SeqCst) == generation {
            if last.map_or(true, |at| at.elapsed() > Duration::from_secs(3)) {
                last = Some(Instant::now());
                for target in broadcasts() {
                    let _ = radio.send_to(beacon.as_bytes(), target);
                }
            }
            while let Ok((stream, _)) = server.accept() {
                add(&app, &near, stream, false, None);
            }
            let Ok((count, from)) = radio.recv_from(&mut buffer) else { continue };
            let text = String::from_utf8_lossy(&buffer[..count]);
            let mut parts = text.split(' ');
            let (Some(kind), Some(peer), Some(their)) = (parts.next(), parts.next(), parts.next()) else { continue };
            let Ok(their) = their.parse::<u16>() else { continue };
            if !kind.starts_with("SOKI1") || peer == id {
                continue;
            }
            if kind == "SOKI1" {
                let _ = radio.send_to(reply.as_bytes(), from);
            }
            if id.as_str() > peer || !near.dialled.lock().unwrap().insert(peer.to_string()) {
                continue;
            }
            let (app, near, peer) = (app.clone(), near.clone(), peer.to_string());
            thread::spawn(move || match TcpStream::connect_timeout(&SocketAddr::new(from.ip(), their), Duration::from_secs(4)) {
                Ok(stream) => add(&app, &near, stream, true, Some(peer)),
                Err(_) => {
                    near.dialled.lock().unwrap().remove(&peer);
                }
            });
        }
    });
}

pub fn run(app: &AppHandle, near: &Arc<Near>, op: &str) {
    let Ok(op) = serde_json::from_str::<Value>(op) else { return };
    let text = |key: &str| op.get(key).and_then(Value::as_str).unwrap_or_default();
    match text("op") {
        "start" => start(app, near),
        "stop" => stop(app, near),
        "close" => close(app, near, text("link")),
        "send" => {
            if let Some(link) = near.links.lock().unwrap().get(text("link")) {
                let _ = link.out.send(text("line").to_string());
            }
        }
        _ => {}
    }
}

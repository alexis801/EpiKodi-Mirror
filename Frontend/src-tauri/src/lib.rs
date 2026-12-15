use std::io::{Read, Write};
use std::net::{SocketAddr, TcpListener, TcpStream};
use std::sync::Mutex;
use std::thread;
use std::time::{Duration, Instant};

use tauri::{Emitter, Manager};
use tauri_plugin_shell::process::{CommandChild, CommandEvent};
use tauri_plugin_shell::ShellExt;

struct BackendProcess {
    child: Mutex<Option<CommandChild>>,
    base_url: String,
    port: u16,
    shutdown_token: String,
}

#[tauri::command]
fn backend_url(backend: tauri::State<'_, BackendProcess>) -> String {
    backend.base_url.clone()
}

fn available_port() -> Result<u16, Box<dyn std::error::Error>> {
    let listener = TcpListener::bind("127.0.0.1:0")?;
    Ok(listener.local_addr()?.port())
}

fn shutdown_token() -> Result<String, std::io::Error> {
    let mut random = [0u8; 32];
    std::fs::File::open("/dev/urandom")?.read_exact(&mut random)?;
    Ok(random.iter().map(|byte| format!("{byte:02x}")).collect())
}

fn request(port: u16, method: &str, path: &str, token: Option<&str>) -> std::io::Result<String> {
    let address = SocketAddr::from(([127, 0, 0, 1], port));
    let mut stream = TcpStream::connect_timeout(&address, Duration::from_millis(300))?;
    stream.set_read_timeout(Some(Duration::from_millis(300)))?;
    let authorization = token
        .map(|value| format!("Authorization: Bearer {value}\r\n"))
        .unwrap_or_default();
    write!(
        stream,
        "{method} {path} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\n{authorization}Connection: close\r\nContent-Length: 0\r\n\r\n"
    )?;
    let mut response = String::new();
    stream.read_to_string(&mut response)?;
    Ok(response)
}

fn wait_for_backend(port: u16) -> Result<(), String> {
    let deadline = Instant::now() + Duration::from_secs(15);
    while Instant::now() < deadline {
        if let Ok(response) = request(port, "GET", "/api/health", None) {
            if response.starts_with("HTTP/1.1 200") && response.contains("\"status\":\"ok\"") {
                return Ok(());
            }
        }
        thread::sleep(Duration::from_millis(200));
    }
    Err("Vidora backend did not become healthy within 15 seconds".to_owned())
}

fn stop_backend(backend: &BackendProcess) {
    let _ = request(
        backend.port,
        "POST",
        "/internal/shutdown",
        Some(&backend.shutdown_token),
    );
    thread::sleep(Duration::from_millis(500));
    if let Ok(mut child) = backend.child.lock() {
        if let Some(child) = child.take() {
            let _ = child.kill();
        }
    }
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![backend_url])
        .setup(|app| {
            let port = available_port()?;
            let token = shutdown_token()?;
            let (events, child) = app
                .shell()
                .sidecar("vidora-backend")?
                .env("PORT", port.to_string())
                .env("VIDORA_SHUTDOWN_TOKEN", token.clone())
                .kill_on_drop(true)
                .spawn()?;
            let app_handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                let mut events = events;
                while let Some(event) = events.recv().await {
                    if let CommandEvent::Terminated(_) = event {
                        let _ = app_handle.emit("backend-stopped", ());
                        break;
                    }
                }
            });

            let backend = BackendProcess {
                child: Mutex::new(Some(child)),
                base_url: format!("http://127.0.0.1:{port}"),
                port,
                shutdown_token: token,
            };
            wait_for_backend(port).map_err(std::io::Error::other)?;
            app.manage(backend);
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building Vidora")
        .run(|app, event| {
            if let tauri::RunEvent::Exit = event {
                stop_backend(&app.state::<BackendProcess>());
            }
        });
}

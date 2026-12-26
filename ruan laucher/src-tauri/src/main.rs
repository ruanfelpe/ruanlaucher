#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use std::{path::Path, process::Command};

#[tauri::command]
fn launch_game(path: String) -> Result<(), String> {
    let file = Path::new(&path);
    let is_exe = file.extension().is_some_and(|e| e.eq_ignore_ascii_case("exe"));
    if !is_exe || !file.is_file() {
        return Err("arquivo .exe não encontrado. Use Localizar.".into());
    }
    let mut cmd = Command::new(file);
    if let Some(dir) = file.parent() {
        cmd.current_dir(dir);
    }
    cmd.spawn().map(|_| ()).map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_sql::Builder::default().build())
        .invoke_handler(tauri::generate_handler![launch_game])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o RUAN GAME HUB");
}

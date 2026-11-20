#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod storage;
use storage::{Store, Snapshot, MAX_BYTES};
use tauri::Manager;
use std::io::Write;

#[tauri::command]
fn read_workspace(store: tauri::State<'_, Store>) -> Result<Snapshot, String> { store.read() }
#[tauri::command]
fn save_workspace(store: tauri::State<'_, Store>, json: String, expected_revision: i64) -> Result<i64,String> { store.save(&json,expected_revision) }

#[tauri::command]
async fn export_backup(json: String, suggested_name: String) -> Result<Option<String>,String> {
    if json.len()>MAX_BYTES { return Err("Bản sao lưu vượt quá 15 MB.".into()); }
    tauri::async_runtime::spawn_blocking(move || {
        let selected=rfd::FileDialog::new().set_title("Xuất bản sao lưu KTASKS").add_filter("KTASKS JSON", &["json"]).set_file_name(&suggested_name).save_file();
        if let Some(path)=selected {
            let nonce=std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_err(|e|e.to_string())?.as_nanos();
            let temporary=path.with_file_name(format!(".mynote-{}-{nonce}.tmp",std::process::id()));
            let mut file=std::fs::OpenOptions::new().write(true).create_new(true).open(&temporary).map_err(|e|e.to_string())?;
            file.write_all(json.as_bytes()).map_err(|e|e.to_string())?;
            file.sync_all().map_err(|e|e.to_string())?;
            drop(file);
            std::fs::rename(&temporary,&path).map_err(|e|e.to_string())?;
            Ok(Some(path.to_string_lossy().to_string()))
        } else { Ok(None) }
    }).await.map_err(|e|e.to_string())?
}
#[tauri::command]
async fn import_backup() -> Result<Option<String>,String> {
    tauri::async_runtime::spawn_blocking(|| {
        if let Some(path)=rfd::FileDialog::new().set_title("Nhập bản sao lưu KTASKS").add_filter("KTASKS JSON", &["json"]).pick_file() {
            if std::fs::metadata(&path).map_err(|e|e.to_string())?.len()>MAX_BYTES as u64 { return Err("Tệp quá lớn. Giới hạn 15 MB.".into()); }
            Ok(Some(std::fs::read_to_string(path).map_err(|e|e.to_string())?))
        } else { Ok(None) }
    }).await.map_err(|e|e.to_string())?
}
fn main() {
    // Automated QA uses its own SQLite and WebView profile; normal launches keep the existing AppData location.
    let qa_directory = std::env::var_os("MYNOTE_QA_DATA_DIR").map(std::path::PathBuf::from).filter(|path| path.is_absolute());
    let mut context = tauri::generate_context!();
    if qa_directory.is_some() {
        for window in &mut context.config_mut().app.windows { window.create = false; }
    }
    let builder = tauri::Builder::default();
    let builder = if qa_directory.is_none() {
        builder.plugin(tauri_plugin_single_instance::init(|app,_,_| { if let Some(window)=app.get_webview_window("main") { let _=window.unminimize();let _=window.set_focus(); } }))
    } else { builder };
    let result=builder
        .setup(move |app| {
            let directory = match &qa_directory { Some(path) => path.clone(), None => app.path().app_data_dir()? };
            let store=Store::open(&directory.join("mynote.sqlite3")).map_err(std::io::Error::other)?;
            app.manage(store);
            if let Some(path) = &qa_directory {
                let config = app.config().app.windows[0].clone();
                tauri::WebviewWindowBuilder::from_config(app, &config)?.data_directory(path.join("webview")).build()?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![read_workspace,save_workspace,export_backup,import_backup])
        .run(context);
    if let Err(error)=result { rfd::MessageDialog::new().set_title("Không thể mở KTASKS").set_description(format!("Không thể mở ứng dụng hoặc dữ liệu SQLite. Dữ liệu không bị đặt lại.\n\n{error}")).set_level(rfd::MessageLevel::Error).show(); }
}

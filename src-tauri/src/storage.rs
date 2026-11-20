use rusqlite::{params, Connection, TransactionBehavior};
use serde::Serialize;
use std::{path::{Path, PathBuf}, sync::Mutex, time::{SystemTime, UNIX_EPOCH}};

pub const MAX_BYTES: usize = 15 * 1024 * 1024;
pub struct Store { pub connection: Mutex<Connection>, pub path: PathBuf }
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Snapshot { pub json: Option<String>, pub revision: i64, pub database_path: String }

impl Store {
    pub fn open(path: &Path) -> Result<Self, String> {
        if let Some(parent) = path.parent() { std::fs::create_dir_all(parent).map_err(|e| e.to_string())?; }
        let connection = Connection::open(path).map_err(|e| e.to_string())?;
        connection.busy_timeout(std::time::Duration::from_secs(5)).map_err(|e| e.to_string())?;
        connection.execute_batch("PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL;
            CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY CHECK(id=1), json TEXT, revision INTEGER NOT NULL DEFAULT 0);
            INSERT OR IGNORE INTO workspace(id, json, revision) VALUES(1, NULL, 0);
            CREATE TABLE IF NOT EXISTS workspace_history (revision INTEGER PRIMARY KEY, json TEXT NOT NULL, saved_at INTEGER NOT NULL);
            PRAGMA user_version=1;").map_err(|e| e.to_string())?;
        Ok(Self { connection: Mutex::new(connection), path: path.to_path_buf() })
    }
    pub fn read(&self) -> Result<Snapshot, String> {
        let connection = self.connection.lock().map_err(|e| e.to_string())?;
        let (json, revision) = connection.query_row("SELECT json, revision FROM workspace WHERE id=1", [], |r| Ok((r.get(0)?, r.get(1)?))).map_err(|e| e.to_string())?;
        Ok(Snapshot { json, revision, database_path: self.path.to_string_lossy().to_string() })
    }
    pub fn save(&self, json: &str, expected: i64) -> Result<i64, String> {
        validate_payload(json)?;
        let mut connection = self.connection.lock().map_err(|e| e.to_string())?;
        let transaction = connection.transaction_with_behavior(TransactionBehavior::Immediate).map_err(|e| e.to_string())?;
        let (previous, revision): (Option<String>, i64) = transaction.query_row("SELECT json, revision FROM workspace WHERE id=1", [], |r| Ok((r.get(0)?,r.get(1)?))).map_err(|e|e.to_string())?;
        if revision != expected { return Err("Dữ liệu đã thay đổi ở một phiên khác. Hãy xuất sao lưu rồi mở lại ứng dụng.".into()); }
        if previous.as_deref() == Some(json) { return Ok(revision); }
        if let Some(previous) = previous {
            let now = SystemTime::now().duration_since(UNIX_EPOCH).map_err(|e|e.to_string())?.as_millis() as i64;
            transaction.execute("INSERT INTO workspace_history(revision,json,saved_at) VALUES(?1,?2,?3)", params![revision, previous, now]).map_err(|e|e.to_string())?;
        }
        transaction.execute("UPDATE workspace SET json=?1, revision=?2 WHERE id=1", params![json, revision+1]).map_err(|e|e.to_string())?;
        transaction.execute("DELETE FROM workspace_history WHERE revision NOT IN (SELECT revision FROM workspace_history ORDER BY revision DESC LIMIT 20)", []).map_err(|e|e.to_string())?;
        transaction.commit().map_err(|e|e.to_string())?;
        Ok(revision+1)
    }
}
fn validate_payload(json: &str) -> Result<(), String> {
    if json.len() > MAX_BYTES { return Err("Dữ liệu vượt quá 15 MB. Hãy xuất bản sao lưu.".into()); }
    let value: serde_json::Value = serde_json::from_str(json).map_err(|_| "Dữ liệu JSON không hợp lệ.")?;
    if value.get("version").and_then(|v|v.as_u64()) != Some(1)
        || !value.get("projects").is_some_and(|v|v.is_array())
        || !value.get("tasks").is_some_and(|v|v.is_array())
        || !value.get("statusColors").is_some_and(|v|v.is_object())
        || !value.get("demo").is_some_and(|v|v.is_boolean()) {
        return Err("Dữ liệu không đúng định dạng KTASKS.".into());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    fn payload(label: &str) -> String { serde_json::json!({"version":1,"projects":[],"tasks":[],"statusColors":{},"demo":false,"test":label}).to_string() }
    #[test] fn survives_reopen_and_rejects_stale_writes() {
        let dir = tempfile::tempdir().unwrap(); let path=dir.path().join("test.sqlite3");
        { let store=Store::open(&path).unwrap(); assert!(store.read().unwrap().json.is_none()); assert_eq!(store.save(&payload("original"),0).unwrap(),1); }
        let store=Store::open(&path).unwrap(); assert_eq!(store.read().unwrap().json.unwrap(),payload("original"));
        assert!(store.save(&payload("stale"),0).is_err()); assert_eq!(store.read().unwrap().json.unwrap(),payload("original"));
        assert_eq!(store.save(&payload("original"),1).unwrap(),1);
    }
    #[test] fn invalid_save_does_not_destroy_existing_data() {
        let dir=tempfile::tempdir().unwrap();let store=Store::open(&dir.path().join("test.sqlite3")).unwrap();
        store.save(&payload("safe"),0).unwrap();
        for bad in ["{broken", "{}", "[]"] { assert!(store.save(bad,1).is_err()); }
        assert_eq!(store.read().unwrap().json.unwrap(),payload("safe"));
    }
    #[test] fn keeps_bounded_recoverable_history() {
        let dir=tempfile::tempdir().unwrap();let store=Store::open(&dir.path().join("test.sqlite3")).unwrap();
        for i in 0..25 { store.save(&payload(&i.to_string()),i).unwrap(); }
        let connection=store.connection.lock().unwrap();
        let count:i64=connection.query_row("SELECT count(*) FROM workspace_history",[],|r|r.get(0)).unwrap();assert_eq!(count,20);
        let previous:String=connection.query_row("SELECT json FROM workspace_history ORDER BY revision DESC LIMIT 1",[],|r|r.get(0)).unwrap();assert_eq!(previous,payload("23"));
    }
}

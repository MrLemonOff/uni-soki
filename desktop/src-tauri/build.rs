fn main() {
    println!("cargo:rerun-if-env-changed=SOKI_SITE_URL");
    let manifest = tauri_build::AppManifest::new().commands(&["theme", "nav", "retry", "get_state", "near"]);
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(manifest)).expect("tauri build");
}

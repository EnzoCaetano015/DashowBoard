mod github;
mod health_check;
mod railway;
mod sqlite_transaction;
mod supabase;
mod vercel;

use github::client::GitHubClient;
use github::commands::{
    obter_conexoes_github, obter_repositorios_github, remover_conexao_github,
    salvar_conexao_github, testar_conexao_github,
};
use health_check::verificar_health_check_projeto;
use railway::client::RailwayClient;
use railway::commands::{
    obter_conexao_railway, obter_projetos_railway, remover_conexao_railway, salvar_conexao_railway,
    testar_conexao_railway,
};
use sqlite_transaction::executar_transacao_sqlite;
use supabase::client::SupabaseClient;
use supabase::commands::{
    obter_conexao_supabase, obter_projetos_supabase, remover_conexao_supabase,
    salvar_conexao_supabase, testar_conexao_supabase,
};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager, WindowEvent,
};
use vercel::client::VercelClient;
use vercel::commands::{
    obter_conexao_vercel, obter_projetos_vercel, remover_conexao_vercel, salvar_conexao_vercel,
    testar_conexao_vercel,
};

fn mostrar_janela(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::new().build())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .setup(|app| {
            std::fs::create_dir_all(app.path().app_config_dir()?)?;

            let abrir = MenuItem::with_id(app, "abrir", "Open DashowBoard", true, None::<&str>)?;
            let sair = MenuItem::with_id(app, "sair", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&abrir, &sair])?;
            let icon = app.default_window_icon().cloned().ok_or_else(|| {
                std::io::Error::new(
                    std::io::ErrorKind::NotFound,
                    "Default DashowBoard icon not found.",
                )
            })?;

            TrayIconBuilder::new()
                .icon(icon)
                .tooltip("DashowBoard")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id().as_ref() {
                    "abrir" => mostrar_janela(app),
                    "sair" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        mostrar_janela(tray.app_handle());
                    }
                })
                .build(app)?;

            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() == "main" {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .manage(GitHubClient::new())
        .manage(RailwayClient::new())
        .manage(SupabaseClient::new())
        .manage(VercelClient::new())
        .invoke_handler(tauri::generate_handler![
            salvar_conexao_github,
            obter_conexoes_github,
            testar_conexao_github,
            remover_conexao_github,
            obter_repositorios_github,
            salvar_conexao_railway,
            obter_conexao_railway,
            testar_conexao_railway,
            remover_conexao_railway,
            obter_projetos_railway,
            salvar_conexao_vercel,
            obter_conexao_vercel,
            testar_conexao_vercel,
            remover_conexao_vercel,
            obter_projetos_vercel,
            salvar_conexao_supabase,
            obter_conexao_supabase,
            testar_conexao_supabase,
            remover_conexao_supabase,
            obter_projetos_supabase,
            verificar_health_check_projeto,
            executar_transacao_sqlite,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

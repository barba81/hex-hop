use tauri::WebviewWindow;
#[cfg(target_os = "macos")]
use window_vibrancy::LiquidGlassOptions;
#[cfg(target_os = "macos")]
use window_vibrancy::NSGlassEffectViewStyle;
#[cfg(target_os = "macos")]
use window_vibrancy::NSVisualEffectMaterial;
#[cfg(target_os = "windows")]
use window_vibrancy::apply_acrylic;
#[cfg(target_os = "macos")]
use window_vibrancy::apply_liquid_glass;
#[cfg(target_os = "macos")]
use window_vibrancy::apply_vibrancy;

pub fn transparent_background(window: WebviewWindow) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        apply_vibrancy(&window, NSVisualEffectMaterial::HudWindow, None, Some(16.0))
            .expect("Unsupported platform! 'apply_vibrancy' is only supported on macOS");

        let glass = LiquidGlassOptions::new(NSGlassEffectViewStyle::Clear).radius(26.0);
        if let Err(error) = apply_liquid_glass(&window, glass) {
            eprintln!("Liquid glass not applied: {error}");
        }
    }

    #[cfg(target_os = "windows")]
    apply_acrylic(&window, Some((18, 18, 18, 125)))
        .expect("Unsupported platform! 'apply_blur' is only supported on Windows");

    Ok(())
}

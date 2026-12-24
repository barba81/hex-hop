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

/// Makes the window see-through. It is only decoration, so a failure is logged and the app still starts.
pub fn transparent_background(window: &WebviewWindow) {
    #[cfg(target_os = "macos")]
    {
        if let Err(error) =
            apply_vibrancy(window, NSVisualEffectMaterial::HudWindow, None, Some(16.0))
        {
            eprintln!("Vibrancy not applied: {error}");
        }

        let glass = LiquidGlassOptions::new(NSGlassEffectViewStyle::Clear).radius(26.0);
        if let Err(error) = apply_liquid_glass(window, glass) {
            eprintln!("Liquid glass not applied: {error}");
        }
    }

    #[cfg(target_os = "windows")]
    if let Err(error) = apply_acrylic(window, Some((18, 18, 18, 125))) {
        eprintln!("Acrylic not applied: {error}");
    }
}

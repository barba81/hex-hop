fn main() {
    // Rebuild when the database name or a migration changes: both are built into the app.
    println!("cargo:rerun-if-changed=.env");
    println!("cargo:rerun-if-changed=migrations");

    // Read from the file, not the shell, so another project's variables can't change it.
    let database_name = dotenvy::from_path_iter(".env")
        .expect("src-tauri/.env is missing")
        .filter_map(Result::ok)
        .find_map(|(key, value)| (key == "DATABASE_NAME").then_some(value))
        .expect("DATABASE_NAME is missing in src-tauri/.env");
    println!("cargo:rustc-env=DATABASE_NAME={database_name}");

    tauri_build::build()
}

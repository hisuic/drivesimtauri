mod physics;

use physics::{get_car_params, get_course_params, InputState, PhysicsEngine, VehicleState, ENGINE};

#[tauri::command]
fn init_vehicle(car_type: String, course_type: String, x: f64, y: f64) {
    let car = get_car_params(&car_type);
    let course = get_course_params(&course_type);
    let engine = PhysicsEngine::new(car, course, x, y);
    *ENGINE.lock().unwrap() = Some(engine);
}

#[tauri::command]
fn physics_tick(input: InputState, dt: f64) -> Result<VehicleState, String> {
    let mut guard = ENGINE.lock().map_err(|e| e.to_string())?;
    let engine = guard.as_mut().ok_or("Physics engine not initialized")?;
    Ok(engine.tick(&input, dt))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![init_vehicle, physics_tick])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

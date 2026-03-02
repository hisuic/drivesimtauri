# Driving Simulator

Rust + Tauri v2 + Three.js で作ったLinuxデスクトップ向け3Dドライビングシミュレーター。

## 技術スタック

| レイヤー | 技術 |
|---|---|
| デスクトップフレーム | Tauri v2 |
| バックエンド (物理演算) | Rust |
| フロントエンド | TypeScript + Three.js |
| バンドラー | Vite |

## 機能

- **3種類の車** — 走行特性が異なる
- **3種類のコース** — 摩擦係数が異なる路面
- **物理演算** (Rust側) — 慣性・摩擦・ドリフト・コース境界
- **3人称カメラ** — 車を追従するスムーズなカメラ
- **HUD** — 速度メーター・ミニマップ
- **選択メニュー** — 車とコースをゲーム開始前に選択

## 車種

| 車種 | 最高速度 | 加速 | グリップ | 特徴 |
|---|---|---|---|---|
| セダン | 180 km/h | ★★☆ | ★★★ | バランス型・安定した走行 |
| スポーツカー | 240 km/h | ★★★ | ★★☆ | 高速だがドリフトしやすい |
| SUV | 140 km/h | ★☆☆ | ★★★ | 遅いが非常に安定 |

## コース

| コース | 摩擦係数 | 特徴 |
|---|---|---|
| 草原 (Meadow) | 高 | 緑の平原、グリップ良好 |
| 砂漠 (Desert) | 中 | 砂地、滑りやすい |
| 雪原 (Snow) | 低 | 氷、非常に滑る |

## 操作方法

| キー | アクション |
|---|---|
| `W` / `↑` | アクセル |
| `S` / `↓` | ブレーキ・バック |
| `A` / `←` | 左ステアリング |
| `D` / `→` | 右ステアリング |
| `ESC` | メニューに戻る |

## 必要要件

- [Rust](https://www.rust-lang.org/) (1.77.2 以上)
- [Node.js](https://nodejs.org/) (v18 以上)
- Tauri v2 の Linux 依存パッケージ

### Linux 依存パッケージ (Arch Linux)

```bash
sudo pacman -S webkit2gtk-4.1 gtk3 libayatana-appindicator
```

### Linux 依存パッケージ (Ubuntu / Debian)

```bash
sudo apt install libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev
```

## セットアップ

```bash
# 依存パッケージのインストール
npm install
```

## 起動

```bash
npm run tauri dev
```

初回起動時はRustの依存クレートをすべてコンパイルするため数分かかります。2回目以降はキャッシュが効くため高速です。

## ビルド (リリース)

```bash
npm run tauri build
```

成果物は `src-tauri/target/release/bundle/` に生成されます。

## プロジェクト構成

```
drivesimtauri/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── src/
│   ├── main.ts        # エントリーポイント
│   ├── types.ts       # 型定義・車/コース定数
│   ├── scene.ts       # Three.js シーン・コース描画
│   ├── car.ts         # 車の3Dモデル・カメラ追従
│   ├── input.ts       # キーボード入力管理
│   ├── menu.ts        # 車/コース選択メニュー
│   ├── game.ts        # ゲームループ・Tauriブリッジ
│   └── hud.ts         # 速度メーター・ミニマップ
└── src-tauri/
    ├── Cargo.toml
    ├── tauri.conf.json
    └── src/
        ├── main.rs
        ├── lib.rs      # Tauriコマンド定義
        └── physics.rs  # 物理演算エンジン
```

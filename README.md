# Blunderify

<img src="assets/logo.png" width="120" alt="Blunderify">

<img src="docs/screenshot.png" width="900" alt="Blunderify Screenshot">

* **[English](#en)**
  * [Features](#en-1)
  * [Requirements](#en-2)
  * [Build and run](#en-3)
  * [Usage](#en-4)
  * [Your data](#en-5)
  * [Note](#en-6)
* **[Deutsch](#de)**
  * [Features](#de-1)
  * [Voraussetzungen](#de-2)
  * [Bauen und starten](#de-3)
  * [Bedienung](#de-4)
  * [Deine Daten](#de-5)
  * [Hinweis](#de-6)
* **[Español](#es)**
  * [Funciones](#es-1)
  * [Requisitos](#es-2)
  * [Compilar y ejecutar](#es-3)
  * [Uso](#es-4)
  * [Tus datos](#es-5)
  * [Nota](#es-6)
* **[Français](#fr)**
  * [Fonctionnalités](#fr-1)
  * [Prérequis](#fr-2)
  * [Compiler et lancer](#fr-3)
  * [Utilisation](#fr-4)
  * [Tes données](#fr-5)
  * [Remarque](#fr-6)
* **[中文](#zh)**
  * [功能](#zh-1)
  * [系统要求](#zh-2)
  * [构建与运行](#zh-3)
  * [使用方法](#zh-4)
  * [你的数据](#zh-5)
  * [说明](#zh-6)
* **[日本語](#ja)**
  * [機能](#ja-1)
  * [動作環境](#ja-2)
  * [ビルドと実行](#ja-3)
  * [使い方](#ja-4)
  * [データについて](#ja-5)
  * [注意](#ja-6)

---

<a id="en"></a>

## English

Blunderify is a Windows app that analyses your finished chess.com games with Stockfish. You type in your chess.com name, pick a game and see for every move what was better and why. Then it builds exercises from your own mistakes.

<a id="en-1"></a>

### Features

* Load games with just your chess.com name, no password and no subscription
* Five best alternatives for every move with full lines to click through
* Explanation in plain words: hanging piece, fork, pin, missed mate, king safety and more
* Game tape: height is your winning chance, width is your thinking time
* Free board: try your own moves and Stockfish rates them live
* Weak spots: shows over many games what costs you the most
* Replay your own mistakes as puzzles
* Practice games against an opponent that aims at exactly your weak spot
* 6 languages: German, English, Spanish, French, Chinese and Japanese

<a id="en-2"></a>

### Requirements

* Windows 10 or 11 (64 bit)
* Internet to load games, the analysis itself runs on your PC
* Node.js 20 or newer (only for building)

<a id="en-3"></a>

### Build and run

Download Stockfish 17.1 (`stockfish-windows-x86-64-sse41-popcnt.zip`) from the official Stockfish releases and put the exe into `engine/win/stockfish.exe`. Then:

```
npm install
npm start
npm run build
```

<a id="en-4"></a>

### Usage

| Action | How |
| --- | --- |
| Next or previous move | Arrow keys or click on the tape |
| Jump to your next mistake | **N** or the button under the move list |
| Flip board | **F** |
| Try your own move | Drag a piece on the board |
| Full screen | **F11** or the button in the title bar |
| Language, depth and processor | Gear icon |

<a id="en-5"></a>

### Your data

* Everything is stored locally in `%AppData%\blunderify`
* Blunderify only reads public data from the official chess.com API
* Only finished games are loaded, it does not help during a running game

<a id="en-6"></a>

### Note

**Open source hobby project.** You may use, change and share the code for free. If you publish a changed version, it has to stay open source too (GPLv3 or later).

Blunderify is not affiliated with chess.com. Engine: Stockfish 17.1 (GPLv3). Openings: Lichess (CC0). Pieces: Colin Burnett (CC BY SA 3.0).

[↑ Top](#blunderify)

---

<a id="de"></a>

## Deutsch

Blunderify ist eine Windows App, die deine beendeten chess.com Partien mit Stockfish analysiert. Du gibst deinen chess.com Namen ein, suchst dir eine Partie aus und siehst zu jedem Zug, was besser war und warum. Danach baut sie aus deinen eigenen Fehlern Übungen.

<a id="de-1"></a>

### Features

* Partien laden nur mit deinem chess.com Namen, ohne Passwort und ohne Abo
* Die fünf besten Alternativen zu jedem Zug mit kompletten Varianten zum Durchklicken
* Erklärung in normalen Worten: hängende Figur, Gabel, Fesselung, verpasstes Matt, Königssicherheit und mehr
* Partieband: Höhe ist deine Gewinnchance, Breite deine Bedenkzeit
* Freies Brett: eigene Züge ausprobieren und Stockfish bewertet live mit
* Schwächen: zeigt über viele Partien, was dich am meisten kostet
* Eigene Fehler als Aufgaben nochmal spielen
* Übungspartien gegen einen Gegner, der genau auf deine Schwäche zielt
* 6 Sprachen: Deutsch, Englisch, Spanisch, Französisch, Chinesisch und Japanisch

<a id="de-2"></a>

### Voraussetzungen

* Windows 10 oder 11 (64 Bit)
* Internet zum Laden der Partien, die Analyse selbst läuft auf deinem PC
* Node.js 20 oder neuer (nur zum Bauen)

<a id="de-3"></a>

### Bauen und starten

Lade Stockfish 17.1 (`stockfish-windows-x86-64-sse41-popcnt.zip`) von den offiziellen Stockfish Releases und leg die Exe als `engine/win/stockfish.exe` ab. Danach:

```
npm install
npm start
npm run build
```

<a id="de-4"></a>

### Bedienung

| Aktion | So geht's |
| --- | --- |
| Zug vor oder zurück | Pfeiltasten oder Klick aufs Partieband |
| Zum nächsten eigenen Fehler | **N** oder der Button unter der Zugliste |
| Brett drehen | **F** |
| Eigenen Zug probieren | Figur auf dem Brett ziehen |
| Vollbild | **F11** oder der Button in der Titelleiste |
| Sprache, Tiefe und Prozessor | Zahnrad |

<a id="de-5"></a>

### Deine Daten

* Alles wird lokal in `%AppData%\blunderify` gespeichert
* Blunderify liest nur öffentliche Daten aus der offiziellen chess.com API
* Es werden nur beendete Partien geladen, in einer laufenden Partie hilft die App nicht

<a id="de-6"></a>

### Hinweis

**Open Source Hobbyprojekt.** Du darfst den Code kostenlos nutzen, ändern und weitergeben. Wenn du eine geänderte Version veröffentlichst, muss sie auch Open Source bleiben (GPLv3 oder neuer).

Blunderify gehört nicht zu chess.com. Engine: Stockfish 17.1 (GPLv3). Eröffnungen: Lichess (CC0). Figuren: Colin Burnett (CC BY SA 3.0).

[↑ Nach oben](#blunderify)

---

<a id="es"></a>

## Español

Blunderify es una app de Windows que analiza tus partidas terminadas de chess.com con Stockfish. Escribes tu nombre de chess.com, eliges una partida y ves en cada jugada qué era mejor y por qué. Después crea ejercicios con tus propios errores.

<a id="es-1"></a>

### Funciones

* Carga partidas solo con tu nombre de chess.com, sin contraseña ni suscripción
* Las cinco mejores alternativas de cada jugada con variantes completas
* Explicación con palabras normales: pieza colgada, horquilla, clavada, mate no visto, seguridad del rey y más
* Cinta de la partida: la altura es tu opción de ganar, la anchura es tu tiempo
* Tablero libre: prueba tus jugadas y Stockfish las valora en directo
* Debilidades: muestra en muchas partidas qué te cuesta más
* Repite tus errores como ejercicios
* Partidas de práctica contra un rival que apunta justo a tu debilidad
* 6 idiomas: alemán, inglés, español, francés, chino y japonés

<a id="es-2"></a>

### Requisitos

* Windows 10 u 11 (64 bits)
* Internet para cargar partidas, el análisis se hace en tu PC
* Node.js 20 o superior (solo para compilar)

<a id="es-3"></a>

### Compilar y ejecutar

Descarga Stockfish 17.1 (`stockfish-windows-x86-64-sse41-popcnt.zip`) de las publicaciones oficiales de Stockfish y guarda el exe como `engine/win/stockfish.exe`. Después:

```
npm install
npm start
npm run build
```

<a id="es-4"></a>

### Uso

| Acción | Cómo |
| --- | --- |
| Jugada siguiente o anterior | Flechas o clic en la cinta |
| Ir a tu siguiente error | **N** o el botón bajo la lista |
| Girar tablero | **F** |
| Probar una jugada | Arrastra una pieza |
| Pantalla completa | **F11** o el botón de la barra |
| Idioma, profundidad y procesador | Icono de engranaje |

<a id="es-5"></a>

### Tus datos

* Todo se guarda localmente en `%AppData%\blunderify`
* Blunderify solo lee datos públicos de la API oficial de chess.com
* Solo se cargan partidas terminadas, no ayuda durante una partida

<a id="es-6"></a>

### Nota

**Proyecto personal de código abierto.** Puedes usar, cambiar y compartir el código gratis. Si publicas una versión modificada, también debe ser de código abierto (GPLv3 o posterior).

Blunderify no tiene relación con chess.com. Motor: Stockfish 17.1 (GPLv3). Aperturas: Lichess (CC0). Piezas: Colin Burnett (CC BY SA 3.0).

[↑ Arriba](#blunderify)

---

<a id="fr"></a>

## Français

Blunderify est une application Windows qui analyse tes parties terminées sur chess.com avec Stockfish. Tu entres ton nom chess.com, tu choisis une partie et tu vois pour chaque coup ce qui était mieux et pourquoi. Ensuite elle crée des exercices à partir de tes erreurs.

<a id="fr-1"></a>

### Fonctionnalités

* Charge tes parties avec ton nom chess.com, sans mot de passe ni abonnement
* Les cinq meilleures alternatives à chaque coup avec des variantes complètes
* Explications simples : pièce en prise, fourchette, clouage, mat manqué, sécurité du roi et plus
* Bande de partie : la hauteur est ta chance de gain, la largeur ton temps
* Échiquier libre : essaie tes coups et Stockfish les évalue en direct
* Faiblesses : montre sur plusieurs parties ce qui te coûte le plus
* Rejoue tes erreurs comme exercices
* Parties d'exercice contre un adversaire qui vise ta faiblesse
* 6 langues : allemand, anglais, espagnol, français, chinois et japonais

<a id="fr-2"></a>

### Prérequis

* Windows 10 ou 11 (64 bits)
* Internet pour charger les parties, l'analyse tourne sur ton PC
* Node.js 20 ou plus récent (seulement pour compiler)

<a id="fr-3"></a>

### Compiler et lancer

Télécharge Stockfish 17.1 (`stockfish-windows-x86-64-sse41-popcnt.zip`) depuis les versions officielles de Stockfish et place l'exe dans `engine/win/stockfish.exe`. Ensuite :

```
npm install
npm start
npm run build
```

<a id="fr-4"></a>

### Utilisation

| Action | Comment |
| --- | --- |
| Coup suivant ou précédent | Flèches ou clic sur la bande |
| Aller à ton erreur suivante | **N** ou le bouton sous la liste |
| Retourner l'échiquier | **F** |
| Essayer un coup | Glisse une pièce |
| Plein écran | **F11** ou le bouton de la barre |
| Langue, profondeur et processeur | Icône d'engrenage |

<a id="fr-5"></a>

### Tes données

* Tout est enregistré en local dans `%AppData%\blunderify`
* Blunderify lit seulement les données publiques de l'API officielle de chess.com
* Seules les parties terminées sont chargées, pas d'aide pendant une partie

<a id="fr-6"></a>

### Remarque

**Projet perso open source.** Tu peux utiliser, modifier et partager le code gratuitement. Si tu publies une version modifiée, elle doit aussi rester open source (GPLv3 ou ultérieure).

Blunderify n'a aucun lien avec chess.com. Moteur : Stockfish 17.1 (GPLv3). Ouvertures : Lichess (CC0). Pièces : Colin Burnett (CC BY SA 3.0).

[↑ Haut](#blunderify)

---

<a id="zh"></a>

## 中文

Blunderify 是一款 Windows 应用，用 Stockfish 分析你在 chess.com 上已结束的对局。输入 chess.com 用户名，选择一局，就能看到每一步更好的走法和原因。然后它会用你自己的失误生成练习。

<a id="zh-1"></a>

### 功能

* 只需 chess.com 用户名即可加载对局，无需密码或订阅
* 每一步给出五个最佳选择，变化可点击查看
* 用通俗语言解释：悬子、捉双、牵制、错过杀棋、王的安全等
* 对局带：高度是胜率，宽度是用时
* 自由棋盘：自己走棋，Stockfish 实时评估
* 弱点：从多局中找出最让你吃亏的地方
* 把自己的失误当作题目重做
* 与专门针对你弱点的对手进行练习对局
* 6 种语言：德语、英语、西班牙语、法语、中文和日语

<a id="zh-2"></a>

### 系统要求

* Windows 10 或 11（64 位）
* 加载对局需要网络，分析在你的电脑上运行
* Node.js 20 或更高版本（仅用于构建）

<a id="zh-3"></a>

### 构建与运行

从 Stockfish 官方发布页下载 Stockfish 17.1（`stockfish-windows-x86-64-sse41-popcnt.zip`），将 exe 放到 `engine/win/stockfish.exe`。然后：

```
npm install
npm start
npm run build
```

<a id="zh-4"></a>

### 使用方法

| 操作 | 方法 |
| --- | --- |
| 前进或后退 | 方向键或点击对局带 |
| 跳到下一个失误 | **N** 或走法列表下方按钮 |
| 翻转棋盘 | **F** |
| 尝试自己的走法 | 拖动棋子 |
| 全屏 | **F11** 或标题栏按钮 |
| 语言、深度和处理器 | 齿轮图标 |

<a id="zh-5"></a>

### 你的数据

* 所有数据保存在本地 `%AppData%\blunderify`
* Blunderify 只读取 chess.com 官方 API 的公开数据
* 只加载已结束的对局，不会在对局中提供帮助

<a id="zh-6"></a>

### 说明

**开源爱好项目。** 你可以免费使用、修改和分享代码。若发布修改版本，也必须保持开源（GPLv3 或更高版本）。

Blunderify 与 chess.com 无关。引擎：Stockfish 17.1 (GPLv3)。开局：Lichess (CC0)。棋子：Colin Burnett (CC BY SA 3.0)。

[↑ 返回顶部](#blunderify)

---

<a id="ja"></a>

## 日本語

Blunderify は、chess.com の終了した対局を Stockfish で解析する Windows アプリです。chess.com のユーザー名を入力して対局を選ぶと、各手についてより良い手とその理由が分かります。さらに自分のミスから練習問題を作ります。

<a id="ja-1"></a>

### 機能

* chess.com のユーザー名だけで対局を読み込み、パスワードも課金も不要
* 各手に対する上位 5 手と、クリックできる変化手順
* 分かりやすい説明：浮き駒、フォーク、ピン、詰みの見逃し、キングの安全など
* 対局テープ：高さは勝率、幅は考慮時間
* 自由に駒を動かすと Stockfish がその場で評価
* 弱点：多くの対局から一番損をしている点を表示
* 自分のミスを問題として解き直し
* 弱点を狙ってくる相手との練習対局
* 6 言語：ドイツ語、英語、スペイン語、フランス語、中国語、日本語

<a id="ja-2"></a>

### 動作環境

* Windows 10 または 11（64 ビット）
* 対局の読み込みにはインターネットが必要、解析は PC 上で実行
* Node.js 20 以降（ビルド時のみ）

<a id="ja-3"></a>

### ビルドと実行

Stockfish 公式リリースから Stockfish 17.1（`stockfish-windows-x86-64-sse41-popcnt.zip`）を入手し、exe を `engine/win/stockfish.exe` に置きます。その後：

```
npm install
npm start
npm run build
```

<a id="ja-4"></a>

### 使い方

| 操作 | 方法 |
| --- | --- |
| 次の手、前の手 | 矢印キーまたはテープをクリック |
| 次のミスへ | **N** または手の一覧の下のボタン |
| 盤を反転 | **F** |
| 自分の手を試す | 駒をドラッグ |
| 全画面表示 | **F11** またはタイトルバーのボタン |
| 言語、深さ、プロセッサ | 歯車アイコン |

<a id="ja-5"></a>

### データについて

* すべて `%AppData%\blunderify` にローカル保存
* chess.com 公式 API の公開データだけを読み取ります
* 読み込むのは終了した対局だけで、対局中の補助はしません

<a id="ja-6"></a>

### 注意

**オープンソースの趣味プロジェクトです。** コードは無料で使用、変更、共有できます。変更版を公開する場合も、オープンソースのままにしてください（GPLv3 以降）。

Blunderify は chess.com とは関係ありません。エンジン：Stockfish 17.1 (GPLv3)。定跡：Lichess (CC0)。駒：Colin Burnett (CC BY SA 3.0)。

[↑ トップへ](#blunderify)

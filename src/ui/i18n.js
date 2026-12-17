// Reihenfolge: de, en, es, fr, zh, ja
export const LANGS = {
  de: 'Deutsch',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  zh: '中文',
  ja: '日本語'
};
const order = Object.keys(LANGS);
const S = {
  games: ['Spiele', 'Games', 'Partidas', 'Parties', '对局', '対局'],
  patterns: ['Schwächen', 'Weak spots', 'Debilidades', 'Faiblesses', '弱点', '弱点'],
  training: ['Training', 'Training', 'Entrenamiento', 'Entraînement', '训练', 'トレーニング'],
  settings: ['Einstellungen', 'Settings', 'Ajustes', 'Réglages', '设置', '設定'],
  loginHead: ['Wer spielt?', 'Who is playing?', '¿Quién juega?', 'Qui joue ?', '你是谁？', 'プレイヤーは？'],
  loginSub: [
    'Gib deinen chess.com Namen ein. Ein Passwort brauchst du nicht, deine Partien sind dort öffentlich.',
    'Enter your chess.com name. No password needed, your games are public there.',
    'Escribe tu nombre de chess.com. No hace falta contraseña, tus partidas son públicas.',
    'Entre ton nom chess.com. Pas besoin de mot de passe, tes parties y sont publiques.',
    '输入你的 chess.com 用户名。无需密码，对局在那里是公开的。',
    'chess.com のユーザー名を入力。対局は公開されているのでパスワードは不要です。'
  ],
  username: [
    'chess.com Name',
    'chess.com name',
    'Nombre de chess.com',
    'Nom chess.com',
    'chess.com 用户名',
    'chess.com ユーザー名'
  ],
  loadGames: [
    'Spiele laden',
    'Load games',
    'Cargar partidas',
    'Charger les parties',
    '加载对局',
    '対局を読み込む'
  ],
  loading: ['Lädt…', 'Loading…', 'Cargando…', 'Chargement…', '加载中…', '読み込み中…'],
  switchUser: [
    'Account wechseln',
    'Switch account',
    'Cambiar cuenta',
    'Changer de compte',
    '切换账号',
    'アカウント変更'
  ],
  e_NOT_FOUND: [
    'Diesen Namen gibt es auf chess.com nicht. Schau nach Tippfehlern.',
    'This name does not exist on chess.com. Check the spelling.',
    'Ese nombre no existe en chess.com. Revisa la ortografía.',
    "Ce nom n'existe pas sur chess.com. Vérifie l'orthographe.",
    'chess.com 上没有这个用户名，请检查拼写。',
    'この名前は chess.com に存在しません。綴りを確認してください。'
  ],
  e_OFFLINE: [
    'chess.com ist nicht erreichbar. Prüf dein Internet und versuch es nochmal.',
    'chess.com cannot be reached. Check your connection and try again.',
    'No se puede acceder a chess.com. Revisa tu conexión e inténtalo otra vez.',
    'chess.com est injoignable. Vérifie ta connexion et réessaie.',
    '无法连接 chess.com，请检查网络后重试。',
    'chess.com に接続できません。通信を確認してもう一度お試しください。'
  ],
  e_RATE: [
    'chess.com bremst gerade die Anfragen. Warte eine Minute.',
    'chess.com is limiting requests right now. Wait a minute.',
    'chess.com está limitando las consultas. Espera un minuto.',
    'chess.com limite les requêtes. Attends une minute.',
    'chess.com 正在限制请求，请稍等一分钟。',
    'chess.com がリクエストを制限中です。1分ほどお待ちください。'
  ],
  e_ENGINE: [
    'Die Engine startet nicht. Schau, ob dein Virenscanner stockfish.exe blockiert.',
    'The engine does not start. Check whether your antivirus blocks stockfish.exe.',
    'El motor no arranca. Mira si tu antivirus bloquea stockfish.exe.',
    'Le moteur ne démarre pas. Regarde si ton antivirus bloque stockfish.exe.',
    '引擎无法启动。请检查杀毒软件是否拦截了 stockfish.exe。',
    'エンジンが起動しません。ウイルス対策ソフトが stockfish.exe を止めていないか確認してください。'
  ],
  e_PGN: [
    'Diese PGN lässt sich nicht lesen. Kopier sie nochmal komplett.',
    'This PGN cannot be read. Copy the whole text again.',
    'No se puede leer este PGN. Cópialo entero otra vez.',
    'Ce PGN est illisible. Copie le texte entier à nouveau.',
    '无法读取此 PGN，请重新完整复制。',
    'この PGN は読めません。全文をもう一度コピーしてください。'
  ],
  e_X: [
    'Das hat nicht geklappt ({x}). Versuch es nochmal.',
    'That did not work ({x}). Try again.',
    'No ha funcionado ({x}). Inténtalo otra vez.',
    "Ça n'a pas marché ({x}). Réessaie.",
    '操作失败（{x}），请重试。',
    'うまくいきませんでした（{x}）。もう一度お試しください。'
  ],
  all: ['Alle', 'All', 'Todas', 'Toutes', '全部', 'すべて'],
  bullet: ['Bullet', 'Bullet', 'Bullet', 'Bullet', '子弹棋', 'バレット'],
  blitz: ['Blitz', 'Blitz', 'Blitz', 'Blitz', '闪电棋', 'ブリッツ'],
  rapid: ['Rapid', 'Rapid', 'Rápidas', 'Rapide', '快棋', 'ラピッド'],
  daily: ['Täglich', 'Daily', 'Diarias', 'Journalier', '每日', 'デイリー'],
  pgn: ['PGN', 'PGN', 'PGN', 'PGN', 'PGN', 'PGN'],
  win: ['Sieg', 'Win', 'Victoria', 'Victoire', '胜', '勝ち'],
  loss: ['Niederlage', 'Loss', 'Derrota', 'Défaite', '负', '負け'],
  draw: ['Remis', 'Draw', 'Tablas', 'Nulle', '和', '引き分け'],
  opponent: ['Gegner', 'Opponent', 'Rival', 'Adversaire', '对手', '相手'],
  opening: ['Eröffnung', 'Opening', 'Apertura', 'Ouverture', '开局', 'オープニング'],
  accuracy: ['Genauigkeit', 'Accuracy', 'Precisión', 'Précision', '准确率', '精度'],
  date: ['Datum', 'Date', 'Fecha', 'Date', '日期', '日付'],
  movesN: ['Züge', 'Moves', 'Jugadas', 'Coups', '步数', '手数'],
  mode: ['Modus', 'Mode', 'Modo', 'Cadence', '类型', '種類'],
  analyse: ['Analysieren', 'Analyse', 'Analizar', 'Analyser', '分析', '解析'],
  open: ['Öffnen', 'Open', 'Abrir', 'Ouvrir', '打开', '開く'],
  batch: [
    'Neueste {n} analysieren',
    'Analyse latest {n}',
    'Analizar las últimas {n}',
    'Analyser les {n} dernières',
    '分析最近 {n} 局',
    '最新 {n} 局を解析'
  ],
  batchRun: [
    'Partie {a} von {b}',
    'Game {a} of {b}',
    'Partida {a} de {b}',
    'Partie {a} sur {b}',
    '第 {a} / {b} 局',
    '{a} / {b} 局目'
  ],
  stop: ['Stoppen', 'Stop', 'Parar', 'Arrêter', '停止', '停止'],
  noGames: [
    'In diesem Monat gibt es keine passenden Partien. Wähl einen anderen Monat oder Filter.',
    'No matching games this month. Pick another month or filter.',
    'No hay partidas este mes. Elige otro mes o filtro.',
    'Aucune partie ce mois. Choisis un autre mois ou filtre.',
    '本月没有符合的对局，请选择其他月份或筛选。',
    '今月は該当する対局がありません。別の月かフィルターを選んでください。'
  ],
  noArch: [
    'Dieser Account hat noch keine beendeten Partien.',
    'This account has no finished games yet.',
    'Esta cuenta aún no tiene partidas terminadas.',
    "Ce compte n'a pas encore de parties terminées.",
    '该账号还没有完成的对局。',
    'このアカウントには終了した対局がまだありません。'
  ],
  skipped: [
    '{n} Varianten Partien ausgeblendet',
    '{n} variant games hidden',
    '{n} partidas de variantes ocultas',
    '{n} parties de variantes masquées',
    '已隐藏 {n} 局变体棋',
    '変則ルール {n} 局を非表示'
  ],
  addPgn: ['PGN einfügen', 'Paste PGN', 'Pegar PGN', 'Coller un PGN', '粘贴 PGN', 'PGN を貼り付け'],
  refresh: ['Neu laden', 'Refresh', 'Actualizar', 'Actualiser', '刷新', '更新'],
  iPlayed: ['Ich war', 'I played', 'Jugué con', "J'avais", '我执', '自分は'],
  white: ['Weiß', 'White', 'Blancas', 'Blancs', '白', '白'],
  black: ['Schwarz', 'Black', 'Negras', 'Noirs', '黑', '黒'],
  cancel: ['Abbrechen', 'Cancel', 'Cancelar', 'Annuler', '取消', 'キャンセル'],
  analysing: [
    'Stockfish rechnet, {p} %',
    'Stockfish is thinking, {p} %',
    'Stockfish calcula, {p} %',
    'Stockfish calcule, {p} %',
    'Stockfish 计算中 {p}%',
    'Stockfish 解析中 {p}%'
  ],
  quickNote: [
    'Erste Einschätzung, wird gerade genauer',
    'First estimate, getting more precise',
    'Primera estimación, se está afinando',
    'Première estimation, en cours de précision',
    '初步评估，正在细化',
    '仮の評価です。精度を上げています'
  ],
  back: ['Zurück', 'Back', 'Volver', 'Retour', '返回', '戻る'],
  flip: ['Brett drehen', 'Flip board', 'Girar tablero', "Retourner l'échiquier", '翻转棋盘', '盤を反転'],
  first: ['Anfang', 'Start', 'Inicio', 'Début', '开始', '最初'],
  prev: ['Zug zurück', 'Previous move', 'Jugada anterior', 'Coup précédent', '上一步', '前の手'],
  next: ['Zug vor', 'Next move', 'Jugada siguiente', 'Coup suivant', '下一步', '次の手'],
  last: ['Ende', 'End', 'Final', 'Fin', '结束', '最後'],
  nextErr: [
    'Nächster Fehler',
    'Next mistake',
    'Siguiente error',
    'Erreur suivante',
    '下一个失误',
    '次のミス'
  ],
  threat: ['Drohung', 'Threat', 'Amenaza', 'Menace', '威胁', '狙い'],
  noThreat: [
    'Keine ernste Drohung',
    'No serious threat',
    'Ninguna amenaza seria',
    'Pas de menace sérieuse',
    '没有严重威胁',
    '大きな狙いなし'
  ],
  deeper: ['Tiefer rechnen', 'Go deeper', 'Calcular más', 'Calculer plus loin', '深入计算', 'さらに深く'],
  alt: ['Alternativen', 'Alternatives', 'Alternativas', 'Alternatives', '其他选择', '代替手'],
  cont: ['Fortsetzung', 'Next moves', 'Continuación', 'La suite', '后续走法', 'この後の手'],
  played: ['gespielt', 'played', 'jugada', 'joué', '实战', '実戦'],
  notTop: [
    '{m} ist nicht in den Top 5.',
    'The move {m} is not in the top 5.',
    'La jugada {m} no está en el top 5.',
    "Le coup {m} n'est pas dans le top 5.",
    '{m} 不在前五选之内。',
    '{m} は上位5手に入っていません。'
  ],
  depth: ['Tiefe {n}', 'Depth {n}', 'Profundidad {n}', 'Profondeur {n}', '深度 {n}', '深さ {n}'],
  backGame: [
    'Zurück zur Partie',
    'Back to the game',
    'Volver a la partida',
    'Retour à la partie',
    '回到对局',
    '対局に戻る'
  ],
  tryHead: ['Eigene Variante', 'Your line', 'Tu variante', 'Ta variante', '自选变化', '自分の変化'],
  tryText: [
    'Zieh frei weiter, Stockfish bewertet live mit.',
    'Keep moving freely, Stockfish rates it live.',
    'Sigue moviendo, Stockfish lo valora en directo.',
    'Continue librement, Stockfish évalue en direct.',
    '自由走棋，Stockfish 实时评估。',
    '自由に指してください。Stockfish がその場で評価します。'
  ],
  moves: ['Züge', 'Moves', 'Jugadas', 'Coups', '走法', '指し手'],
  report: ['Bericht', 'Report', 'Informe', 'Rapport', '报告', 'レポート'],
  replay: [
    'Fehler nochmal spielen',
    'Replay my mistakes',
    'Repetir mis errores',
    'Rejouer mes erreurs',
    '重下失误',
    'ミスを指し直す'
  ],
  startHead: [
    'Startstellung',
    'Starting position',
    'Posición inicial',
    'Position de départ',
    '初始局面',
    '初期局面'
  ],
  startText: [
    'Klick auf einen Zug oder nimm die Pfeiltasten. Du kannst auf dem Brett auch selbst ziehen.',
    'Click a move or use the arrow keys. You can also move pieces yourself.',
    'Haz clic en una jugada o usa las flechas. También puedes mover piezas.',
    'Clique sur un coup ou utilise les flèches. Tu peux aussi bouger les pièces.',
    '点击走法或使用方向键，也可以自己走棋。',
    '手をクリックするか矢印キーで進めます。自分で駒を動かすこともできます。'
  ],
  winChance: ['Gewinnchance', 'Winning chances', 'Opciones de ganar', 'Chances de gain', '胜率', '勝率'],
  think: ['Bedenkzeit', 'Time spent', 'Tiempo usado', 'Temps utilisé', '用时', '考慮時間'],
  left: ['übrig', 'left', 'restante', 'restant', '剩余', '残り'],
  you: ['Du', 'You', 'Tú', 'Toi', '你', 'あなた'],
  tape: [
    'Höhe ist deine Gewinnchance, Breite deine Bedenkzeit',
    'Height is your winning chance, width is time spent',
    'Altura: tus opciones de ganar. Anchura: tiempo usado',
    'Hauteur : tes chances de gain. Largeur : temps utilisé',
    '高度为你的胜率，宽度为用时',
    '高さは勝率、幅は考慮時間'
  ],
  tapeEq: [
    'Höhe ist deine Gewinnchance',
    'Height is your winning chance',
    'La altura es tu opción de ganar',
    'La hauteur est ta chance de gain',
    '高度为你的胜率',
    '高さは勝率'
  ],
  open_: ['Eröffnung', 'Opening', 'Apertura', 'Ouverture', '开局', '序盤'],
  mid_: ['Mittelspiel', 'Middlegame', 'Medio juego', 'Milieu de jeu', '中局', '中盤'],
  end_: ['Endspiel', 'Endgame', 'Final', 'Finale', '残局', '終盤'],
  bestRate: [
    'Bester Zug getroffen',
    'Best move found',
    'Mejor jugada encontrada',
    'Meilleur coup trouvé',
    '找到最佳着',
    '最善手の割合'
  ],
  c_brilliant: ['Geniestreich', 'Masterstroke', 'Golpe maestro', 'Coup de maître', '神来之笔', '神の一手'],
  c_great: ['Volltreffer', 'Bullseye', 'En el blanco', 'Dans le mille', '一击即中', '的中'],
  c_best: ['Bester Zug', 'Best', 'La mejor', 'Meilleur', '最佳', '最善'],
  c_excellent: ['Fast perfekt', 'Near perfect', 'Casi perfecta', 'Presque parfait', '近乎完美', 'ほぼ完璧'],
  c_good: ['Gut', 'Good', 'Buena', 'Bon', '不错', '良い'],
  c_book: ['Theorie', 'Book', 'Teoría', 'Théorie', '定式', '定跡'],
  c_forced: ['Erzwungen', 'Forced', 'Forzada', 'Forcé', '唯一着', '強制'],
  c_inaccuracy: ['Ungenau', 'Inaccuracy', 'Imprecisa', 'Imprécis', '不精确', '緩手'],
  c_mistake: ['Fehler', 'Mistake', 'Error', 'Erreur', '错误', '悪手'],
  c_miss: ['Verschlafen', 'Slept on it', 'Se durmió', 'Endormi', '打了个盹', 'うっかり'],
  c_blunder: ['Patzer', 'Blunder', 'Error grave', 'Gaffe', '漏着', '大悪手'],
  t_brilliant: [
    'Ein Opfer, das wirklich funktioniert.',
    'A sacrifice that really works.',
    'Un sacrificio que funciona de verdad.',
    'Un sacrifice qui marche vraiment.',
    '真正成立的弃子。',
    '本当に成立する犠牲です。'
  ],
  t_great: [
    'Der einzige Zug, der hier richtig gut war.',
    'The only move that really worked here.',
    'La única jugada realmente buena aquí.',
    'Le seul coup vraiment bon ici.',
    '此处唯一真正好的一着。',
    'ここで唯一の本当に良い手です。'
  ],
  t_best: [
    'Genau das spielt auch Stockfish.',
    'Exactly what Stockfish plays.',
    'Justo lo que juega Stockfish.',
    'Exactement ce que joue Stockfish.',
    '与 Stockfish 的选择一致。',
    'Stockfish と同じ手です。'
  ],
  t_excellent: [
    'Praktisch so gut wie der beste Zug.',
    'Practically as good as the best move.',
    'Casi tan buena como la mejor.',
    'Aussi bon que le meilleur coup.',
    '几乎与最佳着相当。',
    '最善手とほぼ同じです。'
  ],
  t_good: [
    'Solide, es gab aber etwas Stärkeres.',
    'Solid, but there was something stronger.',
    'Sólida, pero había algo mejor.',
    'Solide, mais il y avait plus fort.',
    '稳健，但还有更强的。',
    '堅実ですが、もっと強い手がありました。'
  ],
  t_book: [
    'Bekannte Eröffnungstheorie.',
    'Known opening theory.',
    'Teoría de aperturas conocida.',
    "Théorie d'ouverture connue.",
    '已知开局理论。',
    '知られた定跡です。'
  ],
  t_forced: [
    'Es gab keinen anderen legalen Zug.',
    'There was no other legal move.',
    'No había otra jugada legal.',
    "Il n'y avait pas d'autre coup légal.",
    '没有其他合法着法。',
    '他に合法手はありませんでした。'
  ],
  w_allowedMate: [
    'Der Zug erlaubt Matt in {n}.',
    'This move allows mate in {n}.',
    'La jugada permite mate en {n}.',
    'Ce coup permet un mat en {n}.',
    '此着允许对方 {n} 步杀。',
    'この手で {n} 手詰みを許します。'
  ],
  w_backRank: [
    'Grundreihenmatt in {n}. Der König hat kein Luftloch.',
    'Back rank mate in {n}. The king has no escape square.',
    'Mate del pasillo en {n}. El rey no tiene escape.',
    "Mat du couloir en {n}. Le roi n'a pas de case de fuite.",
    '{n} 步底线杀，王没有出路。',
    '{n} 手でバックランクメイト。キングの逃げ道がありません。'
  ],
  w_missedMate: [
    'Hier lag Matt in {n} auf dem Brett.',
    'There was mate in {n} here.',
    'Aquí había mate en {n}.',
    'Il y avait mat en {n} ici.',
    '此处有 {n} 步杀。',
    'ここには {n} 手詰みがありました。'
  ],
  w_missedCapture: [
    '{o} war einfach zu holen.',
    '{o} was free to take.',
    '{o} se podía capturar gratis.',
    '{o} était à prendre.',
    '可以直接吃掉 {o}。',
    '{o} はただで取れました。'
  ],
  w_missed_fork: [
    'Eine Gabel wurde übersehen: {b} greift {x} gleichzeitig an.',
    'A fork was missed: {b} hits {x} at once.',
    'Se pasó por alto una horquilla: {b} ataca {x} a la vez.',
    'Une fourchette manquée : {b} attaque {x} en même temps.',
    '错过捉双：{b} 同时攻击 {x}。',
    'フォークを見逃し：{b} が {x} を同時に攻撃。'
  ],
  w_missed_skewer: [
    'Ein Spieß wurde übersehen: {b} trifft {x} auf einer Linie.',
    'A skewer was missed: {b} hits {x} on one line.',
    'Se pasó por alto una enfilada: {b} contra {x}.',
    'Une enfilade manquée : {b} vise {x}.',
    '错过串击：{b} 针对 {x}。',
    'スキュアを見逃し：{b} が {x} を串刺し。'
  ],
  w_missed_pin: [
    'Eine Fesselung wurde übersehen: {b} gegen {x}.',
    'A pin was missed: {b} against {x}.',
    'Se pasó por alto una clavada: {b} contra {x}.',
    'Un clouage manqué : {b} contre {x}.',
    '错过牵制：{b} 对 {x}。',
    'ピンを見逃し：{b} が {x} を釘付け。'
  ],
  w_missed_discovery: [
    'Ein Abzug wurde übersehen: {b} wird frei und trifft {x}.',
    'A discovered attack was missed: {b} opens up on {x}.',
    'Se pasó por alto un descubierto: {b} ataca {x}.',
    'Une découverte manquée : {b} attaque {x}.',
    '错过闪击：{b} 攻击 {x}。',
    'ディスカバードアタックを見逃し：{b} が {x} を攻撃。'
  ],
  w_badSquare: [
    '{o} steht dort zum Schlagen. {b} nimmt und der Tausch geht nicht auf.',
    '{o} can simply be taken there by {b}, and the trade does not add up.',
    '{o} se puede capturar ahí con {b} y el cambio no compensa.',
    "{o} peut être pris là par {b} et l'échange est perdant.",
    '{o} 会被 {b} 吃掉，交换不划算。',
    '{o} は {b} に取られ、交換は割に合いません。'
  ],
  w_ignoredThreat: [
    '{o} war schon angegriffen und bleibt hängen. {b} holt sich das Material.',
    '{o} was already under attack and still hangs. {b} takes it.',
    '{o} ya estaba atacada y sigue colgando. {b} la captura.',
    '{o} était déjà attaqué et reste en prise. {b} le prend.',
    '{o} 已受攻击却未处理，{b} 会吃掉它。',
    '{o} はすでに狙われていて浮いたまま。{b} に取られます。'
  ],
  w_leftHanging: [
    'Der Zug nimmt {o} die Deckung. {b} kann jetzt zugreifen.',
    'The move removes the cover from {o}. {b} can take it now.',
    'La jugada deja {o} sin defensa. {b} puede capturar.',
    'Le coup retire la protection de {o}. {b} peut prendre.',
    '此着使 {o} 失去保护，{b} 可以吃掉它。',
    'この手で {o} の守りが外れ、{b} に取られます。'
  ],
  w_allowedPromo: [
    'Der Freibauer läuft durch und wandelt auf {s} um.',
    'The passed pawn runs through and promotes on {s}.',
    'El peón pasado llega y corona en {s}.',
    'Le pion passé file et se transforme en {s}.',
    '通路兵将在 {s} 升变。',
    'パスポーンが進み {s} で昇格します。'
  ],
  w_allowed_fork: [
    'Das erlaubt eine Gabel: {b} greift {x} gleichzeitig an.',
    'This allows a fork: {b} hits {x} at once.',
    'Permite una horquilla: {b} ataca {x} a la vez.',
    'Cela permet une fourchette : {b} attaque {x}.',
    '允许对方捉双：{b} 同时攻击 {x}。',
    'フォークを許します：{b} が {x} を同時に攻撃。'
  ],
  w_allowed_skewer: [
    'Das erlaubt einen Spieß: {b} trifft {x} auf einer Linie.',
    'This allows a skewer: {b} hits {x} on one line.',
    'Permite una enfilada: {b} contra {x}.',
    'Cela permet une enfilade : {b} vise {x}.',
    '允许串击：{b} 针对 {x}。',
    'スキュアを許します：{b} が {x} を串刺し。'
  ],
  w_allowed_pin: [
    'Das erlaubt eine Fesselung: {b} gegen {x}.',
    'This allows a pin: {b} against {x}.',
    'Permite una clavada: {b} contra {x}.',
    'Cela permet un clouage : {b} contre {x}.',
    '允许牵制：{b} 对 {x}。',
    'ピンを許します：{b} が {x} を釘付け。'
  ],
  w_allowed_discovery: [
    'Das erlaubt einen Abzug: {b} wird frei und trifft {x}.',
    'This allows a discovered attack: {b} opens up on {x}.',
    'Permite un ataque descubierto: {b} contra {x}.',
    'Cela permet une découverte : {b} attaque {x}.',
    '允许闪击：{b} 攻击 {x}。',
    'ディスカバードアタックを許します：{b} が {x} を攻撃。'
  ],
  w_shield: [
    'Der Zug reißt ein Loch in den Bauernschutz vor dem König.',
    'The move tears a hole in the pawn shield of the king.',
    'La jugada abre un hueco en los peones del rey.',
    'Le coup ouvre une brèche devant le roi.',
    '此着破坏了王前兵盾。',
    'キング前のポーンの盾に穴が開きます。'
  ],
  w_kingWalk: [
    'Der König läuft los, obwohl noch viele Figuren auf dem Brett sind.',
    'The king starts walking while many pieces are still on the board.',
    'El rey sale a pasear con muchas piezas en el tablero.',
    "Le roi se promène alors qu'il reste beaucoup de pièces.",
    '棋子尚多，王却走了出来。',
    '駒が多いのにキングが動き出しています。'
  ],
  w_endgame: [
    'Im Endspiel kostet das Zeit, die der Gegner bekommt.',
    'In the endgame this loses time the other side gains.',
    'En el final esto pierde un tiempo que gana el rival.',
    "En finale cela perd un temps au profit de l'adversaire.",
    '残局中浪费了先手。',
    '終盤でテンポを失い、相手に渡しています。'
  ],
  w_earlyQueen: [
    'Die Dame kommt früh raus und wird zum Ziel, während die Entwicklung wartet.',
    'The queen comes out early and becomes a target while development waits.',
    'La dama sale pronto y se vuelve un blanco sin desarrollo.',
    'La dame sort tôt et devient une cible sans développement.',
    '后出动过早，成为目标且耽误出子。',
    'クイーンが早く出て標的になり、展開が遅れます。'
  ],
  w_openingSlip: [
    'Hier geht nicht direkt Material verloren, aber die Eröffnungsstellung wird spürbar schlechter.',
    'No material is lost right away, but the opening position gets noticeably worse.',
    'No se pierde material al momento, pero la posición de apertura empeora.',
    "Pas de perte immédiate, mais la position d'ouverture se dégrade nettement.",
    '没有立即丢子，但开局局面明显变差。',
    'すぐに駒損はしませんが、序盤の形勢が目に見えて悪くなります。'
  ],
  w_positional: [
    'Kein direkter Materialverlust, aber die Stellung wird schlechter.',
    'No direct loss of material, but the position gets worse.',
    'No pierde material, pero la posición empeora.',
    'Pas de perte directe, mais la position se dégrade.',
    '没有直接丢子，但局面变差。',
    '駒損はありませんが、形勢が悪くなります。'
  ],
  reply: [
    'Die Antwort: {l}',
    'The answer: {l}',
    'La respuesta: {l}',
    'La réponse : {l}',
    '应对：{l}',
    '相手の応手：{l}'
  ],
  better: [
    'Stärker war {m}.',
    'Stronger was {m}.',
    'Mejor era {m}.',
    'Plus fort : {m}.',
    '更强的是 {m}。',
    'より強い手は {m}。'
  ],
  g_mate: [
    'Das setzt in {n} matt.',
    'It mates in {n}.',
    'Da mate en {n}.',
    'Il mate en {n}.',
    '{n} 步杀。',
    '{n} 手で詰みます。'
  ],
  g_promo: [
    'Der Bauer wandelt um.',
    'The pawn promotes.',
    'El peón corona.',
    'Le pion se transforme.',
    '兵升变。',
    'ポーンが昇格します。'
  ],
  g_wins: [
    'Das gewinnt {o}.',
    'It wins {o}.',
    'Gana {o}.',
    'Il gagne {o}.',
    '赢得 {o}。',
    '{o} を得します。'
  ],
  g_fork: [
    'Das gabelt {x}.',
    'It forks {x}.',
    'Hace horquilla a {x}.',
    'Fourchette sur {x}.',
    '捉双 {x}。',
    '{x} へのフォーク。'
  ],
  g_skewer: [
    'Das spießt {x} auf.',
    'It skewers {x}.',
    'Enfila {x}.',
    'Enfilade sur {x}.',
    '串击 {x}。',
    '{x} を串刺し。'
  ],
  g_pin: ['Das fesselt {x}.', 'It pins {x}.', 'Clava {x}.', 'Il cloue {x}.', '牵制 {x}。', '{x} をピン。'],
  g_discovery: [
    'Das öffnet den Angriff von {b} auf {x}.',
    'It opens the attack of {b} on {x}.',
    'Abre el ataque de {b} sobre {x}.',
    "Il ouvre l'attaque de {b} sur {x}.",
    '打开 {b} 对 {x} 的攻击。',
    '{b} から {x} への攻撃を開きます。'
  ],
  g_saves: [
    'Das bringt {o} in Sicherheit.',
    'It brings {o} to safety.',
    'Pone a salvo {o}.',
    'Il met {o} en sécurité.',
    '使 {o} 脱险。',
    '{o} を安全にします。'
  ],
  g_guards: [
    'Das deckt {o}.',
    'It covers {o}.',
    'Defiende {o}.',
    'Il protège {o}.',
    '保护 {o}。',
    '{o} を守ります。'
  ],
  g_removes: [
    'Das schlägt den Angreifer {o}.',
    'It takes the attacker {o}.',
    'Captura al atacante {o}.',
    'Il prend l’attaquant {o}.',
    '吃掉攻击者 {o}。',
    '攻撃している {o} を取ります。'
  ],
  g_attacks: [
    'Das greift {o} an.',
    'It attacks {o}.',
    'Ataca {o}.',
    'Il attaque {o}.',
    '攻击 {o}。',
    '{o} を攻めます。'
  ],
  g_castle: [
    'Das bringt den König in Sicherheit und den Turm ins Spiel.',
    'It tucks the king away and activates the rook.',
    'Pone a salvo al rey y activa la torre.',
    'Le roi est à l’abri et la tour entre en jeu.',
    '王入安全区，车出动。',
    'キングを安全にし、ルークを活用します。'
  ],
  g_check: [
    'Das Schach zwingt den Gegner zur Reaktion.',
    'The check forces a reaction.',
    'El jaque obliga a responder.',
    'L’échec force une réaction.',
    '将军迫使对方应对。',
    'チェックで相手の応手を強制します。'
  ],
  g_trade: [
    'Das tauscht {o} im richtigen Moment.',
    'It trades {o} at the right moment.',
    'Cambia {o} en el momento justo.',
    'Il échange {o} au bon moment.',
    '适时交换 {o}。',
    '良いタイミングで {o} を交換。'
  ],
  g_develop: [
    'Das entwickelt eine Figur.',
    'It develops a piece.',
    'Desarrolla una pieza.',
    'Il développe une pièce.',
    '出动一个子力。',
    '駒を展開します。'
  ],
  g_center: [
    'Das kämpft ums Zentrum.',
    'It fights for the centre.',
    'Lucha por el centro.',
    'Il lutte pour le centre.',
    '争夺中心。',
    '中央を争います。'
  ],
  g_file: [
    'Der Turm bekommt eine offene Linie.',
    'The rook gets an open file.',
    'La torre obtiene una columna abierta.',
    'La tour obtient une colonne ouverte.',
    '车占据开放线。',
    'ルークが開いた列を得ます。'
  ],
  g_kingActive: [
    'Der König wird im Endspiel aktiv.',
    'The king becomes active in the endgame.',
    'El rey se activa en el final.',
    "Le roi s'active en finale.",
    '残局中王变得活跃。',
    '終盤でキングが働きます。'
  ],
  g_pawnPush: [
    'Der Bauer kommt der Umwandlung näher.',
    'The pawn gets closer to promotion.',
    'El peón se acerca a la coronación.',
    'Le pion approche de la promotion.',
    '兵更接近升变。',
    'ポーンが昇格に近づきます。'
  ],
  g_improve: [
    'Das verbessert die Figurenstellung und hält die Optionen offen.',
    'It improves the pieces and keeps options open.',
    'Mejora las piezas y mantiene opciones.',
    'Il améliore les pièces et garde des options.',
    '改善子力位置并保留选择。',
    '駒の働きを良くし、選択肢を残します。'
  ],
  f_low: [
    'In Zeitnot gespielt.',
    'Played in time trouble.',
    'Jugada en apuros de tiempo.',
    'Joué en zeitnot.',
    '时间紧张时走出。',
    '時間切迫での一手。'
  ],
  f_rushed: [
    'Nur {s} Sekunden überlegt.',
    'Only {s} seconds of thought.',
    'Solo {s} segundos de reflexión.',
    'Seulement {s} secondes de réflexion.',
    '只想了 {s} 秒。',
    '考慮時間はわずか {s} 秒。'
  ],
  f_sharp: [
    'Kritische Stellung, nur ein Zug hielt alles zusammen.',
    'Critical position, only one move held it together.',
    'Posición crítica, solo una jugada aguantaba.',
    'Position critique, un seul coup tenait.',
    '关键局面，只有一着能守住。',
    '重要な局面で、支える手は一つだけでした。'
  ],
  h_hanging: ['Hängende Figuren', 'Hanging pieces', 'Piezas colgadas', 'Pièces en prise', '悬子', '浮き駒'],
  h_tacticDef: [
    'Taktik des Gegners',
    "Opponent's tactics",
    'Táctica del rival',
    'Tactique adverse',
    '对方战术',
    '相手の戦術'
  ],
  h_tacticOff: [
    'Eigene Taktik übersehen',
    'Own tactics missed',
    'Táctica propia no vista',
    'Tactique manquée',
    '错过己方战术',
    '自分の戦術の見逃し'
  ],
  h_mateOff: [
    'Matt nicht gefunden',
    'Mates not found',
    'Mates no vistos',
    'Mats non trouvés',
    '未发现杀棋',
    '詰みの見逃し'
  ],
  h_mateDef: ['Matt zugelassen', 'Mates allowed', 'Mates permitidos', 'Mats concédés', '被杀', '詰みを許す'],
  h_king: [
    'Königssicherheit',
    'King safety',
    'Seguridad del rey',
    'Sécurité du roi',
    '王的安全',
    'キングの安全'
  ],
  h_opening: ['Eröffnung', 'Opening', 'Apertura', 'Ouverture', '开局', '序盤'],
  h_endgame: ['Endspiel', 'Endgame', 'Finales', 'Finales', '残局', '終盤'],
  h_positional: [
    'Stellungsspiel',
    'Positional play',
    'Juego posicional',
    'Jeu positionnel',
    '局面理解',
    '大局観'
  ],
  h_time: [
    'Uhr und Tempo',
    'Clock handling',
    'Manejo del reloj',
    'Gestion du temps',
    '时间管理',
    '時間の使い方'
  ],
  h_conversion: [
    'Gewonnenes verspielt',
    'Wins thrown away',
    'Victorias escapadas',
    'Gains gâchés',
    '胜势未胜',
    '勝勢を逃す'
  ],
  a_hanging: [
    'Vor jedem Zug kurz prüfen: Welche meiner Figuren ist angegriffen und nicht genug gedeckt?',
    'Before each move ask: which of my pieces is attacked and not covered well enough?',
    'Antes de mover pregúntate: ¿qué pieza mía está atacada y mal defendida?',
    'Avant chaque coup : laquelle de mes pièces est attaquée et mal protégée ?',
    '每步前先问：我的哪个子受攻且保护不足？',
    '指す前に確認：攻撃され、守りが足りない駒はどれ？'
  ],
  a_tacticDef: [
    'Such nach jedem Gegnerzug zuerst Schachs, Schlagzüge und Doppelangriffe gegen dich.',
    'After each opponent move look for checks, captures and double attacks against you.',
    'Tras cada jugada rival busca jaques, capturas y ataques dobles contra ti.',
    'Après chaque coup adverse, cherche échecs, prises et attaques doubles contre toi.',
    '对方走后先找将军、吃子和双重攻击。',
    '相手の手の後、チェック、取り、両取りを先に探しましょう。'
  ],
  a_tacticOff: [
    'Geh in jeder Stellung erst alle Schachs und Schlagzüge durch, dann den Plan.',
    'Go through all checks and captures first, then your plan.',
    'Mira primero todos los jaques y capturas, después tu plan.',
    'Regarde d’abord tous les échecs et prises, puis ton plan.',
    '先检查所有将军和吃子，再考虑计划。',
    'まず全てのチェックと取りを読み、それから構想を。'
  ],
  a_mateOff: [
    'Wenn der gegnerische König offen steht, rechne jedes Schach zu Ende.',
    'When the enemy king is open, calculate every check to the end.',
    'Si el rey rival está expuesto, calcula cada jaque hasta el final.',
    'Si le roi adverse est exposé, calcule chaque échec jusqu’au bout.',
    '对方王暴露时，把每个将军算到底。',
    '相手キングが露出したら、全てのチェックを最後まで読む。'
  ],
  a_mateDef: [
    'Gib deinem König rechtzeitig ein Luftloch und zähl die Angreifer um ihn herum.',
    'Give your king an escape square in time and count the attackers around it.',
    'Dale un escape a tu rey y cuenta los atacantes.',
    'Donne une case de fuite à ton roi et compte les attaquants.',
    '及时给王留出路，并数清攻击子力。',
    'キングに逃げ道を作り、周りの攻め駒を数えましょう。'
  ],
  a_king: [
    'Lass die Bauern vor deinem König stehen, solange Damen auf dem Brett sind.',
    'Leave the pawns in front of your king while queens are on.',
    'No muevas los peones de tu rey mientras haya damas.',
    'Ne touche pas aux pions de ton roi tant qu’il y a les dames.',
    '后还在时，别动王前的兵。',
    'クイーンがある間はキング前のポーンを動かさない。'
  ],
  a_opening: [
    'Erst Figuren raus, dann rochieren, dann angreifen. Spiel die Stellung nach der Theorie öfter.',
    'Pieces out, castle, then attack. Practise the positions right after theory ends.',
    'Saca piezas, enroca y luego ataca. Practica lo que viene tras la teoría.',
    'Sors les pièces, roque, puis attaque. Travaille la suite de la théorie.',
    '先出子、再易位、后进攻。多练定式之后的局面。',
    '駒を出し、キャスリングし、それから攻める。定跡後の局面を練習。'
  ],
  a_endgame: [
    'Bring den König früh ins Spiel und zähl Bauernrennen aus, bevor du tauschst.',
    'Use your king early and count pawn races before you trade.',
    'Activa pronto el rey y cuenta las carreras de peones antes de cambiar.',
    'Active ton roi tôt et compte les courses de pions avant d’échanger.',
    '尽早用王，交换前先算兵的赛跑。',
    'キングを早く使い、交換前にポーン競争を数える。'
  ],
  a_positional: [
    'Such deine schlechteste Figur und gib ihr ein besseres Feld.',
    'Find your worst piece and give it a better square.',
    'Busca tu peor pieza y dale una casilla mejor.',
    'Trouve ta pire pièce et donne-lui une meilleure case.',
    '找出最差的子，给它更好的位置。',
    '一番働いていない駒を見つけ、良いマスへ。'
  ],
  a_time: [
    'Spar Zeit in klaren Stellungen und nimm sie dir, sobald Figuren in Kontakt kommen.',
    'Save time in clear positions and spend it once pieces make contact.',
    'Ahorra tiempo en posiciones claras y úsalo cuando haya contacto.',
    'Économise ton temps quand c’est clair, utilise-le quand ça se complique.',
    '明朗局面省时间，子力接触时多思考。',
    '明快な局面で時間を節約し、駒がぶつかる所で使う。'
  ],
  a_conversion: [
    'Mit klarem Vorteil: Figuren tauschen, Drohungen abstellen, nichts riskieren.',
    'When clearly ahead: trade pieces, stop threats, take no risks.',
    'Con ventaja clara: cambia piezas, frena amenazas, no arriesgues.',
    'Avec un net avantage : échange, stoppe les menaces, ne risque rien.',
    '优势明显时：换子、消除威胁、不冒险。',
    '優勢なら駒を交換し、脅威を消し、無理をしない。'
  ],
  pEmptyH: [
    'Noch keine Muster',
    'No patterns yet',
    'Aún sin patrones',
    'Pas encore de tendances',
    '还没有规律',
    'まだ傾向がありません'
  ],
  pEmpty: [
    'Analysier ein paar Partien, dann siehst du hier, was dich wirklich Punkte kostet. Ab zehn Partien wird es aussagekräftig.',
    'Analyse a few games and you will see here what really costs you points. From ten games on it gets meaningful.',
    'Analiza algunas partidas y verás qué te cuesta puntos. Con diez ya es significativo.',
    'Analyse quelques parties pour voir ce qui te coûte des points. Dès dix parties, c’est parlant.',
    '分析几局后，这里会显示真正让你丢分的原因。十局以上更有参考价值。',
    '数局解析すると、失点の本当の原因がここに出ます。10局以上で信頼できます。'
  ],
  toGames: ['Zu den Spielen', 'Go to games', 'Ir a partidas', 'Voir les parties', '前往对局', '対局へ'],
  pHead: [
    'Das kostet dich am meisten: {t}',
    'This costs you the most: {t}',
    'Lo que más te cuesta: {t}',
    'Ce qui te coûte le plus : {t}',
    '最让你吃亏的是：{t}',
    '一番損をしているのは：{t}'
  ],
  pBase: [
    'Aus {g} Partien und {m} eigenen Zügen',
    'From {g} games and {m} of your moves',
    'De {g} partidas y {m} jugadas tuyas',
    'Sur {g} parties et {m} de tes coups',
    '基于 {g} 局和你的 {m} 步',
    '{g} 局、自分の {m} 手から'
  ],
  fewGames: [
    'Noch wenig Daten, das kann sich schnell ändern.',
    'Still little data, this can change fast.',
    'Aún hay pocos datos, puede cambiar.',
    'Encore peu de données, ça peut vite changer.',
    '数据尚少，结论可能很快变化。',
    'データが少なく、すぐ変わる可能性があります。'
  ],
  costs: [
    '{n} mal, {p} Prozentpunkte Gewinnchance pro Partie',
    '{n} times, {p} points of winning chance per game',
    '{n} veces, {p} puntos de opción por partida',
    '{n} fois, {p} points de chance par partie',
    '{n} 次，每局损失 {p} 个百分点胜率',
    '{n} 回、1局あたり勝率 {p} ポイント'
  ],
  train: ['Trainieren', 'Train', 'Entrenar', 'Travailler', '训练', '練習する'],
  examples: ['Beispiele', 'Examples', 'Ejemplos', 'Exemples', '示例', '例'],
  phases: [
    'Genauigkeit nach Phase',
    'Accuracy by phase',
    'Precisión por fase',
    'Précision par phase',
    '各阶段准确率',
    '局面別の精度'
  ],
  yourOpen: [
    'Deine Eröffnungen',
    'Your openings',
    'Tus aperturas',
    'Tes ouvertures',
    '你的开局',
    'あなたのオープニング'
  ],
  score: ['Punkte', 'Score', 'Puntos', 'Points', '得分', '得点'],
  timeHead: [
    'Fehlerquote und Uhr',
    'Mistakes and the clock',
    'Errores y reloj',
    'Erreurs et pendule',
    '失误与时间',
    'ミスと時計'
  ],
  timeLow: ['In Zeitnot', 'In time trouble', 'En apuros', 'En zeitnot', '时间紧张时', '時間切迫時'],
  timeOk: ['Mit genug Zeit', 'With enough time', 'Con tiempo', 'Avec du temps', '时间充足时', '余裕がある時'],
  rushedN: [
    '{n} grobe Fehler in wenigen Sekunden gespielt',
    '{n} big mistakes played within seconds',
    '{n} errores graves en pocos segundos',
    '{n} grosses erreurs jouées en quelques secondes',
    '{n} 次大失误只用了几秒',
    '数秒で指した大きなミス {n} 回'
  ],
  trend: [
    'Verlauf deiner Genauigkeit',
    'Your accuracy over time',
    'Evolución de tu precisión',
    'Évolution de ta précision',
    '准确率走势',
    '精度の推移'
  ],
  puzzles: ['Eigene Fehler', 'Your mistakes', 'Tus errores', 'Tes erreurs', '你的失误', '自分のミス'],
  pzSub: [
    'Stellungen aus deinen Partien. Finde diesmal den besseren Zug.',
    'Positions from your games. Find the better move this time.',
    'Posiciones de tus partidas. Encuentra ahora la mejor jugada.',
    'Des positions de tes parties. Trouve le meilleur coup cette fois.',
    '来自你对局的局面，这次找到更好的走法。',
    '自分の対局の局面で、今度は良い手を見つけましょう。'
  ],
  solvedN: [
    '{a} von {b} gelöst',
    '{a} of {b} solved',
    '{a} de {b} resueltos',
    '{a} sur {b} résolus',
    '已解 {a} / {b}',
    '{b} 問中 {a} 問正解'
  ],
  start: ['Starten', 'Start', 'Empezar', 'Commencer', '开始', '開始'],
  matches: [
    'Übungspartien',
    'Practice games',
    'Partidas de práctica',
    'Parties d’exercice',
    '练习对局',
    '練習対局'
  ],
  mSub: [
    'Der Gegner spielt absichtlich so, dass genau deine Schwäche geprüft wird.',
    'The opponent plays in a way that tests exactly this weakness.',
    'El rival juega para poner a prueba justo esta debilidad.',
    'L’adversaire joue pour tester précisément cette faiblesse.',
    '对手会刻意针对你的弱点。',
    '相手はあなたの弱点を狙って指してきます。'
  ],
  fromGame: [
    'Aus deiner Partie gegen {o}',
    'From your game against {o}',
    'De tu partida contra {o}',
    'De ta partie contre {o}',
    '来自你与 {o} 的对局',
    '{o} との対局から'
  ],
  fromBank: [
    'Grundstellung',
    'Basic position',
    'Posición básica',
    'Position de base',
    '基础局面',
    '基本局面'
  ],
  goalHold: [
    'Halte {n} Züge lang deine Stellung',
    'Hold your position for {n} moves',
    'Aguanta {n} jugadas',
    'Tiens ta position pendant {n} coups',
    '坚守 {n} 步',
    '{n} 手の間、形勢を保つ'
  ],
  goalWin: [
    'Gewinn diese Stellung',
    'Win this position',
    'Gana esta posición',
    'Gagne cette position',
    '赢下这个局面',
    'この局面に勝つ'
  ],
  level: ['Gegner', 'Opponent', 'Rival', 'Adversaire', '对手', '相手'],
  easier: ['Leichter', 'Easier', 'Más fácil', 'Plus facile', '较弱', '弱め'],
  same: ['Wie ich', 'Like me', 'Como yo', 'Comme moi', '相当', '同じくらい'],
  harder: ['Stärker', 'Stronger', 'Más fuerte', 'Plus fort', '较强', '強め'],
  noPz: [
    'Zu diesem Thema hast du in den analysierten Partien keine Fehler.',
    'You have no mistakes on this topic in the analysed games.',
    'No tienes errores de este tema en las partidas analizadas.',
    'Aucune erreur sur ce thème dans les parties analysées.',
    '已分析对局中没有此类失误。',
    '解析済みの対局にこのテーマのミスはありません。'
  ],
  pzHead: [
    'Hier kam {m}',
    '{m} was played here',
    'Aquí se jugó {m}',
    'Ici tu as joué {m}',
    '这里实战走了 {m}',
    'ここでは {m} と指しました'
  ],
  pzAsk: [
    'Das hat {p} Prozentpunkte Gewinnchance gekostet. Was ist besser?',
    'It cost {p} points of winning chance. What is better?',
    'Costó {p} puntos de opción. ¿Qué es mejor?',
    'Cela a coûté {p} points. Quel coup est meilleur ?',
    '损失了 {p} 个百分点胜率。更好的是什么？',
    '勝率を {p} ポイント失いました。より良い手は？'
  ],
  hint: ['Tipp', 'Hint', 'Pista', 'Indice', '提示', 'ヒント'],
  solution: ['Lösung', 'Solution', 'Solución', 'Solution', '答案', '解答'],
  nextPz: [
    'Nächste Stellung',
    'Next position',
    'Siguiente posición',
    'Position suivante',
    '下一题',
    '次の局面'
  ],
  right: ['Stark, genau das', 'Yes, exactly that', 'Sí, justo eso', 'Oui, exactement', '正确', '正解です'],
  wrong: ['Noch nicht', 'Not yet', 'Todavía no', 'Pas encore', '还不对', 'まだです'],
  wrongLoss: [
    '{m} verliert {p} Prozentpunkte.',
    '{m} loses {p} points.',
    '{m} pierde {p} puntos.',
    '{m} perd {p} points.',
    '{m} 损失 {p} 个百分点。',
    '{m} は {p} ポイント損です。'
  ],
  allDone: [
    'Alles durch. Stark!',
    'All done. Nice work!',
    'Todo hecho. ¡Bien!',
    'Terminé. Bravo !',
    '全部完成，很棒！',
    '全部終了。お見事！'
  ],
  checking: ['Wird geprüft…', 'Checking…', 'Comprobando…', 'Vérification…', '检查中…', '確認中…'],
  yourTurn: ['Du bist dran', 'Your move', 'Te toca', 'À toi', '轮到你', 'あなたの番'],
  botTurn: [
    'Gegner überlegt…',
    'Opponent is thinking…',
    'El rival piensa…',
    'L’adversaire réfléchit…',
    '对手思考中…',
    '相手が考えています…'
  ],
  moveXofY: [
    'Zug {a} von {b}',
    'Move {a} of {b}',
    'Jugada {a} de {b}',
    'Coup {a} sur {b}',
    '第 {a} / {b} 步',
    '{a} / {b} 手目'
  ],
  again: ['Schon wieder: {t}', 'Again: {t}', 'Otra vez: {t}', 'Encore : {t}', '又是：{t}', 'また：{t}'],
  takeback: ['Zug zurücknehmen', 'Take back', 'Deshacer', 'Reprendre le coup', '悔棋', '待った'],
  keep: ['Weiterspielen', 'Play on', 'Seguir', 'Continuer', '继续', '続ける'],
  goodMove: [
    'Passt. {m} hält die Stellung.',
    'Good. {m} keeps the position.',
    'Bien. {m} mantiene la posición.',
    'Bien. {m} tient la position.',
    '不错，{m} 稳住局面。',
    '良し。{m} で形勢を保っています。'
  ],
  bestMove: [
    '{m} ist genau richtig.',
    '{m} is exactly right.',
    '{m} es exacta.',
    '{m} est parfait.',
    '{m} 完全正确。',
    '{m} がぴったりです。'
  ],
  okWin: ['Geschafft', 'You did it', 'Lo lograste', 'Réussi', '成功', '達成'],
  fail: ['Diesmal nicht', 'Not this time', 'Esta vez no', 'Pas cette fois', '这次没成功', '今回は失敗'],
  sum: [
    '{e} Fehler, davon {t} zum Thema {h}. Gewinnchance am Ende {w} %.',
    '{e} mistakes, {t} of them on {h}. Winning chance at the end {w} %.',
    '{e} errores, {t} de {h}. Opción final {w} %.',
    '{e} erreurs, dont {t} sur {h}. Chance finale {w} %.',
    '{e} 次失误，其中 {t} 次属于{h}。最终胜率 {w}%。',
    'ミス {e} 回、うち {h} は {t} 回。最終勝率 {w}%。'
  ],
  retry: ['Nochmal', 'Again', 'Otra vez', 'Encore', '再来一次', 'もう一度'],
  nextM: [
    'Nächste Übung',
    'Next exercise',
    'Siguiente ejercicio',
    'Exercice suivant',
    '下一个练习',
    '次の練習'
  ],
  giveUp: ['Beenden', 'Quit', 'Terminar', 'Arrêter', '结束', '終了'],
  wonN: [
    '{a} von {b} geschafft',
    '{a} of {b} completed',
    '{a} de {b} logradas',
    '{a} sur {b} réussies',
    '完成 {a} / {b}',
    '{b} 回中 {a} 回達成'
  ],
  language: ['Sprache', 'Language', 'Idioma', 'Langue', '语言', '言語'],
  depthSet: ['Analysetiefe', 'Analysis depth', 'Profundidad', 'Profondeur', '分析深度', '解析の深さ'],
  fast: ['Schnell', 'Fast', 'Rápida', 'Rapide', '快速', '高速'],
  deep: ['Tief', 'Deep', 'Profunda', 'Profonde', '深入', '深い'],
  ultra: ['Ultra', 'Ultra', 'Ultra', 'Ultra', '极致', 'ウルトラ'],
  depthInfo: [
    'Tiefer ist genauer, dauert aber deutlich länger. Gilt für neue Analysen.',
    'Deeper is more precise but takes much longer. Applies to new analyses.',
    'Más profundo es más preciso pero tarda más. Para análisis nuevos.',
    'Plus profond est plus précis mais plus long. Pour les nouvelles analyses.',
    '越深越准，但更耗时。对新分析生效。',
    '深いほど正確ですが時間がかかります。新しい解析に適用。'
  ],
  power: ['Prozessor', 'Processor', 'Procesador', 'Processeur', '处理器', 'プロセッサ'],
  pAuto: ['Volle Kraft', 'Full power', 'A tope', 'Pleine puissance', '全速', '全開'],
  pLow: ['Leise', 'Quiet', 'Suave', 'Discret', '安静', '静か'],
  sound: ['Zuggeräusche', 'Move sounds', 'Sonidos', 'Sons', '走棋音效', '駒音'],
  on: ['An', 'On', 'Sí', 'Oui', '开', 'オン'],
  off: ['Aus', 'Off', 'No', 'Non', '关', 'オフ'],
  reAnalyse: [
    'Nochmal tiefer analysieren',
    'Analyse again deeper',
    'Analizar más a fondo',
    'Analyser plus en profondeur',
    '更深入重新分析',
    'より深く再解析'
  ],
  credits: [
    'Engine: Stockfish 17.1 (GPLv3). Eröffnungen: Lichess (CC0). Figuren: Colin Burnett (CC BY SA 3.0). Kein offizielles Produkt von chess.com.',
    'Engine: Stockfish 17.1 (GPLv3). Openings: Lichess (CC0). Pieces: Colin Burnett (CC BY SA 3.0). Not an official chess.com product.',
    'Motor: Stockfish 17.1 (GPLv3). Aperturas: Lichess (CC0). Piezas: Colin Burnett (CC BY SA 3.0). No es un producto oficial de chess.com.',
    'Moteur : Stockfish 17.1 (GPLv3). Ouvertures : Lichess (CC0). Pièces : Colin Burnett (CC BY SA 3.0). Pas un produit officiel de chess.com.',
    '引擎：Stockfish 17.1 (GPLv3)。开局：Lichess (CC0)。棋子：Colin Burnett (CC BY SA 3.0)。非 chess.com 官方产品。',
    'エンジン：Stockfish 17.1 (GPLv3)。定跡：Lichess (CC0)。駒：Colin Burnett (CC BY SA 3.0)。chess.com の公式製品ではありません。'
  ]
};
for (const k in S) if (S[k].length !== 6) console.error('i18n', k, S[k].length);
let li = 0;
export const setLang = (l) => {
  li = Math.max(0, order.indexOf(l));
  document.documentElement.lang = order[li];
};
export const lang = () => order[li];
export const t = (k, v) => {
  let s = S[k] ? S[k][li] : k;
  if (v) for (const x in v) s = s.replaceAll('{' + x + '}', v[x]);
  return s;
};
export const has = (k) => k in S;

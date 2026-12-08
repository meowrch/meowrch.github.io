import { hotkeySets as legacyHotkeySets, type HotkeyEntry, type HotkeySet } from './hotkeys';

// Bindings in Meowrch v4.2.0: hypr/default/keybindings.lua, bspwm/sxhkdrc and
// niri/default/binds.kdl. Keep the 4.1 data unchanged for the archived widget.
const entry = (keys: string[], category: string, label: string, labelRu: string): HotkeyEntry =>
	({ keys, category, label, labelRu });

const sharedMenus = [
	entry(['Super', 'A'], 'Apps', 'Application launcher', 'Меню приложений'),
	entry(['Super', 'V'], 'Apps', 'Clipboard history', 'История буфера обмена'),
	entry(['Super', 'W'], 'System', 'Wallpaper picker: photos, videos, Wallpaper Engine and shaders', 'Обои: фото, видео, Wallpaper Engine и шейдеры'),
	entry(['Super', 'T'], 'System', 'Pawlette themes', 'Темы Pawlette'),
	entry(['Super', 'X'], 'System', 'Power menu', 'Меню питания'),
	entry(['Super', 'P'], 'System', 'Control centre: Wi-Fi, Bluetooth and sound', 'Центр управления: Wi-Fi, Bluetooth и звук'),
	entry(['Super', 'N'], 'System', 'Notification centre', 'Центр уведомлений'),
	entry(['Super', 'Alt', 'N'], 'System', 'Wi-Fi networks', 'Список сетей Wi-Fi'),
	entry(['Super', 'D'], 'System', 'Calendar (Mewline)', 'Календарь (Mewline)'),
	entry(['Super', 'I'], 'System', 'Dashboard and quick access (Mewline)', 'Сведения о системе и быстрый доступ (Mewline)'),
	entry(['Super', 'O'], 'System', 'Mewline Settings', 'Настройки Mewline'),
	entry(['Super', 'M'], 'Media & hardware', 'Music player (Mewline)', 'Плеер (Mewline)'),
	entry(['Super', 'U'], 'System', 'System usage (Mewline)', 'Нагрузка на систему (Mewline)'),
];

const switchBar = (other: string) => [
	entry(['Super', 'B'], 'System', 'Hide or show the bar', 'Скрыть или вернуть панель'),
	entry(['Super', 'Shift', 'B'], 'System', `Switch bars (Mewline ↔ ${other})`, `Переключить панель (Mewline ↔ ${other})`),
];
const emoji = entry(['Super', '.'], 'Apps', 'Emoji picker', 'Выбор эмодзи');
const replacedKeys = new Set([
	...sharedMenus.map(({ keys }) => keys.join('+')),
	'Super+B', 'Super+Shift+B', 'Super+.', 'Super+`',
	'Super+Alt+A', 'Super+Alt+<', 'Super+Alt+V', 'Super+Alt+P', 'Super+Alt+D',
	'Super+Alt+B', 'Super+Alt+W', 'Super+Alt+T', 'Super+Alt+Tab',
]);

const updatedSets = legacyHotkeySets.map((set): HotkeySet => {
	const hyprland = set.id === 'hyprland';
	const unchanged = set.entries.filter(({ keys }) => !replacedKeys.has(keys.join('+')));
	return {
		...set,
		note: hyprland
			? 'Defaults: `~/.config/hypr/default/keybindings.lua`. Put personal bindings in `~/.config/hypr/userprefs.lua`.'
			: 'Bindings: `~/.config/bspwm/sxhkdrc`. The shipped Super + Shift + arrow swaps windows; the later resize bind uses the same keys.',
		noteRu: hyprland
			? 'Привязки по умолчанию — в `~/.config/hypr/default/keybindings.lua`, свои добавляйте в `~/.config/hypr/userprefs.lua`.'
			: 'Привязки — в `~/.config/bspwm/sxhkdrc`. Super + Shift + стрелка меняет окна местами: ниже на эти же клавиши назначен resize.',
		entries: [
			...sharedMenus,
			...switchBar(hyprland ? 'Waybar' : 'Polybar'),
			hyprland ? entry(['Super', '.'], 'Apps', 'Emoji picker (physical key code:60)', 'Выбор эмодзи (код физической клавиши `code:60`)') : emoji,
			entry(['Super', 'Shift', 'Space'], 'Windows', 'Float and pin the window', 'Сделать окно плавающим и закрепить'),
			...(hyprland ? [entry(['Super', 'F11'], 'Windows', 'Toggle Desktop Mode (Mewline + Hyprbars)', 'Режим рабочего стола (Mewline + Hyprbars)')] : []),
			...unchanged,
		],
	};
});

const niri: HotkeySet = {
	id: 'niri',
	label: 'Niri',
	note: 'The stock bindings are in `~/.config/niri/default/binds.kdl`. Edit `~/.config/niri/userprefs.kdl` for personal shortcuts. In a normal login, Niri’s Mod is Super.',
	noteRu: 'Штатные привязки — в `~/.config/niri/default/binds.kdl`, свои — в `~/.config/niri/userprefs.kdl`. В обычной сессии Mod — это Super.',
	entries: [
		...sharedMenus,
		...switchBar('Waybar'),
		emoji,
		entry(['Super', 'Return'], 'Apps', 'Terminal (Kitty)', 'Терминал (Kitty)'),
		entry(['Super', 'E'], 'Apps', 'File manager (Nemo)', 'Файловый менеджер (Nemo)'),
		entry(['Ctrl', 'Shift', 'Esc'], 'Apps', 'System monitor (btop)', 'Системный монитор (btop)'),
		entry(['Super', 'Shift', 'C'], 'Apps', 'VS Code', 'VS Code'),
		entry(['Super', 'Shift', 'F'], 'Apps', 'Firefox', 'Firefox'),
		entry(['Super', 'Shift', 'T'], 'Apps', 'Telegram', 'Telegram'),
		entry(['Super', 'Shift', 'O'], 'Apps', 'Obsidian', 'Obsidian'),
		entry(['Super', 'Shift', 'P'], 'Apps', 'PipeWire audio control (pwvucontrol)', 'Микшер PipeWire (pwvucontrol)'),
		entry(['Super', 'Shift', 'Y'], 'Apps', 'Yazi in Kitty', 'Yazi в Kitty'),
		entry(['Print'], 'System', 'Screenshot of a selected area', 'Скриншот выделенной области'),
		entry(['Super', 'Print'], 'System', 'Full-screen screenshot', 'Скриншот всего экрана'),
		entry(['Ctrl', 'Print'], 'System', 'Niri screenshot tool', 'Скриншот через Niri'),
		entry(['Alt', 'Print'], 'System', 'Niri full-screen screenshot', 'Скриншот всего экрана через Niri'),
		entry(['Super', 'L'], 'System', 'Lock the screen', 'Заблокировать экран'),
		entry(['Super', 'C'], 'System', 'Pick a colour', 'Взять цвет с экрана'),
		entry(['Super', 'Delete'], 'System', 'Quit Niri', 'Выйти из Niri'),
		entry(['Super', 'Q'], 'Windows', 'Close the window', 'Закрыть окно'),
		entry(['Super', 'Space'], 'Windows', 'Toggle floating mode', 'Переключить плавающий режим'),
		entry(['Alt', 'Return'], 'Windows', 'Toggle fullscreen', 'Переключить полноэкранный режим'),
		entry(['Super', '←/→'], 'Windows', 'Focus the neighbouring column', 'Перейти к соседней колонке'),
		entry(['Super', '↑/↓'], 'Windows', 'Focus a window or workspace up or down', 'Перейти к окну или рабочему столу выше или ниже'),
		entry(['Alt', 'Tab'], 'Windows', 'Focus the previous window', 'Перейти к предыдущему окну'),
		entry(['Super', 'Shift', '←/→'], 'Windows', 'Change column width by 10%', 'Изменить ширину колонки на 10%'),
		entry(['Super', 'Shift', '↑/↓'], 'Windows', 'Change window height by 10%', 'Изменить высоту окна на 10%'),
		entry(['Super', 'Shift', 'Ctrl', '←/→'], 'Windows', 'Move the column left or right', 'Переместить колонку влево или вправо'),
		entry(['Super', 'Shift', 'Ctrl', '↑/↓'], 'Windows', 'Move the window up or down', 'Переместить окно выше или ниже'),
		entry(['Super', ', / ['], 'Windows', 'Take a window into the column', 'Забрать окно в колонку'),
		entry(['Super', ']'], 'Windows', 'Move a window out of the column', 'Вынести окно из колонки'),
		entry(['Super', '− / ='], 'Windows', 'Change column width by 10%', 'Изменить ширину колонки на 10%'),
		entry(['Super', 'R'], 'Windows', 'Cycle preset column widths', 'Перебрать готовые варианты ширины колонки'),
		entry(['Super', 'F'], 'Windows', 'Maximise the column', 'Развернуть колонку'),
		entry(['Super', 'Ctrl', 'F'], 'Windows', 'Expand the column to the available width', 'Растянуть колонку на свободное место'),
		entry(['Super', '1…0'], 'Workspaces', 'Switch to workspace 1–10', 'Переключиться на рабочий стол 1–10'),
		entry(['Super', 'Shift', '1…0'], 'Workspaces', 'Move the window to workspace 1–10', 'Перенести окно на рабочий стол 1–10'),
		entry(['Super', 'Ctrl', '←↑↓→'], 'Workspaces', 'Previous (left/up) or next workspace (right/down)', 'Предыдущий (влево/вверх) или следующий (вправо/вниз) рабочий стол'),
		entry(['Super', 'Wheel ↑/↓'], 'Workspaces', 'Scroll through workspaces', 'Переключать рабочие столы колесом'),
		entry(['Super', 'Wheel ←/→'], 'Workspaces', 'Scroll through columns', 'Переключать колонки горизонтальной прокруткой'),
		entry(['Super', 'Shift', 'Wheel ↑/↓'], 'Workspaces', 'Scroll through columns with a vertical wheel', 'Переключать колонки обычным колесом'),
		entry(['Super', 'S'], 'Workspaces', 'Show or hide the overview', 'Показать или скрыть обзор рабочих столов'),
		entry(['Super', 'Alt', 'S'], 'Workspaces', 'Move the window to the next workspace', 'Перенести окно на следующий рабочий стол'),
		entry(['Volume Up / Down'], 'Media & hardware', 'Change output volume', 'Изменить громкость'),
		entry(['Volume Mute'], 'Media & hardware', 'Mute or unmute the output', 'Включить или выключить звук'),
		entry(['Mic Mute'], 'Media & hardware', 'Mute or unmute the microphone', 'Включить или выключить микрофон'),
		entry(['Play / Pause'], 'Media & hardware', 'Play or pause media (playerctl)', 'Воспроизвести или поставить на паузу (playerctl)'),
		entry(['Previous / Next Track'], 'Media & hardware', 'Previous or next track', 'Предыдущий или следующий трек'),
		entry(['Stop'], 'Media & hardware', 'Stop playback', 'Остановить воспроизведение'),
		entry(['Brightness Up / Down'], 'Media & hardware', 'Change screen brightness', 'Изменить яркость экрана'),
		entry(['Super', '/'], 'Hotkeys & help', 'Niri’s built-in shortcut overlay', 'Встроенная шпаргалка Niri'),
		entry(['Super', 'Esc'], 'Hotkeys & help', 'Toggle keyboard shortcuts inhibition', 'Отключить или вернуть горячие клавиши'),
	],
};

export const hotkeySets42 = [...updatedSets, niri];

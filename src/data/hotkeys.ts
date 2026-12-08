/**
 * Hotkey data for the interactive cheat sheet.
 * Source: meowrch 4.1.1 — `home/.config/hypr/default/keybindings.lua`,
 * `home/.config/hypr/userprefs.lua` and `home/.config/bspwm/sxhkdrc`.
 *
 * Every entry is copied from those files, not from memory: the label says what
 * the bound command actually does.
 */

export type HotkeyEntry = {
	keys: string[];
	label: string;
	labelRu?: string;
	category: string;
};

export type HotkeySet = {
	id: 'hyprland' | 'bspwm' | 'niri';
	label: string;
	note?: string;
	noteRu?: string;
	entries: HotkeyEntry[];
};

export const hotkeyCategories = [
	'Apps',
	'System',
	'Windows',
	'Workspaces',
	'Media & hardware',
	'Hotkeys & help',
];

export const hotkeySets: HotkeySet[] = [
	{
		id: 'hyprland',
		label: 'Hyprland',
		note: 'Defaults live in `~/.config/hypr/default/keybindings.lua`, the six app shortcuts in `~/.config/hypr/userprefs.lua`. The Mewline island keys (`Super + Alt + …`) are not part of the shipped config.',
		noteRu:
			'Привязки лежат в `~/.config/hypr/default/keybindings.lua`, шесть приложений — в `~/.config/hypr/userprefs.lua`. Клавиш островка Mewline (`Super + Alt + …`) в поставляемом конфиге нет.',
		entries: [
			{ keys: ['Super', 'Return'], label: 'Terminal (kitty)', labelRu: 'Терминал (kitty)', category: 'Apps' },
			{ keys: ['Super', 'E'], label: 'File manager (Nemo)', labelRu: 'Файловый менеджер (Nemo)', category: 'Apps' },
			{ keys: ['Super', 'A'], label: 'Application launcher (rofi -show drun)', labelRu: 'Запуск приложений (rofi -show drun)', category: 'Apps' },
			{ keys: ['Super', 'V'], label: 'Clipboard history (cliphist + Rofi)', labelRu: 'История буфера обмена (cliphist + Rofi)', category: 'Apps' },
			{ keys: ['Super', '`'], label: 'Emoji picker (rofimoji) — the grave key above Tab, bound as code:60', labelRu: 'Выбор эмодзи (rofimoji) — клавиша обратного апострофа над Tab, привязана как code:60', category: 'Apps' },
			{ keys: ['Ctrl', 'Shift', 'Esc'], label: 'System monitor (btop in kitty)', labelRu: 'Системный монитор (btop в kitty)', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'C'], label: 'VS Code', labelRu: 'VS Code', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'F'], label: 'Firefox', labelRu: 'Firefox', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'T'], label: 'Telegram', labelRu: 'Telegram', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'O'], label: 'Obsidian', labelRu: 'Obsidian', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'P'], label: 'PipeWire audio control (pwvucontrol)', labelRu: 'Управление звуком PipeWire (pwvucontrol)', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'Y'], label: 'Yazi in kitty', labelRu: 'Yazi в kitty', category: 'Apps' },

			{ keys: ['Super', 'W'], label: 'Wallpaper picker (Rofi)', labelRu: 'Выбор обоев (Rofi)', category: 'System' },
			{ keys: ['Super', 'T'], label: 'Theme picker (Pawlette, Rofi)', labelRu: 'Выбор темы (Pawlette, Rofi)', category: 'System' },
			{ keys: ['Print'], label: 'Screenshot of a selected area (slurp + satty)', labelRu: 'Скриншот выделенной области (slurp + satty)', category: 'System' },
			{ keys: ['Super', 'Print'], label: 'Full-screen screenshot to the clipboard', labelRu: 'Скриншот всего экрана в буфер обмена', category: 'System' },
			{ keys: ['Super', 'C'], label: 'Colour picker (hyprpicker)', labelRu: 'Выбор цвета (hyprpicker)', category: 'System' },
			{ keys: ['Super', 'L'], label: 'Lock the screen (hyprlock)', labelRu: 'Блокировка экрана (hyprlock)', category: 'System' },
			{ keys: ['Super', 'X'], label: 'Power menu: lock, logout, suspend, reboot, shutdown', labelRu: 'Меню питания: блокировка, выход, сон, перезагрузка, выключение', category: 'System' },
			{ keys: ['Super', 'B'], label: 'Hide or show the bar (Mewline or Waybar)', labelRu: 'Скрыть или показать панель (Mewline или Waybar)', category: 'System' },
			{ keys: ['Super', 'Shift', 'B'], label: 'Switch to the next bar (Mewline ↔ Waybar)', labelRu: 'Переключиться на другую панель (Mewline ↔ Waybar)', category: 'System' },
			{ keys: ['Super', 'N'], label: 'Notification centre (SwayNC)', labelRu: 'Центр уведомлений (SwayNC)', category: 'System' },
			{ keys: ['Caps Lock'], label: 'Refresh the Caps Lock indicator in Waybar (on release)', labelRu: 'Обновить индикатор Caps Lock в Waybar (при отпускании)', category: 'System' },
			{ keys: ['Super', 'Delete'], label: 'Exit the Hyprland session', labelRu: 'Выйти из сеанса Hyprland', category: 'System' },
			{ keys: ['Ctrl', 'Shift', 'R'], label: 'Reload the Hyprland config (hyprctl reload)', labelRu: 'Перезагрузить конфиг Hyprland (hyprctl reload)', category: 'System' },

			{ keys: ['Super', 'Q'], label: 'Close the window', labelRu: 'Закрыть окно', category: 'Windows' },
			{ keys: ['Super', 'K'], label: 'Kill the window', labelRu: 'Принудительно закрыть окно', category: 'Windows' },
			{ keys: ['Super', 'P'], label: 'Float the window if needed and pin it', labelRu: 'Сделать окно плавающим при необходимости и закрепить', category: 'Windows' },
			{ keys: ['Super', 'Space'], label: 'Toggle floating mode', labelRu: 'Переключить плавающий режим', category: 'Windows' },
			{ keys: ['Alt', 'Return'], label: 'Toggle fullscreen', labelRu: 'Переключить полноэкранный режим', category: 'Windows' },
			{ keys: ['Alt', 'Tab'], label: 'Focus the window below (same as Super + Down)', labelRu: 'Перевести фокус на окно ниже (как Super + Down)', category: 'Windows' },
			{ keys: ['Super', '←↑↓→'], label: 'Focus the window in a direction', labelRu: 'Перевести фокус на окно в направлении', category: 'Windows' },
			{ keys: ['Super', 'Shift', 'Ctrl', '←↑↓→'], label: 'Move the window in a direction', labelRu: 'Переместить окно в направлении', category: 'Windows' },
			{ keys: ['Super', 'Shift', '←↑↓→'], label: 'Resize the window (repeats while held)', labelRu: 'Изменить размер окна (повторяется при удержании)', category: 'Windows' },
			{ keys: ['Super', 'LMB drag'], label: 'Move the window with the mouse', labelRu: 'Переместить окно мышью', category: 'Windows' },
			{ keys: ['Super', 'RMB drag'], label: 'Resize the window with the mouse', labelRu: 'Изменить размер окна мышью', category: 'Windows' },
			{ keys: ['Super', 'Alt', 'S'], label: 'Move the window into or out of the special workspace', labelRu: 'Переместить окно в специальный рабочий стол или обратно', category: 'Windows' },
			{ keys: ['Super', 'S'], label: 'Show or hide the special workspace', labelRu: 'Показать или скрыть специальный рабочий стол', category: 'Windows' },

			{ keys: ['Super', '1…0'], label: 'Switch to workspace 1–10', labelRu: 'Переключиться на рабочий стол 1–10', category: 'Workspaces' },
			{ keys: ['Super', 'Shift', '1…0'], label: 'Move the window to workspace 1–10', labelRu: 'Переместить окно на рабочий стол 1–10', category: 'Workspaces' },
			{ keys: ['Super', 'Ctrl', '→'], label: 'Next workspace on this monitor', labelRu: 'Следующий рабочий стол на этом мониторе', category: 'Workspaces' },
			{ keys: ['Super', 'Ctrl', '←'], label: 'Previous workspace on this monitor', labelRu: 'Предыдущий рабочий стол на этом мониторе', category: 'Workspaces' },
			{ keys: ['Super', 'Ctrl', '↓'], label: 'First empty workspace', labelRu: 'Первый пустой рабочий стол', category: 'Workspaces' },
			{ keys: ['Super', 'Wheel'], label: 'Next or previous workspace on any monitor (wheel down / up)', labelRu: 'Следующий или предыдущий рабочий стол на любом мониторе (колесо вниз / вверх)', category: 'Workspaces' },

			{ keys: ['Volume Up'], label: 'Increase the output volume (repeats)', labelRu: 'Увеличить громкость (повторяется)', category: 'Media & hardware' },
			{ keys: ['Volume Down'], label: 'Decrease the output volume (repeats)', labelRu: 'Уменьшить громкость (повторяется)', category: 'Media & hardware' },
			{ keys: ['Volume Mute'], label: 'Mute or unmute the output', labelRu: 'Включить или выключить звук', category: 'Media & hardware' },
			{ keys: ['Mic Mute'], label: 'Mute or unmute the microphone', labelRu: 'Включить или выключить микрофон', category: 'Media & hardware' },
			{ keys: ['Play / Pause'], label: 'Play or pause media (playerctl)', labelRu: 'Воспроизвести или поставить на паузу (playerctl)', category: 'Media & hardware' },
			{ keys: ['Next Track'], label: 'Next track', labelRu: 'Следующий трек', category: 'Media & hardware' },
			{ keys: ['Previous Track'], label: 'Previous track', labelRu: 'Предыдущий трек', category: 'Media & hardware' },
			{ keys: ['Stop'], label: 'Stop playback', labelRu: 'Остановить воспроизведение', category: 'Media & hardware' },
			{ keys: ['Brightness Up'], label: 'Increase the brightness (repeats)', labelRu: 'Увеличить яркость (повторяется)', category: 'Media & hardware' },
			{ keys: ['Brightness Down'], label: 'Decrease the brightness (repeats)', labelRu: 'Уменьшить яркость (повторяется)', category: 'Media & hardware' },

			{ keys: ['Super', '/'], label: 'HotKeyHub cheat sheet (reads hyprland.lua)', labelRu: 'Шпаргалка HotKeyHub (читает hyprland.lua)', category: 'Hotkeys & help' },
			{ keys: ['Super', 'Esc'], label: 'Disable all keybinds (passthru submap)', labelRu: 'Отключить все горячие клавиши (submap passthru)', category: 'Hotkeys & help' },
			{ keys: ['Super', 'Esc'], label: 'Restore all keybinds (inside the passthru submap)', labelRu: 'Вернуть все горячие клавиши (внутри submap passthru)', category: 'Hotkeys & help' },
		],
	},
	{
		id: 'bspwm',
		label: 'BSPWM',
		note: 'Binds live in `~/.config/bspwm/sxhkdrc`. In 4.1.1 `Super + Shift + ←/↑/→/↓` is declared twice — once as a swap and once as a resize — and sxhkd keeps the first grab, so the arrows swap windows and the resize block never fires. The `alt + shift` line is declared too, but sxhkd has no key to grab there, so the layout switch does not work through it.',
		noteRu:
			'Привязки лежат в `~/.config/bspwm/sxhkdrc`. В 4.1.1 `Super + Shift + ←/↑/→/↓` объявлен дважды — как swap и как resize — sxhkd берёт первое совпадение, поэтому стрелки меняют окна, а блок resize не срабатывает. Строка `alt + shift` тоже объявлена, но захватывать там нечего, поэтому переключение раскладки через неё не работает.',
		entries: [
			{ keys: ['Super', 'Return'], label: 'Terminal (kitty)', labelRu: 'Терминал (kitty)', category: 'Apps' },
			{ keys: ['Super', 'E'], label: 'File manager (Nemo)', labelRu: 'Файловый менеджер (Nemo)', category: 'Apps' },
			{ keys: ['Super', 'A'], label: 'Application launcher (rofi -show drun)', labelRu: 'Запуск приложений (rofi -show drun)', category: 'Apps' },
			{ keys: ['Super', 'V'], label: 'Clipboard history (cliphist + Rofi)', labelRu: 'История буфера обмена (cliphist + Rofi)', category: 'Apps' },
			{ keys: ['Super', '.'], label: 'Emoji picker (rofimoji)', labelRu: 'Выбор эмодзи (rofimoji)', category: 'Apps' },
			{ keys: ['Ctrl', 'Shift', 'Esc'], label: 'System monitor (btop in kitty)', labelRu: 'Системный монитор (btop в kitty)', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'C'], label: 'VS Code', labelRu: 'VS Code', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'F'], label: 'Firefox', labelRu: 'Firefox', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'T'], label: 'Telegram', labelRu: 'Telegram', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'O'], label: 'Obsidian', labelRu: 'Obsidian', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'P'], label: 'PipeWire audio control (pwvucontrol)', labelRu: 'Управление звуком PipeWire (pwvucontrol)', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'Y'], label: 'Yazi in kitty', labelRu: 'Yazi в kitty', category: 'Apps' },
			{ keys: ['Super', 'Alt', 'A'], label: 'Mewline island: application launcher', labelRu: 'Островок Mewline: запуск приложений', category: 'Apps' },
			{ keys: ['Super', 'Alt', '<'], label: 'Mewline island: emoji picker (sxhkd keysym less = Shift + ,)', labelRu: 'Островок Mewline: выбор эмодзи (sxhkd keysym less = Shift + ,)', category: 'Apps' },
			{ keys: ['Super', 'Alt', 'V'], label: 'Mewline island: clipboard history', labelRu: 'Островок Mewline: история буфера обмена', category: 'Apps' },

			{ keys: ['Super', 'W'], label: 'Wallpaper picker (Rofi)', labelRu: 'Выбор обоев (Rofi)', category: 'System' },
			{ keys: ['Super', 'T'], label: 'Theme picker (Pawlette, Rofi)', labelRu: 'Выбор темы (Pawlette, Rofi)', category: 'System' },
			{ keys: ['Print'], label: 'Screenshot of a selected area (maim + satty)', labelRu: 'Скриншот выделенной области (maim + satty)', category: 'System' },
			{ keys: ['Super', 'Print'], label: 'Full-screen screenshot to the clipboard', labelRu: 'Скриншот всего экрана в буфер обмена', category: 'System' },
			{ keys: ['Super', 'C'], label: 'Colour picker (xcolor)', labelRu: 'Выбор цвета (xcolor)', category: 'System' },
			{ keys: ['Super', 'L'], label: 'Lock the screen (betterlockscreen)', labelRu: 'Блокировка экрана (betterlockscreen)', category: 'System' },
			{ keys: ['Super', 'X'], label: 'Power menu: lock, logout, suspend, reboot, shutdown', labelRu: 'Меню питания: блокировка, выход, сон, перезагрузка, выключение', category: 'System' },
			{ keys: ['Super', 'B'], label: 'Hide or show the bar (Mewline or Polybar)', labelRu: 'Скрыть или показать панель (Mewline или Polybar)', category: 'System' },
			{ keys: ['Super', 'Shift', 'B'], label: 'Switch to the next bar (Mewline ↔ Polybar)', labelRu: 'Переключиться на другую панель (Mewline ↔ Polybar)', category: 'System' },
			{ keys: ['Alt', 'Shift'], label: 'Keyboard layout: declared to run xkb-switch -n, but a chord without a real key cannot be grabbed', labelRu: 'Раскладка клавиатуры: объявлена команда xkb-switch -n, но аккорд без реальной клавиши не перехватывается', category: 'System' },
			{ keys: ['Super', 'Delete'], label: 'Exit the BSPWM session (bspc quit)', labelRu: 'Выйти из сеанса BSPWM (bspc quit)', category: 'System' },
			{ keys: ['Ctrl', 'Shift', 'R'], label: 'Restart BSPWM and sxhkd', labelRu: 'Перезапустить BSPWM и sxhkd', category: 'System' },
			{ keys: ['Super', 'Alt', 'P'], label: 'Mewline island: power menu', labelRu: 'Островок Mewline: меню питания', category: 'System' },
			{ keys: ['Super', 'Alt', 'D'], label: 'Mewline island: calendar and notification history', labelRu: 'Островок Mewline: календарь и история уведомлений', category: 'System' },
			{ keys: ['Super', 'Alt', 'B'], label: 'Mewline island: Bluetooth devices', labelRu: 'Островок Mewline: устройства Bluetooth', category: 'System' },
			{ keys: ['Super', 'Alt', 'N'], label: 'Mewline island: network manager', labelRu: 'Островок Mewline: управление сетью', category: 'System' },
			{ keys: ['Super', 'Alt', 'W'], label: 'Mewline island: wallpaper picker', labelRu: 'Островок Mewline: выбор обоев', category: 'System' },
			{ keys: ['Super', 'Alt', 'T'], label: 'Mewline island: Pawlette themes', labelRu: 'Островок Mewline: темы Pawlette', category: 'System' },

			{ keys: ['Super', 'Q'], label: 'Close the window', labelRu: 'Закрыть окно', category: 'Windows' },
			{ keys: ['Super', 'K'], label: 'Kill the window', labelRu: 'Принудительно закрыть окно', category: 'Windows' },
			{ keys: ['Super', 'P'], label: 'Float the window if needed, then stick and lock it', labelRu: 'Сделать окно плавающим при необходимости, затем сделать липким и зафиксировать', category: 'Windows' },
			{ keys: ['Super', 'Space'], label: 'Toggle floating mode', labelRu: 'Переключить плавающий режим', category: 'Windows' },
			{ keys: ['Alt', 'Return'], label: 'Toggle fullscreen', labelRu: 'Переключить полноэкранный режим', category: 'Windows' },
			{ keys: ['Alt', 'Tab'], label: 'Switch to the last focused window', labelRu: 'Переключиться на последнее активное окно', category: 'Windows' },
			{ keys: ['Super', '←↑↓→'], label: 'Focus the window in a direction', labelRu: 'Перевести фокус на окно в направлении', category: 'Windows' },
			{ keys: ['Super', 'Shift', '←↑↓→'], label: 'Swap the window in a direction', labelRu: 'Поменять окно местами с соседним в направлении', category: 'Windows' },
			{ keys: ['Super', 'Shift', 'Ctrl', '←↑↓→'], label: 'Move the window in a direction (same result as the swap above)', labelRu: 'Переместить окно в направлении (тот же результат, что у обмена выше)', category: 'Windows' },

			{ keys: ['Super', '1…0'], label: 'Switch to workspace 1–10', labelRu: 'Переключиться на рабочий стол 1–10', category: 'Workspaces' },
			{ keys: ['Super', 'Shift', '1…0'], label: 'Move the window to workspace 1–10', labelRu: 'Переместить окно на рабочий стол 1–10', category: 'Workspaces' },
			{ keys: ['Super', 'Ctrl', '→'], label: 'Next workspace on this monitor', labelRu: 'Следующий рабочий стол на этом мониторе', category: 'Workspaces' },
			{ keys: ['Super', 'Ctrl', '←'], label: 'Previous workspace on this monitor', labelRu: 'Предыдущий рабочий стол на этом мониторе', category: 'Workspaces' },
			{ keys: ['Super', 'Ctrl', '↓'], label: 'First empty workspace', labelRu: 'Первый пустой рабочий стол', category: 'Workspaces' },
			{ keys: ['Super', 'Wheel'], label: 'Next workspace (wheel up) or previous one (wheel down), on this monitor', labelRu: 'Следующий (колесо вверх) или предыдущий (колесо вниз) рабочий стол на этом мониторе', category: 'Workspaces' },
			{ keys: ['Super', 'Alt', 'Tab'], label: 'Mewline island: workspaces and windows', labelRu: 'Островок Mewline: рабочие столы и окна', category: 'Workspaces' },

			{ keys: ['Volume Up'], label: 'Increase the output volume (repeats)', labelRu: 'Увеличить громкость (повторяется)', category: 'Media & hardware' },
			{ keys: ['Volume Down'], label: 'Decrease the output volume (repeats)', labelRu: 'Уменьшить громкость (повторяется)', category: 'Media & hardware' },
			{ keys: ['Volume Mute'], label: 'Mute or unmute the output', labelRu: 'Включить или выключить звук', category: 'Media & hardware' },
			{ keys: ['Mic Mute'], label: 'Mute or unmute the microphone', labelRu: 'Включить или выключить микрофон', category: 'Media & hardware' },
			{ keys: ['Play / Pause'], label: 'Play or pause media (playerctl)', labelRu: 'Воспроизвести или поставить на паузу (playerctl)', category: 'Media & hardware' },
			{ keys: ['Next Track'], label: 'Next track', labelRu: 'Следующий трек', category: 'Media & hardware' },
			{ keys: ['Previous Track'], label: 'Previous track', labelRu: 'Предыдущий трек', category: 'Media & hardware' },
			{ keys: ['Stop'], label: 'Stop playback', labelRu: 'Остановить воспроизведение', category: 'Media & hardware' },
			{ keys: ['Brightness Up'], label: 'Increase the brightness (repeats)', labelRu: 'Увеличить яркость (повторяется)', category: 'Media & hardware' },
			{ keys: ['Brightness Down'], label: 'Decrease the brightness (repeats)', labelRu: 'Уменьшить яркость (повторяется)', category: 'Media & hardware' },

			{ keys: ['Super', '/'], label: 'HotKeyHub cheat sheet (reads sxhkdrc)', labelRu: 'Шпаргалка HotKeyHub (читает sxhkdrc)', category: 'Hotkeys & help' },
			{ keys: ['Super', 'Esc'], label: 'Disable all keybinds (restarts sxhkd with sxhkdrc_disabled)', labelRu: 'Отключить все горячие клавиши (перезапуск sxhkd с sxhkdrc_disabled)', category: 'Hotkeys & help' },
			{ keys: ['Super', 'Esc'], label: 'Restore all keybinds (from sxhkdrc_disabled)', labelRu: 'Вернуть все горячие клавиши (из sxhkdrc_disabled)', category: 'Hotkeys & help' },
		],
	},
];

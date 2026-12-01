/**
 * Hotkey data for the interactive cheat sheet.
 * Source: meowrch 4.1.1 — `home/.config/hypr/default/keybindings.lua`
 * and `home/.config/bspwm/sxhkdrc`.
 */

export type HotkeyEntry = {
	keys: string[];
	label: string;
	category: string;
};

export type HotkeySet = {
	id: 'hyprland' | 'bspwm';
	label: string;
	note?: string;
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
		note: 'Hyprland binds live in `~/.config/hypr/default/keybindings.lua`; override them in `~/.config/hypr/userprefs.lua`.',
		entries: [
			{ keys: ['Super', 'Return'], label: 'Open terminal', category: 'Apps' },
			{ keys: ['Super', 'E'], label: 'Open file manager (Nemo)', category: 'Apps' },
			{ keys: ['Super', 'A'], label: 'Application launcher (Rofi)', category: 'Apps' },
			{ keys: ['Super', 'V'], label: 'Clipboard history', category: 'Apps' },
			{ keys: ['Super', '`'], label: 'Emoji picker', category: 'Apps' },
			{ keys: ['Ctrl', 'Shift', 'Esc'], label: 'System monitor (btop)', category: 'Apps' },

			{ keys: ['Super', 'W'], label: 'Select wallpaper', category: 'System' },
			{ keys: ['Super', 'T'], label: 'Select theme', category: 'System' },
			{ keys: ['Print'], label: 'Screenshot (GUI)', category: 'System' },
			{ keys: ['Super', 'Print'], label: 'Full-screen screenshot', category: 'System' },
			{ keys: ['Super', 'C'], label: 'Pick color from screen', category: 'System' },
			{ keys: ['Super', 'L'], label: 'Lock screen', category: 'System' },
			{ keys: ['Super', 'X'], label: 'Power menu', category: 'System' },
			{ keys: ['Super', 'B'], label: 'Toggle status bar', category: 'System' },
			{ keys: ['Super', 'Shift', 'B'], label: 'Switch to next status bar', category: 'System' },
			{ keys: ['Super', 'N'], label: 'Toggle notification center (SwayNC)', category: 'System' },
			{ keys: ['Super', 'Delete'], label: 'Exit Hyprland session', category: 'System' },
			{ keys: ['Ctrl', 'Shift', 'R'], label: 'Reload Hyprland config', category: 'System' },

			{ keys: ['Super', 'Q'], label: 'Close window', category: 'Windows' },
			{ keys: ['Super', 'K'], label: 'Kill window', category: 'Windows' },
			{ keys: ['Super', 'P'], label: 'Float and pin window', category: 'Windows' },
			{ keys: ['Super', 'Space'], label: 'Toggle floating', category: 'Windows' },
			{ keys: ['Alt', 'Return'], label: 'Toggle fullscreen', category: 'Windows' },
			{ keys: ['Alt', 'Tab'], label: 'Focus next window', category: 'Windows' },
			{ keys: ['Super', '←↑↓→'], label: 'Focus window in direction', category: 'Windows' },
			{ keys: ['Super', 'Shift', 'Ctrl', '←↑↓→'], label: 'Move window in direction', category: 'Windows' },
			{ keys: ['Super', 'Shift', '←↑↓→'], label: 'Resize window', category: 'Windows' },
			{ keys: ['Super', 'Alt', 'S'], label: 'Move window to the special workspace', category: 'Windows' },
			{ keys: ['Super', 'S'], label: 'Show special workspace', category: 'Windows' },

			{ keys: ['Super', '1…0'], label: 'Switch to workspace 1–10', category: 'Workspaces' },
			{ keys: ['Super', 'Shift', '1…0'], label: 'Move window to workspace 1–10', category: 'Workspaces' },
			{ keys: ['Super', 'Ctrl', '←→'], label: 'Previous / next workspace', category: 'Workspaces' },
			{ keys: ['Super', 'Ctrl', '↓'], label: 'First empty workspace', category: 'Workspaces' },
			{ keys: ['Super', 'Scroll'], label: 'Scroll workspaces', category: 'Workspaces' },

			{ keys: ['XF86 Audio'], label: 'Volume up / down / mute', category: 'Media & hardware' },
			{ keys: ['XF86 Mic'], label: 'Mute microphone', category: 'Media & hardware' },
			{ keys: ['XF86 Brightness'], label: 'Brightness up / down', category: 'Media & hardware' },
			{ keys: ['XF86 Play'], label: 'Play / pause / next / previous', category: 'Media & hardware' },

			{ keys: ['Super', 'Escape'], label: 'Disable all keybinds (press again to restore)', category: 'Hotkeys & help' },
			{ keys: ['Super', '/'], label: 'Open hotkey cheat sheet (HotKeyHub)', category: 'Hotkeys & help' },
		],
	},
	{
		id: 'bspwm',
		label: 'BSPWM',
		note: 'BSPWM binds live in `~/.config/bspwm/sxhkdrc`. Reload them with `Ctrl + Shift + R`.',
		entries: [
			{ keys: ['Super', 'Return'], label: 'Open terminal', category: 'Apps' },
			{ keys: ['Super', 'E'], label: 'Open file manager (Nemo)', category: 'Apps' },
			{ keys: ['Super', 'A'], label: 'Application launcher (Rofi)', category: 'Apps' },
			{ keys: ['Super', 'V'], label: 'Clipboard history', category: 'Apps' },
			{ keys: ['Super', '.'], label: 'Emoji picker', category: 'Apps' },
			{ keys: ['Ctrl', 'Shift', 'Esc'], label: 'System monitor (btop)', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'C'], label: 'VS Code', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'F'], label: 'Firefox', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'T'], label: 'Telegram', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'O'], label: 'Obsidian', category: 'Apps' },
			{ keys: ['Super', 'Shift', 'Y'], label: 'Yazi (TUI file manager)', category: 'Apps' },

			{ keys: ['Super', 'W'], label: 'Select wallpaper', category: 'System' },
			{ keys: ['Super', 'T'], label: 'Select theme', category: 'System' },
			{ keys: ['Print'], label: 'Screenshot (GUI)', category: 'System' },
			{ keys: ['Super', 'Print'], label: 'Full-screen screenshot', category: 'System' },
			{ keys: ['Super', 'C'], label: 'Pick color from screen', category: 'System' },
			{ keys: ['Super', 'L'], label: 'Lock screen', category: 'System' },
			{ keys: ['Super', 'X'], label: 'Power menu', category: 'System' },
			{ keys: ['Super', 'B'], label: 'Toggle status bar', category: 'System' },
			{ keys: ['Super', 'Shift', 'B'], label: 'Switch to next status bar', category: 'System' },
			{ keys: ['Super', 'Shift', 'P'], label: 'Audio control (pwvucontrol)', category: 'System' },
			{ keys: ['Alt', 'Shift'], label: 'Switch keyboard layout', category: 'System' },
			{ keys: ['Super', 'Delete'], label: 'Exit BSPWM session', category: 'System' },
			{ keys: ['Ctrl', 'Shift', 'R'], label: 'Reload BSPWM / sxhkd', category: 'System' },

			{ keys: ['Super', 'Q'], label: 'Close window', category: 'Windows' },
			{ keys: ['Super', 'K'], label: 'Kill window', category: 'Windows' },
			{ keys: ['Super', 'P'], label: 'Float and pin window', category: 'Windows' },
			{ keys: ['Super', 'Space'], label: 'Toggle floating', category: 'Windows' },
			{ keys: ['Alt', 'Return'], label: 'Toggle fullscreen', category: 'Windows' },
			{ keys: ['Alt', 'Tab'], label: 'Switch to last window', category: 'Windows' },
			{ keys: ['Super', '←↑↓→'], label: 'Focus window in direction', category: 'Windows' },
			{ keys: ['Super', 'Shift', '←↑↓→'], label: 'Swap window in direction', category: 'Windows' },

			{ keys: ['Super', '1…9'], label: 'Switch to workspace 1–9', category: 'Workspaces' },
			{ keys: ['Super', 'Shift', '1…9'], label: 'Move window to workspace 1–9', category: 'Workspaces' },

			{ keys: ['XF86 Audio'], label: 'Volume up / down / mute', category: 'Media & hardware' },
			{ keys: ['XF86 Mic'], label: 'Mute microphone', category: 'Media & hardware' },
			{ keys: ['XF86 Brightness'], label: 'Brightness up / down', category: 'Media & hardware' },
			{ keys: ['XF86 Play'], label: 'Play / pause / next / previous', category: 'Media & hardware' },

			{ keys: ['Super', 'Escape'], label: 'Disable all keybinds', category: 'Hotkeys & help' },
			{ keys: ['Super', '/'], label: 'Open hotkey cheat sheet (HotKeyHub)', category: 'Hotkeys & help' },
		],
	},
];

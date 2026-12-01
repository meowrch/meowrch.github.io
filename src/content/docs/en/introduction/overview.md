---
title: What you get with Meowrch
description: "A first look at Meowrch 4.1.1 — the two sessions, the Mewline panel and island, the default applications, and what to do on your first day"
sidebar:
  order: 1
---

You have just installed **Meowrch 4.1.1** and logged in for the first time. There is no desktop full of icons and no Start menu — Meowrch is a tiling setup, and most of the work happens through the keyboard, the panel at the top of the screen and a few Rofi menus.

This page is the map for the first hour: what was installed, which keys open what, and where the wiki explains the details.

## What was installed

Meowrch is Arch Linux with a preconfigured set of components. A default 4.1.1 installation gives you:

| Component | What it does |
| :--- | :--- |
| **Arch Linux** | The base system with Meowrch's performance defaults — see [Optimization](/en/optimization/). |
| **Hyprland** | Wayland session with animations, touchpad gestures and a Lua configuration. |
| **BSPWM** | X11 session built on BSPWM and sxhkd for a more conservative setup. |
| **Mewline** | Meowrch's own panel and dynamic island: tray, workspaces, clock, sound, brightness, battery, power and OCR. |
| **Rofi** | Menus for applications, wallpapers, themes, clipboard and power. |
| **Pawlette** | Theme engine; Catppuccin Mocha is preinstalled. |
| **kitty, Nemo, Firefox** | Terminal, file manager and browser, wired as the system defaults. |
| **SDDM, GRUB, Plymouth** | Login screen, bootloader and boot splash, if you selected them in the installer. |

The installer asks which window managers to install and preselects **both**. It also asks for **Fish** or **Zsh** — both shell configs ship in the dotfiles, and only the shell you pick is installed.

## Two sessions, one system

| | Hyprland | BSPWM |
| :--- | :--- | :--- |
| Session type | Wayland | X11 |
| Config | `~/.config/hypr/` — Lua modules, personal file `userprefs.lua` | `~/.config/bspwm/` — shell modules, keybindings in `sxhkdrc` |
| Strong side | Animations, touchpad gestures, modern Wayland applications | X11 applications, conservative rendering, a smaller stack |

Pick the session on the SDDM login screen before entering your password (if you installed SDDM); Hyprland is the preselected default. The installer preselects both sessions. Mewline is part of the Hyprland package set but reads both session types; the BSPWM set adds Polybar, and `Super + B` / `Super + Shift + B` switch bars. The configuration models are different — see [Hyprland](/en/meowrch-base/sessions/hyprland/) and [BSPWM](/en/meowrch-base/sessions/bspwm/).

## The panel and the island

Mewline draws a panel along the **top edge** of the screen. It holds the system tray, workspace numbers, the clock, a combined sound and brightness control with privacy dots, the keyboard layout, Bluetooth and network icons, the battery, the power button and an OCR button.

Clicking parts of the panel does more than show a tooltip:

- the **clock** opens the calendar and notification history;
- the **power button** opens the island's power menu — lock, suspend, logout, reboot, shutdown;
- the **sound and brightness group** opens sliders and microphone controls.

The **dynamic island** is the popup half of Mewline: an application launcher, wallpaper picker, theme picker, emoji picker, clipboard history, Wi-Fi, Bluetooth, a workspaces overview and a compact view with the active window and the playing track.

Three keys worth memorising on day one:

- `Super + A` — Rofi application launcher. Type a name and press Enter.
- `Super + W` — wallpaper selector with previews.
- `Super + T` — theme selector.

`Super + Enter` opens **kitty**, `Super + E` opens **Nemo**. The full inventory is on the [tour page](/en/meowrch-base/tour/).

## Where things live

User configuration is under `~/.config`, helper scripts under `~/.local/bin`, wallpapers under `~/.local/share/wallpapers`. Personal Hyprland changes go to `~/.config/hypr/userprefs.lua`; BSPWM keybindings live in `~/.config/bspwm/sxhkdrc`. The system follows the XDG layout, so your home directory stays clean — [XDG and environment](/en/meowrch-base/xdg/) explains the details.

## Map of the wiki

| Section | What is there |
| :--- | :--- |
| [What's inside Meowrch](/en/meowrch-base/tour/) | Panel modules, the island, Rofi menus, default applications, config paths |
| [Sessions](/en/meowrch-base/sessions/hyprland/) | How the [Hyprland](/en/meowrch-base/sessions/hyprland/) and [BSPWM](/en/meowrch-base/sessions/bspwm/) configs are organised |
| [XDG](/en/meowrch-base/xdg/) | Where configs, data and cache are stored |
| [Customization](/en/meowrch-base/customization/wallpapers/) | [Wallpapers](/en/meowrch-base/customization/wallpapers/) and [themes](/en/meowrch-base/customization/themes/) |
| [Hotkeys](/en/meowrch-base/hotkeys/meowrch-hotkeys/) | The full cheat sheet |
| [Ecosystem](/en/meowrch-base/ecosystem/mewline/mewline/) | Mewline, Pawlette, Nemo Tags and BlueVein |
| [Usage](/en/usage/) | Everyday tasks, including [gaming](/en/usage/gaming/base/) |
| [Optimization](/en/optimization/) | What Meowrch tunes and how to check it |
| [Troubleshooting](/en/troubleshooting/dualboot/windows-hibernation/) | Dual boot, Bluetooth re-pairing, time sync |
| [Installation and removal](/en/installation/complete-guide/) | Install, update and uninstall |

## Your first day

1. **Open something.** Press `Super + A`, type `kitty` and press Enter. Then run `fastfetch` — it prints the system summary with the Meowrch logo.
2. **Walk the panel.** Click the clock, the power button and the sound group once. These are the three places where the panel does more than display information.
3. **Change the look.** `Super + W` picks a wallpaper, `Super + T` picks a theme. Catppuccin Mocha is already installed; the theme menu also has **Dynamic Theme**, which recolours the system from the current wallpaper.
4. **Open the cheat sheet.** `Super + /` starts HotKeyHub with the current keybindings. The same list is on the [hotkeys page](/en/meowrch-base/hotkeys/meowrch-hotkeys/).
5. **Update and find your config.** Run `sudo pacman -Syu`, then open `~/.config/hypr/userprefs.lua` (Hyprland) or `~/.config/bspwm/sxhkdrc` (BSPWM). These are the two files you will edit most.

:::note[Read next]
[What's inside Meowrch](/en/meowrch-base/tour/) covers every panel module, the island, the default applications and the config tree in one place.
:::

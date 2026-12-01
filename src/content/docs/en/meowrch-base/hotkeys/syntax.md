---
title: Syntax
description: How hotkeys are defined in Meowrch 4.x — Hyprland Lua bindings and BSPWM sxhkd
sidebar:
  order: 1
---

import { Tabs, TabItem, Aside } from '@astrojs/starlight/components';

Meowrch 4.x uses two different hotkey systems. Pick the tab for your window manager.

<Tabs>
<TabItem label="Hyprland (Lua)">

Hyprland in Meowrch is configured through **Lua** (`~/.config/hypr/hyprland.lua`), which loads the modules from `~/.config/hypr/default/`. Hotkeys live in `~/.config/hypr/default/keybindings.lua`; personal overrides go to `~/.config/hypr/userprefs.lua`.

### Syntax

```lua
hl.bind(mods .. " + KEY", hl.dsp.<action>(...), { description = "..." })
```

| Argument | Meaning |
| :--- | :--- |
| `mods` | `"SUPER"`, `"SUPER + SHIFT"`, `"CTRL + SHIFT"`, `"ALT"` — combos are joined with `" + "` |
| `KEY` | Single key, e.g. `"Return"`, `"Q"`, `"code:60"` for the backtick key |
| `hl.dsp.*` | Dispatcher: `exec_cmd`, `window.close()`, `window.float({ action = "toggle" })`, `focus({ direction = "right" })`, `workspace.toggle_special()`, `exit()`, … |
| `description` | Shown by HotKeyHub and in the cheat sheet |

### Examples

```lua
local mainMod = "SUPER"
local subMod = mainMod .. " + SHIFT"
local bin = os.getenv("XDG_BIN_HOME") or (os.getenv("HOME") .. "/bin")

-- Run a command
hl.bind(mainMod .. " + Return", hl.dsp.exec_cmd("kitty"), { description = "Open terminal" })

-- Window actions
hl.bind(mainMod .. " + Q", hl.dsp.window.close(), { description = "Close window" })
hl.bind(mainMod .. " + Space", hl.dsp.window.float({ action = "toggle" }), {
	description = "Toggle floating mode",
})

-- Mouse buttons
hl.bind(mainMod .. " + mouse:272", hl.dsp.window.drag(), {
	description = "Move window with mouse",
	mouse = true,
})

-- Repeating key (resize, volume)
hl.bind(subMod .. " + right", hl.dsp.window.resize({ x = 30, y = 0, relative = true }), {
	description = "Resize window right",
	repeating = true,
})
```

<Aside type="note" title="Submaps">
`Super + Escape` switches to the `passthru` submap, which disables all keybinds. Check the current state with `hyprctl submap`.
</Aside>

Official reference: [Hyprland wiki — binds](https://wiki.hyprland.org/configuring/binds/).

</TabItem>

<TabItem label="BSPWM (sxhkd)">

Hotkey configuration is located at `~/.config/bspwm/sxhkdrc`.

Each line in the file is interpreted as follows:

- a line starting with `#` is ignored;
- a line starting with whitespace is read as a command to run;
- otherwise the line is a key combination: key names separated by space or the `+` symbol.

### Syntax

```text
[MODIFIER + ]*[@]SYMBOL
    COMMAND
```

| Element | Meaning |
| :--- | :--- |
| `MODIFIER` | `super`, `hyper`, `meta`, `alt`, `control`, `ctrl`, `shift`, `mode_switch`, `lock`, `mod1`…`mod5` |
| `@` | Run the command on key release instead of key press |
| `SYMBOL` | Key symbol; find it with `xev` |

For mouse buttons use `button1`, `button2`, … `button24`. You can write a sequence `{SYMBOL_1,...,SYMBOL_N}` and pass a matching list of commands in curly brackets — sxhkd substitutes the element matching the pressed key. Escape literal curly braces with a backslash. Ranges like `A-Z` are also supported.

### Usage examples

```text
# On left mouse button press, emulate Alt_R+F1 press
button1
    xte "keydown Alt_R" "keydown F1" "keyup Alt_R" "keyup F1"

# Open a terminal on Super + Return
super + Return
    kitty
```

For more details see the [sxhkd repository](https://github.com/baskerville/sxhkd) or the [Arch Wiki](https://wiki.archlinux.org/title/Sxhkd).

</TabItem>
</Tabs>

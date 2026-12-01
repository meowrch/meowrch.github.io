---
title: Синтаксис
description: Как задаются горячие клавиши в Meowrch 4.x — привязки Hyprland на Lua и sxhkd для BSPWM
sidebar:
    order: 1
---

import { Tabs, TabItem, Aside } from '@astrojs/starlight/components';

В Meowrch 4.x используются две разные системы горячих клавиш. Выберите вкладку для своего оконного менеджера.

<Tabs>
<TabItem label="Hyprland (Lua)">

Hyprland в Meowrch настраивается через **Lua** (`~/.config/hypr/hyprland.lua`), который подключает модули из `~/.config/hypr/default/`. Привязки лежат в `~/.config/hypr/default/keybindings.lua`; личные правки — в `~/.config/hypr/userprefs.lua`.

### Синтаксис

```lua
hl.bind(mods .. " + KEY", hl.dsp.<action>(...), { description = "..." })
```

| Аргумент | Значение |
| :--- | :--- |
| `mods` | `"SUPER"`, `"SUPER + SHIFT"`, `"CTRL + SHIFT"`, `"ALT"` — части соединяются через `" + "` |
| `KEY` | Одна клавиша, например `"Return"`, `"Q"`, `"code:60"` для обратного апострофа |
| `hl.dsp.*` | Диспетчер: `exec_cmd`, `window.close()`, `window.float({ action = "toggle" })`, `focus({ direction = "right" })`, `workspace.toggle_special()`, `exit()` и т.д. |
| `description` | Показывается в HotKeyHub и шпаргалке |

### Примеры

```lua
local mainMod = "SUPER"
local subMod = mainMod .. " + SHIFT"
local bin = os.getenv("XDG_BIN_HOME") or (os.getenv("HOME") .. "/bin")

-- Запуск команды
hl.bind(mainMod .. " + Return", hl.dsp.exec_cmd("kitty"), { description = "Open terminal" })

-- Действия с окнами
hl.bind(mainMod .. " + Q", hl.dsp.window.close(), { description = "Close window" })
hl.bind(mainMod .. " + Space", hl.dsp.window.float({ action = "toggle" }), {
	description = "Toggle floating mode",
})

-- Кнопки мыши
hl.bind(mainMod .. " + mouse:272", hl.dsp.window.drag(), {
	description = "Move window with mouse",
	mouse = true,
})

-- Повторяющаяся клавиша (изменение размера, звук)
hl.bind(subMod .. " + right", hl.dsp.window.resize({ x = 30, y = 0, relative = true }), {
	description = "Resize window right",
	repeating = true,
})
```

<Aside type="note" title="Субмапы">
`Super + Escape` переключает на субмап `passthru`, который отключает все привязки. Текущее состояние можно посмотреть командой `hyprctl submap`.
</Aside>

Официальный справочник: [Hyprland wiki — binds](https://wiki.hyprland.org/configuring/binds/).

</TabItem>

<TabItem label="BSPWM (sxhkd)">

Файл привязок — `~/.config/bspwm/sxhkdrc`.

Каждая строка читается так:

- строка, начинающаяся с `#`, игнорируется;
- строка, начинающаяся с пробела, считается командой;
- иначе строка — это комбинация клавиш: имена клавиш через пробел или `+`.

### Синтаксис

```text
[MODIFIER + ]*[@]SYMBOL
    COMMAND
```

| Элемент | Значение |
| :--- | :--- |
| `MODIFIER` | `super`, `hyper`, `meta`, `alt`, `control`, `ctrl`, `shift`, `mode_switch`, `lock`, `mod1`…`mod5` |
| `@` | Выполнить команду при отпускании, а не при нажатии |
| `SYMBOL` | Символ клавиши; узнать можно через `xev` |

Для кнопок мыши используются `button1`, `button2`, … `button24`. Можно задать последовательность `{SYMBOL_1,...,SYMBOL_N}` и передать такой же список команд в фигурных скобках — sxhkd подставит элемент, соответствующий нажатой клавише. Литеральные фигурные скобки экранируются обратным слешем. Диапазоны вида `A-Z` тоже поддерживаются.

### Примеры

```text
# При нажатии левой кнопки мыши эмулировать Alt_R+F1
button1
    xte "keydown Alt_R" "keydown F1" "keyup Alt_R" "keyup F1"

# Открыть терминал по Super + Return
super + Return
    kitty
```

Подробнее — в [репозитории sxhkd](https://github.com/baskerville/sxhkd) и на [Arch Wiki](https://wiki.archlinux.org/title/Sxhkd).

</TabItem>
</Tabs>

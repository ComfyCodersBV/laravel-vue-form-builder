import { markRaw, type Component } from 'vue'

export type ButtonIcons = Record<string, Component>

const registeredIcons: ButtonIcons = {}

export function registerButtonIcons(icons: ButtonIcons): void {
    for (const [name, icon] of Object.entries(icons)) {
        registeredIcons[name] = markRaw(icon)
    }
}

export function resolveButtonIcon(name: string | null | undefined): Component | null {
    if (!name) {
        return null
    }

    return registeredIcons[name] ?? null
}

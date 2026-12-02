import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export type Item = {
    value: string,
    key: number,
    checked?: boolean;
};

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export async function saveUserData(key: string, value: string): Promise<void> {
    const res = await fetch('/api/user/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value })
    });

    if (res.status === 401) return;
    if (!res.ok) {
        throw new Error(`Failed to save user data: ${res.status}`);
    }
}

export async function getUserData(key: string): Promise<Array<any> | undefined> {
    const res = await fetch(`/api/user/data?key=${encodeURIComponent(key)}`);
    if (res.status === 401) return undefined;
    if (!res.ok) {
        throw new Error(`Failed to load user data: ${res.status}`);
    }

    const body: unknown = await res.json();
    if (typeof body !== "object" || body === null || !("value" in body)) {
        throw new Error("Invalid user data response");
    }

    let value = body.value;
    if (value === null || typeof value === "undefined") return undefined;
    if (typeof value === "string") value = JSON.parse(value);
    return Array.isArray(value) ? value : undefined;
}

export async function getUserCart(): Promise<Item[]> {
    const res = await fetch(`/api/cart/fetch`);
    if (!res.ok) {
        throw new Error(`Failed to fetch cart: ${res.status}`);
    }

    const body: unknown = await res.json();
    if (typeof body !== "object" || body === null || !("value" in body)) {
        throw new Error("Invalid cart response");
    }

    const rows = body.value;
    if (!Array.isArray(rows)) {
        throw new Error("Invalid cart response: expected an array");
    }

    return rows.map((row: unknown): Item => {
        if (
            typeof row !== "object" ||
            row === null ||
            !("Key" in row) ||
            !("Value" in row) ||
            typeof row.Key !== "number" ||
            !Number.isInteger(row.Key) ||
            typeof row.Value !== "string"
        ) {
            throw new Error("Invalid cart item in response");
        }

        return { key: row.Key, value: row.Value };
    });
}

export async function deleteFromUserCart(item: Item): Promise<void> {
    const res = await fetch('/api/cart/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryKey: item.key })
    });

    if (!res.ok) {
        throw new Error(`Failed to remove item from cart: ${res.status}`);
    }
}

export async function addToUserCart(value: string){
    const itemValue = value.trim();
    if (!itemValue) return;

    const res = await fetch('/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: itemValue })
    });

    if (!res.ok) {
        throw new Error(`Failed to add item to cart: ${res.status}`);
    }
}

export function resolveBaseURL(): string | undefined {
    return process.env.NEXT_PUBLIC_SITE_URL ?? process.env.BETTER_AUTH_URL ?? (typeof window !== "undefined" ? window.location.origin : undefined);
}
'use client'
import { useCallback, useEffect, useState } from "react";
import { CloudSync } from 'lucide-react'
import Header from "@/components/Header"
import { Item, getUserCart, addToUserCart, deleteFromUserCart } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";

export default function ShoppingListPage() {
    const [items, setItems] = useState<Item[]>([]);
    const [newEntry, setNewEntry] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const { data: session, isPending } = useSession();

    const fetchShoppingList = useCallback(async () => {
        try {
            setItems(await getUserCart());
            setError(null);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Einkaufsliste konnte nicht geladen werden.');
        }
    }, []);

    async function addToShoppingList(value: string) {
        if (!value.trim()) return;

        try {
            await addToUserCart(value);
            await fetchShoppingList();
            setNewEntry('');
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Eintrag konnte nicht hinzugefügt werden.');
        }
    }

    async function removeFromShoppingList(item: Item) {
        try {
            await deleteFromUserCart(item);
            await fetchShoppingList();
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Eintrag konnte nicht entfernt werden.');
        }
    }

    useEffect(() => {
        if (isPending) return;
        if (!session?.user) {
            setItems([]);
            return;
        }
        void fetchShoppingList();
    }, [fetchShoppingList, isPending, session?.user?.id]);

    return (
        <div>
            <Header />

            <main style={{ padding: 12 }}>
                <h2 className="h2">Einkaufsliste</h2>

                {isPending ? (
                    <p>Anmeldestatus wird geprüft …</p>
                ) : !session?.user ? (
                    <p>Die Einkaufsliste ist nur mit Anmeldung verfügbar. Bitte melde dich über „Login“ oben an.</p>
                ) : (
                    <>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
                            <input
                                className="input"
                                placeholder="Manuelle Zutat hinzufügen"
                                value={newEntry}
                                onChange={(e) => setNewEntry(e.target.value)}
                                onKeyDown={(e) => { if (e.key === 'Enter') void addToShoppingList(newEntry); }}
                                aria-label="Neue Zutat"
                                style={{ flex: 1 }}
                            />
                            <button className="button" onClick={() => void addToShoppingList(newEntry)}>Hinzufügen</button>
                            <button onClick={() => fetchShoppingList()}><CloudSync/></button>
                        </div>

                        {error && <p role="alert">{error}</p>}
                        {items.length === 0 ? (
                            <div>Keine Einträge in der Einkaufsliste.</div>
                        ) : (
                            <ul className="ul" style={{ paddingLeft: "0" }}>
                                <hr style={{ border: 'none', borderTop: '1px solid #b0c7d1', width: '100%', alignSelf: 'stretch', marginBottom: "7px" }} />
                                {items.map((item, idx) => (
                                    <li key={`${item.key}-${idx}`} className="li">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <input type="checkbox" className="checkbox" onChange={() => void removeFromShoppingList(item)} />
                                            <span style={{ textDecoration: item.checked ? 'line-through' : 'none', flex: 1 }}>{item.value}</span>
                                        </div>
                                        <hr style={{ border: 'none', borderTop: '1px solid #b0c7d1', width: '100%', alignSelf: 'stretch', marginTop: "7px" }} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
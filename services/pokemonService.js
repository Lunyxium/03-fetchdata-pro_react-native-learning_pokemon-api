// ============================================
// MATURITY LEVEL 2: Service Layer
// Alle API-Funktionen ausgelagert
// ============================================

const BASE_URL = "https://pokeapi.co/api/v2";

// Alle Pokemon holen (Liste)
export async function getPokemonList(limit = 20) {
    const response = await fetch(`${BASE_URL}/pokemon?limit=${limit}`);
    if (response.ok) return response.json();
    throw response;
}

// Einzelnes Pokemon holen (Details)
export async function getPokemon(nameOrId) {
    const response = await fetch(`${BASE_URL}/pokemon/${nameOrId}`);
    if (response.ok) return response.json();
    throw response;
}

// Pokemon Typen holen
export async function getPokemonTypes() {
    const response = await fetch(`${BASE_URL}/type`);
    if (response.ok) return response.json();
    throw response;
}

// Pokemon nach Typ filtern
export async function getPokemonByType(typeId) {
    const response = await fetch(`${BASE_URL}/type/${typeId}`);
    if (response.ok) return response.json();
    throw response;
}
import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Image,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
} from "react-native";

// MATURITY LEVEL 2: Import Service Functions
import { getPokemonList, getPokemon } from "./services/pokemonService";

// MATURITY LEVEL 3: Import Custom Hook
import useFetch from "./hooks/useFetch";

// ============ POKEMON LIST (using Service Layer) ============
function PokemonList({ onSelectPokemon }) {
  const [pokemon, setPokemon] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Using Service Layer (Maturity Level 2)
    getPokemonList(1118)
        .then((response) => {
          setPokemon(response.results);
        })
        .catch((error) => console.error(error))
        .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" color="#f Pokemon" style={styles.loader} />;
  }

  // Pokemon ID aus URL extrahieren
  const getPokemonId = (url) => {
    const parts = url.split("/");
    return parts[parts.length - 2];
  };

  return (
      <FlatList
          data={pokemon}
          numColumns={2}
          keyExtractor={(item) => item.name}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => {
            const id = getPokemonId(item.url);
            return (
                <TouchableOpacity
                    style={styles.pokemonCard}
                    onPress={() => onSelectPokemon(id)}
                >
                  <Image
                      source={{
                        uri: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
                      }}
                      style={styles.pokemonImage}
                  />
                  <Text style={styles.pokemonId}>#{id.padStart(3, "0")}</Text>
                  <Text style={styles.pokemonName}>
                    {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
                  </Text>
                </TouchableOpacity>
            );
          }}
      />
  );
}

// ============ POKEMON DETAIL (using Custom Hook) ============
function PokemonDetail({ pokemonId, onClose }) {
  // Using Custom Hook (Maturity Level 3)
  const { data: pokemon, loading, error } = useFetch(
      `https://pokeapi.co/api/v2/pokemon/${pokemonId}`
  );

  if (loading) {
    return (
        <View style={styles.detailContainer}>
          <ActivityIndicator size="large" color="#ffcb05" />
        </View>
    );
  }

  if (error || !pokemon) {
    return (
        <View style={styles.detailContainer}>
          <Text style={styles.errorText}>Pokemon nicht gefunden!</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Schliessen</Text>
          </TouchableOpacity>
        </View>
    );
  }

  // Type Farben
  const typeColors = {
    normal: "#A8A878",
    fire: "#F08030",
    water: "#6890F0",
    electric: "#F8D030",
    grass: "#78C850",
    ice: "#98D8D8",
    fighting: "#C03028",
    poison: "#A040A0",
    ground: "#E0C068",
    flying: "#A890F0",
    psychic: "#F85888",
    bug: "#A8B820",
    rock: "#B8A038",
    ghost: "#705898",
    dragon: "#7038F8",
    dark: "#705848",
    steel: "#B8B8D0",
    fairy: "#EE99AC",
  };

  return (
      <View style={styles.detailContainer}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>

        <Image
            source={{
              uri: pokemon.sprites.other["official-artwork"].front_default ||
                  pokemon.sprites.front_default,
            }}
            style={styles.detailImage}
        />

        <Text style={styles.detailId}>#{String(pokemon.id).padStart(3, "0")}</Text>
        <Text style={styles.detailName}>
          {pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
        </Text>

        {/* Types */}
        <View style={styles.typesContainer}>
          {pokemon.types.map((t) => (
              <View
                  key={t.type.name}
                  style={[
                    styles.typeBadge,
                    { backgroundColor: typeColors[t.type.name] || "#888" },
                  ]}
              >
                <Text style={styles.typeText}>
                  {t.type.name.toUpperCase()}
                </Text>
              </View>
          ))}
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Base Stats</Text>
          {pokemon.stats.map((stat) => (
              <View key={stat.stat.name} style={styles.statRow}>
                <Text style={styles.statName}>
                  {stat.stat.name.replace("-", " ").toUpperCase()}
                </Text>
                <View style={styles.statBarContainer}>
                  <View
                      style={[
                        styles.statBar,
                        { width: `${Math.min(stat.base_stat, 100)}%` },
                      ]}
                  />
                </View>
                <Text style={styles.statValue}>{stat.base_stat}</Text>
              </View>
          ))}
        </View>

        {/* Info */}
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <Text style={styles.infoValue}>{pokemon.height / 10} m</Text>
            <Text style={styles.infoLabel}>Grösse</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoValue}>{pokemon.weight / 10} kg</Text>
            <Text style={styles.infoLabel}>Gewicht</Text>
          </View>
        </View>
      </View>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [selectedPokemon, setSelectedPokemon] = useState(null);

  return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Pokédex</Text>
          <Text style={styles.headerSubtitle}>Fetch Pro - Service & Custom Hook</Text>
        </View>

        <PokemonList onSelectPokemon={setSelectedPokemon} />

        {/* Detail Modal */}
        <Modal
            visible={selectedPokemon !== null}
            animationType="slide"
            transparent={true}
        >
          <View style={styles.modalOverlay}>
            {selectedPokemon && (
                <PokemonDetail
                    pokemonId={selectedPokemon}
                    onClose={() => setSelectedPokemon(null)}
                />
            )}
          </View>
        </Modal>
      </SafeAreaView>
  );
}

// ============ STYLES (DARK MODE) ============
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
  },
  header: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: "#16213e",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffcb05",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#888",
    marginTop: 5,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#1a1a2e",
  },
  listContainer: {
    padding: 10,
  },
  pokemonCard: {
    flex: 1,
    margin: 5,
    padding: 15,
    backgroundColor: "#16213e",
    borderRadius: 15,
    alignItems: "center",
  },
  pokemonImage: {
    width: 80,
    height: 80,
  },
  pokemonId: {
    fontSize: 12,
    color: "#666",
    marginTop: 5,
  },
  pokemonName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#e0e0e0",
    marginTop: 3,
  },
  // Modal & Detail
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    padding: 20,
  },
  detailContainer: {
    backgroundColor: "#16213e",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 15,
    right: 15,
    zIndex: 1,
  },
  closeButtonText: {
    fontSize: 24,
    color: "#888",
  },
  detailImage: {
    width: 180,
    height: 180,
    marginTop: 20,
  },
  detailId: {
    fontSize: 16,
    color: "#888",
    marginTop: 10,
  },
  detailName: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 5,
  },
  typesContainer: {
    flexDirection: "row",
    marginTop: 15,
  },
  typeBadge: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 20,
    marginHorizontal: 5,
  },
  typeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  statsContainer: {
    width: "100%",
    marginTop: 20,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffcb05",
    marginBottom: 10,
  },
  statRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 3,
  },
  statName: {
    width: 80,
    fontSize: 10,
    color: "#888",
  },
  statBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: "#2a2a4a",
    borderRadius: 4,
    marginHorizontal: 10,
  },
  statBar: {
    height: "100%",
    backgroundColor: "#ffcb05",
    borderRadius: 4,
  },
  statValue: {
    width: 30,
    fontSize: 12,
    color: "#e0e0e0",
    textAlign: "right",
  },
  infoRow: {
    flexDirection: "row",
    marginTop: 20,
    width: "100%",
    justifyContent: "space-around",
  },
  infoItem: {
    alignItems: "center",
  },
  infoValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  infoLabel: {
    fontSize: 12,
    color: "#888",
    marginTop: 3,
  },
  errorText: {
    color: "#ff6b6b",
    fontSize: 16,
  },
});
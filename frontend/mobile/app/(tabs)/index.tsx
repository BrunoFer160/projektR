import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";

type Reading = {
  id: string;
  room: string;
  temp: number;
  humidity: number;
};

export default function HomeScreen() {
  const [readings, setReadings] = useState<Reading[]>([]);

  useEffect(() => {
    const dummyData: Reading[] = [
      { id: "1", room: "Dnevna soba", temp: 22.4, humidity: 45 },
      { id: "2", room: "Kuhinja", temp: 24.1, humidity: 40 },
      { id: "3", room: "Spavaća soba", temp: 20.7, humidity: 55 },
      { id: "4", room: "Kupaonica", temp: 23.5, humidity: 60 },
    ];
    setReadings(dummyData);
  }, []);

  const renderItem = ({ item }: { item: Reading }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.7}>
      <Text style={styles.room}>{item.room}</Text>
      <Text style={styles.values}>
        🌡️ {item.temp}°C     💧 {item.humidity}%
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🌡️ Pregled soba</Text>
      <FlatList
        data={readings}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0077cc",
    textAlign: "center",
    marginBottom: 20,
  },
  list: {
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  room: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 5,
  },
  values: {
    fontSize: 16,
    color: "#555",
  },
});

import { View, Text, StyleSheet } from "react-native";

export default function AnalysisScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>📊 Analiza</Text>
      <Text style={styles.text}>
        Ovdje će se prikazivati grafovi i rezultati iz baza.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 22, fontWeight: "bold" },
  text: { fontSize: 16, marginTop: 8 },
});
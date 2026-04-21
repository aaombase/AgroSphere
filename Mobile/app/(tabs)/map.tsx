import React from "react";
import { StyleSheet, View } from "react-native";
import FarmMap from "@/components/FarmMap"; // Will auto-resolve to .web.tsx on Web, .tsx on Native

export default function MapScreen() {
    return (
        <View style={styles.container}>
            <FarmMap />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});

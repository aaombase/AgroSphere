import React, { useState, useRef } from "react";
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    TextInput,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
} from "react-native";
import MapView, { Marker, MapPressEvent } from "react-native-maps";
import * as Location from "expo-location";
import { FarmerColors } from "@/constants/theme";
import { useGetNearbyMandisMutation } from "@/store/services/terraVitalsApi";

interface SelectedCoordinate {
    latitude: number;
    longitude: number;
}

export default function FarmMap() {
    const mapRef = useRef<MapView>(null);
    const [selected, setSelected] = useState<SelectedCoordinate | null>(null);
    const [address, setAddress] = useState<string | null>(null);
    const [searchText, setSearchText] = useState("");
    const [searching, setSearching] = useState(false);

    // API Hook
    const [getNearbyMandis, { isLoading: isFetchingMandis }] = useGetNearbyMandisMutation();
    const [mandis, setMandis] = useState<any[]>([]);

    React.useEffect(() => {
        (async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== "granted") {
                console.warn("Permission to access location was denied");
            }
        })();
    }, []);

    const reverseGeocode = async (latitude: number, longitude: number) => {
        setAddress("Fetching location...");
        try {
            const results = await Location.reverseGeocodeAsync({ latitude, longitude });
            if (results.length > 0) {
                const place = results[0];
                const parts = [place.name, place.city || place.subregion, place.region].filter(Boolean);
                const fullAddress = parts.join(", ") || null;
                setAddress(fullAddress);
                if (fullAddress) {
                    setSearchText(fullAddress);
                }
            } else {
                const fallback = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
                setAddress(fallback);
                setSearchText(fallback);
            }
        } catch (error) {
            console.warn("Geocoding failed:", error);
            const fallback = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
            setAddress(fallback);
            setSearchText(fallback);
        }
    };

    const handleMapPress = async (e: MapPressEvent) => {
        const { latitude, longitude } = e.nativeEvent.coordinate;
        setSelected({ latitude, longitude });
        reverseGeocode(latitude, longitude);
    };

    const handleSearch = async () => {
        const query = searchText.trim();
        if (!query) return;
        Keyboard.dismiss();
        setSearching(true);
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
                { headers: { "User-Agent": "FarmApp/1.0" } }
            );
            const data = await response.json();
            if (data.length > 0) {
                const latitude = parseFloat(data[0].lat);
                const longitude = parseFloat(data[0].lon);
                setSelected({ latitude, longitude });
                setAddress(data[0].display_name?.split(",").slice(0, 3).join(",") || query);
                mapRef.current?.animateToRegion({
                    latitude,
                    longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                }, 800);
            }
        } catch {
            // silent
        } finally {
            setSearching(false);
        }
    };

    const handleConfirm = async () => {
        if (selected) {
            try {
                const response = await getNearbyMandis({
                    latitude: selected.latitude,
                    longitude: selected.longitude,
                    commodity: "wheat", // Default or could be user-selected
                    radius: 50,
                }).unwrap();

                if (response?.data) {
                    setMandis(Array.isArray(response.data) ? response.data : [response.data]);
                }
            } catch (error) {
                console.error("Failed to fetch mandis:", error);
                // Fallback demo data
                setMandis([
                    { name: 'APMC Market Pune', location: { latitude: selected.latitude + 0.01, longitude: selected.longitude + 0.01 }, price: 2450 },
                    { name: 'Khed Shivapur Mandi', location: { latitude: selected.latitude - 0.015, longitude: selected.longitude - 0.005 }, price: 2430 }
                ]);
            }
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            {/* Map */}
            <View style={styles.mapContainer}>
                <MapView
                    ref={mapRef}
                    style={styles.map}
                    initialRegion={{
                        latitude: 18.730438,
                        longitude: 73.43041,
                        latitudeDelta: 0.05,
                        longitudeDelta: 0.05,
                    }}
                    onPress={handleMapPress}
                    showsUserLocation
                    showsMyLocationButton={false}
                >
                    {selected && (
                        <Marker coordinate={selected} title="Selected Location" />
                    )}
                    {mandis.map((mandi, index) => (
                        <Marker
                            key={`mandi-${index}`}
                            coordinate={mandi.location}
                            title={mandi.name || mandi.market}
                            description={`Est. Price: ₹${mandi.price || mandi.price_per_quintal || '--'}/q`}
                            pinColor={FarmerColors.warning}
                        />
                    ))}
                </MapView>
            </View>

            {/* Bottom panel */}
            <View style={styles.panel}>
                <View style={styles.handle} />

                {/* Location status / hints */}
                <Text style={styles.hint}>
                    {address === "Fetching location..." ? address : (!selected ? "Tap on the map or search below" : "")}
                </Text>

                {/* Search */}
                <View style={styles.searchRow}>
                    <View style={styles.searchField}>
                        <Text style={styles.searchIcon}>⌕</Text>
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search a city or village..."
                            placeholderTextColor="#B0B8C1"
                            value={searchText}
                            onChangeText={setSearchText}
                            onSubmitEditing={handleSearch}
                            returnKeyType="search"
                        />
                    </View>
                    <TouchableOpacity
                        style={[styles.searchBtn, searching && styles.searchBtnLoading]}
                        onPress={handleSearch}
                        disabled={searching}
                        activeOpacity={0.75}
                    >
                        <Text style={styles.searchBtnText}>{searching ? "..." : "Go"}</Text>
                    </TouchableOpacity>
                </View>

                {/* Confirm */}
                <TouchableOpacity
                    style={[styles.confirmBtn, (!selected || isFetchingMandis) && styles.confirmBtnDisabled]}
                    onPress={handleConfirm}
                    activeOpacity={0.8}
                    disabled={!selected || isFetchingMandis}
                >
                    <Text style={[styles.confirmBtnText, (!selected || isFetchingMandis) && styles.confirmBtnTextDisabled]}>
                        {isFetchingMandis ? "Finding Markets..." : "Find Nearby Mandis"}
                    </Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F7F8FA",
    },
    mapContainer: {
        flex: 6,
    },
    map: {
        width: "100%",
        height: "100%",
    },

    /* ── Bottom panel ── */
    panel: {
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        marginTop: -20,
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: Platform.OS === "ios" ? 28 : 16,
        shadowColor: "#1A1A2E",
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 12,
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: 2,
        backgroundColor: "#E2E6EB",
        alignSelf: "center",
        marginBottom: 14,
    },

    /* ── Address pill ── */
    addressPill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: "#E8F5E9",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        marginBottom: 14,
    },
    addressDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: FarmerColors.primaryGreen,
    },
    addressText: {
        flex: 1,
        fontSize: 14,
        fontWeight: "600",
        color: "#2E7D32",
        lineHeight: 20,
    },
    hint: {
        fontSize: 14,
        color: "#9CA3AF",
        textAlign: "center",
        marginBottom: 14,
    },

    /* ── Search row ── */
    searchRow: {
        flexDirection: "row",
        gap: 10,
        marginBottom: 12,
    },
    searchField: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F3F4F6",
        borderRadius: 14,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    searchIcon: {
        fontSize: 18,
        color: "#9CA3AF",
        marginRight: 6,
    },
    searchInput: {
        flex: 1,
        paddingVertical: 11,
        fontSize: 15,
        color: "#1F2937",
    },
    searchBtn: {
        backgroundColor: FarmerColors.primaryGreen,
        borderRadius: 14,
        paddingHorizontal: 20,
        justifyContent: "center",
        alignItems: "center",
    },
    searchBtnLoading: {
        opacity: 0.7,
    },
    searchBtnText: {
        fontSize: 15,
        fontWeight: "700",
        color: "#FFFFFF",
    },

    /* ── Confirm button ── */
    confirmBtn: {
        backgroundColor: FarmerColors.primaryGreen,
        borderRadius: 16,
        height: 50,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: FarmerColors.primaryGreen,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    confirmBtnDisabled: {
        backgroundColor: "#E5E7EB",
        shadowOpacity: 0,
        elevation: 0,
    },
    confirmBtnText: {
        fontSize: 16,
        fontWeight: "700",
        color: "#FFFFFF",
        letterSpacing: 0.3,
    },
    confirmBtnTextDisabled: {
        color: "#9CA3AF",
    },
});

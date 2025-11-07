import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';
// @ts-ignore
import AntDesign from 'react-native-vector-icons/AntDesign';

import TextInput from '../../components/textinput';
import { requestLocationPermission, searchLocations } from '../../utils/location';
import { useFocusEffect } from '@react-navigation/native';

interface Location {
  id: string;
  name: string;
}

const SearchLocation = ({ navigation, route }: any) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const requestPermission = async () => {
        const granted = await requestLocationPermission();
        if (!granted) {
          console.warn('Location permission not granted.');
        }
      };

      requestPermission();
    return () => {};
  }, [])
);

  const handleSearch = async () => {
    if (searchQuery.trim() === '') return;
    setLoading(true);
    const results = await searchLocations(searchQuery);
    setFilteredLocations(results);
    setLoading(false);
  };

  const handleClear = () => {
    setSearchQuery('');
    setFilteredLocations([]);
  };

  const renderItem = ({ item }: { item: Location }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        if (route.params?.onSelect) {
          route.params.onSelect(item);
        }
        navigation.goBack();
      }}
    >
      <Ionicons name="location-outline" size={20} color="#003366" />
      <Text style={styles.cardText}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>

        {/* Back Icon and Title */}
        <View style={styles.titleRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <AntDesign name="arrowleft" size={20} color="#000" />
          </TouchableOpacity>
          <Text style={styles.title}>Search Location</Text>
        </View>

        {/* Reusable TextInput with right icon */}
        <TextInput
          placeholder="Search Location"
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon={<Ionicons name="search-outline" size={20} color="#333" />}
          rightIcon={
            <TouchableOpacity onPress={handleSearch}>
              <Ionicons name="arrow-forward-circle" size={24} color="#333" />
            </TouchableOpacity>
          }
          placeholderColor="#666"
          textColor="#000"
          borderColor="#ccc"
          inputStyle={{
            backgroundColor: '#fff',
            borderRadius: 100,
            paddingLeft: 40,
            paddingRight: 40,
          }}
        />

        {/* Clear Button */}
        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#FF5722' }]}
          onPress={handleClear}
        >
          <Text style={styles.buttonText}>CLEAR</Text>
        </TouchableOpacity>

        {/* Loader */}
        {loading && (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#FFC107" />
            <Text style={{ color: '#fff', marginTop: 10 }}>Searching...</Text>
          </View>
        )}

        {/* Location List */}
        {!loading && (
          <FlatList
            data={filteredLocations}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingVertical: 10 }}
            keyboardShouldPersistTaps="handled"
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#003366',
  },
  container: {
    flex: 1,
    padding: 20,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 30,
  },
  backButton: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 8,
    marginRight: 10,
  },
  title: {
    fontSize: 22,
    color: '#FFC107',
  },
  button: {
    backgroundColor: '#6A0DAD',
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
  },
  card: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  cardText: {
    marginLeft: 10,
    color: '#333',
    fontSize: 16,
  },
  loaderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
});

export default SearchLocation;

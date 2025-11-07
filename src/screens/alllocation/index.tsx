import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';
// @ts-ignore
import AntDesign from 'react-native-vector-icons/AntDesign';

import TextInput from '../../components/textinput';
import colors from '../../constants/colors';

import database from '@react-native-firebase/database';

const AllLocation = ({ navigation, route }: any) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [allLocations, setAllLocations] = useState<any[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 🔄 Fetch data on mount
  useEffect(() => {
    setLoading(true);
    const ref = database().ref('/attendance/location');

    const onValueChange = ref.on('value', snapshot => {
      const data = snapshot.val();
      if (data) {
        const locations = Object.keys(data).map(key => ({
          id: key,
          ...data[key],
        }));
        setAllLocations(locations);
        setFilteredLocations(locations);
      } else {
        setAllLocations([]);
        setFilteredLocations([]);
      }
      setLoading(false);
    });

    return () => ref.off('value', onValueChange);
  }, []);

  // 🔍 Live search
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredLocations(allLocations);
    } else {
      const filtered = allLocations.filter(loc =>
        loc.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredLocations(filtered);
    }
  }, [searchQuery, allLocations]);

  const handleEdit = (item: any) => {
    console.log('Editing item:', item);
    if (route.params?.onSelect) {
      route.params.onSelect(item);
    }
    navigation.goBack();
  };

  const handleDelete = (item: any) => {
    Alert.alert(
      'Delete',
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await database().ref(`/attendance/location/${item.id}`).remove();
            } catch (error) {
              console.log('Delete error:', error);
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <Text style={styles.cardLabel}>
        Name: <Text style={styles.cardValue}>{item.name}</Text>
      </Text>
      <Text style={styles.cardLabel}>
        Latitude: <Text style={styles.cardValue}>{item.latitude}</Text>
      </Text>
      <Text style={styles.cardLabel}>
        Longitude: <Text style={styles.cardValue}>{item.longitude}</Text>
      </Text>

      <View style={styles.iconRow}>
        <TouchableOpacity style={styles.iconButton} onPress={() => handleEdit(item)}>
          <Ionicons name="pencil-outline" size={18} color="#007BFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.iconButton, { borderColor: '#FF0000' }]}
          onPress={() => handleDelete(item)}
        >
          <Ionicons name="trash-outline" size={18} color="#FF0000" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Back + Title */}
        <View style={styles.titleRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <AntDesign name="arrowleft" size={20} color="#000" />
          </TouchableOpacity>
          <Text style={styles.title}>All Locations</Text>
        </View>

        {/* Search */}
        <TextInput
          placeholder="Search Location"
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon={<Ionicons name="search-outline" size={20} color="#333" />}
          placeholderColor="#666"
          textColor="#000"
          borderColor="#ccc"
          inputStyle={{
            backgroundColor: '#fff',
            borderRadius: 100,
            paddingLeft: 40,
          }}
        />

        {loading ? (
          <View style={{ marginTop: 40, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={{ color: '#fff', marginTop: 10 }}>Loading...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredLocations}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingVertical: 10 }}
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
    marginBottom: 20,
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
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  cardValue: {
    fontSize: 14,
    color: '#808080',
    fontWeight: '400',
  },
  iconRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  iconButton: {
    borderWidth: 1,
    borderColor: '#007BFF',
    borderRadius: 5,
    padding: 5,
    marginLeft: 10,
  },
});

export default AllLocation;

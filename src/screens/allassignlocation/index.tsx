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
import database from '@react-native-firebase/database';
import { useSelector } from 'react-redux';

const AllAssignLocation = ({ navigation, route }: any) => {
  const user = useSelector((state: any) => state.auth.user);
  const organisationCode = user?.orgCode;

  const [searchQuery, setSearchQuery] = useState('');
  const [assignLocations, setAssignLocations] = useState<any[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAssignLocations = async () => {
    setLoading(true);
    const ref = database().ref(`attendance/${organisationCode}/assign`);
    const snapshot = await ref.once('value');
    const data = snapshot.val();
    if (data) {
      const parsed = Object.keys(data).map(key => ({
        id: key,
        ...data[key],
      }));
      setAssignLocations(parsed);
      setFilteredLocations(parsed);
    } else {
      setAssignLocations([]);
      setFilteredLocations([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAssignLocations();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredLocations(assignLocations);
    } else {
      const filtered = assignLocations.filter(item =>
        item.name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredLocations(filtered);
    }
  }, [searchQuery, assignLocations]);

  const handleEdit = (item: any) => {
    navigation.navigate('AssignLocation', { itemToEdit: item });
  };

  const handleDelete = (item: any) => {
    Alert.alert(
      'Delete',
      `Are you sure you want to delete this assigned location?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await database()
              .ref(`attendance/${organisationCode}/assign/${item.id}`)
              .remove();
            fetchAssignLocations();
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <Text style={styles.cardLabel}>
        Employee Code: <Text style={styles.cardValue}>{item.code}</Text>
      </Text>
      <Text style={styles.cardLabel}>
        Location: <Text style={styles.cardValue}>{item.name}</Text>
      </Text>
      <Text style={styles.cardLabel}>
        From Date: <Text style={styles.cardValue}>{item.fromDate}</Text>
      </Text>
      <Text style={styles.cardLabel}>
        To Date: <Text style={styles.cardValue}>{item.toDate}</Text>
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
        <View style={styles.titleRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <AntDesign name="arrowleft" size={20} color="#000" />
          </TouchableOpacity>
          <Text style={styles.title}>All Assign Location</Text>
        </View>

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
          <ActivityIndicator size="large" color="#fff" style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={filteredLocations}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ paddingVertical: 10 }}
            ListEmptyComponent={
              <Text style={{ color: '#fff', textAlign: 'center', marginTop: 40 }}>
                No Assigned Locations Found.
              </Text>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#003366' },
  container: { flex: 1, padding: 20 },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 40, marginBottom: 20 },
  backButton: { backgroundColor: '#fff', borderRadius: 20, padding: 8, marginRight: 10 },
  title: { fontSize: 22, color: '#FFC107' },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 12, marginBottom: 10 },
  cardLabel: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  cardValue: { fontSize: 14, color: '#808080', fontWeight: '400' },
  iconRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 },
  iconButton: { borderWidth: 1, borderColor: '#007BFF', borderRadius: 5, padding: 5, marginLeft: 10 },
});

export default AllAssignLocation;

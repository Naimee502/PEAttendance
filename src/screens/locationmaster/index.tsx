import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
// @ts-ignore
import AntDesign from 'react-native-vector-icons/AntDesign';
// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';

import Button from '../../components/button';
import TextInput from '../../components/textinput';
import { showToast } from '../../components/toast';
import database from '@react-native-firebase/database'; 

const LocationMaster = ({ navigation }: any) => {
  const [name, setName] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [locationId, setLocationId] = useState('');

  const [nameError, setNameError] = useState('');
  const [latitudeError, setLatitudeError] = useState('');
  const [longitudeError, setLongitudeError] = useState('');

  const handleSubmit = async () => {
    let isValid = true;

    if (!name.trim()) {
      setNameError('Name is required');
      isValid = false;
    } else {
      setNameError('');
    }

    if (!latitude.trim()) {
      setLatitudeError('Latitude is required');
      isValid = false;
    } else {
      setLatitudeError('');
    }

    if (!longitude.trim()) {
      setLongitudeError('Longitude is required');
      isValid = false;
    } else {
      setLongitudeError('');
    }

    if (!isValid) {
      showToast('error', 'Please fix the errors!');
      return;
    }

    const newLocation = {
      name,
      latitude,
      longitude,
    };

    try {
      if (locationId) {
        // ✅ Existing → update
        await database().ref(`/attendance/location/${locationId}`).update(newLocation);
        showToast('success', 'Location updated!');
      } else {
        // ✅ New → push
        await database().ref('/attendance/location').push(newLocation);
        showToast('success', 'Location saved!');
      }

      // Optionally clear after save
      setName('');
      setLatitude('');
      setLongitude('');
      setLocationId('');
      navigation.navigate('AllLocation');
    } catch (err) {
      console.log('Error:', err);
      showToast('error', 'Something went wrong!');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* ✅ Title Row */}
        <View style={styles.titleRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <AntDesign name="arrowleft" size={20} color="#000" />
          </TouchableOpacity>
          <Text style={styles.title}>Location Master</Text>
        </View>

        {/* ✅ Name */}
        <TextInput
          placeholder="Enter Name"
          value={name}
          onChangeText={setName}
          error={nameError}
          leftIcon={<Ionicons name="person-outline" size={20} color="#fff" />}
          placeholderColor="#fff"
          textColor="#fff"
          multiline={!!name} 
          numberOfLines={name ? 2 : 1} 
          inputStyle={styles.input}
        />

        {/* ✅ Latitude */}
        <TextInput
          placeholder="Enter Latitude"
          value={latitude}
          onChangeText={setLatitude}
          keyboardType="numeric"
          error={latitudeError}
          leftIcon={<Ionicons name="location-outline" size={20} color="#fff" />}
          placeholderColor="#fff"
          textColor="#fff"
          inputStyle={styles.input}
        />

        {/* ✅ Longitude */}
        <TextInput
          placeholder="Enter Longitude"
          value={longitude}
          onChangeText={setLongitude}
          keyboardType="numeric"
          error={longitudeError}
          leftIcon={<Ionicons name="location-outline" size={20} color="#fff" />}
          placeholderColor="#fff"
          textColor="#fff"
          inputStyle={styles.input}
        />

        {/* ✅ Submit */}
        <Button
          title="SUBMIT"
          onPress={handleSubmit}
          backgroundColor="#FFC107"
          textColor="#000"
          style={{ paddingVertical: 12, borderRadius: 30 }}
        />

        {/* ✅ Search */}
        <Button
          title="SEARCH LOCATION"
          onPress={() =>
            navigation.navigate('SearchLocation', {
              onSelect: (location: any) => {
                setName(location.name);
                setLatitude(location.lat);
                setLongitude(location.lon);
              },
            })
          }
          backgroundColor="#007BFF"
          textColor="#fff"
          style={{ paddingVertical: 12, borderRadius: 30, marginTop: 10 }}
        />

        {/* ✅ View All */}
        <Button
          title="VIEW ALL LOCATION LIST"
          onPress={() =>
            navigation.navigate('AllLocation', {
              onSelect: (location: any) => {
                setName(location.name);
                setLatitude(location.latitude);
                setLongitude(location.longitude);
                setLocationId(location.id);
              },
            })
          }
          backgroundColor="#28A745"
          textColor="#fff"
          style={{ paddingVertical: 12, borderRadius: 30, marginTop: 10 }}
        />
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
    padding: 10,
    marginRight: 10,
  },
  title: {
    fontSize: 22,
    color: '#FFC107',
  },
  input: {
    backgroundColor: '#0f2a45',
    borderRadius: 20,
    paddingLeft: 40,
  },
});

export default LocationMaster;

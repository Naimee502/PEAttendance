import React, { useEffect, useState } from 'react';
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
import TextInput from '../../components/textinput';
import Button from '../../components/button';
import Toast from '../../components/toast';
import { useSelector } from 'react-redux';
import { fetchAddressFromCoordinates, fetchCurrentLocation } from '../../utils/location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { getCurrentDate, getCurrentTime } from '../../utils/date';
import database from '@react-native-firebase/database';
import { getPreciseDistance } from 'geolib';

const AttendancePunch = ({ navigation }: any) => {
  const user = useSelector((state: any) => state.auth.user);
  const organisationCode = user?.orgCode;

  const [employeeId, setEmployeeId] = useState(user?.employeeCode);
  const [name, setName] = useState(user?.fullName || 'Guest');
  const [date, setDate] = useState(getCurrentDate());
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  const [lastPunchIn, setLastPunchIn] = useState<boolean>(false);
  const [assignedLocations, setAssignedLocations] = useState<any[]>([]);
  const [nearestInfo, setNearestInfo] = useState<{
    distanceKm: string;
    currentLat: string;
    currentLng: string;
    currentAddress: string;
    assignedLat: string;
    assignedLng: string;
    assignedAddress: string;
    allowedRangeKm: string;
  } | null>(null);

  // ✅ Get assigned locations for this employee
  useEffect(() => {
    const ref = database().ref(`attendance/${organisationCode}/assign`);
    ref.once('value').then(snapshot => {
      const data = snapshot.val();
      if (data) {
        const parsed = Object.keys(data).map(key => ({
          id: key,
          ...data[key],
          latitude: data[key].latitude,
          longitude: data[key].longitude,
        }));
        const filtered = parsed.filter(loc => loc.code === employeeId);

        console.log('✅ Assigned Locations from Firebase:', filtered);
        setAssignedLocations(filtered);
      } else {
        console.log('ℹ️ No assigned locations found for this orgCode.');
      }
    });
  }, [employeeId, organisationCode]);

  // ✅ Get current location + last punch status
  useEffect(() => {
    (async () => {
      const loc = await fetchCurrentLocation();
      if (loc) {
        console.log('📍 Current Fetched Location:', loc);
        setLatitude(loc.latitude.toString());
        setLongitude(loc.longitude.toString());
      } else {
        Toast.show({ type: 'error', text1: 'Location permission is required' });
      }
    })();

    (async () => {
      const lastPunch = await AsyncStorage.getItem('last_punch');
      setLastPunchIn(lastPunch === 'true');
    })();
  }, []);

  // ✅ Recalculate distance whenever location or assignedLocations change
  useEffect(() => {
    const updateNearestInfo = async () => {
      if (latitude && longitude && assignedLocations.length > 0) {
        const currentLat = parseFloat(latitude);
        const currentLng = parseFloat(longitude);

        let nearestDistance = Number.MAX_VALUE;
        let nearestLocation: any = null;

        for (const loc of assignedLocations) {
          const assignedLat = parseFloat(loc.latitude);
          const assignedLng = parseFloat(loc.longitude);

          const distMeters = getDistanceMeters(
            currentLat,
            currentLng,
            assignedLat,
            assignedLng
          );

          if (distMeters < nearestDistance) {
            nearestDistance = distMeters;
            nearestLocation = loc;
          }
        }

        if (nearestLocation) {
          const distInKm = (nearestDistance / 1000).toFixed(2);
          const allowedRangeKm =
            nearestLocation.range !== undefined && nearestLocation.range !== null
              ? Number(nearestLocation.range).toFixed(2)
              : "0.50"; // default 0.5 km

          try {
            // 🌍 fetch addresses
            const currentAddr = await fetchAddressFromCoordinates(currentLat, currentLng);
            const assignedAddr = await fetchAddressFromCoordinates(
              parseFloat(nearestLocation.latitude),
              parseFloat(nearestLocation.longitude)
            );

            setNearestInfo({
              distanceKm: distInKm,
              currentLat: latitude,
              currentLng: longitude,
              currentAddress: currentAddr?.address || "Unknown",
              assignedLat: nearestLocation.latitude,
              assignedLng: nearestLocation.longitude,
              assignedAddress: assignedAddr?.address || "Unknown",
              allowedRangeKm,
            });

            console.log(`📏 Distance to nearest assigned location: ${distInKm} km`);
          } catch (error) {
            console.error("Error fetching location names:", error);
          }
        }
      } else {
        setNearestInfo(null);
      }
    };

    updateNearestInfo();
  }, [latitude, longitude, assignedLocations]);


  // ✅ Replaced Haversine with geolib
  const getDistanceMeters = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    return getPreciseDistance(
      { latitude: lat1, longitude: lon1 },
      { latitude: lat2, longitude: lon2 }
    );
  };

  const handlePunch = async (status: 'IN' | 'OUT') => {
    if (!latitude || !longitude) {
      Toast.show({ type: 'error', text1: 'Please check your location.' });
      return;
    }

    // ✅ Block punch if multiple assigned locations exist
    if (assignedLocations.length > 1) {
      Toast.show({
        type: 'error',
        text1: 'Not Allowed',
        text2: 'Due to Multiple Assigned Locations',
      });
      return;
    }

    const currentLat = parseFloat(latitude);
    const currentLng = parseFloat(longitude);

    console.log('📍 Punch Attempt Location:', {
      latitude: currentLat,
      longitude: currentLng,
    });

    let punchLat = currentLat;
    let punchLng = currentLng;

    const today = new Date();

    let nearestLocation: any = null;
    let nearestDistance = Number.MAX_VALUE;

    // ✅ Check assigned locations strictly
    for (const loc of assignedLocations || []) {
      const fromParts = loc.fromDate.split('/');
      const toParts = loc.toDate.split('/');
      const fromDate = new Date(+fromParts[2], +fromParts[1] - 1, +fromParts[0]);
      const toDate = new Date(+toParts[2], +toParts[1] - 1, +toParts[0]);

      const assignedLat = parseFloat(loc.latitude);
      const assignedLng = parseFloat(loc.longitude);

      // Distance in meters
      const distMeters = getDistanceMeters(currentLat, currentLng, assignedLat, assignedLng);

      // Convert to kilometers
      const distKm = distMeters / 1000;

      // Allowed range is already in km (from Firebase "range")
      const allowedRangeKm = loc.range !== undefined && loc.range !== null ? Number(loc.range) : 0.5; // default 0.5 km

      console.log('➡️ Checking Assigned Location:', {
        assignedLat,
        assignedLng,
        distanceKm: distKm,
        allowedRangeKm,
        dateRangeValid: today >= fromDate && today <= toDate,
      });

      if (distKm <= allowedRangeKm && today >= fromDate && today <= toDate) {
        if (distKm < nearestDistance / 1000) { // nearestDistance was meters, so also compare in km
          nearestDistance = distMeters; // keep storing meters for precision
          nearestLocation = loc;
        }
      }
    }

    // ✅ Decide final punch location
    if (assignedLocations?.length > 0) {
      if (nearestLocation) {
        console.log('✅ Valid assigned location found:', nearestLocation);
        punchLat = parseFloat(nearestLocation.latitude);
        punchLng = parseFloat(nearestLocation.longitude);
      } else {
        console.log('❌ Assigned location exists but no valid match (date/range failed)');
        Toast.show({
          type: 'error',
          text1: 'Not Allowed',
          text2: 'You are not in assigned location',
        });
        return;
      }
    } else {
      console.log('⚠️ No assigned locations → Using current location');
    }

    // Punch status (IN/OUT)
    const punchStatus = status === 'IN' ? 'I' : 'O';
    const host_ = await AsyncStorage.getItem('host_');
    const api_key_name = await AsyncStorage.getItem('host_header_key');
    const api_key_value = await AsyncStorage.getItem('host_header_value');

    if (!host_ || !api_key_name || !api_key_value) {
      Toast.show({ type: 'error', text1: 'Missing host or API key config.' });
      return;
    }

    const time = getCurrentTime();
    const apiUrl = `${host_}PutPunch.aspx?Empcode=${employeeId}&Transdate=${date}&Punch=${time}&IO=${punchStatus}&Latitude=${punchLat}&Longitude=${punchLng}`;

    console.log('➡️ Punch API URL:', apiUrl);

    const headers = {
      'Content-Type': 'application/json',
      [api_key_name]: api_key_value,
    };

    try {
      const res = await axios.get(apiUrl, { headers });
      console.log('✅ Punch API Response:', res.data);

      if (res.status === 200) {
        const newLastPunch = punchStatus === 'I';
        await AsyncStorage.setItem('last_punch', newLastPunch ? 'true' : 'false');
        setLastPunchIn(newLastPunch);

        Toast.show({
          type: 'success',
          text1: `Punch ${status} recorded!`,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: `Error: ${res.data}`,
        });
      }
    } catch (err: any) {
      console.log('🔥 Punch API Error:', err);
      Toast.show({
        type: 'error',
        text1: err.message || 'API call failed',
      });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.titleRow}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <AntDesign name="arrowleft" size={20} color="#000" />
          </TouchableOpacity>
          <Text style={styles.title}>Attendance</Text>
        </View>

        <TextInput
          placeholder="Employee ID"
          value={employeeId}
          onChangeText={setEmployeeId}
          leftIcon={<Ionicons name="finger-print-outline" size={20} color="#fff" />}
          inputStyle={styles.input}
          textColor="#fff"
          placeholderColor="#ccc"
          editable={false}
        />

        <TextInput
          placeholder="Name"
          value={name}
          onChangeText={setName}
          leftIcon={<Ionicons name="person-outline" size={20} color="#fff" />}
          inputStyle={styles.input}
          textColor="#fff"
          placeholderColor="#ccc"
          editable={false}
        />

        <TextInput
          placeholder="Date"
          value={date}
          onChangeText={setDate}
          leftIcon={<Ionicons name="calendar-outline" size={20} color="#fff" />}
          inputStyle={styles.input}
          textColor="#fff"
          placeholderColor="#ccc"
          editable={false}
        />

        <TextInput
          placeholder="Latitude"
          value={latitude}
          onChangeText={setLatitude}
          leftIcon={<Ionicons name="navigate-outline" size={20} color="#fff" />}
          inputStyle={styles.input}
          textColor="#fff"
          placeholderColor="#ccc"
          editable={false}
        />

        <TextInput
          placeholder="Longitude"
          value={longitude}
          onChangeText={setLongitude}
          leftIcon={<Ionicons name="navigate-outline" size={20} color="#fff" />}
          inputStyle={styles.input}
          textColor="#fff"
          placeholderColor="#ccc"
          editable={false}
        />

        {/* ✅ Show Nearest Location Info if available */}
        {assignedLocations.length > 1 ? (
          <View style={[styles.infoBox, { backgroundColor: '#660000' }]}>
            <Text style={[styles.distanceLabel, { color: '#FF4444' }]}>
              ⚠️ Multiple Assigned Locations Found
            </Text>
            <Text style={styles.infoText}>
              Punching is blocked because more than one assigned location exists.
            </Text>
            <Text style={styles.infoText}>
              Please contact your administrator.
            </Text>
          </View>
        ) : nearestInfo && (
          <View style={styles.infoBox}>
            <Text style={styles.distanceLabel}>
              Distance to Assigned Location: {nearestInfo.distanceKm} km
            </Text>

            <Text style={styles.infoText}>
              📍 Current Location: {nearestInfo.currentLat}, {nearestInfo.currentLng}
            </Text>
            <Text style={styles.infoText}>
              🏠 {nearestInfo.currentAddress}
            </Text>

            <Text style={styles.infoText}>
              🎯 Assigned Location: {nearestInfo.assignedLat}, {nearestInfo.assignedLng}
            </Text>
            <Text style={styles.infoText}>
              🏢 {nearestInfo.assignedAddress}
            </Text>

            <Text style={styles.infoText}>
              Allowed Range: {nearestInfo.allowedRangeKm} km
            </Text>
          </View>
        )}

        <Text style={styles.labelCenter}>Record Punch</Text>
        <View style={styles.buttonRow}>
          <Button
            title="IN"
            onPress={() => handlePunch('IN')}
            backgroundColor="#FFC107"
            textColor="#000"
            style={styles.button}
          />
          <Button
            title="OUT"
            onPress={() => handlePunch('OUT')}
            backgroundColor="#FFC107"
            textColor="#000"
            style={styles.button}
          />
        </View>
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
  labelCenter: {
    textAlign: 'center',
    color: '#fff',
    marginVertical: 20,
    fontSize: 16,
  },
  input: {
    backgroundColor: '#0f2a45',
    borderRadius: 20,
    paddingLeft: 40,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    width: 120,
  },
  infoBox: {
    marginTop: 5,
    padding: 10,
    backgroundColor: '#0f2a45',
    borderRadius: 12,
  },
  distanceLabel: {
    color: '#FFC107',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 5,
    textAlign: 'center',
  },
  infoText: {
    color: '#fff',
    fontSize: 13,
    marginBottom: 2,
    textAlign: 'center',
  },
});

export default AttendancePunch;

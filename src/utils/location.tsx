import Geolocation from '@react-native-community/geolocation';
import { Alert, Linking, PermissionsAndroid, Platform } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import Geocoder from 'react-native-geocoding';
import axios from 'axios';

Geocoder.init('AIzaSyBf_QxUiDzSpIBNQw_SHVlEAZYy23BfV7Q');
// Geocoder.init('AIzaSyBLx9lpm4j8i8sgW6lyRRdC1HfO-HIt4LU');

export const requestLocationPermission = async (): Promise<boolean> => {
  console.log('Requesting location permission...');

  try {
    if (Platform.OS === 'ios') {
      console.log('Checking iOS permission for LOCATION_WHEN_IN_USE...');
      const permission = await check(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);

      if (permission === RESULTS.DENIED) {
        console.log('iOS permission denied. Requesting...');
        const result = await request(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
        console.log('iOS permission request result:', result);
        return result === RESULTS.GRANTED;
      }

      console.log('iOS permission already granted.');
      return permission === RESULTS.GRANTED;
    } else {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );

      if (result === PermissionsAndroid.RESULTS.GRANTED) {
        return true;
      } else if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
        Alert.alert(
          'Permission Required',
          'Please enable location permission from settings to continue.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]
        );
      }
      return false;
    }
  } catch (error) {
    console.error('Error requesting location permission:', error);
    return false;
  }
};

export const fetchCurrentLocation = async (): Promise<{ latitude: number; longitude: number } | null> => {
  console.log('Fetching current location...');
  let hasPermission = await requestLocationPermission();

  if (!hasPermission) {
    hasPermission = await requestLocationPermission();
  }

  console.log('Requesting current position...');
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        console.log('Location fetched:', { latitude, longitude });
        resolve({ latitude, longitude });
      },
      (error) => {
        console.error('Error fetching location:', error.code, error.message);
        reject(new Error(error.message)); // <-- Fix here
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,        
        maximumAge: 30000,    
      }
    );
  });
};

export const fetchAddressFromCoordinates = async (latitude: number, longitude: number) => {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`;

    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Arsi Agarbatti', // Required
      },
    });

    const result = response.data;
    const address = result.address || {};

    console.log('Nominatim response:', result);

    return {
      state: address.state || '',
      city: address.state_district || '',
      area: address.village || '',
      address: result.display_name || '',
    };
  } catch (error:any) {
    console.error('Nominatim Geocoding Error:', error.message);
    return null;
  }
};

export const fetchOtherLocation = async (latitude: number, longitude: number): Promise<string | null> => {
  console.log('Fetching other location for coordinates:', latitude, longitude);
  try {
    const response = await Geocoder.from(latitude, longitude);
    console.log('Geocoder response for other location:', response);
    const formattedAddress = response.results[0].formatted_address;
    return formattedAddress;
  } catch (error) {
    console.error('Error fetching other location:', error);
    return null;
  }
};

export const searchLocations = async (query: string) => {
  let hasPermission = await requestLocationPermission();

  if (!hasPermission) {
    hasPermission = await requestLocationPermission();
  }
  
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&countrycodes=in&format=json`;
    const response = await axios.get(url, {
      headers: { 'User-Agent': 'MyApp' }
    });

    return response.data.map((item: any, index: number) => ({
      id: index.toString(),
      name: item.display_name,
      lat: item.lat,
      lon: item.lon,
    }));
  } catch (err) {
    console.error('Location search failed:', err);
    return [];
  }
};

// export const searchLocations = async (query: string) => {
//   try {
//     const response = await Geocoder.from(query);

//     return response.results.map((result: any, index: number) => {
//       const location = result.geometry.location;
//       return {
//         id: index.toString(),
//         lat: location.lat,
//         lon: location.lng,
//         name: result.formatted_address,
//       };
//     });
//   } catch (error) {
//     console.error("Google Search Error:", error);
//     return [];
//   }
// };



import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ImageBackground,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import auth from '@react-native-firebase/auth';
import { clearUser } from '../../redux/slices/auth';
import Button from '../../components/button';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const Home = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const user = useSelector((state:any) => state.auth.user);
  const userName = user?.fullName || 'Guest';
  const [logoUri, setLogoUri] = useState<string | null>(null);

  // ✅ Simulated role — replace with real user role
  const role = (user?.employeeCode?.toLowerCase() === 'admin') ? 'admin' : 'employee';

  useEffect(() => {
    const loadLogo = async () => {
      const uri = await AsyncStorage.getItem('organisation_logo');
      setLogoUri(uri);
    };
    loadLogo();
  }, []);

  const handleLogout = async () => {
    dispatch(clearUser());
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.welcomeBox}>
          <Image
            source={
              logoUri 
                ? { uri: logoUri } 
                : require('../../assets/images/app_logo.png') // fallback
            }
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.welcomeText}>
            Welcome to{' '}
             <Text style={styles.highlight}>{ userName}</Text>
          </Text>
        </View>

        {role === 'admin' && (
          <>
            <Pressable
              style={styles.card}
              onPress={() => navigation.navigate('LocationMaster')}
            >
              <ImageBackground
                source={require('../../assets/images/location-master.jpg')}
                style={styles.image}
                imageStyle={{ borderRadius: 10 }}
              >
                <Text style={styles.cardText}>Location Master</Text>
              </ImageBackground>
            </Pressable>

            <Pressable
              style={styles.card}
              onPress={() => navigation.navigate('AssignLocation')}
            >
              <ImageBackground
                source={require('../../assets/images/assign-location.jpg')}
                style={styles.image}
                imageStyle={{ borderRadius: 10 }}
              >
                <Text style={styles.cardText}>Assign Location</Text>
              </ImageBackground>
            </Pressable>
          </>
        )}

        { role === 'employee' &&(
          <>
            <Pressable
              style={styles.card}
              onPress={() => navigation.navigate('AttendancePunch')}
            >
              <ImageBackground
                source={require('../../assets/images/attendance.jpg')}
                style={styles.image}
                imageStyle={{ borderRadius: 10 }}
              >
                <Text style={styles.cardText}>Attendance</Text>
              </ImageBackground>
            </Pressable>

            <Pressable
              style={styles.card}
              onPress={() => navigation.navigate('ViewAttendanceReport')}
            >
              <ImageBackground
                source={require('../../assets/images/report.jpeg')}
                style={styles.image}
                imageStyle={{ borderRadius: 10 }}
              >
                <Text style={styles.cardText}>View Report</Text>
              </ImageBackground>
            </Pressable>
          </>
        )}
      </View>

      <View style={styles.logoutButton}>
         <Button
          title="Logout"
          onPress={handleLogout}
          backgroundColor="#FFC107"
          textColor="#000"
          style={{ paddingVertical: 12, borderRadius: 30 }}
        />
      </View>
     
    </SafeAreaView>
  );
};

const CARD_HEIGHT = height * 0.20;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#003366',
  },
  container: {
    flex: 1,
    padding: 20,
  },
  welcomeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 25, 
    marginRight: 10,
    backgroundColor: '#fff',
  },
  welcomeText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: '400',
  },
  highlight: {
    color: '#FFC107',
    fontWeight: 'bold',
  },
  card: {
    height: CARD_HEIGHT,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 20,
  },
  image: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  logoutButton: {
    padding: 20,
  },
  logoutText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default Home;

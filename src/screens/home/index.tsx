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
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import auth from '@react-native-firebase/auth';
import { clearUser } from '../../redux/slices/auth';
import Button from '../../components/button';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';

const { width, height } = Dimensions.get('window');

const Home = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.auth.user);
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
            <Text style={styles.highlight}>{userName}</Text>
          </Text>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}>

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
              
              <Pressable
                style={styles.card}
                onPress={() => navigation.navigate('ApprovalType')}
              >
                <ImageBackground
                  source={require('../../assets/images/assign-location.jpg')}
                  style={styles.image}
                  imageStyle={{ borderRadius: 10 }}
                >
                  <Text style={styles.cardText}>Approval</Text>
                </ImageBackground>
              </Pressable>
            </>
          )}

         {role === 'employee' && (
            <View style={styles.employeeSection}>

              {/* Top Buttons */}
              <View style={styles.row}>

                {/* BUTTON GROUP 1 */}
                <View style={styles.buttonWrapper}>
                  <TouchableOpacity
                    style={[styles.circleButton, { backgroundColor: '#F59E42' }]}
                    onPress={() => navigation.navigate('AttendancePunch')}>
                    <FontAwesome5 name="fingerprint" size={40} color="#FFF" />
                  </TouchableOpacity>
                  <Text style={styles.circleText}>Put Attendance</Text>
                </View>

                {/* BUTTON GROUP 2 */}
                <View style={styles.buttonWrapper}>
                  <TouchableOpacity
                    style={[styles.circleButton, { backgroundColor: '#E94E4E' }]}
                    onPress={() => navigation.navigate('ViewAttendanceReport')}>
                    <MaterialCommunityIcons name="file-chart" size={40} color="#FFF" />
                  </TouchableOpacity>
                  <Text style={styles.circleText}>View Report</Text>
                </View>

              </View>

              {/* BOX SECTION */}
              <View style={styles.box}>
                <View style={styles.titleWrapper}>
                  <Text style={styles.boxTitle}>Apply Applications</Text>
                </View>

                {/* Row 1 */}
                <View style={styles.row}>
                  <View style={styles.buttonWrapper}>
                    <TouchableOpacity
                      style={[styles.circleButton, { backgroundColor: '#6AC46A' }]}
                      onPress={() => navigation.navigate('Late')}>
                      <MaterialCommunityIcons name="timer-sand" size={42} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.circleText}>Late</Text>
                  </View>

                  <View style={styles.buttonWrapper}>
                    <TouchableOpacity
                      style={[styles.circleButton, { backgroundColor: '#315ECF' }]}
                      onPress={() => navigation.navigate('Early')}>
                      <MaterialCommunityIcons name="alarm" size={42} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.circleText}>Early</Text>
                  </View>
                </View>

                {/* Row 1 */}
                <View style={styles.row}>
                  <View style={styles.buttonWrapper}>
                    <TouchableOpacity
                      style={[styles.circleButton, { backgroundColor: '#673AB7' }]}
                      onPress={() => navigation.navigate('MissingPunch')}>
                      <FontAwesome5 name="user-clock" size={30} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.circleText}>Missing Punch</Text>
                  </View>

                  <View style={styles.buttonWrapper}>
                    <TouchableOpacity
                      style={[styles.circleButton, { backgroundColor: '#78D7DB' }]}
                      onPress={() => navigation.navigate('ShiftChange')}>
                      <MaterialCommunityIcons name="swap-horizontal-bold" size={40} color="#FFF" />
                    </TouchableOpacity>
                    <Text style={styles.circleText}>Shift Change</Text>
                  </View>
                </View>

                {/* Row 2 */}
                <View style={styles.row}>
                  <View style={[styles.buttonWrapper, { alignItems: 'flex-start', width: '100%' }]}>
                    <View style={{ alignItems: 'center', marginLeft: 35 }}>
                      <TouchableOpacity
                        style={[styles.circleButton, { backgroundColor: '#E07226' }]}
                        onPress={() => navigation.navigate('LeaveAbsentApplication')}
                      >
                        <MaterialCommunityIcons name="calendar-remove" size={40} color="#FFF" />
                      </TouchableOpacity>
                      <Text style={styles.circleText}>Leave</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          )}

        </ScrollView>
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
  employeeSection: {
  marginTop: 10,
  alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 30,
  },
  buttonWrapper: {
    alignItems: 'center',
    width: 120, // controls spacing and alignment
  },
  circleButton: {
    width: 65,
    height: 65,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  circleIcon: {
    width: 25,
    height: 25,
    tintColor: '#fff',
  },
  circleText: {
    textAlign: 'center',
    width: 110,
    color: '#fff',
    fontSize: 15,
    marginTop: 8,
    fontWeight: '500',
  },
  box: {
    borderWidth: 2,
    borderColor: '#fff',
    paddingVertical: 20,
    borderRadius: 10,
    width: '100%',
    marginTop: 10,
  },
  titleWrapper: {
    alignSelf: 'center',
    backgroundColor: '#003366',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  boxTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFC107',
    textAlign: 'center',
  },
});

export default Home;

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
import AsyncStorage from '@react-native-async-storage/async-storage';

// @ts-ignore
import AntDesign from 'react-native-vector-icons/AntDesign';

const { width, height } = Dimensions.get('window');

const ApprovalType = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.auth.user);
  const userName = user?.fullName || 'Guest';
  const [logoUri, setLogoUri] = useState<string | null>(null);


  useEffect(() => {
    const loadLogo = async () => {
      const uri = await AsyncStorage.getItem('organisation_logo');
      setLogoUri(uri);
    };
    loadLogo();
  }, []);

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
          <Text style={styles.title}>Approval Type</Text>
        </View>

        <Pressable
          style={styles.card}
          onPress={() => navigation.navigate('MissingPunchApproval')}
        >
          <ImageBackground
            source={require('../../../assets/images/location-master.jpg')}
            style={styles.image}
            imageStyle={{ borderRadius: 10 }}
          >
            <Text style={styles.cardText}>Missing Punch Approval</Text>
          </ImageBackground>
        </Pressable>

        <Pressable
          style={styles.card}
          onPress={() => navigation.navigate('ShiftChangeApproval')}
        >
          <ImageBackground
            source={require('../../../assets/images/assign-location.jpg')}
            style={styles.image}
            imageStyle={{ borderRadius: 10 }}
          >
            <Text style={styles.cardText}>Shift Change Approval</Text>
          </ImageBackground>
        </Pressable>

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
  titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 40, marginBottom: 20 , paddingHorizontal: 10 },
  backButton: { backgroundColor: '#fff', borderRadius: 20, padding: 8, marginRight: 10 },
  title: { fontSize: 22, color: '#FFC107' },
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

export default ApprovalType;

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
// @ts-ignore
import AntDesign from 'react-native-vector-icons/AntDesign';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Toast from '../../components/toast';
import { useSelector } from 'react-redux';

const { width } = Dimensions.get('window');
const tabs: ('daily' | 'weekly' | 'monthly')[] = ['daily', 'weekly', 'monthly'];

const ViewAttendanceReport = ({ navigation }: any) => {
  const user = useSelector((state: any) => state.auth.user);
  const empCode = user?.employeeCode;
  const organisationCode = user?.orgCode;

  const [selectedTab, setSelectedTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const formatDate = (date: Date): string => date.toLocaleDateString('en-GB'); // DD/MM/YYYY
  const getTodayDate = () => formatDate(new Date());
  const getPastDate = (daysAgo: number): string => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return formatDate(d);
  };

  const getReports = async (fromDate: string, toDate: string) => {
    setLoading(true);

    const host_ = await AsyncStorage.getItem('host_');
    const api_key_name = (await AsyncStorage.getItem('host_header_key')) || '';
    const api_key_value = (await AsyncStorage.getItem('host_header_value')) || '';

    if (!host_) {
      Alert.alert('Error', 'Host not configured.');
      setLoading(false);
      return;
    }

    const url = `${host_}GetReport.aspx?Empcode=${empCode}&FromDate=${fromDate}&ToDate=${toDate}`;
    console.log('📡 Report URL:', url);

    try {
      const response = await axios.get(url, {
        headers: {
          'Content-Type': 'application/json',
          ...(api_key_name && { [api_key_name]: api_key_value }),
        },
      });

      console.log('✅ API response:', response.data);

      if (response.data.Records && response.data.Records.length > 0) {
        setRecords(response.data.Records);
      } else {
        setRecords([]);
        Toast.show({
          type: 'error',
          text1: 'No record found.',
        });
      }
    } catch (err) {
      console.error('🔥 API Error:', err);
      Alert.alert('Error', 'Failed to fetch records.');
    } finally {
      setLoading(false);
    }
  };

  const handleTabPress = (tab: 'daily' | 'weekly' | 'monthly') => {
    setSelectedTab(tab);
    const toDate = getTodayDate();
    let fromDate = '';
    if (tab === 'daily') fromDate = getPastDate(1);
    else if (tab === 'weekly') fromDate = getPastDate(7);
    else if (tab === 'monthly') fromDate = getPastDate(30);
    getReports(fromDate, toDate);
  };

  useEffect(() => {
    handleTabPress('daily');
  }, []);

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      {Object.keys(item).map((key) => (
        <Text key={key} style={styles.label}>
          {key}: <Text style={styles.value}>{item[key]}</Text>
        </Text>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.titleRow}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <AntDesign name="arrowleft" size={20} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>Attendance</Text>
      </View>

      <View style={styles.tabRow}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab}
            onPress={() => handleTabPress(tab)}
            style={[
              styles.tab,
              selectedTab === tab && styles.activeTab,
              { width: width / 3 - 20 },
            ]}
          >
            <Text style={[styles.tabText, selectedTab === tab && styles.activeTabText]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 300 }} size="large" color="#fff" />
      ) : (
        <FlatList
          data={records}
          renderItem={renderItem}
          keyExtractor={(_, index) => `${index}`}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={
            !loading && (
              <Text style={{ textAlign: 'center', color: '#fff', marginTop: 300 }}>
                No Records Found.
              </Text>
            )
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#003366',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 30,
    marginHorizontal: 20,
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
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    justifyContent: 'space-between',
  },
  tab: {
    paddingVertical: 10,
    backgroundColor: '#ccc',
    borderRadius: 5,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#FFC107',
  },
  tabText: {
    color: '#000',
    fontWeight: 'bold',
  },
  activeTabText: {
    color: '#000',
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
  },
  label: {
    fontWeight: 'bold',
    fontSize: 14,
    color: '#333',
  },
  value: {
    fontWeight: 'normal',
    color: '#555',
  },
});

export default ViewAttendanceReport;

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
import DateTimePicker from '@react-native-community/datetimepicker';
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

  const [selectedTab, setSelectedTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  const formatDate = (date: Date): string =>
    date.toLocaleDateString('en-GB'); // DD/MM/YYYY

  const getReports = async (from: Date, to: Date) => {
    setLoading(true);

    const host_ = await AsyncStorage.getItem('host_');
    const api_key_name = (await AsyncStorage.getItem('host_header_key')) || '';
    const api_key_value = (await AsyncStorage.getItem('host_header_value')) || '';

    if (!host_) {
      Alert.alert('Error', 'Host not configured.');
      setLoading(false);
      return;
    }

    const url = `${host_}GetReport.aspx?Empcode=${empCode}&FromDate=${formatDate(from)}&ToDate=${formatDate(to)}`;

    try {
      const response = await axios.get(url, {
        headers: {
          'Content-Type': 'application/json',
          ...(api_key_name && { [api_key_name]: api_key_value }),
        },
      });

      if (response.data.Records && response.data.Records.length > 0) {
        setRecords(response.data.Records);
      } else {
        setRecords([]);
      }
    } catch (err) {
      console.error('API Error:', err);
      Alert.alert('Error', 'Failed to fetch records.');
    } finally {
      setLoading(false);
    }
  };

  const handleTabPress = (tab: 'daily' | 'weekly' | 'monthly') => {
    setSelectedTab(tab);
    const today = new Date();
    let past = new Date();

    if (tab === 'daily') past.setDate(today.getDate() - 1);
    if (tab === 'weekly') past.setDate(today.getDate() - 7);
    if (tab === 'monthly') past.setDate(today.getDate() - 30);

    setFromDate(past);
    setToDate(today);
    getReports(past, today);
  };

  useEffect(() => {
    handleTabPress('daily');
  }, []);

  const onFromChange = (event: any, selectedDate: any) => {
    setShowFromPicker(false);
    if (!selectedDate) return;
    setFromDate(selectedDate);
    getReports(selectedDate, toDate);
  };

  const onToChange = (event: any, selectedDate: any) => {
    setShowToPicker(false);
    if (!selectedDate) return;
    setToDate(selectedDate);
    getReports(fromDate, selectedDate);
  };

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

      {/* From - To Date Section */}
      <View style={styles.dateSection}>
        <View style={styles.dateBox}>
          <Text style={styles.dateLabel}>From Date</Text>
          <TouchableOpacity
            style={styles.datePicker}
            onPress={() => setShowFromPicker(true)}
          >
            <Text style={styles.dateText}>{formatDate(fromDate)}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.dateBox}>
          <Text style={styles.dateLabel}>To Date</Text>
          <TouchableOpacity
            style={styles.datePicker}
            onPress={() => setShowToPicker(true)}
          >
            <Text style={styles.dateText}>{formatDate(toDate)}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {showFromPicker && (
        <DateTimePicker value={fromDate} mode="date" display="default"
          onChange={onFromChange} />
      )}
      {showToPicker && (
        <DateTimePicker value={toDate} mode="date" display="default"
          onChange={onToChange} />
      )}

      {/* Tabs */}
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
        <ActivityIndicator style={{ marginTop: 200 }} size="large" color="#fff" />
      ) : (
        <FlatList
          data={records}
          renderItem={renderItem}
          keyExtractor={(_, index) => `${index}`}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', color: '#fff', marginTop: 200 }}>
              No Records Found
            </Text>
          }
        />
      )}

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#003366' },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 10,
    marginHorizontal: 20,
  },
  backButton: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 8,
    marginRight: 10,
  },
  title: { fontSize: 22, color: '#FFC107' },
  dateSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 20,
    marginTop: 10,
  },
  dateBox: { width: '48%' },
  dateLabel: { color: '#fff', fontSize: 14, marginBottom: 5 },
  datePicker: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  dateText: { color: '#000', fontWeight: '500' },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  tab: {
    paddingVertical: 10,
    backgroundColor: '#ccc',
    borderRadius: 6,
    alignItems: 'center',
  },
  activeTab: { backgroundColor: '#FFC107' },
  tabText: { color: '#000', fontWeight: 'bold' },
  activeTabText: { color: '#000', fontWeight: 'bold' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
  },
  label: { fontWeight: 'bold', fontSize: 14, color: '#333' },
  value: { color: '#555' },
});

export default ViewAttendanceReport;

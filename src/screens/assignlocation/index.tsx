import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Keyboard,
  Platform,
  TextInput as RNTextInput,
} from 'react-native';
// @ts-ignore
import AntDesign from 'react-native-vector-icons/AntDesign';
// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';

import TextInput from '../../components/textinput';
import Button from '../../components/button';

import database from '@react-native-firebase/database';
import { useSelector } from 'react-redux';
import { format, parse } from 'date-fns';
import DateTimePicker from '@react-native-community/datetimepicker';
import { showToast } from '../../components/toast';

const AssignLocation = ({ navigation, route }: any) => {
  const user = useSelector((state: any) => state.auth.user);
  const organisationCode = user?.orgCode;

  const [employeeCode, setEmployeeCode] = useState('');
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [range, setRange] = useState<string>(''); 

  const [locations, setLocations] = useState<any[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<any[]>([]);
  const [showLocationList, setShowLocationList] = useState(false);

  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);

  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  const [errors, setErrors] = useState<any>({});
  const [editingId, setEditingId] = useState<string | null>(null);
    const [assignedLocations, setAssignedLocations] = useState<any[]>([]);

  // Load item to edit if any
  useEffect(() => {
    const itemToEdit = route?.params?.itemToEdit;
    if (itemToEdit) {
      setEmployeeCode(itemToEdit.code || '');
      setLocation(itemToEdit.name || '');
      setLatitude(itemToEdit.latitude || null);
      setLongitude(itemToEdit.longitude || null);
      setRange(itemToEdit.range ? itemToEdit.range.toString() : '2'); // load range if exists
      setEditingId(itemToEdit.id || null);
      if (itemToEdit.fromDate) {
        setFromDate(parse(itemToEdit.fromDate, 'dd/MM/yyyy', new Date()));
      }
      if (itemToEdit.toDate) {
        setToDate(parse(itemToEdit.toDate, 'dd/MM/yyyy', new Date()));
      }
    }
  }, [route?.params?.itemToEdit]);

  // Load all locations for search
  useEffect(() => {
    const ref = database().ref(`/attendance/location`);
    ref.once('value').then(snapshot => {
      const data = snapshot.val();
      if (data) {
        const parsed = Object.keys(data).map(key => ({
          id: key,
          ...data[key],
        }));
        setLocations(parsed);
      }
    });
  }, [organisationCode]);

  const handleSubmit = async () => {
    Keyboard.dismiss();
    let valid = true;
    const newErrors: any = {};

    // ✅ Validations
    if (!employeeCode.trim()) {
      newErrors.employeeCode = 'Employee Code Required';
      valid = false;
    }
    if (!location) {
      newErrors.location = 'Select location';
      valid = false;
    }
    if (!latitude || !longitude) {
      newErrors.location = 'Select valid location';
      valid = false;
    }
    if (!range.trim()) {
      newErrors.range = 'Range Required';
      valid = false;
    } else if (isNaN(Number(range)) || Number(range) <= 0) {
      newErrors.range = 'Range must be a positive number';
      valid = false;
    }
    if (!fromDate) {
      newErrors.fromDate = 'Select From Date';
      valid = false;
    }
    if (!toDate) {
      newErrors.toDate = 'Select To Date';
      valid = false;
    }

    setErrors(newErrors);
    if (!valid) return;

    const ref = database().ref(`attendance/${organisationCode}/assign`);

    try {
      // 🔎 Check for existing assigned locations for this employee
      const snapshot = await ref.once('value');
      const data = snapshot.val();

      if (data) {
        const parsed = Object.keys(data).map(key => ({
          id: key,
          ...data[key],
        }));

        const filtered = parsed.filter(
          loc => loc.code === employeeCode.trim()
        );

        console.log('✅ Existing Assigned Locations:', filtered);

        // ❓ If you want only one assignment per employee, remove old ones
        if (!editingId && filtered.length > 0) {
          for (const loc of filtered) {
            await ref.child(loc.id).remove();
          }
          console.log('🗑 Old assignments deleted');
        }
      }

      // ✅ Payload
      const payload = {
        code: employeeCode.trim(),
        name: location,
        latitude,
        longitude,
        range: Number(range),
        fromDate: format(fromDate!, 'dd/MM/yyyy'),
        toDate: format(toDate!, 'dd/MM/yyyy'),
        updatedAt: new Date().toISOString(),
      };

      // ✅ Save (update if editing, else new push)
      if (editingId) {
        await ref.child(editingId).update(payload);
        showToast('success', 'Location Updated!');
      } else {
        await ref.push({
          ...payload,
          createdAt: new Date().toISOString(),
        });
        showToast('success', 'Location Assigned!');
      }

      // 🔄 Reset form
      setEmployeeCode('');
      setLocation('');
      setLatitude(null);
      setLongitude(null);
      setRange('2');
      setFromDate(null);
      setToDate(null);
      setEditingId(null);
      setShowLocationList(false);

      navigation.navigate('AllAssignLocation');
    } catch (err) {
      console.log('❌ Error:', err);
      showToast('error', 'Something went wrong!');
    }
  };

  const onChangeFromDate = (_event: any, selectedDate?: Date) => {
    setShowFromPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setFromDate(selectedDate);
    }
  };

  const onChangeToDate = (_event: any, selectedDate?: Date) => {
    setShowToPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setToDate(selectedDate);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.titleRow}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <AntDesign name="arrowleft" size={20} color="#000" />
          </TouchableOpacity>
          <Text style={styles.title}>
            {editingId ? 'Edit Assigned Location' : 'Assign Location'}
          </Text>
        </View>

        {/* Employee Code */}
        <TextInput
          placeholder="Enter Employee Code"
          value={employeeCode}
          onChangeText={setEmployeeCode}
          error={errors.employeeCode}
          leftIcon={<Ionicons name="person-outline" size={20} color="#fff" />}
          placeholderColor="#fff"
          textColor="#fff"
          inputStyle={styles.input}
        />

        {/* Location Input with Manual Search */}
        <TextInput
          placeholder="Search Location"
          value={location}
          onChangeText={text => {
            setLocation(text);

            if (text.trim() === '') {
              setFilteredLocations([]);
              setShowLocationList(false);
            }
          }}
          error={errors.location}
          leftIcon={<Ionicons name="location-outline" size={20} color="#fff" />}
          rightIcon={
            <TouchableOpacity
              onPress={() => {
                const trimmedSearch = location.trim().toLowerCase();
                let filtered = [];
                if (trimmedSearch.length === 0) {
                  filtered = locations; // show all if empty
                } else {
                  filtered = locations.filter(loc =>
                    loc.name && loc.name.toLowerCase().includes(trimmedSearch)
                  );
                }

                setFilteredLocations(filtered);
                setShowLocationList(true);

                if (filtered.length === 0) {
                  showToast('error', 'No matching locations found');
                }

                Keyboard.dismiss();
              }}
            >
              <Ionicons name="arrow-forward-circle" size={24} color="#fff" />
            </TouchableOpacity>
          }
          placeholderColor="#fff"
          textColor="#fff"
          multiline={!!location}
          numberOfLines={location ? 2 : 1}
          inputStyle={[styles.input, { paddingRight: 40 }]}
        />

        {/* Location List */}
        <View style={[styles.listContainer, { marginBottom: showLocationList ? 20 : 0 }]}>
          {showLocationList && filteredLocations.length > 0 && (
            <FlatList
              data={filteredLocations}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    setLocation(item.name);
                    setLatitude(item.latitude || null);
                    setLongitude(item.longitude || null);
                    setFilteredLocations([]);
                    setShowLocationList(false);
                    Keyboard.dismiss();
                  }}
                  style={styles.listItem}
                >
                  <Text style={{ color: '#000' }}>{item.name}</Text>
                </TouchableOpacity>
              )}
              keyboardShouldPersistTaps="handled"
            />
          )}
        </View>

        {/* Range Input */}
        <TextInput
          placeholder="Range in Kms"
          value={range}
          onChangeText={setRange}
          error={errors.range}
          keyboardType="numeric"
          leftIcon={<Ionicons name="speedometer-outline" size={20} color="#fff" />}
          placeholderColor="#fff"
          textColor="#fff"
          inputStyle={styles.input}
        />

        {/* From Date Picker */}
        <TouchableOpacity onPress={() => setShowFromPicker(true)}>
          <TextInput
            placeholder="Select From Date"
            value={fromDate ? format(fromDate, 'dd/MM/yyyy') : ''}
            onChangeText={() => {}}
            error={errors.fromDate}
            editable={false}
            leftIcon={<Ionicons name="calendar-outline" size={20} color="#fff" />}
            placeholderColor="#fff"
            textColor="#fff"
            inputStyle={styles.input}
          />
        </TouchableOpacity>
        {showFromPicker && (
          <DateTimePicker
            mode="date"
            value={fromDate || new Date()}
            display="default"
            onChange={onChangeFromDate}
          />
        )}

        {/* To Date Picker */}
        <TouchableOpacity onPress={() => setShowToPicker(true)}>
          <TextInput
            placeholder="Select To Date"
            value={toDate ? format(toDate, 'dd/MM/yyyy') : ''}
            onChangeText={() => {}}
            error={errors.toDate}
            editable={false}
            leftIcon={<Ionicons name="calendar-outline" size={20} color="#fff" />}
            placeholderColor="#fff"
            textColor="#fff"
            inputStyle={styles.input}
          />
        </TouchableOpacity>
        {showToPicker && (
          <DateTimePicker
            mode="date"
            value={toDate || new Date()}
            display="default"
            onChange={onChangeToDate}
          />
        )}

        {/* Submit Button */}
        <Button
          title={editingId ? 'UPDATE' : 'SUBMIT'}
          onPress={handleSubmit}
          backgroundColor="#FFC107"
          textColor="#000"
          style={{ paddingVertical: 12, borderRadius: 30 }}
        />

        {/* View All Button */}
        <Button
          title="VIEW ALL ASSIGN LOCATION"
          onPress={() => navigation.navigate('AllAssignLocation')}
          backgroundColor="#0056b3"
          textColor="#fff"
          style={{ paddingVertical: 12, borderRadius: 30, marginTop: 12 }}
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
    padding: 8,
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
    color: '#fff',
  },
  listContainer: {
    maxHeight: 200,
    flexShrink: 1,
  },
  listItem: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 5,
    marginVertical: 5,
  },
});

export default AssignLocation;

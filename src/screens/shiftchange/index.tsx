import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    Platform,
    Modal,
    FlatList
} from 'react-native';

import Ionicons from 'react-native-vector-icons/Ionicons';
import AntDesign from 'react-native-vector-icons/AntDesign';

import TextInput from '../../components/textinput';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';

const ShiftChange = ({ navigation }: any) => {

    const shiftOptions = ["GN", "A", "B"];

    const [employeeCode, setEmployeeCode] = useState('');
    const [selectedShift, setSelectedShift] = useState('');
    const [showShiftModal, setShowShiftModal] = useState(false);

    const [applicationDateTime, setApplicationDateTime] = useState(new Date());
    const [showAppDatePicker, setShowAppDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);

    const [showFromPicker, setShowFromPicker] = useState(false);
    const [fromDate, setFromDate] = useState<Date | null>(null);

    const [errors, setErrors] = useState<any>({});
    const [reason, setReason] = useState('');

    /** ==================== DATE (FROM DATE) ==================== */
    const onChangeFromDate = (event: any, selectedDate?: Date) => {
        if (event.type === "dismissed") {
            setShowFromPicker(false);
            return;
        }

        if (selectedDate) {
            setFromDate(selectedDate);
        }

        if (Platform.OS === "android") {
            setShowFromPicker(false);
        }
    };

    /** ==================== APPLICATION DATE & TIME ==================== */
    const onChangeAppDate = (event: any, selectedDate?: Date) => {
        if (event.type === "dismissed") {
            setShowAppDatePicker(false);
            return;
        }

        if (Platform.OS === "android") {
            setApplicationDateTime(selectedDate || applicationDateTime);
            setShowAppDatePicker(false);

            // open time picker automatically for Android
            setShowTimePicker(true);
        } else {
            setApplicationDateTime(selectedDate || new Date());
        }
    };

    const onChangeTime = (event: any, selectedTime?: Date) => {
        if (event.type === "dismissed") {
            setShowTimePicker(false);
            return;
        }

        if (selectedTime) {
            const updated = new Date(applicationDateTime);
            updated.setHours(selectedTime.getHours());
            updated.setMinutes(selectedTime.getMinutes());
            setApplicationDateTime(updated);
        }

        setShowTimePicker(false);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>

                {/* HEADER */}
                <View style={styles.titleRow}>
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <AntDesign name="arrowleft" size={20} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.title}>Shift Change</Text>
                </View>

                {/* EMPLOYEE CODE */}
                <TextInput
                    placeholder="Employee Code"
                    value={employeeCode}
                    onChangeText={setEmployeeCode}
                    error={errors.employeeCode}
                    leftIcon={<Ionicons name="person-outline" size={20} color="#fff" />}
                    placeholderColor="#fff"
                    textColor="#fff"
                    inputStyle={styles.input}
                />

                {/* FROM DATE */}
                <TouchableOpacity onPress={() => setShowFromPicker(true)}>
                    <TextInput
                        placeholder="Select Date"
                        value={fromDate ? format(fromDate, 'dd/MM/yyyy') : ''}
                        editable={false}
                        onChangeText={() => {}}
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

                {/* APPLICATION DATE & TIME */}
                <TouchableOpacity onPress={() => setShowAppDatePicker(true)}>
                    <TextInput
                        placeholder="Application Date & Time"
                        value={format(applicationDateTime, 'dd/MM/yyyy hh:mm a')}
                        editable={false}
                        onChangeText={() => {}}
                        leftIcon={<Ionicons name="time-outline" size={20} color="#fff" />}
                        placeholderColor="#fff"
                        textColor="#fff"
                        inputStyle={styles.input}
                    />
                </TouchableOpacity>

                {showAppDatePicker && (
                    <DateTimePicker
                        mode="date"
                        value={applicationDateTime}
                        display="default"
                        onChange={onChangeAppDate}
                    />
                )}

                {showTimePicker && (
                    <DateTimePicker
                        mode="time"
                        value={applicationDateTime}
                        display="default"
                        onChange={onChangeTime}
                    />
                )}

                {/* SELECT SHIFT DROPDOWN */}
                <TouchableOpacity onPress={() => setShowShiftModal(true)}>
                    <TextInput
                        placeholder="Select Shift"
                        value={selectedShift}
                        onChangeText={() => {}}
                        editable={false}
                        leftIcon={<Ionicons name="swap-horizontal-outline" size={20} color="#fff" />}
                        placeholderColor="#fff"
                        textColor="#fff"
                        inputStyle={styles.input}
                    />
                </TouchableOpacity>

                {/* SHIFT MODAL */}
                <Modal visible={showShiftModal} transparent animationType="fade">
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContainer}>
                            <Text style={styles.modalTitle}>Select Shift</Text>

                            <FlatList
                                data={shiftOptions}
                                keyExtractor={(item) => item}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.option}
                                        onPress={() => {
                                            setSelectedShift(item);
                                            setShowShiftModal(false);
                                        }}
                                    >
                                        <Text style={styles.optionText}>{item}</Text>
                                    </TouchableOpacity>
                                )}
                            />

                            <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowShiftModal(false)}>
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>

                {/* REASON BOX */}
                <TextInput
                    placeholder="Reason"
                    value={reason}
                    onChangeText={setReason}
                    error={errors.reason}
                    multiline
                    leftIcon={<Ionicons name="document-text-outline" size={20} color="#fff" />}
                    placeholderColor="#fff"
                    textColor="#fff"
                    inputStyle={[styles.input, { height: 120, textAlignVertical: 'top' }]}
                />

            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#003366' },
    container: { flex: 1, paddingTop: 20, paddingHorizontal: 20 },
    titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 40, marginBottom: 40 },
    backButton: { backgroundColor: '#fff', borderRadius: 20, padding: 8, marginRight: 10 },
    title: { fontSize: 22, color: '#FFC107' },
    input: {
        backgroundColor: '#0f2a45',
        borderRadius: 20,
        paddingLeft: 40,
        color: '#fff',
        marginBottom: 0,
    },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center' },
    modalContainer: { backgroundColor: '#fff', margin: 30, borderRadius: 10, padding: 20 },
    modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
    option: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#ddd' },
    optionText: { fontSize: 16 },
    cancelBtn: { marginTop: 15, alignSelf: 'center' },
    cancelText: { color: 'red', fontSize: 16 },
});

export default ShiftChange;

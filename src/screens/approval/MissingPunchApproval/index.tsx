import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    Switch,
} from 'react-native';
// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';
// @ts-ignore
import AntDesign from 'react-native-vector-icons/AntDesign';

import TextInput from '../../../components/textinput';
import database from '@react-native-firebase/database';
import { useSelector } from 'react-redux';
import { showToast } from '../../../components/toast';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { Platform } from 'react-native';
import { format } from 'date-fns';
import DateTimePicker from '@react-native-community/datetimepicker';


const MissingPunchApproval = ({ navigation, route }: any) => {
    const [loading, setLoading] = useState(false);
    const [showFromPicker, setShowFromPicker] = useState(false);
    const [fromDate, setFromDate] = useState<Date | null>(null);
    const [errors, setErrors] = useState<any>({});
    const [range, setRange] = useState<string>('');

    const dummyData2 = [
        { id: '1', date: '28-06-25', name: 'abc', code: '0001900', attr: '05:30', dep: '00:00', shift: 'GN', status: 'Approve', checked: false },
        { id: '2', date: '28-06-25', name: 'abc', code: '0001900', attr: '09:15', dep: '18:30', shift: 'A', status: 'Reject', checked: false },
        { id: '3', date: '27-06-25', name: 'abc', code: '0001900', attr: '10:00', dep: '19:45', shift: 'B', status: 'Approve', checked: true },
    ];
    const dummyData = [
        { id: '1', date: '28-06-25', name: 'abc', code: '0001900', attr: '05:30', dep: '00:00', shift: 'GN', status: 'Apply', checked: false },
        { id: '2', date: '28-06-25', name: 'abc', code: '0001900', attr: '09:15', dep: '18:30', shift: 'A', status: 'Pending', checked: false },
        { id: '3', date: '27-06-25', name: 'abc', code: '0001900', attr: '10:00', dep: '19:45', shift: 'B', status: 'Approve', checked: true },
    ];
    const [attendanceData, setAttendanceData] = useState(dummyData);

    const onChangeFromDate = (_event: any, selectedDate?: Date) => {
        setShowFromPicker(Platform.OS === 'ios');
        if (selectedDate) {
            setFromDate(selectedDate);
        }
    };

    const renderRow = ({ item }) => {
        const getStatusColor = (status) => {
            switch (status) {
                case 'Apply': return 'skyblue';
                case 'Pending': return 'red';
                case 'Approve': return 'green';
                default: return '#000';
            }
        };

        const handlePress = () => {

        };

        const toggleChecked = (id) => {
            setAttendanceData(prev =>
                prev.map(item =>
                    item.id === id
                        ? { ...item, checked: !item.checked }
                        : item
                )
            );
        };

        const isChecked = item.status === "Approve";

        return (
            <TouchableOpacity onPress={handlePress}>
                <View style={styles.row}>
                    <Text style={styles.cell}>{item.date}</Text>
                    <Text style={styles.cell}>{item.name}</Text>
                    <Text style={styles.cell}>{item.code}</Text>
                    <Text style={styles.cell}>{item.attr}</Text>
                    <Text style={styles.cell}>{item.dep}</Text>
                    <Text style={styles.cell}>{item.shift}</Text>

                    <TouchableOpacity
                        style={[styles.cell, { flexDirection: "row", alignItems: "center", gap: 4 }]}
                        onPress={() => toggleChecked(item.id)}
                    >
                        <Text style={{ fontWeight: 'bold', color: getStatusColor(item.status), fontSize: 10 }}>
                            {item.status}
                        </Text>

                        <MaterialIcons
                            name={item.checked ? "check-box" : "check-box-outline-blank"}
                            size={20}
                            color={getStatusColor(item.status)}
                        />
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };


    const renderHistoryItem = ({ item }) => {
        // decide button color
        const getBtnColor = () => {
            if (item.status === "Approve") return "green";
            if (item.status === "Reject") return "red";
            return "#FFC107"; // default yellow
        };

        return (
            <View style={styles.card}>

                <View style={styles.historyRow}>
                    <Text style={styles.cardLabel}>
                        Apply Date: <Text style={styles.cardValue}>{item.date}</Text>
                    </Text>

                    <Text style={styles.cardLabel}>
                        Departure Time: <Text style={styles.cardValue}>{item.attr}</Text>
                    </Text>
                </View>

                <Text style={styles.cardLabel}>
                    HOD Remark: <Text style={styles.cardValue}>{item.name}</Text>
                </Text>
                <Text style={styles.cardLabel}>
                    HR Remark: <Text style={styles.cardValue}>{item.name}</Text>
                </Text>

                <View style={styles.iconRow}>
                    <TouchableOpacity
                        onPress={() => { }}
                        style={[styles.submitBtn, { backgroundColor: getBtnColor() }]}
                    >
                        <Text style={{ color: "#fff", fontWeight: "bold" }}>{item.status}</Text>
                    </TouchableOpacity>
                </View>

            </View>
        );
    };


    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>

                {/* HEADER */}
                <View style={styles.titleRow}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <AntDesign name="arrowleft" size={20} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.title}>Approve Missing Punch</Text>
                </View>

                {/* TWO SECTION LAYOUT */}
                <View style={{ flex: 1 }}>

                    {/* ✅ TOP SECTION: CURRENT REQUESTS */}
                    <View style={{ flex: 1 }}>
                        <View style={{ flex: 1.4 }}>
                            <View style={styles.tableHeader}>
                                <Text style={styles.headerText}>Date</Text>
                                <Text style={styles.headerText}>Name</Text>
                                <Text style={styles.headerText}>Code</Text>
                                <Text style={styles.headerText}>Attr</Text>
                                <Text style={styles.headerText}>Dep</Text>
                                <Text style={styles.headerText}>Shift</Text>
                                <Text style={styles.headerText}>Status</Text>
                            </View>

                            {loading ? (
                                <ActivityIndicator size="large" color="#fff" style={{ marginTop: 40 }} />
                            ) : (
                                <FlatList
                                    data={attendanceData}
                                    keyExtractor={item => item.id}
                                    renderItem={renderRow}
                                    contentContainerStyle={{ paddingVertical: 10 }}
                                />
                            )}
                        </View>
                        <View style={{ flex: 0.6 }}>
                            <TextInput
                                placeholder="HOD Remark"
                                value={range}
                                onChangeText={setRange}
                                error={errors.range}
                                keyboardType="default"
                                leftIcon={<Ionicons name="speedometer-outline" size={20} color="#000" />}
                                placeholderColor="#000"
                                textColor="#000"
                                inputStyle={styles.input}
                            />
                            {/* Buttons */}
                            <View style={{ flexDirection: 'row', justifyContent: "space-between" }}>
                                <TouchableOpacity
                                    onPress={() => { }}
                                    style={[styles.cancelBtn,{backgroundColor: 'green'}]}
                                >
                                    <Text style={{ color: "#FFF", fontWeight: "bold", }}>Approve</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => {

                                    }}
                                     style={[styles.submitBtn,{backgroundColor: 'red'}]}
                                >
                                    <Text style={{ color: "#FFF", fontWeight: "bold", }}>Reject</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                    </View>

                    {/* ✅ BOTTOM SECTION: HISTORY */}
                    <View style={{ flex: 1, marginTop: 5 }}>
                        <Text style={{ color: "#FFC107", fontWeight: "bold", fontSize: 16, marginBottom: 5 , marginTop: 20, }}>
                            Previous History show
                        </Text>
                        {/* From Date Picker */}
                        <TouchableOpacity onPress={() => setShowFromPicker(true)}>
                            <TextInput
                                placeholder="Select Date"
                                value={fromDate ? format(fromDate, 'dd/MM/yyyy') : ''}
                                onChangeText={() => { }}
                                error={errors.fromDate}
                                editable={false}
                                leftIcon={<Ionicons name="calendar-outline" size={20} color="#000" />}
                                placeholderColor="#000"
                                textColor="#000"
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


                        <FlatList
                            data={dummyData2}
                            keyExtractor={item => item.id}
                            renderItem={renderHistoryItem}
                            contentContainerStyle={{ paddingVertical: 10 }}
                        />
                    </View>
                </View>

            </View>
        </SafeAreaView>
    );

};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#003366' },
    container: { flex: 1, paddingTop: 20, paddingHorizontal: 10 },
    titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 40, marginBottom: 20, paddingHorizontal: 10 },
    backButton: { backgroundColor: '#fff', borderRadius: 20, padding: 8, marginRight: 10 },
    title: { fontSize: 22, color: '#FFC107' },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        paddingVertical: 10,
        borderRadius: 2,
        marginTop: 10,
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    headerText: {
        flex: 1,
        textAlign: 'center',
        fontWeight: 'bold',
        color: '#000',
        fontSize: 13,
    },
    row: {
        flexDirection: 'row',
        paddingVertical: 6,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    cell: {
        flex: 1,
        textAlign: 'center',
        color: '#FFF',
        fontSize: 10,
    },
    modalOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center'
    },
    modalBox: {
        width: '85%',
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 20
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 30,
        textAlign: 'center',
        color: "#000",
    },
    timeRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    label: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#fff",
        width: "30%"
    },
    timeBox: {
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 12,
        width: '70%',
        borderRadius: 8,
        marginBottom: 15
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 25
    },
    switchBtn: {
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 20
    },
    cancelBtn: {
        padding: 10,
        backgroundColor: "#ddd",
        width: "45%",
        alignItems: "center",
        borderRadius: 8
    },
    submitBtn: {
        padding: 10,
        backgroundColor: "#FFC107",
        width: "45%",
        alignItems: "center",
        borderRadius: 8
    },
    inputView: {
        width: '70%',
    },
    input: {
        backgroundColor: '#ffffff',
        paddingLeft: 40,
        color: '#000',
        width: '70%',
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 12,
        borderRadius: 8,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 12,
        marginBottom: 10,
    },
    cardLabel: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
    },
    cardValue: {
        fontSize: 14,
        color: '#808080',
        fontWeight: '400',
    },
    iconRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 10,
    },
    iconButton: {
        borderWidth: 1,
        borderColor: '#007BFF',
        borderRadius: 5,
        padding: 5,
        marginLeft: 10,
    },
    historyRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
});

export default MissingPunchApproval;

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

import TextInput from '../../components/textinput';
import database from '@react-native-firebase/database';
import { useSelector } from 'react-redux';
import { showToast } from '../../components/toast';

const MissingPunch = ({ navigation, route }: any) => {
    const [loading, setLoading] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedItem, setSelectedItem] = useState<any>(null);
    const [time, setTime] = useState('00:00');
    const [isInPunch, setIsInPunch] = useState(true);
    const [range, setRange] = useState<string>(''); 
    const [errors, setErrors] = useState<any>({});

    const dummyData = [
        { id: '1', date: '28-06-25', attr: '05:30', dep: '00:00', shift: 'GN', status: 'Apply' },
        { id: '2', date: '28-06-25', attr: '09:15', dep: '18:30', shift: 'A', status: 'Pending' },
        { id: '3', date: '27-06-25', attr: '10:00', dep: '19:45', shift: 'B', status: 'Approve' },
    ];

    const renderRow = ({item}:any) => {
        const getStatusColor = (status : string) => {
            switch (status) {
            case 'Apply': return 'skyblue';
            case 'Pending': return 'red';
            case 'Approve': return 'green';
            default: return '#000';
            }
        };

        const handlePress = () => {
            if (item.dep === "00:00") {
            setSelectedItem(item);
            setModalVisible(true);
            }
        };

        return (
            <TouchableOpacity onPress={handlePress}>
            <View style={styles.row}>
                <Text style={styles.cell}>{item.date}</Text>
                <Text style={styles.cell}>{item.attr}</Text>
                <Text style={styles.cell}>{item.dep}</Text>
                <Text style={styles.cell}>{item.shift}</Text>
                <Text style={[styles.cell, { color: getStatusColor(item.status), fontWeight: 'bold' }]}>
                    {item.status}
                </Text>
            </View>
            </TouchableOpacity>
        );
    };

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
                    <Text style={styles.title}>Missing Punch</Text>
                </View>
                <View style={styles.tableHeader}>
                    <Text style={styles.headerText}>Date</Text>
                    <Text style={styles.headerText}>Attr</Text>
                    <Text style={styles.headerText}>Dep</Text>
                    <Text style={styles.headerText}>Shift</Text>
                    <Text style={styles.headerText}>Status</Text>
                </View>
                {loading ? (
                    <ActivityIndicator size="large" color="#fff" style={{ marginTop: 40 }} />
                ) : (
                    <FlatList
                    data={dummyData}
                    keyExtractor={item => item.id}
                    renderItem={renderRow}
                    contentContainerStyle={{ paddingVertical: 10 }}
                    />
                )}

                {modalVisible && (
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalBox}>
                            <Text style={styles.modalTitle}>Missing Punch</Text>

                            {/* Time Box */}
                           <View style={styles.timeRow}>
                                <Text style={styles.label}>Time</Text>

                                <TouchableOpacity
                                    onPress={() => {
                                        Alert.alert("Time Picker", "Open Time Picker Here");
                                    }}
                                    style={styles.timeBox}
                                >
                                    <Text style={{ fontSize: 16, color: "#000" }}>{time}</Text>
                                </TouchableOpacity>
                            </View>

                            {/* IN / OUT Switch */}
                            <View style={styles.switchRow}>
                                <Text style={styles.label}>IN / OUT</Text>
                                  <Switch
                                    value={!isInPunch}   // switch ON = OUT
                                    onValueChange={(val) => setIsInPunch(!val)}
                                    thumbColor="#fff"
                                    trackColor={{ true: "red", false: "green" }}
                                />
                            </View>

                             {/* Remark */}
                           <View style={styles.timeRow}>
                                <Text style={styles.label}>Remark</Text>
                                 <View style={styles.inputView}>
                                    <TextInput
                                        placeholder="Range in Kms"
                                        value={range}
                                        onChangeText={setRange}
                                        error={errors.range}
                                        keyboardType="default"
                                        leftIcon={<Ionicons name="speedometer-outline" size={20} color="#000" />}
                                        placeholderColor="#fff"
                                        textColor="#fff"
                                        inputStyle={styles.input}
                                />
                                </View>
                               
                            </View>

                            {/* Buttons */}
                            <View style={{ flexDirection:'row', marginTop:20, justifyContent:"space-between" }}>
                                <TouchableOpacity 
                                    onPress={() => setModalVisible(false)}
                                    style={styles.cancelBtn}
                                >
                                    <Text style={{ color:"#000", fontWeight: "bold", }}>Cancel</Text>
                                </TouchableOpacity>

                                <TouchableOpacity 
                                    onPress={() => {
                                        setModalVisible(false);
                                        showToast('success', 'Submitted Successfully!');
                                    }}
                                    style={styles.submitBtn}
                                >
                                    <Text style={{ color:"#000", fontWeight: "bold",}}>Submit</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#003366' },
    container: { flex: 1, paddingTop: 20, paddingHorizontal: 10 },
    titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 40, marginBottom: 20 , paddingHorizontal: 10 },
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
        paddingVertical: 12,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    cell: {
        flex: 1,
        textAlign: 'center',
        color: '#FFF',
        fontSize: 13,
   },
   modalOverlay:{
        position:'absolute',
        top:0, left:0, right:0, bottom:0,
        backgroundColor:'rgba(0,0,0,0.5)',
        justifyContent:'center',
        alignItems:'center'
    },
    modalBox:{
        width:'85%',
        backgroundColor:'#fff',
        borderRadius:10,
        padding:20
    },
    modalTitle:{
        fontSize:18,
        fontWeight:'bold',
        marginBottom: 30,
        textAlign:'center',
        color:"#000",
    },
    timeRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12
    },
    label: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#000",
        width: "30%"
    },
    timeBox:{
        borderWidth:1,
        borderColor:"#ccc",
        padding:12,
        width: '70%',
        borderRadius:8,
        marginBottom:15
    },
    switchRow:{
        flexDirection:'row',
        alignItems:'center',
        justifyContent:'space-between',
        marginBottom:25
    },
    switchBtn:{
        paddingVertical:8,
        paddingHorizontal:15,
        borderRadius:20
    },
    cancelBtn:{
        padding:10,
        backgroundColor:"#ddd",
        width:"45%",
        alignItems:"center",
        borderRadius:8
    },
    submitBtn:{
        padding:10,
        backgroundColor:"#FFC107",
        width:"45%",
        alignItems:"center",
        borderRadius:8
    },
    inputView:{
        width: '70%',
    },
    input: {
        backgroundColor: '#ffffff',
        paddingLeft: 40,
        color: '#000',
        width: '70%',
        borderWidth:1,
        borderColor:"#ccc",
        padding:12,
        borderRadius:8,
        
    },
});

export default MissingPunch;

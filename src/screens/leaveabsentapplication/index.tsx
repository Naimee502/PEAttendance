import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    Dimensions,
    Platform,
    TouchableWithoutFeedback,
    ScrollView,
    Keyboard,
    KeyboardAvoidingView,
} from 'react-native';

const { width } = Dimensions.get('window');
import AntDesign from 'react-native-vector-icons/AntDesign';
import TextInput from '../../components/textinput';
import { format } from 'date-fns';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { pickDocument } from '@react-native-documents/picker';

const LeaveAbsentApplication = ({ navigation }: any) => {

    const leaveTypes = ["PL", "CL", "Absent", "Comp Off", "On Duty", "ML", "Other"];

    const [activeType, setActiveType] = useState("PL");
    const [tab, setTab] = useState("MULTIPLE");

    // Date pickers
    const [showFromPicker, setShowFromPicker] = useState(false);
    const [showToPicker, setShowToPicker] = useState(false);

    const [fromDate, setFromDate] = useState<Date | null>(null);
    const [toDate, setToDate] = useState<Date | null>(null);

    // Half/Full day types
    const [fromDayType, setFromDayType] = useState("FULL_DAY");
    const [toDayType, setToDayType] = useState("FULL_DAY");

    const [type, setType] = useState<string | null>(null);
    const [errors, setErrors] = useState<any>({});
    const [selectedFile, setSelectedFile] = useState<any>(null);

    const onChangeFromDate = (_event: any, selectedDate?: Date) => {
        setShowFromPicker(false);
        if (selectedDate) setFromDate(selectedDate);
    };

    const onChangeToDate = (_event: any, selectedDate?: Date) => {
        setShowToPicker(false);
        if (selectedDate) setToDate(selectedDate);
    };

    // File Picker
    const handlePickDocument = async () => {
        try {
            const result = await pickDocument({ allowMultiSelection: false });
            if (!result || !result[0]) return;

            const file = result[0];

            const allowedTypes = ["image/jpeg", "image/jpg", "application/pdf"];
            if (!allowedTypes.includes(file.type)) {
                setErrors((prev: any) => ({ ...prev, file: "Only JPG or PDF allowed." }));
                return;
            }

            if (file.size > 100 * 1024) {
                setErrors((prev: any) => ({ ...prev, file: "File must be under 100 KB." }));
                return;
            }

            setSelectedFile(file);
            setErrors((prev: any) => ({ ...prev, file: null }));

        } catch (error) {
            console.log("File Picker Error:", error);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={80}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <View style={styles.container}>

                            {/* Header */}
                            <View style={styles.titleRow}>
                                <TouchableOpacity
                                    style={styles.backButton}
                                    onPress={() => navigation.goBack()}
                                >
                                    <AntDesign name="arrowleft" size={20} color="#000" />
                                </TouchableOpacity>
                                <Text style={styles.title}>Leave Absent Application</Text>
                            </View>

                            {/* Leave Type Buttons */}
                            <View style={styles.typeRow}>
                                {leaveTypes.map((t) => (
                                    <TouchableOpacity
                                        key={t}
                                        style={[styles.typeBtn, activeType === t && styles.typeBtnActive]}
                                        onPress={() => setActiveType(t)}
                                    >
                                        <Text style={[styles.typeText, activeType === t && styles.typeTextActive]}>{t}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* Tabs */}
                            <View style={styles.tabRow}>
                                <TouchableOpacity
                                    style={[styles.tabBox, tab === "SINGLE" && styles.activeTab]}
                                    onPress={() => setTab("SINGLE")}
                                >
                                    <Text style={[styles.tabText, tab === "SINGLE" && styles.activeTabText]}>SINGLE DAY</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.tabBox, tab === "MULTIPLE" && styles.activeTab]}
                                    onPress={() => setTab("MULTIPLE")}
                                >
                                    <Text style={[styles.tabText, tab === "MULTIPLE" && styles.activeTabText]}>MULTIPLE DAYS</Text>
                                </TouchableOpacity>
                            </View>

                            {/* -------------------- FROM DATE -------------------- */}
                            <Text style={styles.label}>From Date</Text>

                            <View style={styles.inputBox}>
                                <TouchableOpacity onPress={() => setShowFromPicker(true)}>
                                    <TextInput
                                        placeholder="Select Date"
                                        value={fromDate ? format(fromDate, 'dd/MM/yyyy') : ''}
                                        editable={false}
                                        onChangeText={() => { }}
                                        error={errors.fromDate}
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
                            </View>

                            {/* From Day Half / Second / Full */}
                            <View style={styles.radioRow}>
                                <TouchableOpacity
                                    style={styles.radioOption}
                                    onPress={() => setFromDayType("FIRST_HALF")}
                                >
                                    <View style={[styles.radioCircle, fromDayType === "FIRST_HALF" && styles.radioCircleActive]} />
                                    <Text style={styles.radioLabel}>First Half</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.radioOption}
                                    onPress={() => setFromDayType("SECOND_HALF")}
                                >
                                    <View style={[styles.radioCircle, fromDayType === "SECOND_HALF" && styles.radioCircleActive]} />
                                    <Text style={styles.radioLabel}>Second Half</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.radioOption}
                                    onPress={() => setFromDayType("FULL_DAY")}
                                >
                                    <View style={[styles.radioCircle, fromDayType === "FULL_DAY" && styles.radioCircleActive]} />
                                    <Text style={styles.radioLabel}>Full Day</Text>
                                </TouchableOpacity>
                            </View>

                            {/* -------------------- TO DATE (Only for MULTIPLE) -------------------- */}
                            {tab === "MULTIPLE" && (
                                <>
                                    <Text style={styles.label}>To Date</Text>

                                    <View style={styles.inputBox}>
                                        <TouchableOpacity onPress={() => setShowToPicker(true)}>
                                            <TextInput
                                                placeholder="Select Date"
                                                value={toDate ? format(toDate, 'dd/MM/yyyy') : ''}
                                                editable={false}
                                                onChangeText={() => { }}
                                                error={errors.toDate}
                                                leftIcon={<Ionicons name="calendar-outline" size={20} color="#000" />}
                                                placeholderColor="#000"
                                                textColor="#000"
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
                                    </View>

                                    {/* To Day Half / Second / Full */}
                                    <View style={styles.radioRow}>
                                        <TouchableOpacity
                                            style={styles.radioOption}
                                            onPress={() => setToDayType("FIRST_HALF")}
                                        >
                                            <View style={[styles.radioCircle, toDayType === "FIRST_HALF" && styles.radioCircleActive]} />
                                            <Text style={styles.radioLabel}>First Half</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={styles.radioOption}
                                            onPress={() => setToDayType("SECOND_HALF")}
                                        >
                                            <View style={[styles.radioCircle, toDayType === "SECOND_HALF" && styles.radioCircleActive]} />
                                            <Text style={styles.radioLabel}>Second Half</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={styles.radioOption}
                                            onPress={() => setToDayType("FULL_DAY")}
                                        >
                                            <View style={[styles.radioCircle, toDayType === "FULL_DAY" && styles.radioCircleActive]} />
                                            <Text style={styles.radioLabel}>Full Day</Text>
                                        </TouchableOpacity>
                                    </View>
                                </>
                            )}

                            {/* Reason */}
                            <Text style={styles.label}>Reason :</Text>
                            <TextInput
                                placeholder="Type here..."
                                value={type || ''}
                                onChangeText={setType}
                                error={errors.type}
                                multiline={true}
                                placeholderColor="#000"
                                textColor="#000"
                                inputStyle={styles.input}
                            />

                            {/* File Picker */}
                            <Text style={styles.label}>Attach File (JPG/PDF up to 100KB)</Text>

                            <TouchableOpacity style={styles.attachBox} onPress={handlePickDocument}>
                                <Ionicons name="attach-outline" size={20} color="#fff" />
                                <Text style={styles.attachText}>
                                    {selectedFile ? selectedFile.name : "Choose File"}
                                </Text>
                            </TouchableOpacity>

                            {errors.file && <Text style={styles.errorText}>{errors.file}</Text>}

                            {/* Apply Button */}
                            <TouchableOpacity style={styles.applyBtn}>
                                <Text style={styles.applyText}>Apply</Text>
                            </TouchableOpacity>

                        </View>
                    </ScrollView>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};


const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: "#003366" },
    container: { flex: 1, padding: 15 },

    titleRow: { flexDirection: 'row', alignItems: 'center', marginTop: 40, marginBottom: 20 },
    backButton: { backgroundColor: '#fff', borderRadius: 20, padding: 8, marginRight: 10 },
    title: { fontSize: 22, color: '#FFC107' },

    typeRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 10 },
    typeBtn: {
        backgroundColor: "#000",
        paddingVertical: 6,
        paddingHorizontal: 15,
        borderRadius: 20,
        margin: 5,
    },
    typeBtnActive: { backgroundColor: "#FFC107" },
    typeText: { color: "#fff", fontSize: 12 },
    typeTextActive: { color: "#000", fontWeight: "bold" },

    tabRow: { flexDirection: "row", marginVertical: 15, backgroundColor: "#fff" },
    tabBox: { flex: 1, padding: 10, alignItems: "center" },
    activeTab: { backgroundColor: "#FFC107" },
    tabText: { fontSize: 14, fontWeight: "bold", color: "#000" },
    activeTabText: { color: "#000" },

    label: { color: "#fff", marginTop: 10 },
    inputBox: { marginVertical: 5 },

    input: {
        backgroundColor: '#ffffff',
        paddingLeft: 40,
        color: '#000',
        width: '100%',
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 12,
        borderRadius: 8,
    },

    radioRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginVertical: 8
    },
    radioOption: { flexDirection: "row", alignItems: "center" },
    radioCircle: {
        height: 16,
        width: 16,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: "#fff",
        marginRight: 6,
    },
    radioCircleActive: { backgroundColor: "#FFC107", borderColor: "#FFC107" },
    radioLabel: { color: "#fff", fontSize: 14 },

    attachBox: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#fff",
        padding: 10,
        borderRadius: 8,
        marginTop: 5,
    },
    attachText: { color: "#fff", marginLeft: 10 },
    errorText: { color: "red", marginTop: 5 },

    applyBtn: {
        backgroundColor: "#FFC107",
        padding: 12,
        borderRadius: 5,
        alignItems: "center",
        marginTop: 20,
        marginBottom: 40,
    },
    applyText: { color: "#000", fontSize: 16, fontWeight: "bold" },
});

export default LeaveAbsentApplication;

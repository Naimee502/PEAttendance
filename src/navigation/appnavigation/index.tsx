import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Home from '../../screens/home';
import LocationMaster from '../../screens/locationmaster';
import AssignLocation from '../../screens/assignlocation';
import SearchLocation from '../../screens/searchlocation';
import AllLocation from '../../screens/alllocation';
import AllAssignLocation from '../../screens/allassignlocation';
import AttendancePunch from '../../screens/attendance';
import ViewAttendanceReport from '../../screens/report';
import MissingPunch from '../../screens/missingpunch';
import ShiftChange from '../../screens/shiftchange';
import ApprovalType from '../../screens/approval/approvaltype';
import MissingPunchApproval from '../../screens/approval/MissingPunchApproval';
import ShiftChangeApproval from '../../screens/approval/shiftChangeApproval';
import LeaveAbsentApplication from '../../screens/leaveabsentapplication';
import Early from '../../screens/early';
import Late from '../../screens/late';

export type AppStackParamList = {
  Home: undefined;
  LocationMaster: undefined;
  AssignLocation: undefined;
  SearchLocation: undefined;
  AllLocation: undefined;
  AllAssignLocation: undefined;
  AttendancePunch: undefined;
  ViewAttendanceReport: undefined;
  Early: undefined;
  Late: undefined;
  MissingPunch: undefined;
  ShiftChange: undefined;
  ApprovalType: undefined;
  MissingPunchApproval: undefined;
  ShiftChangeApproval: undefined;
  LeaveAbsentApplication: undefined;
};

const Stack = createNativeStackNavigator<AppStackParamList>();

const AppNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="LocationMaster" component={LocationMaster} />
      <Stack.Screen name="AssignLocation" component={AssignLocation} />
      <Stack.Screen name="SearchLocation" component={SearchLocation} />
      <Stack.Screen name="AllLocation" component={AllLocation} />
      <Stack.Screen name="AllAssignLocation" component={AllAssignLocation} />
      <Stack.Screen name="AttendancePunch" component={AttendancePunch} />
      <Stack.Screen name="ViewAttendanceReport" component={ViewAttendanceReport} />
      <Stack.Screen name="Early" component={Early} />
      <Stack.Screen name="Late" component={Late} />
      <Stack.Screen name="MissingPunch" component={MissingPunch} />
      <Stack.Screen name="ShiftChange" component={ShiftChange} />
      <Stack.Screen name="ApprovalType" component={ApprovalType} />
      <Stack.Screen name="MissingPunchApproval" component={MissingPunchApproval} />
      <Stack.Screen name="ShiftChangeApproval" component={ShiftChangeApproval} />
      <Stack.Screen name="LeaveAbsentApplication" component={LeaveAbsentApplication} />
    </Stack.Navigator>
  </NavigationContainer>
);

export default AppNavigator;

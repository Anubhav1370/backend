const mongoose = require('mongoose');
const User = require('./models/User');
const Grievance = require('./models/Grievance');
require('dotenv').config({ path: './config.env' });

// Sample data
const departments = [
  'Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical', 
  'Chemical', 'Management', 'Agriculture', 'Interior Design', 'Architecture', 
  'Physical Sciences', 'MBBS', 'Accounts', 'Library'
];

const adminUsers = [
  // Master Admin
  {
    username: 'anubhav',
    email: 'anubhav@admin.com',
    password: 'anubhav@7',
    name: 'Anubhav Master',
    role: 'MASTER_ADMIN',
    employeeId: 'MA001'
  },
  // SGRC Head
  {
    username: 'sgrc_head',
    email: 'sgrc@admin.com',
    password: 'sgrc123',
    name: 'Dr. Rajesh Kumar',
    role: 'SGRC_HEAD',
    employeeId: 'SGRC001'
  },
  // HODs
  {
    username: 'hod_cs',
    email: 'hod.cs@admin.com',
    password: 'hod123',
    name: 'Dr. Priya Sharma',
    role: 'HOD',
    department: 'Computer Science',
    employeeId: 'HOD001'
  },
  {
    username: 'hod_ece',
    email: 'hod.ece@admin.com',
    password: 'hod123',
    name: 'Dr. Amit Singh',
    role: 'HOD',
    department: 'Electronics',
    employeeId: 'HOD002'
  },
  {
    username: 'hod_mech',
    email: 'hod.mech@admin.com',
    password: 'hod123',
    name: 'Dr. Sunita Patel',
    role: 'HOD',
    department: 'Mechanical',
    employeeId: 'HOD003'
  },
  {
    username: 'hod_civil',
    email: 'hod.civil@admin.com',
    password: 'hod123',
    name: 'Dr. Vikram Gupta',
    role: 'HOD',
    department: 'Civil',
    employeeId: 'HOD004'
  },
  {
    username: 'hod_ee',
    email: 'hod.ee@admin.com',
    password: 'hod123',
    name: 'Dr. Neha Verma',
    role: 'HOD',
    department: 'Electrical',
    employeeId: 'HOD005'
  },
  {
    username: 'hod_chem',
    email: 'hod.chem@admin.com',
    password: 'hod123',
    name: 'Dr. Ravi Kumar',
    role: 'HOD',
    department: 'Chemical',
    employeeId: 'HOD006'
  },
  {
    username: 'hod_mgmt',
    email: 'hod.mgmt@admin.com',
    password: 'hod123',
    name: 'Dr. Suresh Reddy',
    role: 'HOD',
    department: 'Management',
    employeeId: 'HOD007'
  },
  {
    username: 'hod_agri',
    email: 'hod.agri@admin.com',
    password: 'hod123',
    name: 'Dr. Priya Singh',
    role: 'HOD',
    department: 'Agriculture',
    employeeId: 'HOD008'
  },
  {
    username: 'hod_interior',
    email: 'hod.interior@admin.com',
    password: 'hod123',
    name: 'Dr. Anjali Verma',
    role: 'HOD',
    department: 'Interior Design',
    employeeId: 'HOD009'
  },
  {
    username: 'hod_arch',
    email: 'hod.arch@admin.com',
    password: 'hod123',
    name: 'Dr. Rajesh Kumar',
    role: 'HOD',
    department: 'Architecture',
    employeeId: 'HOD010'
  },
  {
    username: 'hod_physics',
    email: 'hod.physics@admin.com',
    password: 'hod123',
    name: 'Dr. Sunita Patel',
    role: 'HOD',
    department: 'Physical Sciences',
    employeeId: 'HOD011'
  },
  {
    username: 'hod_mbbs',
    email: 'hod.mbbs@admin.com',
    password: 'hod123',
    name: 'Dr. Vikram Gupta',
    role: 'HOD',
    department: 'MBBS',
    employeeId: 'HOD012'
  },
  {
    username: 'hod_accounts',
    email: 'hod.accounts@admin.com',
    password: 'hod123',
    name: 'Dr. Rajesh Kumar',
    role: 'HOD',
    department: 'Accounts',
    employeeId: 'HOD013'
  },
  {
    username: 'hod_library',
    email: 'hod.library@admin.com',
    password: 'hod123',
    name: 'Dr. Meera Joshi',
    role: 'HOD',
    department: 'Library',
    employeeId: 'HOD014'
  }
];

const coordinatorUsers = [
  // Computer Science
  { username: 'coord_cs1', email: 'coord.cs1@admin.com', password: 'coord123', name: 'Prof. Anjali Mehta', role: 'COORDINATOR', department: 'Computer Science', employeeId: 'COORD001' },
  // Electronics
  { username: 'coord_ece1', email: 'coord.ece1@admin.com', password: 'coord123', name: 'Prof. Deepak Joshi', role: 'COORDINATOR', department: 'Electronics', employeeId: 'COORD002' },
  // Mechanical
  { username: 'coord_mech1', email: 'coord.mech1@admin.com', password: 'coord123', name: 'Prof. Kavita Singh', role: 'COORDINATOR', department: 'Mechanical', employeeId: 'COORD003' },
  // Civil
  { username: 'coord_civil1', email: 'coord.civil1@admin.com', password: 'coord123', name: 'Prof. Ravi Kumar', role: 'COORDINATOR', department: 'Civil', employeeId: 'COORD004' },
  // Electrical
  { username: 'coord_ee1', email: 'coord.ee1@admin.com', password: 'coord123', name: 'Prof. Neha Verma', role: 'COORDINATOR', department: 'Electrical', employeeId: 'COORD005' },
  // Chemical
  { username: 'coord_chem1', email: 'coord.chem1@admin.com', password: 'coord123', name: 'Prof. Suresh Reddy', role: 'COORDINATOR', department: 'Chemical', employeeId: 'COORD006' },
  // Management
  { username: 'coord_mgmt1', email: 'coord.mgmt1@admin.com', password: 'coord123', name: 'Prof. Priya Sharma', role: 'COORDINATOR', department: 'Management', employeeId: 'COORD007' },
  // Agriculture
  { username: 'coord_agri1', email: 'coord.agri1@admin.com', password: 'coord123', name: 'Prof. Amit Singh', role: 'COORDINATOR', department: 'Agriculture', employeeId: 'COORD008' },
  // Interior Design
  { username: 'coord_interior1', email: 'coord.interior1@admin.com', password: 'coord123', name: 'Prof. Sunita Patel', role: 'COORDINATOR', department: 'Interior Design', employeeId: 'COORD009' },
  // Architecture
  { username: 'coord_arch1', email: 'coord.arch1@admin.com', password: 'coord123', name: 'Prof. Vikram Gupta', role: 'COORDINATOR', department: 'Architecture', employeeId: 'COORD010' },
  // Physical Sciences
  { username: 'coord_physics1', email: 'coord.physics1@admin.com', password: 'coord123', name: 'Prof. Anjali Verma', role: 'COORDINATOR', department: 'Physical Sciences', employeeId: 'COORD011' },
  // MBBS
  { username: 'coord_mbbs1', email: 'coord.mbbs1@admin.com', password: 'coord123', name: 'Prof. Rajesh Kumar', role: 'COORDINATOR', department: 'MBBS', employeeId: 'COORD012' },
  // Accounts
  { username: 'coord_accounts1', email: 'coord.accounts1@admin.com', password: 'coord123', name: 'Prof. Kavita Singh', role: 'COORDINATOR', department: 'Accounts', employeeId: 'COORD013' },
  // Library
  { username: 'coord_library1', email: 'coord.library1@admin.com', password: 'coord123', name: 'Prof. Anil Kumar', role: 'COORDINATOR', department: 'Library', employeeId: 'COORD014' }
];

const facultyUsers = [
  // Computer Science Faculty (7)
  { username: 'fac_cs1', email: 'fac.cs1@admin.com', password: 'fac123', name: 'Prof. Rahul Agarwal', role: 'FACULTY', department: 'Computer Science', employeeId: 'FAC001' },
  { username: 'fac_cs2', email: 'fac.cs2@admin.com', password: 'fac123', name: 'Prof. Sneha Gupta', role: 'FACULTY', department: 'Computer Science', employeeId: 'FAC002' },
  { username: 'fac_cs3', email: 'fac.cs3@admin.com', password: 'fac123', name: 'Prof. Manish Kumar', role: 'FACULTY', department: 'Computer Science', employeeId: 'FAC003' },
  { username: 'fac_cs4', email: 'fac.cs4@admin.com', password: 'fac123', name: 'Prof. Pooja Sharma', role: 'FACULTY', department: 'Computer Science', employeeId: 'FAC004' },
  { username: 'fac_cs5', email: 'fac.cs5@admin.com', password: 'fac123', name: 'Prof. Arjun Singh', role: 'FACULTY', department: 'Computer Science', employeeId: 'FAC005' },
  { username: 'fac_cs6', email: 'fac.cs6@admin.com', password: 'fac123', name: 'Prof. Ritu Verma', role: 'FACULTY', department: 'Computer Science', employeeId: 'FAC006' },
  { username: 'fac_cs7', email: 'fac.cs7@admin.com', password: 'fac123', name: 'Prof. Vikas Patel', role: 'FACULTY', department: 'Computer Science', employeeId: 'FAC007' },
  
  // Electronics Faculty (7)
  { username: 'fac_ece1', email: 'fac.ece1@admin.com', password: 'fac123', name: 'Prof. Anita Reddy', role: 'FACULTY', department: 'Electronics', employeeId: 'FAC008' },
  { username: 'fac_ece2', email: 'fac.ece2@admin.com', password: 'fac123', name: 'Prof. Suresh Kumar', role: 'FACULTY', department: 'Electronics', employeeId: 'FAC009' },
  { username: 'fac_ece3', email: 'fac.ece3@admin.com', password: 'fac123', name: 'Prof. Meera Joshi', role: 'FACULTY', department: 'Electronics', employeeId: 'FAC010' },
  { username: 'fac_ece4', email: 'fac.ece4@admin.com', password: 'fac123', name: 'Prof. Rajesh Verma', role: 'FACULTY', department: 'Electronics', employeeId: 'FAC011' },
  { username: 'fac_ece5', email: 'fac.ece5@admin.com', password: 'fac123', name: 'Prof. Sunita Agarwal', role: 'FACULTY', department: 'Electronics', employeeId: 'FAC012' },
  { username: 'fac_ece6', email: 'fac.ece6@admin.com', password: 'fac123', name: 'Prof. Amit Gupta', role: 'FACULTY', department: 'Electronics', employeeId: 'FAC013' },
  { username: 'fac_ece7', email: 'fac.ece7@admin.com', password: 'fac123', name: 'Prof. Kavita Singh', role: 'FACULTY', department: 'Electronics', employeeId: 'FAC014' },
  
  // Mechanical Faculty (7)
  { username: 'fac_mech1', email: 'fac.mech1@admin.com', password: 'fac123', name: 'Prof. Harish Mehta', role: 'FACULTY', department: 'Mechanical', employeeId: 'FAC015' },
  { username: 'fac_mech2', email: 'fac.mech2@admin.com', password: 'fac123', name: 'Prof. Indira Nair', role: 'FACULTY', department: 'Mechanical', employeeId: 'FAC016' },
  { username: 'fac_mech3', email: 'fac.mech3@admin.com', password: 'fac123', name: 'Prof. Jatin Oberoi', role: 'FACULTY', department: 'Mechanical', employeeId: 'FAC017' },
  { username: 'fac_mech4', email: 'fac.mech4@admin.com', password: 'fac123', name: 'Prof. Komal Pandey', role: 'FACULTY', department: 'Mechanical', employeeId: 'FAC018' },
  { username: 'fac_mech5', email: 'fac.mech5@admin.com', password: 'fac123', name: 'Prof. Lalit Choudhary', role: 'FACULTY', department: 'Mechanical', employeeId: 'FAC019' },
  { username: 'fac_mech6', email: 'fac.mech6@admin.com', password: 'fac123', name: 'Prof. Meenakshi Iyer', role: 'FACULTY', department: 'Mechanical', employeeId: 'FAC020' },
  { username: 'fac_mech7', email: 'fac.mech7@admin.com', password: 'fac123', name: 'Prof. Naveen Rao', role: 'FACULTY', department: 'Mechanical', employeeId: 'FAC021' },

  // Civil Faculty (7)
  { username: 'fac_civil1', email: 'fac.civil1@admin.com', password: 'fac123', name: 'Prof. Omkar Desai', role: 'FACULTY', department: 'Civil', employeeId: 'FAC022' },
  { username: 'fac_civil2', email: 'fac.civil2@admin.com', password: 'fac123', name: 'Prof. Priyanka Shah', role: 'FACULTY', department: 'Civil', employeeId: 'FAC023' },
  { username: 'fac_civil3', email: 'fac.civil3@admin.com', password: 'fac123', name: 'Prof. Qasim Ali', role: 'FACULTY', department: 'Civil', employeeId: 'FAC024' },
  { username: 'fac_civil4', email: 'fac.civil4@admin.com', password: 'fac123', name: 'Prof. Radhika Menon', role: 'FACULTY', department: 'Civil', employeeId: 'FAC025' },
  { username: 'fac_civil5', email: 'fac.civil5@admin.com', password: 'fac123', name: 'Prof. Sagar Tiwari', role: 'FACULTY', department: 'Civil', employeeId: 'FAC026' },
  { username: 'fac_civil6', email: 'fac.civil6@admin.com', password: 'fac123', name: 'Prof. Tanvi Agarwal', role: 'FACULTY', department: 'Civil', employeeId: 'FAC027' },
  { username: 'fac_civil7', email: 'fac.civil7@admin.com', password: 'fac123', name: 'Prof. Umesh Varma', role: 'FACULTY', department: 'Civil', employeeId: 'FAC028' },

  // Electrical Faculty (7)
  { username: 'fac_ee1', email: 'fac.ee1@admin.com', password: 'fac123', name: 'Prof. Varun Kapoor', role: 'FACULTY', department: 'Electrical', employeeId: 'FAC029' },
  { username: 'fac_ee2', email: 'fac.ee2@admin.com', password: 'fac123', name: 'Prof. Waseem Khan', role: 'FACULTY', department: 'Electrical', employeeId: 'FAC030' },
  { username: 'fac_ee3', email: 'fac.ee3@admin.com', password: 'fac123', name: 'Prof. Xenia Dsouza', role: 'FACULTY', department: 'Electrical', employeeId: 'FAC031' },
  { username: 'fac_ee4', email: 'fac.ee4@admin.com', password: 'fac123', name: 'Prof. Yashwant Singh', role: 'FACULTY', department: 'Electrical', employeeId: 'FAC032' },
  { username: 'fac_ee5', email: 'fac.ee5@admin.com', password: 'fac123', name: 'Prof. Zara Ahmed', role: 'FACULTY', department: 'Electrical', employeeId: 'FAC033' },
  { username: 'fac_ee6', email: 'fac.ee6@admin.com', password: 'fac123', name: 'Prof. Abhishek Bose', role: 'FACULTY', department: 'Electrical', employeeId: 'FAC034' },
  { username: 'fac_ee7', email: 'fac.ee7@admin.com', password: 'fac123', name: 'Prof. Bhavna Chaturvedi', role: 'FACULTY', department: 'Electrical', employeeId: 'FAC035' },

  // Chemical Faculty (7)
  { username: 'fac_chem1', email: 'fac.chem1@admin.com', password: 'fac123', name: 'Prof. Chandan Das', role: 'FACULTY', department: 'Chemical', employeeId: 'FAC036' },
  { username: 'fac_chem2', email: 'fac.chem2@admin.com', password: 'fac123', name: 'Prof. Deepika Reddy', role: 'FACULTY', department: 'Chemical', employeeId: 'FAC037' },
  { username: 'fac_chem3', email: 'fac.chem3@admin.com', password: 'fac123', name: 'Prof. Eshwar Iyer', role: 'FACULTY', department: 'Chemical', employeeId: 'FAC038' },
  { username: 'fac_chem4', email: 'fac.chem4@admin.com', password: 'fac123', name: 'Prof. Farah Khan', role: 'FACULTY', department: 'Chemical', employeeId: 'FAC039' },
  { username: 'fac_chem5', email: 'fac.chem5@admin.com', password: 'fac123', name: 'Prof. Gaurav Malhotra', role: 'FACULTY', department: 'Chemical', employeeId: 'FAC040' },
  { username: 'fac_chem6', email: 'fac.chem6@admin.com', password: 'fac123', name: 'Prof. Hema Srinivasan', role: 'FACULTY', department: 'Chemical', employeeId: 'FAC041' },
  { username: 'fac_chem7', email: 'fac.chem7@admin.com', password: 'fac123', name: 'Prof. Imran Sheikh', role: 'FACULTY', department: 'Chemical', employeeId: 'FAC042' },

  // Management Faculty (7)
  { username: 'fac_mgmt1', email: 'fac.mgmt1@admin.com', password: 'fac123', name: 'Prof. Jatin Oberoi', role: 'FACULTY', department: 'Management', employeeId: 'FAC043' },
  { username: 'fac_mgmt2', email: 'fac.mgmt2@admin.com', password: 'fac123', name: 'Prof. Kirti Nair', role: 'FACULTY', department: 'Management', employeeId: 'FAC044' },
  { username: 'fac_mgmt3', email: 'fac.mgmt3@admin.com', password: 'fac123', name: 'Prof. Lakshmi Prasad', role: 'FACULTY', department: 'Management', employeeId: 'FAC045' },
  { username: 'fac_mgmt4', email: 'fac.mgmt4@admin.com', password: 'fac123', name: 'Prof. Manoj Saxena', role: 'FACULTY', department: 'Management', employeeId: 'FAC046' },
  { username: 'fac_mgmt5', email: 'fac.mgmt5@admin.com', password: 'fac123', name: 'Prof. Nisha Thakur', role: 'FACULTY', department: 'Management', employeeId: 'FAC047' },
  { username: 'fac_mgmt6', email: 'fac.mgmt6@admin.com', password: 'fac123', name: 'Prof. Omprakash Yadav', role: 'FACULTY', department: 'Management', employeeId: 'FAC048' },
  { username: 'fac_mgmt7', email: 'fac.mgmt7@admin.com', password: 'fac123', name: 'Prof. Pooja Mishra', role: 'FACULTY', department: 'Management', employeeId: 'FAC049' },

  // Agriculture Faculty (7)
  { username: 'fac_agri1', email: 'fac.agri1@admin.com', password: 'fac123', name: 'Prof. Qamar Ali', role: 'FACULTY', department: 'Agriculture', employeeId: 'FAC050' },
  { username: 'fac_agri2', email: 'fac.agri2@admin.com', password: 'fac123', name: 'Prof. Ritu Sharma', role: 'FACULTY', department: 'Agriculture', employeeId: 'FAC051' },
  { username: 'fac_agri3', email: 'fac.agri3@admin.com', password: 'fac123', name: 'Prof. Suresh Kumar', role: 'FACULTY', department: 'Agriculture', employeeId: 'FAC052' },
  { username: 'fac_agri4', email: 'fac.agri4@admin.com', password: 'fac123', name: 'Prof. Tanya Gupta', role: 'FACULTY', department: 'Agriculture', employeeId: 'FAC053' },
  { username: 'fac_agri5', email: 'fac.agri5@admin.com', password: 'fac123', name: 'Prof. Uday Verma', role: 'FACULTY', department: 'Agriculture', employeeId: 'FAC054' },
  { username: 'fac_agri6', email: 'fac.agri6@admin.com', password: 'fac123', name: 'Prof. Vandana Joshi', role: 'FACULTY', department: 'Agriculture', employeeId: 'FAC055' },
  { username: 'fac_agri7', email: 'fac.agri7@admin.com', password: 'fac123', name: 'Prof. Waseem Ahmed', role: 'FACULTY', department: 'Agriculture', employeeId: 'FAC056' },

  // Interior Design Faculty (7)
  { username: 'fac_interior1', email: 'fac.interior1@admin.com', password: 'fac123', name: 'Prof. Xavier Dsouza', role: 'FACULTY', department: 'Interior Design', employeeId: 'FAC057' },
  { username: 'fac_interior2', email: 'fac.interior2@admin.com', password: 'fac123', name: 'Prof. Yashika Singh', role: 'FACULTY', department: 'Interior Design', employeeId: 'FAC058' },
  { username: 'fac_interior3', email: 'fac.interior3@admin.com', password: 'fac123', name: 'Prof. Zainab Khan', role: 'FACULTY', department: 'Interior Design', employeeId: 'FAC059' },
  { username: 'fac_interior4', email: 'fac.interior4@admin.com', password: 'fac123', name: 'Prof. Aakash Verma', role: 'FACULTY', department: 'Interior Design', employeeId: 'FAC060' },
  { username: 'fac_interior5', email: 'fac.interior5@admin.com', password: 'fac123', name: 'Prof. Bharti Sharma', role: 'FACULTY', department: 'Interior Design', employeeId: 'FAC061' },
  { username: 'fac_interior6', email: 'fac.interior6@admin.com', password: 'fac123', name: 'Prof. Chetan Patel', role: 'FACULTY', department: 'Interior Design', employeeId: 'FAC062' },
  { username: 'fac_interior7', email: 'fac.interior7@admin.com', password: 'fac123', name: 'Prof. Divya Reddy', role: 'FACULTY', department: 'Interior Design', employeeId: 'FAC063' },

  // Architecture Faculty (7)
  { username: 'fac_arch1', email: 'fac.arch1@admin.com', password: 'fac123', name: 'Prof. Esha Gupta', role: 'FACULTY', department: 'Architecture', employeeId: 'FAC064' },
  { username: 'fac_arch2', email: 'fac.arch2@admin.com', password: 'fac123', name: 'Prof. Farhan Sheikh', role: 'FACULTY', department: 'Architecture', employeeId: 'FAC065' },
  { username: 'fac_arch3', email: 'fac.arch3@admin.com', password: 'fac123', name: 'Prof. Geeta Iyer', role: 'FACULTY', department: 'Architecture', employeeId: 'FAC066' },
  { username: 'fac_arch4', email: 'fac.arch4@admin.com', password: 'fac123', name: 'Prof. Harsh Malhotra', role: 'FACULTY', department: 'Architecture', employeeId: 'FAC067' },
  { username: 'fac_arch5', email: 'fac.arch5@admin.com', password: 'fac123', name: 'Prof. Ishita Nair', role: 'FACULTY', department: 'Architecture', employeeId: 'FAC068' },
  { username: 'fac_arch6', email: 'fac.arch6@admin.com', password: 'fac123', name: 'Prof. Jatin Oberoi', role: 'FACULTY', department: 'Architecture', employeeId: 'FAC069' },
  { username: 'fac_arch7', email: 'fac.arch7@admin.com', password: 'fac123', name: 'Prof. Kavya Reddy', role: 'FACULTY', department: 'Architecture', employeeId: 'FAC070' },

  // Physical Sciences Faculty (7)
  { username: 'fac_physics1', email: 'fac.physics1@admin.com', password: 'fac123', name: 'Prof. Lakshmi Menon', role: 'FACULTY', department: 'Physical Sciences', employeeId: 'FAC071' },
  { username: 'fac_physics2', email: 'fac.physics2@admin.com', password: 'fac123', name: 'Prof. Manoj Saxena', role: 'FACULTY', department: 'Physical Sciences', employeeId: 'FAC072' },
  { username: 'fac_physics3', email: 'fac.physics3@admin.com', password: 'fac123', name: 'Prof. Nisha Thakur', role: 'FACULTY', department: 'Physical Sciences', employeeId: 'FAC073' },
  { username: 'fac_physics4', email: 'fac.physics4@admin.com', password: 'fac123', name: 'Prof. Omprakash Yadav', role: 'FACULTY', department: 'Physical Sciences', employeeId: 'FAC074' },
  { username: 'fac_physics5', email: 'fac.physics5@admin.com', password: 'fac123', name: 'Prof. Pooja Mishra', role: 'FACULTY', department: 'Physical Sciences', employeeId: 'FAC075' },
  { username: 'fac_physics6', email: 'fac.physics6@admin.com', password: 'fac123', name: 'Prof. Qamar Ali', role: 'FACULTY', department: 'Physical Sciences', employeeId: 'FAC076' },
  { username: 'fac_physics7', email: 'fac.physics7@admin.com', password: 'fac123', name: 'Prof. Ritu Sharma', role: 'FACULTY', department: 'Physical Sciences', employeeId: 'FAC077' },

  // MBBS Faculty (7)
  { username: 'fac_mbbs1', email: 'fac.mbbs1@admin.com', password: 'fac123', name: 'Prof. Suresh Kumar', role: 'FACULTY', department: 'MBBS', employeeId: 'FAC078' },
  { username: 'fac_mbbs2', email: 'fac.mbbs2@admin.com', password: 'fac123', name: 'Prof. Tanya Gupta', role: 'FACULTY', department: 'MBBS', employeeId: 'FAC079' },
  { username: 'fac_mbbs3', email: 'fac.mbbs3@admin.com', password: 'fac123', name: 'Prof. Uday Verma', role: 'FACULTY', department: 'MBBS', employeeId: 'FAC080' },
  { username: 'fac_mbbs4', email: 'fac.mbbs4@admin.com', password: 'fac123', name: 'Prof. Vandana Joshi', role: 'FACULTY', department: 'MBBS', employeeId: 'FAC081' },
  { username: 'fac_mbbs5', email: 'fac.mbbs5@admin.com', password: 'fac123', name: 'Prof. Waseem Ahmed', role: 'FACULTY', department: 'MBBS', employeeId: 'FAC082' },
  { username: 'fac_mbbs6', email: 'fac.mbbs6@admin.com', password: 'fac123', name: 'Prof. Xavier Dsouza', role: 'FACULTY', department: 'MBBS', employeeId: 'FAC083' },
  { username: 'fac_mbbs7', email: 'fac.mbbs7@admin.com', password: 'fac123', name: 'Prof. Yashika Singh', role: 'FACULTY', department: 'MBBS', employeeId: 'FAC084' },

  // Accounts Faculty (2)
  { username: 'fac_accounts1', email: 'fac.accounts1@admin.com', password: 'fac123', name: 'Prof. Zainab Khan', role: 'FACULTY', department: 'Accounts', employeeId: 'FAC085' },
  { username: 'fac_accounts2', email: 'fac.accounts2@admin.com', password: 'fac123', name: 'Prof. Aakash Verma', role: 'FACULTY', department: 'Accounts', employeeId: 'FAC086' },

  // Library Faculty (2)
  { username: 'fac_library1', email: 'fac.library1@admin.com', password: 'fac123', name: 'Prof. Rekha Singh', role: 'FACULTY', department: 'Library', employeeId: 'FAC087' },
  { username: 'fac_library2', email: 'fac.library2@admin.com', password: 'fac123', name: 'Prof. Suresh Patel', role: 'FACULTY', department: 'Library', employeeId: 'FAC088' }
];

const studentUsers = [
  // Computer Science Students (5) - Roll Number Login
  { username: 'CS2023001', email: 'cs2023001@student.com', password: 'CS2023001@2023', name: 'Aarav Patel', role: 'STUDENT', department: 'Computer Science', rollNumber: 'CS2023001', admissionYear: 2023, generatedPassword: 'CS2023001@2023' },
  { username: 'CS2023002', email: 'cs2023002@student.com', password: 'CS2023002@2023', name: 'Isha Sharma', role: 'STUDENT', department: 'Computer Science', rollNumber: 'CS2023002', admissionYear: 2023, generatedPassword: 'CS2023002@2023' },
  { username: 'CS2023003', email: 'cs2023003@student.com', password: 'CS2023003@2023', name: 'Rohan Kumar', role: 'STUDENT', department: 'Computer Science', rollNumber: 'CS2023003', admissionYear: 2023, generatedPassword: 'CS2023003@2023' },
  { username: 'CS2022001', email: 'cs2022001@student.com', password: 'CS2022001@2022', name: 'Priya Singh', role: 'STUDENT', department: 'Computer Science', rollNumber: 'CS2022001', admissionYear: 2022, generatedPassword: 'CS2022001@2022' },
  { username: 'CS2022002', email: 'cs2022002@student.com', password: 'CS2022002@2022', name: 'Arjun Mehta', role: 'STUDENT', department: 'Computer Science', rollNumber: 'CS2022002', admissionYear: 2022, generatedPassword: 'CS2022002@2022' },
  
  // Electronics Students (5) - Roll Number Login
  { username: 'ECE2023001', email: 'ece2023001@student.com', password: 'ECE2023001@2023', name: 'Sneha Reddy', role: 'STUDENT', department: 'Electronics', rollNumber: 'ECE2023001', admissionYear: 2023, generatedPassword: 'ECE2023001@2023' },
  { username: 'ECE2023002', email: 'ece2023002@student.com', password: 'ECE2023002@2023', name: 'Vikram Joshi', role: 'STUDENT', department: 'Electronics', rollNumber: 'ECE2023002', admissionYear: 2023, generatedPassword: 'ECE2023002@2023' },
  { username: 'ECE2022001', email: 'ece2022001@student.com', password: 'ECE2022001@2022', name: 'Anjali Tiwari', role: 'STUDENT', department: 'Electronics', rollNumber: 'ECE2022001', admissionYear: 2022, generatedPassword: 'ECE2022001@2022' },
  { username: 'ECE2022002', email: 'ece2022002@student.com', password: 'ECE2022002@2022', name: 'Ravi Agarwal', role: 'STUDENT', department: 'Electronics', rollNumber: 'ECE2022002', admissionYear: 2022, generatedPassword: 'ECE2022002@2022' },
  { username: 'ECE2021001', email: 'ece2021001@student.com', password: 'ECE2021001@2021', name: 'Kavita Nair', role: 'STUDENT', department: 'Electronics', rollNumber: 'ECE2021001', admissionYear: 2021, generatedPassword: 'ECE2021001@2021' },
  
  // Mechanical Students (5) - Roll Number Login
  { username: 'MECH2023001', email: 'mech2023001@student.com', password: 'MECH2023001@2023', name: 'Manish Kumar', role: 'STUDENT', department: 'Mechanical', rollNumber: 'MECH2023001', admissionYear: 2023, generatedPassword: 'MECH2023001@2023' },
  { username: 'MECH2023002', email: 'mech2023002@student.com', password: 'MECH2023002@2023', name: 'Deepika Patel', role: 'STUDENT', department: 'Mechanical', rollNumber: 'MECH2023002', admissionYear: 2023, generatedPassword: 'MECH2023002@2023' },
  { username: 'MECH2022001', email: 'mech2022001@student.com', password: 'MECH2022001@2022', name: 'Suresh Singh', role: 'STUDENT', department: 'Mechanical', rollNumber: 'MECH2022001', admissionYear: 2022, generatedPassword: 'MECH2022001@2022' },
  { username: 'MECH2022002', email: 'mech2022002@student.com', password: 'MECH2022002@2022', name: 'Pooja Mehta', role: 'STUDENT', department: 'Mechanical', rollNumber: 'MECH2022002', admissionYear: 2022, generatedPassword: 'MECH2022002@2022' },
  { username: 'MECH2021001', email: 'mech2021001@student.com', password: 'MECH2021001@2021', name: 'Amit Verma', role: 'STUDENT', department: 'Mechanical', rollNumber: 'MECH2021001', admissionYear: 2021, generatedPassword: 'MECH2021001@2021' },
  
  // Civil Students (5) - Roll Number Login
  { username: 'CIVIL2023001', email: 'civil2023001@student.com', password: 'CIVIL2023001@2023', name: 'Neha Sharma', role: 'STUDENT', department: 'Civil', rollNumber: 'CIVIL2023001', admissionYear: 2023, generatedPassword: 'CIVIL2023001@2023' },
  { username: 'CIVIL2023002', email: 'civil2023002@student.com', password: 'CIVIL2023002@2023', name: 'Rajesh Kumar', role: 'STUDENT', department: 'Civil', rollNumber: 'CIVIL2023002', admissionYear: 2023, generatedPassword: 'CIVIL2023002@2023' },
  { username: 'CIVIL2022001', email: 'civil2022001@student.com', password: 'CIVIL2022001@2022', name: 'Sunita Patel', role: 'STUDENT', department: 'Civil', rollNumber: 'CIVIL2022001', admissionYear: 2022, generatedPassword: 'CIVIL2022001@2022' },
  { username: 'CIVIL2022002', email: 'civil2022002@student.com', password: 'CIVIL2022002@2022', name: 'Vikram Singh', role: 'STUDENT', department: 'Civil', rollNumber: 'CIVIL2022002', admissionYear: 2022, generatedPassword: 'CIVIL2022002@2022' },
  { username: 'CIVIL2021001', email: 'civil2021001@student.com', password: 'CIVIL2021001@2021', name: 'Anjali Reddy', role: 'STUDENT', department: 'Civil', rollNumber: 'CIVIL2021001', admissionYear: 2021, generatedPassword: 'CIVIL2021001@2021' },
  
  // Electrical Students (5) - Roll Number Login
  { username: 'EE2023001', email: 'ee2023001@student.com', password: 'EE2023001@2023', name: 'Rohit Agarwal', role: 'STUDENT', department: 'Electrical', rollNumber: 'EE2023001', admissionYear: 2023, generatedPassword: 'EE2023001@2023' },
  { username: 'EE2023002', email: 'ee2023002@student.com', password: 'EE2023002@2023', name: 'Priya Tiwari', role: 'STUDENT', department: 'Electrical', rollNumber: 'EE2023002', admissionYear: 2023, generatedPassword: 'EE2023002@2023' },
  { username: 'EE2022001', email: 'ee2022001@student.com', password: 'EE2022001@2022', name: 'Arjun Nair', role: 'STUDENT', department: 'Electrical', rollNumber: 'EE2022001', admissionYear: 2022, generatedPassword: 'EE2022001@2022' },
  { username: 'EE2022002', email: 'ee2022002@student.com', password: 'EE2022002@2022', name: 'Kavita Joshi', role: 'STUDENT', department: 'Electrical', rollNumber: 'EE2022002', admissionYear: 2022, generatedPassword: 'EE2022002@2022' },
  { username: 'EE2021001', email: 'ee2021001@student.com', password: 'EE2021001@2021', name: 'Suresh Mehta', role: 'STUDENT', department: 'Electrical', rollNumber: 'EE2021001', admissionYear: 2021, generatedPassword: 'EE2021001@2021' },
  
  // Chemical Students (5) - Roll Number Login
  { username: 'CHEM2023001', email: 'chem2023001@student.com', password: 'CHEM2023001@2023', name: 'Deepika Kumar', role: 'STUDENT', department: 'Chemical', rollNumber: 'CHEM2023001', admissionYear: 2023, generatedPassword: 'CHEM2023001@2023' },
  { username: 'CHEM2023002', email: 'chem2023002@student.com', password: 'CHEM2023002@2023', name: 'Amit Patel', role: 'STUDENT', department: 'Chemical', rollNumber: 'CHEM2023002', admissionYear: 2023, generatedPassword: 'CHEM2023002@2023' },
  { username: 'CHEM2022001', email: 'chem2022001@student.com', password: 'CHEM2022001@2022', name: 'Pooja Singh', role: 'STUDENT', department: 'Chemical', rollNumber: 'CHEM2022001', admissionYear: 2022, generatedPassword: 'CHEM2022001@2022' },
  { username: 'CHEM2022002', email: 'chem2022002@student.com', password: 'CHEM2022002@2022', name: 'Rajesh Reddy', role: 'STUDENT', department: 'Chemical', rollNumber: 'CHEM2022002', admissionYear: 2022, generatedPassword: 'CHEM2022002@2022' },
  { username: 'CHEM2021001', email: 'chem2021001@student.com', password: 'CHEM2021001@2021', name: 'Sunita Agarwal', role: 'STUDENT', department: 'Chemical', rollNumber: 'CHEM2021001', admissionYear: 2021, generatedPassword: 'CHEM2021001@2021' },
  
  // Management Students (5) - Roll Number Login
  { username: 'MGMT2023001', email: 'mgmt2023001@student.com', password: 'MGMT2023001@2023', name: 'Vikram Tiwari', role: 'STUDENT', department: 'Management', rollNumber: 'MGMT2023001', admissionYear: 2023, generatedPassword: 'MGMT2023001@2023' },
  { username: 'MGMT2023002', email: 'mgmt2023002@student.com', password: 'MGMT2023002@2023', name: 'Anjali Nair', role: 'STUDENT', department: 'Management', rollNumber: 'MGMT2023002', admissionYear: 2023, generatedPassword: 'MGMT2023002@2023' },
  { username: 'MGMT2022001', email: 'mgmt2022001@student.com', password: 'MGMT2022001@2022', name: 'Manish Joshi', role: 'STUDENT', department: 'Management', rollNumber: 'MGMT2022001', admissionYear: 2022, generatedPassword: 'MGMT2022001@2022' },
  { username: 'MGMT2022002', email: 'mgmt2022002@student.com', password: 'MGMT2022002@2022', name: 'Neha Mehta', role: 'STUDENT', department: 'Management', rollNumber: 'MGMT2022002', admissionYear: 2022, generatedPassword: 'MGMT2022002@2022' },
  { username: 'MGMT2021001', email: 'mgmt2021001@student.com', password: 'MGMT2021001@2021', name: 'Rohit Singh', role: 'STUDENT', department: 'Management', rollNumber: 'MGMT2021001', admissionYear: 2021, generatedPassword: 'MGMT2021001@2021' },
  
  // Agriculture Students (5) - Roll Number Login
  { username: 'AGRI2023001', email: 'agri2023001@student.com', password: 'AGRI2023001@2023', name: 'Bhavya Sharma', role: 'STUDENT', department: 'Agriculture', rollNumber: 'AGRI2023001', admissionYear: 2023, generatedPassword: 'AGRI2023001@2023' },
  { username: 'AGRI2023002', email: 'agri2023002@student.com', password: 'AGRI2023002@2023', name: 'Chandan Kumar', role: 'STUDENT', department: 'Agriculture', rollNumber: 'AGRI2023002', admissionYear: 2023, generatedPassword: 'AGRI2023002@2023' },
  { username: 'AGRI2022001', email: 'agri2022001@student.com', password: 'AGRI2022001@2022', name: 'Divya Patel', role: 'STUDENT', department: 'Agriculture', rollNumber: 'AGRI2022001', admissionYear: 2022, generatedPassword: 'AGRI2022001@2022' },
  { username: 'AGRI2022002', email: 'agri2022002@student.com', password: 'AGRI2022002@2022', name: 'Eshwar Gupta', role: 'STUDENT', department: 'Agriculture', rollNumber: 'AGRI2022002', admissionYear: 2022, generatedPassword: 'AGRI2022002@2022' },
  { username: 'AGRI2021001', email: 'agri2021001@student.com', password: 'AGRI2021001@2021', name: 'Farah Khan', role: 'STUDENT', department: 'Agriculture', rollNumber: 'AGRI2021001', admissionYear: 2021, generatedPassword: 'AGRI2021001@2021' },
  
  // Interior Design Students (5) - Roll Number Login
  { username: 'INT2023001', email: 'interior2023001@student.com', password: 'INT2023001@2023', name: 'Gaurav Malhotra', role: 'STUDENT', department: 'Interior Design', rollNumber: 'INT2023001', admissionYear: 2023, generatedPassword: 'INT2023001@2023' },
  { username: 'INT2023002', email: 'interior2023002@student.com', password: 'INT2023002@2023', name: 'Hema Srinivasan', role: 'STUDENT', department: 'Interior Design', rollNumber: 'INT2023002', admissionYear: 2023, generatedPassword: 'INT2023002@2023' },
  { username: 'INT2022001', email: 'interior2022001@student.com', password: 'INT2022001@2022', name: 'Imran Sheikh', role: 'STUDENT', department: 'Interior Design', rollNumber: 'INT2022001', admissionYear: 2022, generatedPassword: 'INT2022001@2022' },
  { username: 'INT2022002', email: 'interior2022002@student.com', password: 'INT2022002@2022', name: 'Jatin Oberoi', role: 'STUDENT', department: 'Interior Design', rollNumber: 'INT2022002', admissionYear: 2022, generatedPassword: 'INT2022002@2022' },
  { username: 'INT2021001', email: 'interior2021001@student.com', password: 'INT2021001@2021', name: 'Kirti Nair', role: 'STUDENT', department: 'Interior Design', rollNumber: 'INT2021001', admissionYear: 2021, generatedPassword: 'INT2021001@2021' },
  
  // Architecture Students (5) - Roll Number Login
  { username: 'ARCH2023001', email: 'arch2023001@student.com', password: 'ARCH2023001@2023', name: 'Lakshmi Prasad', role: 'STUDENT', department: 'Architecture', rollNumber: 'ARCH2023001', admissionYear: 2023, generatedPassword: 'ARCH2023001@2023' },
  { username: 'ARCH2023002', email: 'arch2023002@student.com', password: 'ARCH2023002@2023', name: 'Manoj Saxena', role: 'STUDENT', department: 'Architecture', rollNumber: 'ARCH2023002', admissionYear: 2023, generatedPassword: 'ARCH2023002@2023' },
  { username: 'ARCH2022001', email: 'arch2022001@student.com', password: 'ARCH2022001@2022', name: 'Nisha Thakur', role: 'STUDENT', department: 'Architecture', rollNumber: 'ARCH2022001', admissionYear: 2022, generatedPassword: 'ARCH2022001@2022' },
  { username: 'ARCH2022002', email: 'arch2022002@student.com', password: 'ARCH2022002@2022', name: 'Omprakash Yadav', role: 'STUDENT', department: 'Architecture', rollNumber: 'ARCH2022002', admissionYear: 2022, generatedPassword: 'ARCH2022002@2022' },
  { username: 'ARCH2021001', email: 'arch2021001@student.com', password: 'ARCH2021001@2021', name: 'Pooja Mishra', role: 'STUDENT', department: 'Architecture', rollNumber: 'ARCH2021001', admissionYear: 2021, generatedPassword: 'ARCH2021001@2021' },
  
  // Physical Sciences Students (5) - Roll Number Login
  { username: 'PHY2023001', email: 'physics2023001@student.com', password: 'PHY2023001@2023', name: 'Qamar Ali', role: 'STUDENT', department: 'Physical Sciences', rollNumber: 'PHY2023001', admissionYear: 2023, generatedPassword: 'PHY2023001@2023' },
  { username: 'PHY2023002', email: 'physics2023002@student.com', password: 'PHY2023002@2023', name: 'Ritu Sharma', role: 'STUDENT', department: 'Physical Sciences', rollNumber: 'PHY2023002', admissionYear: 2023, generatedPassword: 'PHY2023002@2023' },
  { username: 'PHY2022001', email: 'physics2022001@student.com', password: 'PHY2022001@2022', name: 'Suresh Kumar', role: 'STUDENT', department: 'Physical Sciences', rollNumber: 'PHY2022001', admissionYear: 2022, generatedPassword: 'PHY2022001@2022' },
  { username: 'PHY2022002', email: 'physics2022002@student.com', password: 'PHY2022002@2022', name: 'Tanya Gupta', role: 'STUDENT', department: 'Physical Sciences', rollNumber: 'PHY2022002', admissionYear: 2022, generatedPassword: 'PHY2022002@2022' },
  { username: 'PHY2021001', email: 'physics2021001@student.com', password: 'PHY2021001@2021', name: 'Uday Verma', role: 'STUDENT', department: 'Physical Sciences', rollNumber: 'PHY2021001', admissionYear: 2021, generatedPassword: 'PHY2021001@2021' },
  
  // MBBS Students (5) - Roll Number Login
  { username: 'MBBS2023001', email: 'mbbs2023001@student.com', password: 'MBBS2023001@2023', name: 'Vandana Joshi', role: 'STUDENT', department: 'MBBS', rollNumber: 'MBBS2023001', admissionYear: 2023, generatedPassword: 'MBBS2023001@2023' },
  { username: 'MBBS2023002', email: 'mbbs2023002@student.com', password: 'MBBS2023002@2023', name: 'Waseem Ahmed', role: 'STUDENT', department: 'MBBS', rollNumber: 'MBBS2023002', admissionYear: 2023, generatedPassword: 'MBBS2023002@2023' },
  { username: 'MBBS2022001', email: 'mbbs2022001@student.com', password: 'MBBS2022001@2022', name: 'Xavier Dsouza', role: 'STUDENT', department: 'MBBS', rollNumber: 'MBBS2022001', admissionYear: 2022, generatedPassword: 'MBBS2022001@2022' },
  { username: 'MBBS2022002', email: 'mbbs2022002@student.com', password: 'MBBS2022002@2022', name: 'Yashika Singh', role: 'STUDENT', department: 'MBBS', rollNumber: 'MBBS2022002', admissionYear: 2022, generatedPassword: 'MBBS2022002@2022' },
  { username: 'MBBS2021001', email: 'mbbs2021001@student.com', password: 'MBBS2021001@2021', name: 'Zainab Khan', role: 'STUDENT', department: 'MBBS', rollNumber: 'MBBS2021001', admissionYear: 2021, generatedPassword: 'MBBS2021001@2021' }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/egrievance_portal');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Grievance.deleteMany({});
    console.log('🗑️ Cleared existing data');

    // Create users
    const allUsers = [...adminUsers, ...coordinatorUsers, ...facultyUsers, ...studentUsers];
    const createdUsers = await User.insertMany(allUsers);
    console.log(`👥 Created ${createdUsers.length} users`);

    // Create some sample grievances one by one
    const csStudent = createdUsers.find(u => u.role === 'STUDENT' && u.department === 'Computer Science');
    const eceStudent = createdUsers.find(u => u.role === 'STUDENT' && u.department === 'Electronics');
    const mechStudent = createdUsers.find(u => u.role === 'STUDENT' && u.department === 'Mechanical');
    const mechHOD = createdUsers.find(u => u.role === 'HOD' && u.department === 'Mechanical');

    const grievances = [];

    // Grievance 1
    const grievance1 = new Grievance({
      student: csStudent._id,
      category: 'Academic',
      title: 'Issue with Assignment Submission Portal',
      description: 'The assignment submission portal is not working properly. I am unable to upload my files and the deadline is approaching.',
      status: 'Submitted'
    });
    await grievance1.save();
    grievances.push(grievance1);

    // Grievance 2
    const grievance2 = new Grievance({
      student: eceStudent._id,
      category: 'Infrastructure',
      title: 'Lab Equipment Not Working',
      description: 'Several computers in the electronics lab are not functioning properly. This is affecting our practical sessions.',
      status: 'Submitted'
    });
    await grievance2.save();
    grievances.push(grievance2);

    // Grievance 3
    const grievance3 = new Grievance({
      student: mechStudent._id,
      category: 'Hostel',
      title: 'Water Supply Issue in Hostel',
      description: 'There has been irregular water supply in the boys hostel for the past week. This is causing inconvenience to all residents.',
      status: 'Submitted'
    });
    await grievance3.save();
    grievances.push(grievance3);

    // Get more students and faculty for additional grievances
    const civilStudent = createdUsers.find(u => u.role === 'STUDENT' && u.department === 'Civil');
    const eeStudent = createdUsers.find(u => u.role === 'STUDENT' && u.department === 'Electrical');
    const mgmtStudent = createdUsers.find(u => u.role === 'STUDENT' && u.department === 'Management');
    const agriStudent = createdUsers.find(u => u.role === 'STUDENT' && u.department === 'Agriculture');
    
    const civilHOD = createdUsers.find(u => u.role === 'HOD' && u.department === 'Civil');
    const eeFaculty = createdUsers.find(u => u.role === 'FACULTY' && u.department === 'Electrical');

    // Grievance 4 - Civil Engineering
    const grievance4 = new Grievance({
      student: civilStudent._id,
      category: 'Academic',
      title: 'Request for Additional Study Material',
      description: 'The course material provided for Structural Analysis is insufficient. We need more reference books and practice problems.',
      status: 'Submitted'
    });
    await grievance4.save();
    grievances.push(grievance4);

    // Grievance 5 - Electrical Engineering
    const grievance5 = new Grievance({
      student: eeStudent._id,
      category: 'Infrastructure',
      title: 'Power Outage in Electrical Lab',
      description: 'Frequent power outages in the electrical engineering lab are disrupting our experiments and practical sessions.',
      status: 'Submitted'
    });
    await grievance5.save();
    grievances.push(grievance5);

    // Grievance 6 - Management
    const grievance6 = new Grievance({
      student: mgmtStudent._id,
      category: 'Administrative',
      title: 'Issue with Fee Payment Portal',
      description: 'The online fee payment portal is not accepting my payment. I have tried multiple times but the transaction keeps failing.',
      status: 'Submitted'
    });
    await grievance6.save();
    grievances.push(grievance6);

    // Grievance 7 - Agriculture
    const grievance7 = new Grievance({
      student: agriStudent._id,
      category: 'Infrastructure',
      title: 'Greenhouse Equipment Maintenance',
      description: 'The greenhouse equipment needs maintenance. The temperature control system is not working properly, affecting our plant experiments.',
      status: 'Submitted'
    });
    await grievance7.save();
    grievances.push(grievance7);

    console.log(`📝 Created ${grievances.length} sample grievances`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Test Credentials:');
    console.log('Master Admin: anubhav / anubhav@7');
    console.log('SGRC Head: sgrc_head / sgrc123');
    console.log('HOD (CS): hod_cs / hod123');
    console.log('Faculty (CS): fac_cs1 / fac123');
    console.log('Student (CS): student_cs1 / student123');
    console.log('\n🔗 API Endpoints:');
    console.log('Health Check: http://localhost:5000/api/health');
    console.log('Auth: http://localhost:5000/api/auth/login');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run seeding
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;

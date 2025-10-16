require('dotenv').config();
const mongoose = require('mongoose');
const Student = require('./models/Student');
const Admin = require('./models/Admin');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/egrievance');
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  }
};

const seedTestData = async () => {
  try {
    await connectDB();

    // Create SGRC Head (Main Admin)
    const existingSGRC = await Admin.findOne({ username: 'sgrc_head' });
    if (!existingSGRC) {
      const sgrcHead = new Admin({
        username: 'sgrc_head',
        passwordHash: 'sgrc123',
        email: 'sgrc@university.edu',
        role: 'SGRC_HEAD',
        name: 'Dr. SGRC Head',
        isActive: true
      });
      await sgrcHead.save();
      console.log('✅ SGRC Head created: sgrc_head / sgrc123');
    } else {
      // Update existing admin with plain text password
      existingSGRC.passwordHash = 'sgrc123';
      await existingSGRC.save();
      console.log('✅ SGRC Head updated: sgrc_head / sgrc123');
    }

    // Create Department HODs
    const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Electrical'];
    for (const dept of departments) {
      const existingHOD = await Admin.findOne({ username: `${dept.toLowerCase().replace(' ', '_')}_hod` });
      if (!existingHOD) {
        const hod = new Admin({
          username: `${dept.toLowerCase().replace(' ', '_')}_hod`,
          passwordHash: 'hod123',
          email: `${dept.toLowerCase().replace(' ', '_')}_hod@university.edu`,
          role: 'HOD',
          name: `Dr. ${dept} HOD`,
          department: dept,
          isActive: true
        });
        await hod.save();
        console.log(`✅ ${dept} HOD created: ${hod.username} / hod123`);
      } else {
        // Update existing HOD with plain text password
        existingHOD.passwordHash = 'hod123';
        await existingHOD.save();
        console.log(`✅ ${dept} HOD updated: ${existingHOD.username} / hod123`);
      }
    }

    // Create test students for each department
    const testStudents = [
      { rollNumber: 'CS2023001', department: 'Computer Science', email: 'cs.student1@university.edu' },
      { rollNumber: 'EC2023001', department: 'Electronics', email: 'ec.student1@university.edu' },
      { rollNumber: 'ME2023001', department: 'Mechanical', email: 'me.student1@university.edu' },
      { rollNumber: 'CE2023001', department: 'Civil', email: 'ce.student1@university.edu' },
      { rollNumber: 'EE2023001', department: 'Electrical', email: 'ee.student1@university.edu' }
    ];

    for (const studentData of testStudents) {
      const existingStudent = await Student.findOne({ rollNumber: studentData.rollNumber });
      if (!existingStudent) {
        const student = new Student({
          rollNumber: studentData.rollNumber,
          department: studentData.department,
          admissionYear: 2023,
          email: studentData.email,
          passwordHash: 'student123'
        });
        await student.save();
        console.log(`✅ ${studentData.department} Student created: ${studentData.rollNumber} / student123`);
      } else {
        // Update existing student with plain text password
        existingStudent.passwordHash = 'student123';
        await existingStudent.save();
        console.log(`✅ ${studentData.department} Student updated: ${studentData.rollNumber} / student123`);
      }
    }

    console.log('\n🎉 E-Grievance Portal Test Data Seeded!');
    console.log('\n📋 Test Credentials:');
    console.log('SGRC Head: sgrc_head / sgrc123');
    console.log('CS HOD: computer_science_hod / hod123');
    console.log('EC HOD: electronics_hod / hod123');
    console.log('ME HOD: mechanical_hod / hod123');
    console.log('CE HOD: civil_hod / hod123');
    console.log('EE HOD: electrical_hod / hod123');
    console.log('\nStudents:');
    console.log('CS Student: CS2023001 / student123');
    console.log('EC Student: EC2023001 / student123');
    console.log('ME Student: ME2023001 / student123');
    console.log('CE Student: CE2023001 / student123');
    console.log('EE Student: EE2023001 / student123');
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding test data:', err);
    process.exit(1);
  }
};

seedTestData();

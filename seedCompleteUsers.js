require('dotenv').config();
const mongoose = require('mongoose');
const Student = require('./models/Student');
const Admin = require('./models/Admin');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/egrievance_portal');
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  }
};

const seedCompleteUsers = async () => {
  try {
    await connectDB();

    // Clear existing data
    await Admin.deleteMany({});
    await Student.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // 1. Master Admin (Anubhav)
    const masterAdmin = new Admin({
      username: 'anubhav',
      passwordHash: 'anubhav@7',
      email: 'anubhav@university.edu',
      role: 'MASTER_ADMIN',
      name: 'Anubhav Kumar',
      isActive: true
    });
    await masterAdmin.save();
    console.log('✅ Master Admin created: anubhav / anubhav@7');

    // 2. SGRC Head
    const sgrcHead = new Admin({
      username: 'sgrc_head',
      passwordHash: 'sgrc123',
      email: 'sgrc@university.edu',
      role: 'SGRC_HEAD',
      name: 'Dr. Rajesh Sharma',
      isActive: true
    });
    await sgrcHead.save();
    console.log('✅ SGRC Head created: sgrc_head / sgrc123');

    // 3. Departments and their staff
    const departments = [
      'Computer Science',
      'Electronics', 
      'Mechanical',
      'Civil',
      'Electrical',
      'Chemical',
      'Management'
    ];

    const professorNames = [
      ['Dr. Priya Singh', 'Dr. Amit Kumar', 'Dr. Neha Gupta', 'Dr. Rajesh Verma', 'Dr. Sunita Patel', 'Dr. Vikram Singh', 'Dr. Anjali Sharma'],
      ['Dr. Rohit Agarwal', 'Dr. Kavita Joshi', 'Dr. Manish Tiwari', 'Dr. Pooja Reddy', 'Dr. Arjun Mehta', 'Dr. Deepika Nair', 'Dr. Suresh Kumar'],
      ['Dr. Ravi Kumar', 'Dr. Meera Iyer', 'Dr. Ajay Pandey', 'Dr. Shruti Desai', 'Dr. Nitin Shah', 'Dr. Priyanka Rao', 'Dr. Vikas Gupta'],
      ['Dr. Anil Kumar', 'Dr. Rekha Singh', 'Dr. Suresh Patel', 'Dr. Kavita Sharma', 'Dr. Rajesh Tiwari', 'Dr. Sunita Mehta', 'Dr. Amit Verma'],
      ['Dr. Pradeep Kumar', 'Dr. Neha Agarwal', 'Dr. Ravi Singh', 'Dr. Priya Joshi', 'Dr. Manish Reddy', 'Dr. Anjali Tiwari', 'Dr. Vikram Nair'],
      ['Dr. Suresh Kumar', 'Dr. Kavita Patel', 'Dr. Rajesh Mehta', 'Dr. Sunita Sharma', 'Dr. Amit Singh', 'Dr. Pooja Verma', 'Dr. Nitin Agarwal'],
      ['Dr. Anil Mehta', 'Dr. Rekha Tiwari', 'Dr. Suresh Reddy', 'Dr. Kavita Nair', 'Dr. Rajesh Joshi', 'Dr. Sunita Kumar', 'Dr. Amit Patel']
    ];

    for (let i = 0; i < departments.length; i++) {
      const dept = departments[i];
      const deptCode = dept.split(' ').map(word => word[0]).join('');
      
      // HOD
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

      // Coordinator
      const coordinator = new Admin({
        username: `${dept.toLowerCase().replace(' ', '_')}_coordinator`,
        passwordHash: 'coord123',
        email: `${dept.toLowerCase().replace(' ', '_')}_coordinator@university.edu`,
        role: 'COORDINATOR',
        name: `Dr. ${dept} Coordinator`,
        department: dept,
        isActive: true
      });
      await coordinator.save();
      console.log(`✅ ${dept} Coordinator created: ${coordinator.username} / coord123`);

      // 7 Professors
      for (let j = 0; j < 7; j++) {
        const profId = `${deptCode}${String(i * 10 + j + 1).padStart(2, '0')}`;
        const professor = new Admin({
          username: `${dept.toLowerCase().replace(' ', '_')}_prof_${j + 1}`,
          passwordHash: 'prof123',
          email: `${dept.toLowerCase().replace(' ', '_')}_prof_${j + 1}@university.edu`,
          role: 'FACULTY',
          name: professorNames[i][j],
          department: dept,
          employeeId: profId,
          isActive: true
        });
        await professor.save();
        console.log(`✅ ${dept} Professor ${j + 1} created: ${professor.username} / prof123`);
      }
    }

    // 4. Students (5 per department)
    const studentNames = [
      ['Aarav Patel', 'Isha Sharma', 'Rohan Kumar', 'Priya Singh', 'Arjun Mehta'],
      ['Sneha Reddy', 'Vikram Joshi', 'Anjali Tiwari', 'Ravi Agarwal', 'Kavita Nair'],
      ['Manish Kumar', 'Deepika Patel', 'Suresh Singh', 'Pooja Mehta', 'Amit Verma'],
      ['Neha Sharma', 'Rajesh Kumar', 'Sunita Patel', 'Vikram Singh', 'Anjali Reddy'],
      ['Rohit Agarwal', 'Priya Tiwari', 'Arjun Nair', 'Kavita Joshi', 'Suresh Mehta'],
      ['Deepika Kumar', 'Amit Patel', 'Pooja Singh', 'Rajesh Reddy', 'Sunita Agarwal'],
      ['Vikram Tiwari', 'Anjali Nair', 'Manish Joshi', 'Neha Mehta', 'Rohit Singh']
    ];

    for (let i = 0; i < departments.length; i++) {
      const dept = departments[i];
      const deptCode = dept.split(' ').map(word => word[0]).join('');
      
      for (let j = 0; j < 5; j++) {
        const rollNumber = `${deptCode}2023${String(i * 10 + j + 1).padStart(3, '0')}`;
        const student = new Student({
          rollNumber: rollNumber,
          department: dept,
          admissionYear: 2023,
          email: `${rollNumber.toLowerCase()}@student.university.edu`,
          passwordHash: 'student123'
        });
        await student.save();
        console.log(`✅ ${dept} Student ${j + 1} created: ${rollNumber} / student123`);
      }
    }

    console.log('\n🎉 Complete User Database Seeded!');
    console.log('\n📋 Master Credentials:');
    console.log('Master Admin: anubhav / anubhav@7');
    console.log('SGRC Head: sgrc_head / sgrc123');
    console.log('\n📋 Department Credentials:');
    departments.forEach(dept => {
      const deptLower = dept.toLowerCase().replace(' ', '_');
      console.log(`${dept}:`);
      console.log(`  HOD: ${deptLower}_hod / hod123`);
      console.log(`  Coordinator: ${deptLower}_coordinator / coord123`);
      console.log(`  Professors: ${deptLower}_prof_1 to ${deptLower}_prof_7 / prof123`);
    });
    console.log('\n📋 Student Credentials:');
    console.log('Students: [DEPT_CODE]2023001 to [DEPT_CODE]2023005 / student123');
    console.log('Example: CS2023001 / student123');
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding users:', err);
    process.exit(1);
  }
};

seedCompleteUsers();

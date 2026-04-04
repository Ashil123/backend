const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
require("dotenv").config();

const seedSuperAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const superAdminExists = await User.findOne({ role: 'superadmin' });
    if (superAdminExists) {
      console.log("Super admin already exists");
      console.log("Email:", superAdminExists.email);
      return;
    }

    const hashedPassword = await bcrypt.hash("SuperAdmin123!", 10);

    const superAdmin = new User({
      name: "Super Admin",
      email: "superadmin@company.com",
      password: hashedPassword,
      mobileNo: "0000000000",
      department: "Administration",
      role: "superadmin"
    });

    await superAdmin.save();
    console.log("✅ Super admin created successfully!");
    console.log("📧 Email: superadmin@company.com");
    console.log("🔑 Password: SuperAdmin123!");
    console.log("👑 Role: superadmin");
  } catch (error) {
    console.error("❌ Error seeding super admin:", error);
  } finally {
    mongoose.connection.close();
  }
};

seedSuperAdmin();
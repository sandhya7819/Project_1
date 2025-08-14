import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const MONGO_URI = "mongodb://127.0.0.1:27017/crm_project";

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  createdAt: Date,
  isActive: Boolean
});

const User = mongoose.models.User || mongoose.model("User", UserSchema);

async function connectDB() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const { name, email, password } = await req.json();

    // check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ message: "User already exists" }, { status: 400 });
    }

    // hash password with date
    const today = new Date();
    const dateString = today.toISOString().split("T")[0];
    const hashedPassword = await bcrypt.hash(password + dateString, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      createdAt: today,
      isActive: true
    });

    await newUser.save();

    return NextResponse.json({ message: "Signup successful!" }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
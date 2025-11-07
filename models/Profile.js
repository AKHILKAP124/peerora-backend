import mongoose from "mongoose"

const ProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  email: String,
  fullName: String,
  university: String,
  course: String,
  yearSemester: String,
  studentLevel: {
    type: String,
    default: "other",
  },
  interests: [String],
  avatar: String,
  bio: String,
},
  { timestamps: true }
)

const Profile = mongoose.model("Profile", ProfileSchema)
export default Profile

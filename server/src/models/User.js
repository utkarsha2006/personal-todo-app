const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
    email: {
      type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Enter a valid email address'],
    },
    password: { type: String, required: true, minlength: 8, select: false }, // never returned by default
    phone: { type: String, trim: true, maxlength: 20, default: '' },
    bio: { type: String, trim: true, maxlength: 200, default: '' },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12);
});
userSchema.methods.matches = function (plain) { return bcrypt.compare(plain, this.password); };
userSchema.methods.toJSON = function () {
  const { _id, name, email, phone, bio, createdAt } = this;
  return { id: _id, name, email, phone, bio, createdAt };
};

module.exports = mongoose.model('User', userSchema);

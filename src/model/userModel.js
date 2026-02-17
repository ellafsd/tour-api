import { model, Schema } from "mongoose";
import validator from "validator";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { type } from "os";
import sendMail from "../utils/sendMail.js";


const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name field is required"],
      minLength: [3, "Name cannot be shorter than 3 characters"],
      maxLength: [30, "Name cannot be longer than 30 characters"],
      validate: [
        (val) => validator.isAlpha(val, "en-US", { ignore: " " }),
        "Name can only contain letters",
      ],
    },

    email: {
      type: String,
      required: [true, "Email field is required"],
      unique: [true, "A user with this email address already exists"],
      validate: [validator.isEmail, "Please enter a valid email address"],
    },

    role: {
      type: String,
      enum: ["user", "admin", "guide", "lead-guide"],
      default: "user",
    },

    active: {
      type: Boolean,
      default: true,
    },

    photo: {
      type: String,
      default: "defaultpic",
    },

    password: {
      type: String,
      required: [true, "Password field is required"],
      minLength: [8, "Password must be at least 8 characters long"],
      validate: [
        validator.isStrongPassword,
        "Password is not strong enough",
      ],
    },

    passwordConfirm: {
      type: String,
      required: [true, "Please confirm your password"],
      validate: [
        function (val) {
          return val === this.password;
        }, "Password confirmation does not match",
      ],
    },

    passwordResetToken: {type: String},
    passwordResetExpires: {type: Date},
    passwordChangedAt: {type: Date}
},


{ 
  timestamps: true, 
  versionKey: false , 
  // Runs before sending data to client by converting it to JSON format
  toJSON:{
    transform: function (doc, ret) {
    // Remove sensitive fields before sending the document to the client
    delete ret?.password;
    delete ret?.passwordResetToken;
    delete ret?.passwordResetExpires;
}},
});

// Before saving the document to the database:
//  - Remove the passwordConfirm field
//  - Hash the password using a secure dochashing algorithm
userSchema.pre("save", async function () {
  // If the password has not been modified, exit early
  if (!this.isModified("password")) return;

  // Hash the password with salt
  this.password = await bcrypt.hash(this.password, 10);

  // Remove password confirmation field
  this.passwordConfirm = undefined;
});



// Runs when the user document is saved after the password is changed
userSchema.pre("save", function () {
  // If the password field is not modified or the document is newly created, skip this middleware and continue
  if (!this.isModified("password") || this.isNew) return;

  // Update the password change date
  // Set it 1 second earlier to avoid timing issues if a JWT token is created right after the password change
  this.passwordChangedAt = Date.now() - 1000;

  // Send notification email
  sendMail({
    to: this.email,
    subject: "Your Tourify Account Password Has Been Updated",
    html: `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px; margin:0 auto; font-family:Arial, sans-serif; background:#ffffff; border-radius:16px; padding:24px; box-shadow:0 6px 18px rgba(0,0,0,0.05);">
  
  <tr>
    <td style="font-size:20px; font-weight:bold; color:#111827; padding-bottom:12px;">
      Your Password Has Been Successfully Changed
    </td>
  </tr>

  <tr>
    <td style="font-size:14px; color:#374151; line-height:22px; padding-bottom:16px;">
      Hello <strong>${this.name}</strong>,<br><br>
      The password for your Tourify account associated with <strong>${this.email}</strong> has been successfully updated.
      If this action was performed by you, no further action is required.
    </td>
  </tr>

  <tr>
    <td style="background:#f9fafb; border:1px solid #e5e7eb; border-radius:12px; padding:14px; font-size:13px; color:#374151; line-height:20px;">
      <strong>If this was not you:</strong><br>
      • Change your password again immediately.<br>
      • Review your active sessions.<br>
      • Contact our support team.
    </td>
  </tr>
  <tr>
    <td style="padding-top:20px; font-size:12px; color:#6b7280; line-height:18px;">
      This email was sent automatically. For your security, do not share your password with anyone.
      <br><br>
      © 2026 Tourify
    </td>
  </tr>
</table>`,
  });
});


//? Runs on find queries:
//* Exclude inactive accounts from query results
userSchema.pre(/^find/, function () {
  // Do not include inactive accounts in queries
  this.find({ active: { $ne: false } });

});


// Password reset token
userSchema.methods.createResetToken = function(){
  // create 32 byte data
  const resetToken = crypto.randomBytes(32).toString("hex");

  // hash the token and save it to DB
  this.passwordResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");

  // save token expiration date in db - add 10 min from now
  this.passwordResetExpires = Date.now() + 10 * 60 * 1000

    return resetToken;
};


const User = model("User", userSchema);
export default User;

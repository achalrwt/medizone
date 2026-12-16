const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { createClient } = require("@supabase/supabase-js");
const supabase = require("../config/supabaseClient");
const sendEmail = require("../../mailer"); // If you don't have this, remove email logic

require("dotenv").config();

const createAuthClient = () =>
  createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });

const createSignupProfile = async (authUser) => {
  const { data: existingUser, error: existingUserError } = await supabase
    .from("users")
    .select("id, role")
    .eq("id", authUser.id)
    .maybeSingle();

  if (existingUserError) throw existingUserError;
  if (existingUser) return existingUser;

  const { name, role, city } = authUser.user_metadata || {};
  if (!name || !city || !["master", "manufacturer"].includes(role)) {
    throw new Error("Signup profile information is missing or invalid.");
  }

  const profile = {
    id: authUser.id,
    name,
    email: authUser.email,
    password: null,
    role,
    city,
    isAuthorized: true,
  };

  const { data: newUser, error: userError } = await supabase
    .from("users")
    .insert([profile])
    .select("id, name, email, role, city")
    .single();

  if (userError) throw userError;

  const roleTable = role === "manufacturer" ? "manufacturers" : "masters";
  const roleProfile =
    role === "manufacturer"
      ? { name, email: authUser.email, user_id: authUser.id, city }
      : { name, email: authUser.email, user_id: authUser.id, password: null };
  const { error: roleError } = await supabase.from(roleTable).insert([roleProfile]);

  if (roleError) {
    const { error: rollbackError } = await supabase.from("users").delete().eq("id", authUser.id);
    if (rollbackError) {
      console.error("Signup profile rollback failed:", rollbackError);
    }
    throw roleError;
  }

  return newUser;
};

exports.sendSignupOtp = async (req, res) => {
  const { name, email, password, role, city } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const normalizedName = typeof name === "string" ? name.trim() : "";
  const normalizedCity = typeof city === "string" ? city.trim() : "";

  if (!normalizedName || !normalizedEmail || !password || !role || !normalizedCity) {
    return res.status(400).json({ message: "All fields are required." });
  }
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters." });
  }
  if (!["master", "manufacturer"].includes(role)) {
    return res.status(400).json({ message: "Invalid role." });
  }

  try {
    if (role === "master") {
      const { data: masters, error: masterError } = await supabase
        .from("users")
        .select("id")
        .eq("role", "master")
        .limit(1);
      if (masterError) throw masterError;
      if (masters.length > 0) {
        return res.status(400).json({ message: "Master already registered." });
      }
    }

    const authClient = createAuthClient();
    const clientUrl = (process.env.CLIENT_URL || "http://localhost:3000").replace(/\/+$/, "");
    const { data, error } = await authClient.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: { name: normalizedName, role, city: normalizedCity },
        emailRedirectTo: `${clientUrl}/auth/callback`,
      },
    });

    if (error) {
      return res.status(400).json({ message: error.message || "Could not send signup verification." });
    }
    if (!data.user) {
      return res.status(502).json({ message: "Supabase did not return a signup user." });
    }
    if (data.user.identities && data.user.identities.length === 0) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    if (data.session) {
      await createSignupProfile(data.user);
      return res.status(201).json({
        message: "Account created successfully.",
        requiresOtp: false,
      });
    }

    return res.status(200).json({
      message: "Check your email for a verification code or link.",
      requiresOtp: true,
    });
  } catch (error) {
    console.error("Signup OTP send error:", error);
    return res.status(500).json({ message: "Could not send signup verification." });
  }
};

exports.verifySignupOtp = async (req, res) => {
  const { email, otp } = req.body || {};
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const token = typeof otp === "string" ? otp.trim() : "";

  if (!normalizedEmail || !/^\d{6}$/.test(token)) {
    return res.status(400).json({ message: "A valid email and 6-digit OTP are required." });
  }

  try {
    const authClient = createAuthClient();
    const { data, error } = await authClient.auth.verifyOtp({
      email: normalizedEmail,
      token,
      type: "signup",
    });

    if (error) {
      return res.status(400).json({ message: error.message || "OTP verification failed." });
    }
    if (!data.user) {
      return res.status(502).json({ message: "Supabase did not return a verified user." });
    }

    await createSignupProfile(data.user);
    return res.status(201).json({ message: "Account created successfully." });
  } catch (error) {
    console.error("Signup OTP verification error:", error);
    return res.status(500).json({ message: "Signup profile creation failed." });
  }
};

exports.register = async (req, res) => {
  const { name, email, password, role, city } = req.body;

  if (!name || !email || !password || !role || !city) {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {
    // Only one master allowed, check if already exists
    if (role === "master") {
      const { data: existingMasters, error: masterCheckError } = await supabase
        .from("users")
        .select("id")
        .eq("role", "master");

      if (masterCheckError) throw masterCheckError;

      if (existingMasters && existingMasters.length > 0) {
        return res.status(400).json({ message: "Master already registered." });
      }
    }

      // ✅ Trigger email confirmation for manufacturer
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${process.env.CLIENT_URL}`, // change this!
      },
    });

    if (authError || !authData?.user) {
      console.error("Supabase Auth signup error:", authError);
      return res.status(400).json({ message: authError?.message || "Signup failed." });
    }

    const userId = authData.user.id;
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user metadata into 'users' table
    const { data: newUser, error: userError } = await supabase
  .from("users")
  .insert([
    {
      id: userId,
      name,
      email,
      password: hashedPassword,
      role,
      city,
      isAuthorized: true,
    },
  ])
  .select()
  .single();

if (userError) {
  console.error("❌ Insert into users table failed:", userError.details || userError.message || userError);
  return res.status(500).json({ message: "User metadata creation failed." });
}


    // Insert into role-specific tables
    if (role === "manufacturer") {
  const { error: mfError } = await supabase.from("manufacturers").insert([
    {
      name,
      email,
      user_id: userId,
      city,
    },
  ]);

  if (mfError) {
    console.error("❌ Manufacturer insert error:", mfError.details || mfError.message || mfError);
    return res.status(500).json({ message: "Failed to register manufacturer." });
  }
}
else if (role === "master") {
      // Only one master allowed — already checked above
      const { error: masterError } = await supabase.from("masters").insert([
        {
          name,
          email,
          user_id: userId,
          password: hashedPassword,
        },
      ]);
      if (masterError) {
        console.error("Master insert error:", masterError);
        return res.status(500).json({ message: "Failed to register master." });
      }
    }

    return res.status(201).json({
      message: "User registered successfully",
      user: newUser,
    });

  } catch (error) {
    console.error("🔥 Registration error:", error);
    return res.status(500).json({ message: "Registration failed" });
  }
};


// exports.register = async (req, res) => {
//   const { name, email, password, role } = req.body;

//   if (!name || !email || !password || !role) {
//     return res.status(400).json({ message: "All fields are required." });
//   }

//   try {
//     // 1️⃣ Only one master allowed
//     if (role === "master") {
//       const { data: existingMasters, error: masterCheckError } = await supabase
//         .from("users")
//         .select("id")
//         .eq("role", "master");

//       if (masterCheckError) throw masterCheckError;

//       if (existingMasters.length > 0) {
//         return res.status(400).json({ message: "Master already registered." });
//       }
//     }

//     // 2️⃣ Supabase Auth Signup
//     const { data: authData, error: authError } = await supabase.auth.signUp({
//       email,
//       password,
//       options: {
//         emailRedirectTo: "http://localhost:3000/verify-success", // Update this in prod
//       },
//     });

//     if (authError || !authData?.user) {
//       console.error("Supabase Auth signup error:", authError);
//       return res.status(400).json({ message: "Signup failed: " + authError?.message });
//     }

//     const userId = authData.user.id;
//     const hashedPassword = await bcrypt.hash(password, 10);

//     // 3️⃣ Insert user metadata into `users` table
//     const { data: newUser, error: userInsertError } = await supabase
//       .from("users")
//       .insert([
//         {
//           id: userId,
//           name,
//           email,
//           password: hashedPassword,
//           role,
//           isAuthorized: role === "manufacturer" ? false : true,
//         },
//       ])
//       .select()
//       .single();

//     if (userInsertError) {
//       console.error("Insert into users table failed:", userInsertError);
//       return res.status(500).json({ message: "User metadata creation failed." });
//     }

//     // 4️⃣ Insert into role-specific table
//     if (role === "manufacturer") {
//       const { error: mfError } = await supabase.from("manufacturers").insert([
//         {
//           name,
//           email,
//           password: hashedPassword,
//           user_id: userId,
//         },
//       ]);

//       if (mfError) {
//         console.error("Manufacturer insert error:", mfError);
//         return res.status(500).json({ message: "Failed to register manufacturer." });
//       }
//     } else if (role === "master") {
//       const { error: masterError } = await supabase.from("masters").insert([
//         {
//           name,
//           email,
//           password: hashedPassword,
//           user_id: userId,
//         },
//       ]);

//       if (masterError) {
//         console.error("Master insert error:", masterError);
//         return res.status(500).json({ message: "Failed to register master." });
//       }
//     }

//     // 5️⃣ Done
//     return res.status(201).json({
//       message: "User registered successfully",
//       user: newUser,
//     });

//   } catch (error) {
//     console.error("🔥 Registration error:", error);
//     return res.status(500).json({ message: "Registration failed." });
//   }
// };






exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session || !data.user) {
      console.error("Supabase Auth error:", error);
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const user = data.user;

    const { data: userDataList, error: userError } = await supabase
      .from("users")
      .select("role, isAuthorized")
      .eq("id", user.id);

    if (userError || !userDataList || userDataList.length === 0) {
      return res.status(500).json({ message: "User metadata not found." });
    }

    const userData = userDataList[0];

    // master-approval gate disabled: manufacturers can login immediately

  return res.status(200).json({
  message: "Login successful",
  token: data.session.access_token,
  user: {
    id: user.id,
    email: user.email,
    role: userData.role,
  },
  redirect: userData.role === "master" ? "/master-dashboard" : "/manufacturer-dashboard",
});

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Internal server error." });
  }
};






exports.approveManufacturer = async (req, res) => {
  const { email } = req.query;

  try {
    const { data: user, error: findError } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .eq("role", "manufacturer")
      .single();

    if (findError) throw findError;
    if (!user) return res.status(404).json({ message: "Manufacturer not found" });
    if (user.isAuthorized) return res.status(400).json({ message: "Already approved" });

    const { error: updateError } = await supabase
      .from("users")
      .update({ isAuthorized: true })
      .eq("email", email);

    if (updateError) throw updateError;

    await sendEmail(email, "Approved", "Your manufacturer account has been approved.");

    res.status(200).json({ message: "Manufacturer approved successfully" });
  } catch (error) {
    console.error("🔥 Approve Error:", error.message);
    res.status(500).json({ message: "Internal error" });
  }
};

// fetch pending manufacturers
exports.fetchPendingManufacturers = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("role", "manufacturer")
      .eq("isAuthorized", false);

    if (error) throw error;

    res.status(200).json(data);
  } catch (error) {
    console.error("🔥 Fetch Error:", error.message);
    res.status(500).json({ message: "Error fetching pending manufacturers" });
  }
};

// authorize manufacturer
exports.authorizeManufacturer = async (req, res) => {
  const { email } = req.body;

  try {
    const { data: user, error: findError } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .eq("role", "manufacturer")
      .single();

    if (findError) throw findError;
    if (!user) return res.status(404).json({ message: "Manufacturer not found" });
    if (user.isAuthorized) return res.status(400).json({ message: "Already approved" });

    const { error: updateError } = await supabase
      .from("users")
      .update({ isAuthorized: true })
      .eq("email", email);

    if (updateError) throw updateError;

    // Optional: Notify via email
    await sendEmail(email, "Approved", "Your manufacturer account has been approved.");

    res.status(200).json({ message: "Manufacturer approved successfully" });
  } catch (error) {
    console.error("🔥 Authorization Error:", error.message);
    res.status(500).json({ message: "Internal error" });
  }
};

// decline manufacturer
exports.declineManufacturer = async (req, res) => {
  const { email } = req.body;

  try {
    const { error } = await supabase
      .from("users")
      .delete()
      .eq("email", email)
      .eq("role", "manufacturer");

    if (error) throw error;

    res.status(200).json({ message: "Manufacturer declined and deleted." });
  } catch (error) {
    console.error("🔥 Decline Error:", error.message);
    res.status(500).json({ message: "Internal error" });
  }
};
exports.updatePassword = async (req, res) => {
  const { email, currentPassword, newPassword } = req.body;

  if (!email || !currentPassword || !newPassword) {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {
    const { data: user, error: fetchError } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .single();

    if (fetchError) throw fetchError;
    if (!user) return res.status(404).json({ message: "User not found." });

    const isMatch = await bcrypt.compare(currentPassword, user.password || "");
    if (!isMatch) return res.status(401).json({ message: "Incorrect current password." });

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const { error: updateError } = await supabase
      .from("users")
      .update({ password: hashedPassword })
      .eq("email", email);

    if (updateError) throw updateError;

    res.status(200).json({ message: "Password updated successfully." });
  } catch (error) {
    console.error("Password Update Error:", error.message);
    res.status(500).json({ message: "Internal server error." });
  }
};

exports.completeProfile = async (req, res) => {
  const { name, role, city } = req.body;
  const authUser = req.user;

  if (!name || !role || !city) {
    return res.status(400).json({ message: "Name, role and city are required." });
  }
  if (!["master", "manufacturer"].includes(role)) {
    return res.status(400).json({ message: "Invalid role." });
  }

  try {
    const { data: existingUser } = await supabase
      .from("users")
      .select("id, role, isAuthorized")
      .eq("id", authUser.id)
      .maybeSingle();

    if (existingUser) {
      return res.status(200).json({ message: "Profile already exists.", user: existingUser });
    }

    if (role === "master") {
      const { data: existingMasters, error: masterCheckError } = await supabase
        .from("users")
        .select("id")
        .eq("role", "master");
      if (masterCheckError) throw masterCheckError;
      if (existingMasters && existingMasters.length > 0) {
        return res.status(400).json({ message: "Master already registered." });
      }
    }

    const { data: newUser, error: userError } = await supabase
      .from("users")
      .insert([
        {
          id: authUser.id,
          name,
          email: authUser.email,
          password: null,
          role,
          city,
          isAuthorized: role === "manufacturer" ? false : true,
        },
      ])
      .select()
      .single();

    if (userError) {
      console.error("Profile user insert failed:", userError);
      return res.status(500).json({ message: "Profile creation failed." });
    }

    if (role === "manufacturer") {
      const { error: mfError } = await supabase.from("manufacturers").insert([
        { name, email: authUser.email, user_id: authUser.id, city },
      ]);
      if (mfError) {
        console.error("Manufacturer insert error:", mfError);
        return res.status(500).json({ message: "Failed to register manufacturer." });
      }
    } else if (role === "master") {
      const { error: masterError } = await supabase.from("masters").insert([
        { name, email: authUser.email, user_id: authUser.id, password: null },
      ]);
      if (masterError) {
        console.error("Master insert error:", masterError);
        return res.status(500).json({ message: "Failed to register master." });
      }
    }

    return res.status(201).json({ message: "Profile completed successfully", user: newUser });
  } catch (error) {
    console.error("Complete profile error:", error);
    return res.status(500).json({ message: "Profile completion failed." });
  }
};

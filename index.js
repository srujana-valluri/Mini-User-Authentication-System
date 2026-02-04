import express from 'express';
import bcrypt from 'bcrypt';
import supabase from './supabaseClient.js';

const app = express();
app.use(express.json());

/* =========================
   SIGNUP API
   POST /signup
========================= */
app.post('/signup', async (req, res) => {
  try {
    const { name, email, age, location, password } = req.body;

    // validation
    if (!name || !email || !age || !location || !password) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    // check duplicate email
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(409).json({
        message: 'Email already exists'
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // insert user
    const { error } = await supabase.from('users').insert([
      {
        name,
        email,
        age,
        location,
        password: hashedPassword
      }
    ]);

    if (error) throw error;

    return res.status(201).json({
      message: 'User registered successfully'
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
});

/* =========================
   PROFILE API
   GET /myprofile
========================= */
app.get('/myprofile', async (req, res) => {
  try {
    const { name } = req.query;

    if (!name) {
      return res.status(400).json({
        message: 'Name is required'
      });
    }

    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, age, location')
      .eq('name', name)
      .single();

    if (!data) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    if (error) throw error;

    return res.status(200).json(data);

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
});

/* =========================
   START SERVER
========================= */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

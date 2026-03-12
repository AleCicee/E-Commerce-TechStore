const express = require('express');
const multer = require('multer');
const path = require('path');
const supabase = require('../config/supabase');
const authenticate = require('../middleware/authenticate');
const authorizeAdmin = require('../middleware/authorizeAdmin');

const router = express.Router();

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo file non consentito. Usa JPG, PNG o WebP.'));
    }
  }
});

// POST /api/upload — admin only
router.post('/', authenticate, authorizeAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nessun file caricato' });
    }

    const ext = path.extname(req.file.originalname) || '.jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(fileName, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false
      });

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName);

    res.status(201).json({ url: urlData.publicUrl });
  } catch (err) {
    console.error('Upload error:', err.message);
    if (err.message.includes('Tipo file')) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Errore durante il caricamento dell\'immagine' });
  }
});

module.exports = router;

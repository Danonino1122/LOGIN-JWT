const bcrypt = require('bcryptjs');
const { db } = require('../config/database');

class User {
  static async create(userData) {
    return new Promise(async (resolve, reject) => {
      try {
        const hashedPassword = await bcrypt.hash(userData.password, 12);
        
        db.run(
          `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`,
          [userData.name, userData.email, hashedPassword],
          function(err) {
            if (err) {
              if (err.message.includes('UNIQUE constraint failed')) {
                reject(new Error('El usuario ya está registrado con este email'));
              } else {
                reject(err);
              }
            } else {
              // Obtener el usuario recién creado
              db.get(
                `SELECT id, name, email, created_at FROM users WHERE id = ?`,
                [this.lastID],
                (err, row) => {
                  if (err) reject(err);
                  else resolve(row);
                }
              );
            }
          }
        );
      } catch (error) {
        reject(error);
      }
    });
  }

  static async findByEmail(email) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM users WHERE email = ?`,
        [email],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async findById(id) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT id, name, email, created_at FROM users WHERE id = ?`,
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
  }

  static async comparePassword(candidatePassword, hashedPassword) {
    return await bcrypt.compare(candidatePassword, hashedPassword);
  }
}

module.exports = User;
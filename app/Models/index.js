import "dotenv/config";
import { Sequelize, DataTypes } from "sequelize";

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 5432),
    dialect: "postgres",
    logging: false,
  }
);

// ─── User ────────────────────────────────────────────────────────────────────
const User = sequelize.define("User", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
});

// ─── Address ─────────────────────────────────────────────────────────────────
const Address = sequelize.define("Address", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  street: { type: DataTypes.STRING, allowNull: false },
  city: { type: DataTypes.STRING, allowNull: false },
  state: { type: DataTypes.STRING, allowNull: false },
  zip: { type: DataTypes.STRING, allowNull: false },
});

// ─── Course ───────────────────────────────────────────────────────────────────
const Course = sequelize.define("Course", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
});

// ─── UserCourse (pivot N×N) ───────────────────────────────────────────────────
const UserCourse = sequelize.define("UserCourse", {
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  course_id: { type: DataTypes.INTEGER, allowNull: false },
});

// ─── Message ──────────────────────────────────────────────────────────────────
const Message = sequelize.define("Message", {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  course_id: { type: DataTypes.INTEGER, allowNull: false },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  text: { type: DataTypes.TEXT, allowNull: false },
});

// ─── Associations ─────────────────────────────────────────────────────────────
User.hasMany(Address, { foreignKey: "user_id" });
Address.belongsTo(User, { foreignKey: "user_id" });

User.belongsToMany(Course, { through: UserCourse, foreignKey: "user_id" });
Course.belongsToMany(User, { through: UserCourse, foreignKey: "course_id" });

Message.belongsTo(User, { foreignKey: "user_id" });
Message.belongsTo(Course, { foreignKey: "course_id" });

export { sequelize, User, Address, Course, UserCourse, Message };

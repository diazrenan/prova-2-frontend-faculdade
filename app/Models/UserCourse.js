import { DataTypes, Model } from 'sequelize';
import sequelize from './database.js';

class UserCourse extends Model {}

UserCourse.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    course_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'user_courses',
    timestamps: false,
  }
);

export default UserCourse;

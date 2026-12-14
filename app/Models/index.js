import sequelize from './database.js';
import User from './User.js';
import Address from './Address.js';
import Course from './Course.js';
import UserCourse from './UserCourse.js';
import Message from './Message.js';

// User 1:N Address
User.hasMany(Address, { foreignKey: 'id_user', as: 'addresses' });
Address.belongsTo(User, { foreignKey: 'id_user', as: 'user' });

// User N:N Course via UserCourse
User.belongsToMany(Course, { through: UserCourse, foreignKey: 'user_id', otherKey: 'course_id', as: 'courses' });
Course.belongsToMany(User, { through: UserCourse, foreignKey: 'course_id', otherKey: 'user_id', as: 'users' });

// Message N:1 User e N:1 Course
Message.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Message.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

export { sequelize, User, Address, Course, UserCourse, Message };

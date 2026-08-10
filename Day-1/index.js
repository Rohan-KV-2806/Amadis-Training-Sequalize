import fastify from "fastify";

import { Sequelize, DataTypes, Model } from "sequelize";

import { sendEmail } from "./services/mailService.js";

const sequelize = new Sequelize(
  "postgres://rohan:2806@localhost:5432/Project",
  {
    logging: true,
  },
);

const User = sequelize.define(
  "User",
  {
    name: DataTypes.STRING,
    email: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    phone: DataTypes.STRING,
  },
  {
    tableName: "users",
    timestamps: false,
  },
);

const app = fastify();

app.get("/", async (request, reply) => {
  return {
    "View Users": "/Users",
    "Add Users": "/AddUser",
    Email: "/email",
  };
});

app.get("/Users/:name", async (request, reply) => {
    const u_name = request.params.name;
  const user = await User.findAll({
    where: {
      name: u_name,
    },
  });
  return user;
});

app.get("/Users", async (request, reply) => {
  const users = await User.findAll({ raw: true });
  return users;
});

app.post("/email", async (request, reply) => {
  const { u_email } = request.body;
  const users = await User.findAll({ raw: true });
  await sendEmail(u_email, "Test Email", JSON.stringify(users, null, 2));
  return {
    message: "mailsend!",
  };
});

app.post("/addUser", async (request, reply) => {
  const { u_name, u_email, u_phone } = request.body;
  const new_user = await User.create({
    name: u_name,
    email: u_email,
    phone: u_phone,
  });
  await new_user.save();
});

app.listen({ port: 3000 });
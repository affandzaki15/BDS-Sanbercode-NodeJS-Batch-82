import fs from "fs";
export const Register = (InputData) => {
  const data = InputData.split(",");

  const name = data[0];
  const password = data[1];
  const role = data[2];

  fs.readFile("./data.json", "utf8", (err, data) => {
    if (err) {
      console.log(err);
      return;
    }

    const employees = JSON.parse(data);

    const newEmployee = {
      name,
      password,
      role,
      isLogin: false,
    };

    employees.push(newEmployee);

    fs.writeFile("./data.json", JSON.stringify(employees, null, 2), (err) => {
      if (err) {
        console.log(err);
        return;
      }

      console.log("Berhasil register");
    });

    console.log(employees);
  });

  console.log(name);
  console.log(password);
  console.log(role);
};

import { readFile, writeFile } from "fs/promises";

// LOGIN



export const Login = (InputData) => {
  return new Promise((resolve, reject) => {
    const data = InputData.split(",");

    const name = data[0];
    const password = data[1];

    fs.readFile("./data.json", "utf8", (err, result) => {
      if (err) {
        reject(err);
        return;
      }

      const employees = JSON.parse(result);

      const employee = employees.find((item) => {
        return item.name === name && item.password === password;
      });

      if (!employee) {
        reject(new Error("Karyawan tidak ditemukan"));
        return;
      }

      employee.isLogin = true;

      fs.writeFile(
          "./data.json",
          JSON.stringify(employees, null, 2),
          (err) => {
              if (err) {
                  reject(err);
                  return;
                }

                console.log("Berhasil Login");
        }
      );
    });
  });
};

// Add Siswa
export const AddSiswa = async (InputData) => {
  try {
    const data = InputData.split(",");

    const studentName = data[0];
    const trainerName = data[1];

    const result = await readFile("./data.json", "utf-8");
    const employee = JSON.parse(result);

    const logAdmin = employee.find((item) => {
      return item.role === "admin" && item.isLogin === true;
    });

    if (!logAdmin) {
      console.log("Admin harus login terlebih dahulu");
      return;
    }

    const trainer = employee.find((item) => {
        return item.name === trainerName && item.role === "trainer";
    });
    
    if (!trainer){
        console.log("Karyawan harus trainer")
        return
    }
    if (!trainer.students) {
      trainer.students = [];
    }

    trainer.students.push({
      name: studentName,
    });

    await writeFile("./data.json", JSON.stringify(employee, null, 2));

    console.log("Berhasil Add Siswa");
  } catch (err) {
    console.log(err);
  }
};

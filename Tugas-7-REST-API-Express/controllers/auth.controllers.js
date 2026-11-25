import { read } from "fs";
import fs from "fs/promises";

const pathData = "./data.json";

async function readData() {
  try {
    const data = await fs.readFile(pathData, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    if (error) {
      throw new Error("gagal membaca data");
    }
  }
}

async function writeData(data) {
  try {
    await fs.writeFile(pathData, JSON.stringify(data, null, 4), "utf-8");
  } catch (error) {
    if (error) {
      throw new Error("gagal menulis data");
    }
  }
}

// RELEASE 0 POST
export const register = async (req, res) => {
  try {
    const { name, password, role } = req.body;

    if (!name || !password || !role) {
      return res.status(400).json({
        message: "semua data harus diisi",
      });
    }

    // membaca data
    const data = await readData();

    // membuat object baru
    const newEmployee = {
      name,
      password,
      role,
      isLogin: false,
    };

    data.push(newEmployee);

    await writeData(data);

    return res.status(201).json({
      message: "Berhasil Register",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// RELEASE 1 - SHOW ALL GET
export const karyawan = async (req, res) => {
  try {
    const data = await readData();

    return res.status(200).json({
      message: "berhasil get karyawan",
      data: data,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// RELEASE 2 - LOGIN
export const login = async (req, res) => {
  try {
    const { name, password } = req.body;
    if (!name || !password) {
      return res.status(400).json({
        message: "semua data harus diisi",
      });
    }
    const data = await readData();
    const employee = data.find((item) => {
      return item.name === name && item.password === password;
    });
    if (!employee) {
      return res.status(404).json({
        message: "Karyawan tidak ditemukan",
      });
    }

    employee.isLogin = true;

    await writeData(data);

    return res.status(200).json({
      message: "Berhasil Login",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};

// RELEASE 3 : ADD SISWA
export const addSiswa = async (req, res) => {
  try {
    const { name: trainerName } = req.params;
    const { name: studentName, class: studentClass } = req.body;
    if (!studentName || !studentClass) {
      return res.status(400).json({
        message: "Nama dan class siswa harus diisi",
      });
    }
    const data = await readData();
    const logAdmin = data.find((item) => {
      return item.role === "admin" && item.isLogin === true;
    });

    if (!logAdmin) {
      return res.status(403).json({
        message: "Admin harus login terlebih dahulu",
      });
    }

    const trainer = data.find((item) => {
      return item.name === trainerName && item.role === "trainer";
    });
    if (!trainer) {
      return res.status(404).json({
        message: "Trainer tidak ditemukan",
      });
    }

    if (!trainer.students) {
      trainer.students = [];
    }

    trainer.students.push({
      name: studentName,
      class: studentClass,
    });

    await writeData(data);
    return res.status(201).json({
      message: "Berhasil Add siswa",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};

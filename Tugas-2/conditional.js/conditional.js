var nama = "John";
var peran = "";

if (nama === "") {
  console.log("nama harus diisi!");
} else if (peran === "") {
  console.log(`Halo ${nama}, pilih peranmu untuk memulai game!`);
} else {
  console.log(`Selamat datang di Dunia Werewolf ${nama}`);

  if (peran === "penyihir") {
    console.log(
      `Halo penyihir ${nama}, kamu dapat melihat siapa yang menjadi werewolf!`,
    );
  } else if (peran === "Guard") {
    console.log(
      `Halo Guard ${nama}, kamu akan membantu melindungi temanmu dari serangan werewolf.`,
    );
  } else if (peran === "Werewolf") {
    console.log(
      `Halo Werewolf ${nama}, Kamu akan memakan mangsa setiap malam!`,
    );
  } else {
    console.log("Peran tidak tersedia");
  }
}

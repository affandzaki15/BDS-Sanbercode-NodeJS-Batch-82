// Soal 1 Multidimentional
//contoh input
var input = [
  ["0001", "Roman Alamsyah", "Bandar Lampung", "21/05/1989", "Membaca"],
  ["0002", "Dika Sembiring", "Medan", "10/10/1992", "Bermain Gitar"],
  ["0003", "Winona", "Ambon", "25/12/1965", "Memasak"],
  ["0004", "Bintang Senjaya", "Martapura", "6/4/1970", "Berkebun"],
];

function dataHandling(datas) {
  let hasil = " ";
  for (let i = 0; i < datas.length; i++) {
    let id = datas[i][0];
    let nama = datas[i][1];
    let ttl = datas[i][2] + " " + datas[i][3];
    let hobi = datas[i][4];

    hasil += `
        Nomor ID: ${id}
        Nama Lengkap: ${nama} 
        TTL: ${ttl} 
        Hobi: ${hobi}\n
        `;
  }
  return hasil.trim();
}

console.log(dataHandling(input));

function arrayToObject(arr) {
    let now = new Date();
    let thisYear = now.getFullYear();

  for (i = 0; i < arr.length; i++) {
    let firstname = arr[i][0];
    let lastname = arr[i][1];
    let gender = arr[i][2];
    let year = arr[i][3];

    let fullName = firstname + " " + lastname;
    let age ;

    if(!year || year >= thisYear){
        age = "Invalid birth year"
    } else{
        age = thisYear - year
    }
    
    let person = {
        firstname,
        lastname,
        gender,
        age
    }
    console.log(`${i + 1}. ${fullName}:`);
    console.log(person)

  }
}

// Driver Code
var people = [
  ["Bruce", "Banner", "male", 1975],
  ["Natasha", "Romanoff", "female"],
];
arrayToObject(people);
/* contoh output
    1. Bruce Banner: { 
        firstName: "Bruce",
        lastName: "Banner",
        gender: "male",
        age: 48
    }
    2. Natasha Romanoff: { 
        firstName: "Natasha",
        lastName: "Romanoff",
        gender: "female".
        age: "Invalid Birth Year"
    }
*/

var people2 = [
  ["Tony", "Stark", "male", 1980],
  ["Pepper", "Pots", "female", 2026],
];
arrayToObject(people2);
/*
    1. Tony Stark: { 
        firstName: "Tony",
        lastName: "Stark",
        gender: "male",
        age: 43
    }
    2. Pepper Pots: { 
        firstName: "Pepper",
        lastName: "Pots",
        gender: "female".
        age: "Invalid Birth Year"
    }
*/
